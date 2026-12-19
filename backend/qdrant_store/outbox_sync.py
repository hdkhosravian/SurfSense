"""Transactional outbox processor guaranteeing ACID PostgreSQL-to-Qdrant vector parity without holding DB locks across network I/O."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from db.rls import worker_session
from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS

_KNOWN_OPERATIONS = frozenset(
    {
        "delete_document",
        "patch_metadata",
        "purge_container",
        "upsert_tier_points",
        "swap_aliases",
    }
)


async def _execute_outbox_op(
    qdrant: QdrantVectorStore,
    *,
    owner_id: str,
    op_name: str,
    entity_id: str,
    payload: dict[str, Any],
) -> None:
    if op_name not in _KNOWN_OPERATIONS:
        raise ValueError(f"Unsupported vector_sync_outbox operation: {op_name!r}")

    raw_cols = payload.get("collections")
    target_cols = tuple(str(c) for c in raw_cols if c) if isinstance(raw_cols, list) and raw_cols else None

    if op_name == "delete_document":
        await qdrant.delete_document_points(
            owner_id=owner_id,
            document_id=entity_id,
            collections=target_cols,
        )
    elif op_name == "patch_metadata":
        await qdrant.patch_document_payload(
            owner_id=owner_id,
            document_id=entity_id,
            payload_patch=dict(payload.get("patch") or {}),
            collections=target_cols,
        )
    elif op_name == "purge_container":
        await qdrant.purge_container_points(
            owner_id=owner_id,
            container_type=str(payload.get("container_type", "workspace")),
            container_id=entity_id,
            collections=target_cols,
        )
    elif op_name == "upsert_tier_points":
        tier_map = {
            "chunks": CHUNKS_ALIAS,
            "sections": SECTIONS_ALIAS,
            "tables": TABLES_ALIAS,
        }
        target_col = str(payload.get("collection") or "").strip()
        if not target_col:
            target_col = tier_map.get(str(payload.get("tier", "chunks")), CHUNKS_ALIAS)
        await qdrant.upsert_tier_points(
            collection_or_alias=target_col,
            points=list(payload.get("points") or []),
        )
    elif op_name == "swap_aliases":
        await qdrant.swap_active_aliases(
            embedding_index_id=str(payload["embedding_index_id"]),
            dimensions=int(payload["dimensions"]),
        )


async def drain_vector_outbox(
    session_factory_or_session: Any,
    qdrant: QdrantVectorStore,
    *,
    batch_size: int = 50,
) -> dict[str, int]:
    """Claim pending outbox entries in a short transaction, execute Qdrant I/O outside DB locks, then persist results."""
    from sqlalchemy import text

    now = datetime.now(timezone.utc)
    stale_cutoff = now - timedelta(minutes=5)

    # Support being called with either a session_factory (preferred, lock-free during Qdrant I/O)
    # or an already-open session (legacy callers/tests).
    is_factory = callable(session_factory_or_session) and not hasattr(session_factory_or_session, "execute")

    if is_factory:
        async with worker_session(session_factory_or_session) as claim_session:
            # Recover any crashed worker claims older than 5 minutes.
            await claim_session.execute(
                text(
                    """
                    UPDATE vector_sync_outbox
                    SET status = 'pending'
                    WHERE status = 'processing' AND processed_at IS NOT NULL AND processed_at < :stale_cutoff
                    """
                ),
                {"stale_cutoff": stale_cutoff},
            )
            claimed = (
                await claim_session.execute(
                    text(
                        """
                        WITH batch AS (
                            SELECT id
                            FROM vector_sync_outbox
                            WHERE status = 'pending' AND attempts < 5
                            ORDER BY id ASC
                            LIMIT :batch_size
                            FOR UPDATE SKIP LOCKED
                        )
                        UPDATE vector_sync_outbox o
                        SET status = 'processing', processed_at = :now
                        FROM batch
                        WHERE o.id = batch.id
                        RETURNING o.id, o.owner_id, o.operation, o.entity_id, o.payload_json
                        """
                    ),
                    {"batch_size": batch_size, "now": now},
                )
            ).mappings().all()
            rows = [dict(r) for r in claimed]
    else:
        session = session_factory_or_session
        claimed = (
            await session.execute(
                text(
                    """
                    SELECT id, owner_id, operation, entity_id, payload_json
                    FROM vector_sync_outbox
                    WHERE status = 'pending' AND attempts < 5
                    ORDER BY id ASC
                    LIMIT :batch_size
                    FOR UPDATE SKIP LOCKED
                    """
                ),
                {"batch_size": batch_size},
            )
        ).mappings().all()
        rows = [dict(r) for r in claimed]

    if not rows:
        return {"succeeded": 0, "failed": 0}

    results: list[tuple[int, bool, str | None]] = []
    for row in rows:
        entry_id = int(row["id"])
        owner_id = str(row["owner_id"])
        op_name = str(row["operation"])
        entity_id = str(row["entity_id"])
        payload = dict(row["payload_json"] or {})
        try:
            await _execute_outbox_op(
                qdrant,
                owner_id=owner_id,
                op_name=op_name,
                entity_id=entity_id,
                payload=payload,
            )
            results.append((entry_id, True, None))
        except Exception as exc:
            results.append((entry_id, False, str(exc)[:1000]))

    done_at = datetime.now(timezone.utc)
    succeeded = 0
    failed = 0

    async def _apply_results(target_session: Any) -> None:
        nonlocal succeeded, failed
        for entry_id, ok, err in results:
            if ok:
                await target_session.execute(
                    text(
                        "UPDATE vector_sync_outbox SET status = 'done', processed_at = :now, last_error = NULL WHERE id = :id"
                    ),
                    {"now": done_at, "id": entry_id},
                )
                succeeded += 1
            else:
                await target_session.execute(
                    text(
                        """
                        UPDATE vector_sync_outbox
                        SET attempts = attempts + 1,
                            status = CASE WHEN attempts + 1 >= 5 THEN 'failed' ELSE 'pending' END,
                            last_error = :err,
                            processed_at = NULL
                        WHERE id = :id
                        """
                    ),
                    {"err": err or "unknown error", "id": entry_id},
                )
                failed += 1

    if is_factory:
        async with worker_session(session_factory_or_session) as update_session:
            await _apply_results(update_session)
    else:
        await _apply_results(session_factory_or_session)
        await session_factory_or_session.commit()

    return {"succeeded": succeeded, "failed": failed}
