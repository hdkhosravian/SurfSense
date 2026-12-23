"""Fills a new embedding index in the background and switches to it only when nothing is missing.

Search keeps using the old index until the switch. A build that dies is started again by the worker,
and the embedding cache makes the second run cheap.
"""

from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import func, or_, select, text, update

from db.rls import tenant_session, worker_session
from db.schema import (
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    EmbeddingIndexRow,
    ExtractedTableRow,
    IngestionJobRow,
    UserSettingsRow,
    VectorSyncOutboxRow,
    WorkspaceRow,
)
from ingestion.embedding_texts import (
    chunk_content_text,
    chunk_context_text,
    chunk_meta_text,
    section_summary_text,
    table_card_text,
)
from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from qdrant_store.point_id import deterministic_point_id
from rag_core.embedder import embed_texts
from settings_store.egress_rules import MODEL_CATEGORIES, load_user_egress_allowlist
from settings_store.model_resolution import load_active_index

logger = logging.getLogger(__name__)

LEXICAL_ONLY = "local_lexical_fallback"
_SPARSE_VECTOR = {"chunks": "sparse_lexical", "sections": "sparse_section", "tables": "sparse_schema"}
_TEXTS_PER_STEP = 256
_RETRY_PAUSES = (3, 15)
# Longer than one model call may take, so only a dead build looks silent.
_SILENT_AFTER = timedelta(minutes=10)
# A job that has said nothing for this long will not finish, and must not hold back the switch.
_JOB_GIVEN_UP_AFTER = timedelta(hours=1)
_LIVE_OUTBOX = ("pending", "processing", "reserved")


class BuildStopped(Exception):
    """Someone else owns this build now, or the user chose another index."""


@dataclass(frozen=True, slots=True)
class _Document:
    id: str
    container_type: str
    container_id: str
    changed_at: datetime


def point_texts(tier: str, payload: dict[str, Any], stored: dict[str, Any]) -> dict[str, str]:
    """What each dense vector of a point is made from. `stored` is its PostgreSQL row, which is never shortened."""
    heading = str(payload.get("heading_path") or "")
    if tier == "chunks":
        llm_context = str(stored.get("llm_context") or payload.get("llm_context") or "")
        body = str(stored.get("text") or payload.get("text_preview") or "")
        meta = chunk_meta_text(
            payload.get("domains") or [], payload.get("entity_names") or [], payload.get("formula_symbols") or []
        )
        return {
            "dense_content": chunk_content_text(
                folder_path=str(payload.get("folder_path") or ""),
                heading_path=heading,
                llm_context=llm_context,
                text=body,
            ),
            "dense_context": chunk_context_text(
                heading_path=heading, llm_context=llm_context, meta_text=meta, text=body
            ),
        }
    if tier == "sections":
        return {"dense_summary": section_summary_text(heading, str(stored.get("summary") or payload.get("summary") or ""))}
    return {
        "dense_table_card": table_card_text(
            sheet_name=str(payload.get("sheet_name") or ""),
            purpose=str(stored.get("purpose") or ""),
            scale=str(stored.get("unit_hint") or ""),
            currency=str(stored.get("currency_hint") or ""),
            headers=[str(h) for h in payload.get("headers") or []],
        )
    }


async def _documents_to_copy(session: Any, owner_id: str, copied: dict[str, datetime]) -> list[_Document]:
    last_job = (
        select(func.max(IngestionJobRow.updated_at))
        .where(IngestionJobRow.document_id == DocumentRow.id)
        .correlate(DocumentRow)
        .scalar_subquery()
    )
    rows = await session.execute(
        select(
            DocumentRow.id,
            DocumentRow.container_type,
            DocumentRow.container_id,
            func.greatest(DocumentRow.updated_at, last_job),
        )
        .where(DocumentRow.owner_id == owner_id)
        .order_by(DocumentRow.id)
    )
    return [doc for doc in (_Document(*row) for row in rows) if copied.get(doc.id) != doc.changed_at]


async def _work_in_flight(session: Any, owner_id: str) -> bool:
    """Uploads and queued index changes still aim at the old index."""
    recent = datetime.now(timezone.utc) - _JOB_GIVEN_UP_AFTER
    job = await session.scalar(
        select(IngestionJobRow.id)
        .where(
            IngestionJobRow.owner_id == owner_id,
            IngestionJobRow.status.in_(("queued", "running")),
            IngestionJobRow.updated_at > recent,
        )
        .limit(1)
    )
    change = await session.scalar(
        select(VectorSyncOutboxRow.id)
        .where(VectorSyncOutboxRow.owner_id == owner_id, VectorSyncOutboxRow.status.in_(_LIVE_OUTBOX))
        .limit(1)
    )
    return job is not None or change is not None


class _IndexBuild:
    def __init__(
        self, index: EmbeddingIndexRow, *, session_factory: Any, qdrant: QdrantVectorStore, redis_client: Any | None
    ) -> None:
        self.index = index
        self.owner_id = index.owner_id
        self.session_factory = session_factory
        self.qdrant = qdrant
        self.redis_client = redis_client
        self.copied: dict[str, datetime] = {}
        self.target = {
            "chunks": index.chunks_collection,
            "sections": index.sections_collection,
            "tables": index.tables_collection,
        }

    async def _progress(self, total: int | None = None) -> None:
        values: dict[str, Any] = {"build_done": len(self.copied), "build_heartbeat_at": func.now()}
        if total is not None:
            values["build_total"] = total
        async with tenant_session(self.session_factory, self.owner_id) as session:
            still_ours = await session.scalar(
                update(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.id == self.index.id, EmbeddingIndexRow.status == "building")
                .values(**values)
                .returning(EmbeddingIndexRow.id)
            )
        if still_ours is None:
            raise BuildStopped

    async def _sources(self, session: Any) -> list[dict[str, str]]:
        """The active index first. Older ones follow, because a document may exist only there."""
        active = await load_active_index(session, self.owner_id)
        rows = (
            await session.execute(
                select(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.owner_id == self.owner_id, EmbeddingIndexRow.id != self.index.id)
                .order_by(EmbeddingIndexRow.created_at.desc())
            )
        ).scalars()
        ordered = ([active] if active is not None else []) + [r for r in rows if active is None or r.id != active.id]
        known = [
            {"chunks": r.chunks_collection, "sections": r.sections_collection, "tables": r.tables_collection}
            for r in ordered
        ]
        default = {"chunks": CHUNKS_ALIAS, "sections": SECTIONS_ALIAS, "tables": TABLES_ALIAS}
        ordered_sets = [*known, default] if active is not None else [default, *known]
        # This index may have been in use before, and then it can hold the only copy.
        return [*ordered_sets, self.target]

    async def _stored_rows(self, session: Any, document_id: str) -> dict[str, dict[str, dict[str, Any]]]:
        chunks = await session.execute(
            select(DocumentChunkRow.id, DocumentChunkRow.text, DocumentChunkRow.llm_context).where(
                DocumentChunkRow.document_id == document_id
            )
        )
        sections = await session.execute(
            select(DocumentSectionRow.id, DocumentSectionRow.schema_json["sectionSummary"].astext).where(
                DocumentSectionRow.document_id == document_id
            )
        )
        tables = await session.execute(
            select(
                ExtractedTableRow.id,
                ExtractedTableRow.table_purpose,
                ExtractedTableRow.unit_hint,
                ExtractedTableRow.currency_hint,
            ).where(ExtractedTableRow.document_id == document_id)
        )
        return {
            "chunks": {i: {"text": t, "llm_context": c} for i, t, c in chunks},
            "sections": {i: {"summary": s} for i, s in sections},
            "tables": {i: {"purpose": p, "unit_hint": u, "currency_hint": c} for i, p, u, c in tables},
        }

    async def _air_gapped(self, session: Any, doc: _Document) -> bool:
        if doc.container_type == "workspace":
            return await session.scalar(select(WorkspaceRow.air_gapped).where(WorkspaceRow.id == doc.container_id)) is not False
        settings = await session.get(UserSettingsRow, self.owner_id)
        return settings is None or (settings.preferences or {}).get("airGapped") is not False

    async def _embed(self, texts: list[str], air_gapped: bool, allowlist: set[str] | None) -> list[list[float]]:
        vectors: list[list[float]] = []
        for start in range(0, len(texts), _TEXTS_PER_STEP):
            vectors += await embed_texts(
                texts=texts[start : start + _TEXTS_PER_STEP],
                runner_kind=self.index.runner_kind,
                base_url=self.index.base_url,
                model_id=self.index.model_id,
                dimensions=self.index.dimensions,
                send_dimensions_param=self.index.send_dimensions_param,
                prefix=self.index.document_prefix,
                air_gapped=air_gapped,
                redis_client=self.redis_client,
                user_allowlist=allowlist,
            )
            await self._progress()
        return vectors

    async def _copy(self, doc: _Document) -> None:
        async with tenant_session(self.session_factory, self.owner_id) as session:
            sources = await self._sources(session)
            stored = await self._stored_rows(session, doc.id)
            air_gapped = await self._air_gapped(session, doc)
            allowlist = await load_user_egress_allowlist(session, self.owner_id, MODEL_CATEGORIES)

        found: dict[str, list[tuple[dict[str, Any], Any]]] = {}
        for source in sources:
            for tier, collection in source.items():
                found[tier] = await self.qdrant.read_document_points(
                    collection=collection, owner_id=self.owner_id, document_id=doc.id, sparse_vector=_SPARSE_VECTOR[tier]
                )
            if any(found.values()):
                break

        points: dict[str, list[dict[str, Any]]] = {}
        for tier, old_points in found.items():
            texts = [point_texts(tier, payload, stored[tier].get(payload.get("entity_id"), {})) for payload, _ in old_points]
            dense: dict[str, list[list[float]]] = {}
            if self.index.runner_kind != LEXICAL_ONLY and texts:
                for name in texts[0]:
                    dense[name] = await self._embed([t[name] for t in texts], air_gapped, allowlist)
            points[tier] = [
                {
                    "id": deterministic_point_id(
                        owner_id=self.owner_id,
                        container_type=str(payload.get("container_type")),
                        container_id=str(payload.get("container_id")),
                        tier=tier,
                        entity_id=str(payload.get("entity_id")),
                        embedding_index_id=self.index.id,
                    ),
                    "vectors": {name: vecs[i] for name, vecs in dense.items()}
                    | ({_SPARSE_VECTOR[tier]: sparse} if sparse is not None else {}),
                    "payload": {**payload, "embedding_index_id": self.index.id},
                }
                for i, (payload, sparse) in enumerate(old_points)
            ]

        await self.qdrant.delete_document_points(
            owner_id=self.owner_id, document_id=doc.id, collections=tuple(self.target.values())
        )
        for tier, tier_points in points.items():
            await self.qdrant.upsert_tier_points(collection_or_alias=self.target[tier], points=tier_points)

    async def _copy_patiently(self, doc: _Document) -> None:
        """A model or Qdrant that is slow for a moment must not end a build that may already have run for hours."""
        for pause in _RETRY_PAUSES:
            try:
                return await self._copy(doc)
            except BuildStopped:
                raise
            except Exception as exc:
                logger.warning("Index build %s tries document %s again: %s", self.index.id, doc.id, exc)
                await asyncio.sleep(pause)
                await self._progress()
        await self._copy(doc)

    async def _try_switch(self) -> bool:
        async with tenant_session(self.session_factory, self.owner_id) as session:
            # New uploads read the active index under the shared form of this lock.
            await session.execute(
                text("SELECT pg_advisory_xact_lock(hashtext(:key))"), {"key": f"index:{self.owner_id}"}
            )
            if await _work_in_flight(session, self.owner_id) or await _documents_to_copy(
                session, self.owner_id, self.copied
            ):
                return False
            switched = await session.scalar(
                update(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.id == self.index.id, EmbeddingIndexRow.status == "building")
                .values(status="active", build_error=None, build_done=len(self.copied), build_total=len(self.copied))
                .returning(EmbeddingIndexRow.id)
            )
            if switched is None:
                raise BuildStopped
            await session.execute(
                update(EmbeddingIndexRow)
                .where(
                    EmbeddingIndexRow.owner_id == self.owner_id,
                    EmbeddingIndexRow.id != self.index.id,
                    EmbeddingIndexRow.status == "active",
                )
                .values(status="inactive")
            )
            return True

    async def run(self) -> None:
        while True:
            async with tenant_session(self.session_factory, self.owner_id) as session:
                todo = await _documents_to_copy(session, self.owner_id, self.copied)
            await self._progress(total=len(self.copied) + sum(doc.id not in self.copied for doc in todo))
            for doc in todo:
                await self._copy_patiently(doc)
                self.copied[doc.id] = doc.changed_at
                await self._progress()
            if not todo:
                if await self._try_switch():
                    return
                await asyncio.sleep(2)


def failure_text(exc: Exception) -> str:
    """Our own errors are written for the person. Those of a driver are not."""
    if isinstance(exc, (RuntimeError, ValueError)) and str(exc):
        return str(exc)[:1000]
    return f"موتور جست‌وجو یا مدل پاسخ نداد ({type(exc).__name__}). دوباره تلاش کنید."


async def _claim(session: Any, index_id: str) -> EmbeddingIndexRow | None:
    silent = datetime.now(timezone.utc) - _SILENT_AFTER
    claimed = await session.scalar(
        update(EmbeddingIndexRow)
        .where(
            EmbeddingIndexRow.id == index_id,
            EmbeddingIndexRow.status == "building",
            or_(EmbeddingIndexRow.build_heartbeat_at.is_(None), EmbeddingIndexRow.build_heartbeat_at < silent),
        )
        .values(build_heartbeat_at=func.now())
        .returning(EmbeddingIndexRow.id)
    )
    return await session.get(EmbeddingIndexRow, claimed, populate_existing=True) if claimed else None


async def build_index(
    *, index_id: str, owner_id: str, session_factory: Any, qdrant: QdrantVectorStore, redis_client: Any | None
) -> str:
    """Run one build to its end and return the state it reached."""
    async with tenant_session(session_factory, owner_id) as session:
        index = await _claim(session, index_id)
    if index is None:
        return "skipped"
    try:
        await _IndexBuild(index, session_factory=session_factory, qdrant=qdrant, redis_client=redis_client).run()
        return "active"
    except BuildStopped:
        return "stopped"
    except Exception as exc:
        logger.warning("Index build %s failed: %s", index_id, exc)
        async with tenant_session(session_factory, owner_id) as session:
            await session.execute(
                update(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.id == index_id, EmbeddingIndexRow.status == "building")
                .values(status="failed", build_error=failure_text(exc))
            )
        return "failed"


# asyncio keeps only a weak reference to a task, so a build would be collected halfway.
_builds_here: set[asyncio.Task[str]] = set()


def start_build_here(**build: Any) -> None:
    """Build as a task of this process: the worker, or the API when there is no Redis."""
    task = asyncio.create_task(build_index(**build))
    _builds_here.add(task)
    task.add_done_callback(_builds_here.discard)


async def stop_builds_here() -> None:
    """End the builds before their connections close. Another process continues them once they are silent."""
    builds = list(_builds_here)
    for task in builds:
        task.cancel()
    await asyncio.gather(*builds, return_exceptions=True)
    _builds_here.difference_update(builds)


async def builds_without_a_worker(session_factory: Any) -> list[tuple[str, str]]:
    """Builds that nobody is running: just requested and lost, or stopped halfway by a restart."""
    async with worker_session(session_factory) as session:
        silent = datetime.now(timezone.utc) - _SILENT_AFTER
        rows = await session.execute(
            select(EmbeddingIndexRow.id, EmbeddingIndexRow.owner_id).where(
                EmbeddingIndexRow.status == "building",
                or_(EmbeddingIndexRow.build_heartbeat_at.is_(None), EmbeddingIndexRow.build_heartbeat_at < silent),
            )
        )
        return [(row_id, owner_id) for row_id, owner_id in rows]
