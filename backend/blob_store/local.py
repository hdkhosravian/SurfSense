"""Atomic local-filesystem BlobStore with path-jail confinement and fsync+rename commits."""

from __future__ import annotations

import asyncio
import hashlib
import os
import time
import uuid
from collections.abc import AsyncIterator
from pathlib import Path

from blob_store.keys import blob_key_for_tenant, validate_blob_key
from blob_store.protocol import BlobMeta, BlobNotFoundError, BlobStoreError


class LocalBlobStore:
    """Stores per-tenant content-addressed files safely inside a single mounted root directory."""

    driver_name = "local"

    def __init__(self, root_dir: str) -> None:
        self._root = Path(root_dir).resolve()
        self._staging = self._root / ".staging"
        self._root.mkdir(parents=True, exist_ok=True)
        self._staging.mkdir(parents=True, exist_ok=True)

    def _safe_path(self, storage_key: str) -> Path:
        validated = validate_blob_key(storage_key)
        target = (self._root / validated).resolve()
        root_prefix = str(self._root) + os.sep
        if not str(target).startswith(root_prefix):
            raise BlobStoreError("Resolved blob path escapes configured root directory.")
        return target

    async def put_bytes(
        self,
        *,
        owner_id: str,
        data: bytes,
        mime_type: str,
    ) -> BlobMeta:
        digest = hashlib.sha256(data).hexdigest()
        storage_key = blob_key_for_tenant(owner_id, digest)
        target = self._safe_path(storage_key)

        def _atomic_write() -> None:
            # Always perform atomic write-and-replace so concurrent GC cannot unlink an existing file
            # out from under a re-upload that skipped writing.
            target.parent.mkdir(parents=True, exist_ok=True)
            tmp_path = self._staging / f"{uuid.uuid4().hex}.part"
            try:
                with open(tmp_path, "wb") as fh:
                    fh.write(data)
                    fh.flush()
                    os.fsync(fh.fileno())
                os.replace(tmp_path, target)
            except Exception:
                if tmp_path.exists():
                    tmp_path.unlink(missing_ok=True)
                raise

        try:
            await asyncio.to_thread(_atomic_write)
        except Exception as exc:
            raise BlobStoreError(f"Failed to persist local blob: {exc}") from exc

        return BlobMeta(
            storage_driver=self.driver_name,
            storage_key=storage_key,
            content_sha256=digest,
            byte_size=len(data),
            mime_type=mime_type or "application/octet-stream",
        )

    async def get_bytes(self, storage_key: str) -> bytes:
        target = self._safe_path(storage_key)
        if not await asyncio.to_thread(target.exists):
            raise BlobNotFoundError(f"Blob not found: {storage_key}")
        return await asyncio.to_thread(target.read_bytes)

    async def get_stream(self, storage_key: str, chunk_size: int = 65536) -> AsyncIterator[bytes]:
        target = self._safe_path(storage_key)
        if not await asyncio.to_thread(target.exists):
            raise BlobNotFoundError(f"Blob not found: {storage_key}")
        fh = await asyncio.to_thread(open, target, "rb")
        try:
            while True:
                chunk = await asyncio.to_thread(fh.read, chunk_size)
                if not chunk:
                    break
                yield chunk
        finally:
            await asyncio.to_thread(fh.close)

    async def head(self, storage_key: str) -> BlobMeta | None:
        target = self._safe_path(storage_key)
        if not await asyncio.to_thread(target.exists):
            return None
        stat = await asyncio.to_thread(target.stat)
        digest = storage_key.rsplit("/", 1)[-1]
        return BlobMeta(
            storage_driver=self.driver_name,
            storage_key=storage_key,
            content_sha256=digest,
            byte_size=stat.st_size,
            mime_type="application/octet-stream",
        )

    async def delete(self, storage_key: str) -> bool:
        target = self._safe_path(storage_key)

        def _unlink() -> bool:
            if not target.exists():
                return False
            target.unlink(missing_ok=True)
            return True

        return await asyncio.to_thread(_unlink)

    async def create_download_handle(self, storage_key: str, expires_seconds: int = 300) -> str:
        # Local driver streams via authenticated FastAPI route; S3 driver returns a presigned URL.
        validated = validate_blob_key(storage_key)
        return f"/api/v2/blobs/download?key={validated}&ttl={expires_seconds}"

    async def sweep_stale_staging(self, max_age_seconds: int = 7200) -> int:
        """Delete crashed .staging/*.part files older than max_age_seconds."""
        cutoff = time.time() - max_age_seconds

        def _sweep() -> int:
            removed = 0
            if not self._staging.exists():
                return 0
            for entry in self._staging.iterdir():
                if entry.is_file() and entry.stat().st_mtime < cutoff:
                    entry.unlink(missing_ok=True)
                    removed += 1
            return removed

        return await asyncio.to_thread(_sweep)
