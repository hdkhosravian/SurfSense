"""Stores a file and its ledger row so that the hourly clean-up cannot delete it in between."""

from __future__ import annotations

import hashlib
from typing import Any

from sqlalchemy import text

from blob_store.keys import blob_key_for_tenant
from blob_store.protocol import BlobMeta, BlobStore


async def store_blob(session: Any, store: BlobStore, *, owner_id: str, data: bytes, mime_type: str) -> BlobMeta:
    """Write the bytes while holding the lock the clean-up takes, which lasts until the caller commits."""
    key = blob_key_for_tenant(owner_id, hashlib.sha256(data).hexdigest())
    await session.execute(text("SELECT pg_advisory_xact_lock(hashtext('blob:' || :key))"), {"key": key})
    meta = await store.put_bytes(owner_id=owner_id, data=data, mime_type=mime_type)
    await session.execute(
        text(
            """
            INSERT INTO storage_blobs (storage_key, owner_id, storage_driver, content_sha256, byte_size, mime_type, status, orphaned_at)
            VALUES (:key, :owner, :driver, :sha, :size, :mime, 'active', NULL)
            ON CONFLICT (storage_key) DO UPDATE
            SET status = 'active', orphaned_at = NULL, storage_driver = EXCLUDED.storage_driver
            """
        ),
        {
            "key": meta.storage_key,
            "owner": owner_id,
            "driver": meta.storage_driver,
            "sha": meta.content_sha256,
            "size": meta.byte_size,
            "mime": meta.mime_type[:255],
        },
    )
    return meta
