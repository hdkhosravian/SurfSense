"""Applies queued search-index changes to Qdrant, for each document in the order they were made.

A row is `pending`, `processing`, or `reserved`: a running ingestion job writes those points itself,
and later changes to the same document wait for it. An applied row is deleted. `failed` is only for
a row that can never succeed.
"""

from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import text

from db.rls import worker_session
from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import CHUNKS_ALIAS

logger = logging.getLogger(__name__)

_CRASHED_AFTER = timedelta(minutes=5)
_FIRST_PAUSE = timedelta(seconds=30)
_LONGEST_PAUSE = timedelta(hours=1)


async def execute_outbox_op(
    qdrant: QdrantVectorStore, *, owner_id: str, operation: str, entity_id: str, payload: dict[str, Any]
) -> None:
    raw_cols = payload.get("collections")
    collections = tuple(str(c) for c in raw_cols if c) if isinstance(raw_cols, list) and raw_cols else None

    if operation == "delete_document":
        await qdrant.delete_document_points(owner_id=owner_id, document_id=entity_id, collections=collections)
    elif operation == "patch_metadata":
        await qdrant.patch_document_payload(
            owner_id=owner_id,
            document_id=entity_id,
            payload_patch=dict(payload.get("patch") or {}),
            collections=collections,
        )
    elif operation == "purge_container":
        await qdrant.purge_container_points(
            owner_id=owner_id,
            container_type=str(payload.get("container_type", "workspace")),
            container_id=entity_id,
            collections=collections,
        )
    elif operation == "upsert_tier_points":
        await qdrant.upsert_tier_points(
            collection_or_alias=str(payload.get("collection") or CHUNKS_ALIAS),
            points=list(payload.get("points") or []),
        )
    else:
        raise ValueError(f"Unsupported vector_sync_outbox operation: {operation!r}")


async def _claim(session: Any, batch_size: int) -> list[dict[str, Any]]:
    """Take due rows, at most one per document, skipping any that an earlier row must precede."""
    now = datetime.now(timezone.utc)
    await session.execute(
        text(
            "UPDATE vector_sync_outbox SET status = 'pending' "
            "WHERE status = 'processing' AND processed_at < :crashed"
        ),
        {"crashed": now - _CRASHED_AFTER},
    )
    # A removal makes the writes queued before it pointless; retrying them would only delay it.
    await session.execute(
        text(
            """
            DELETE FROM vector_sync_outbox o USING vector_sync_outbox d
            WHERE d.status = 'pending' AND d.operation = 'delete_document'
              AND o.owner_id = d.owner_id AND o.entity_id = d.entity_id AND o.id < d.id
              AND o.status = 'pending' AND o.operation IN ('upsert_tier_points', 'patch_metadata')
            """
        )
    )
    await session.execute(
        text(
            """
            DELETE FROM vector_sync_outbox o USING vector_sync_outbox p
            WHERE p.status = 'pending' AND p.operation = 'purge_container'
              AND o.owner_id = p.owner_id AND o.id < p.id
              AND o.status = 'pending' AND o.operation = 'upsert_tier_points'
              AND COALESCE(o.payload_json->>'container_id',
                           o.payload_json #>> '{points,0,payload,container_id}') = p.entity_id
            """
        )
    )
    claimed = await session.execute(
        text(
            """
            WITH batch AS (
                SELECT o.id FROM vector_sync_outbox o
                WHERE o.status = 'pending' AND o.next_attempt_at <= :now
                  AND NOT EXISTS (
                      SELECT 1 FROM vector_sync_outbox e
                      WHERE e.owner_id = o.owner_id AND e.entity_id = o.entity_id AND e.id < o.id
                        AND e.status IN ('pending', 'processing', 'reserved'))
                  AND NOT EXISTS (
                      SELECT 1 FROM vector_sync_outbox e
                      WHERE e.owner_id = o.owner_id AND e.operation = 'purge_container' AND e.id < o.id
                        AND e.status IN ('pending', 'processing'))
                  AND (o.operation <> 'purge_container' OR NOT EXISTS (
                      SELECT 1 FROM vector_sync_outbox e
                      WHERE e.owner_id = o.owner_id AND e.id < o.id AND e.status IN ('processing', 'reserved')))
                ORDER BY o.id LIMIT :batch_size
                FOR UPDATE OF o SKIP LOCKED
            )
            UPDATE vector_sync_outbox o SET status = 'processing', processed_at = :now
            FROM batch WHERE o.id = batch.id
            RETURNING o.id, o.owner_id, o.operation, o.entity_id, o.payload_json, o.attempts
            """
        ),
        {"now": now, "batch_size": batch_size},
    )
    return sorted((dict(row) for row in claimed.mappings()), key=lambda row: row["id"])


async def _postpone(session: Any, row: dict[str, Any], exc: Exception) -> None:
    attempts = int(row["attempts"]) + 1
    pause = min(_FIRST_PAUSE * 2 ** min(attempts - 1, 10), _LONGEST_PAUSE)
    never = isinstance(exc, ValueError)
    logger.warning(
        "Search-index change %s (%s) failed on attempt %s: %s", row["id"], row["operation"], attempts, exc
    )
    await session.execute(
        text(
            "UPDATE vector_sync_outbox SET status = :status, attempts = :attempts, last_error = :error, "
            "processed_at = NULL, next_attempt_at = :next WHERE id = :id"
        ),
        {
            "status": "failed" if never else "pending",
            "attempts": attempts,
            "error": str(exc)[:1000] or type(exc).__name__,
            "next": datetime.now(timezone.utc) + pause,
            "id": row["id"],
        },
    )


async def drain_vector_outbox(
    session_factory: Any, qdrant: QdrantVectorStore, *, batch_size: int = 100
) -> dict[str, int]:
    """Apply every due change, holding no database lock while Qdrant works."""
    counts = {"succeeded": 0, "failed": 0}
    # While Qdrant is away, no row should use up an attempt and wait longer than the outage.
    if not await qdrant.ensure_default_index():
        return counts
    while True:
        async with worker_session(session_factory) as session:
            rows = await _claim(session, batch_size)
        if not rows:
            return counts
        for row in rows:
            try:
                await execute_outbox_op(
                    qdrant,
                    owner_id=row["owner_id"],
                    operation=row["operation"],
                    entity_id=row["entity_id"],
                    payload=dict(row["payload_json"] or {}),
                )
            except Exception as exc:
                async with worker_session(session_factory) as session:
                    await _postpone(session, row, exc)
                counts["failed"] += 1
            else:
                async with worker_session(session_factory) as session:
                    await session.execute(text("DELETE FROM vector_sync_outbox WHERE id = :id"), {"id": row["id"]})
                counts["succeeded"] += 1
