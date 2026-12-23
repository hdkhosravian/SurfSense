"""Race-free 24-hour Mark-and-Sweep garbage collector for orphaned local and S3 blobs."""

from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

from blob_store.local import LocalBlobStore
from blob_store.protocol import BlobStore

logger = logging.getLogger(__name__)


async def sweep_orphaned_blobs(
    session: Any,
    drivers: dict[str, BlobStore],
    *,
    grace_hours: int = 24,
    staging_ttl_hours: int = 2,
    batch_size: int = 100,
) -> dict[str, int]:
    """Sweep orphan_pending blobs past the grace window using per-blob advisory locks to prevent upload races."""
    from sqlalchemy import text

    cutoff = datetime.now(timezone.utc) - timedelta(hours=grace_hours)
    deleted_blobs = 0
    revived_blobs = 0
    skipped_locked = 0

    # A file whose driver is not configured keeps its row; without the row nobody would find it again.
    rows = (
        await session.execute(
            text(
                """
                SELECT storage_key, storage_driver
                FROM storage_blobs
                WHERE status = 'orphan_pending'
                  AND orphaned_at IS NOT NULL
                  AND orphaned_at < :cutoff
                  AND storage_driver = ANY(:drivers)
                ORDER BY orphaned_at ASC
                LIMIT :batch_size
                FOR UPDATE SKIP LOCKED
                """
            ),
            {"cutoff": cutoff, "batch_size": batch_size, "drivers": list(drivers)},
        )
    ).mappings().all()

    for row in rows:
        key = str(row["storage_key"])
        driver_name = str(row["storage_driver"])

        # Coordinate with concurrent uploads of the exact same storage_key via non-blocking xact advisory lock.
        acquired = await session.scalar(
            text("SELECT pg_try_advisory_xact_lock(hashtext(:lock_key))"),
            {"lock_key": f"blob:{key}"},
        )
        if not acquired:
            skipped_locked += 1
            continue

        # Re-verify blob is still orphan_pending and unreferenced after holding the advisory lock.
        still_orphan = await session.scalar(
            text(
                "SELECT 1 FROM storage_blobs WHERE storage_key = :key AND status = 'orphan_pending'"
            ),
            {"key": key},
        )
        if not still_orphan:
            continue

        ref_count = await session.scalar(
            text("SELECT COUNT(*) FROM documents WHERE storage_key = :key"),
            {"key": key},
        )
        if int(ref_count or 0) > 0:
            await session.execute(
                text(
                    "UPDATE storage_blobs SET status = 'active', orphaned_at = NULL WHERE storage_key = :key"
                ),
                {"key": key},
            )
            revived_blobs += 1
            continue

        try:
            await drivers[driver_name].delete(key)
        except Exception as exc:
            logger.warning("Orphaned file could not be deleted and will be tried again: %s", exc)
            continue
        await session.execute(
            text("DELETE FROM storage_blobs WHERE storage_key = :key"),
            {"key": key},
        )
        deleted_blobs += 1

    await session.commit()

    stale_staging = 0
    local_driver = drivers.get("local")
    if isinstance(local_driver, LocalBlobStore):
        stale_staging = await local_driver.sweep_stale_staging(staging_ttl_hours * 3600)

    return {
        "deleted_blobs": deleted_blobs,
        "revived_blobs": revived_blobs,
        "skipped_locked": skipped_locked,
        "stale_staging_removed": stale_staging,
    }
