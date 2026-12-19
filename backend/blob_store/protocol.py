"""Storage-backend-agnostic binary object contract mirroring mailer/protocol.py."""

from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import dataclass
from typing import Protocol, runtime_checkable


@dataclass(frozen=True, slots=True)
class BlobMeta:
    """Immutable metadata describing a committed object in local disk or S3."""

    storage_driver: str
    storage_key: str
    content_sha256: str
    byte_size: int
    mime_type: str


class BlobStoreError(RuntimeError):
    """Base error for every failure reported by blob_store."""


class BlobNotFoundError(BlobStoreError):
    """Raised when a requested storage_key does not exist in the backing driver."""


@runtime_checkable
class BlobStore(Protocol):
    """Async binary object store implemented identically by LocalBlobStore and S3BlobStore."""

    driver_name: str

    async def put_bytes(
        self,
        *,
        owner_id: str,
        data: bytes,
        mime_type: str,
    ) -> BlobMeta: ...

    async def get_bytes(self, storage_key: str) -> bytes: ...

    def get_stream(self, storage_key: str, chunk_size: int = 65536) -> AsyncIterator[bytes]: ...

    async def head(self, storage_key: str) -> BlobMeta | None: ...

    async def delete(self, storage_key: str) -> bool: ...

    async def create_download_handle(self, storage_key: str, expires_seconds: int = 300) -> str: ...
