"""Writes one document's points to Qdrant, in turn with the queued changes to the same document."""

from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import and_, delete, or_, select, update

from db.rls import tenant_session
from db.schema import VectorSyncOutboxRow
from qdrant_store.client import QdrantVectorStore
from qdrant_store.outbox_sync import execute_outbox_op
from qdrant_store.protocol import serialize_points_for_outbox

logger = logging.getLogger(__name__)

# One queue row must stay far below the size limit of a JSONB value.
_POINTS_PER_ROW = 64


@dataclass(frozen=True, slots=True)
class ReservedWrite:
    row_id: int
    operation: str
    payload: dict[str, Any]


async def reserve_document_write(
    session: Any,
    *,
    owner_id: str,
    document_id: str,
    container_id: str,
    points_by_collection: dict[str, list[dict[str, Any]]],
    purge: bool,
) -> list[ReservedWrite]:
    """Take the document's place in the queue, in the transaction that stores its new content."""
    # The new points are built from the current row, so what is queued for the old ones is out of date.
    await session.execute(
        delete(VectorSyncOutboxRow).where(
            VectorSyncOutboxRow.owner_id == owner_id,
            VectorSyncOutboxRow.entity_id == document_id,
            VectorSyncOutboxRow.status == "pending",
            VectorSyncOutboxRow.operation.in_(("upsert_tier_points", "patch_metadata")),
        )
    )
    steps: list[tuple[str, dict[str, Any]]] = []
    if purge:
        steps.append(("delete_document", {"collections": list(points_by_collection)}))
    for collection, points in points_by_collection.items():
        for start in range(0, len(points), _POINTS_PER_ROW):
            batch = points[start : start + _POINTS_PER_ROW]
            steps.append(
                ("upsert_tier_points", {"container_id": container_id, "collection": collection, "points": batch})
            )
    reserved: list[ReservedWrite] = []
    for operation, payload in steps:
        row = VectorSyncOutboxRow(owner_id=owner_id, operation=operation, entity_id=document_id, status="reserved")
        session.add(row)
        await session.flush()  # one at a time, so the ids follow the order of the steps
        reserved.append(ReservedWrite(row.id, operation, payload))
    return reserved


async def _must_wait(session: Any, writes: list[ReservedWrite], owner_id: str, document_id: str, container_id: str) -> bool:
    row = VectorSyncOutboxRow
    earlier = select(row.id).where(
        row.owner_id == owner_id,
        row.id < writes[0].row_id,
        row.status.in_(("pending", "processing", "reserved")),
        or_(row.entity_id == document_id, and_(row.operation == "purge_container", row.entity_id == container_id)),
    )
    return (await session.execute(earlier.limit(1))).first() is not None


async def write_reserved_points(
    session_factory: Any,
    qdrant: QdrantVectorStore,
    writes: list[ReservedWrite],
    *,
    owner_id: str,
    document_id: str,
    container_id: str,
) -> bool:
    """Write the points now and return True, or leave them to the queue and return False."""
    if not writes:
        return True
    ids = [w.row_id for w in writes]
    stopped: BaseException | None = None
    try:
        async with tenant_session(session_factory, owner_id) as session:
            waits = await _must_wait(session, writes, owner_id, document_id, container_id)
        if not waits:
            for w in writes:
                await execute_outbox_op(
                    qdrant, owner_id=owner_id, operation=w.operation, entity_id=document_id, payload=w.payload
                )
            async with tenant_session(session_factory, owner_id) as session:
                await session.execute(delete(VectorSyncOutboxRow).where(VectorSyncOutboxRow.id.in_(ids)))
            return True
        reason = "An earlier change to this document is still waiting."
    except (Exception, asyncio.CancelledError) as exc:
        reason = str(exc)[:1000] or type(exc).__name__
        stopped = exc if isinstance(exc, asyncio.CancelledError) else None

    logger.warning("Points of document %s go through the queue: %s", document_id, reason)
    async with tenant_session(session_factory, owner_id) as session:
        for w in writes:
            payload = dict(w.payload)
            if "points" in payload:
                payload["points"] = serialize_points_for_outbox(payload["points"])
            await session.execute(
                update(VectorSyncOutboxRow)
                .where(VectorSyncOutboxRow.id == w.row_id)
                .values(
                    status="pending",
                    payload_json=payload,
                    last_error=reason,
                    next_attempt_at=datetime.now(timezone.utc),
                )
            )
    if stopped is not None:
        raise stopped
    return False
