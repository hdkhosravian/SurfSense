"""List a user's embedding indexes, and start filling a new one."""

from __future__ import annotations

import logging
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import exists, select, update

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, EmbeddingIndexRow, UserSettingsRow, WorkspaceRow
from ingestion.index_build import LEXICAL_ONLY, start_build_here
from qdrant_store.collections import physical_collection_name, vector_space_key
from security_guard.schemas import ApiModel
from security_guard.ssrf import validate_safe_http_url
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.egress_rules import GEMINI_HOST, MODEL_CATEGORIES, load_user_egress_allowlist

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ingestion/indexes", tags=["ingestion"])


class ActivateIndexBody(ApiModel):
    # An index of the caller to fill again with its own model, so it comes alone. Without it a new one is made.
    index_id: str | None = None
    label: str = Field(default="", max_length=200)
    model_id: str = Field(default="", max_length=240)
    runner_kind: Literal["openai_compatible", "gemini", "local_lexical_fallback"] = "openai_compatible"
    base_url: str = Field(default="", max_length=1024)
    dimensions: int = Field(default=768, ge=1, le=8192)
    send_dimensions_param: bool = True
    query_prefix: str = Field(default="", max_length=500)
    document_prefix: str = Field(default="", max_length=500)
    cosine_floor: float = Field(default=0.32, ge=0, le=1)


def _serialize(row: EmbeddingIndexRow) -> dict[str, Any]:
    return {
        "id": row.id,
        "label": row.label or row.model_id,
        "modelId": row.model_id,
        "runnerKind": row.runner_kind,
        "baseUrl": row.base_url,
        "dimensions": row.dimensions,
        "sendDimensionsParam": row.send_dimensions_param,
        "queryPrefix": row.query_prefix,
        "documentPrefix": row.document_prefix,
        "cosineFloor": float(row.cosine_floor),
        "status": row.status,
        "documentsDone": row.build_done,
        "documentsTotal": row.build_total,
        "error": row.build_error,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
    }


async def _listing(session: Any, owner_id: str, default_index_id: str) -> dict[str, Any]:
    rows = (
        await session.execute(
            select(EmbeddingIndexRow)
            .where(EmbeddingIndexRow.owner_id == owner_id)
            .order_by(EmbeddingIndexRow.created_at.desc())
        )
    ).scalars().all()
    active = next((r.id for r in rows if r.status == "active"), default_index_id)
    return {"activeIndexId": active, "indexes": [_serialize(r) for r in rows]}


async def _offline_libraries(session: Any, owner_id: str) -> list[str]:
    """Names of the offline containers with documents: an external model may not read those."""
    names = list(
        (
            await session.execute(
                select(WorkspaceRow.name).where(
                    WorkspaceRow.owner_id == owner_id,
                    WorkspaceRow.air_gapped.is_(True),
                    exists().where(DocumentRow.container_id == WorkspaceRow.id),
                )
            )
        ).scalars()
    )
    settings = await session.get(UserSettingsRow, owner_id)
    library_offline = settings is None or (settings.preferences or {}).get("airGapped") is not False
    if library_offline and await session.scalar(
        select(exists().where(DocumentRow.owner_id == owner_id, DocumentRow.container_type == "global_library"))
    ):
        names.append("کتابخانه سراسری")
    return names


async def _checked_address(session: Any, owner_id: str, body: ActivateIndexBody) -> str:
    """Refuse now what would only fail after the user has waited for the build."""
    if body.runner_kind == LEXICAL_ONLY:
        return ""
    if not body.model_id.strip():
        raise HTTPException(status_code=422, detail="نام مدل نمایه‌سازی را وارد کنید.")
    gemini = body.runner_kind == "gemini"
    if not gemini and not body.base_url.strip():
        raise HTTPException(status_code=422, detail="نشانی سرور مدل نمایه‌سازی را وارد کنید.")
    checked = await validate_safe_http_url(
        f"https://{GEMINI_HOST}" if gemini else body.base_url,
        allow_loopback_only=not gemini,
        specific_allowlist_env=None if gemini else "ALLOWED_EMBEDDING_HOSTS",
        user_allowlist=await load_user_egress_allowlist(session, owner_id, MODEL_CATEGORIES),
    )
    if not checked.valid or not checked.normalized:
        raise HTTPException(status_code=400, detail=checked.error or "این نشانی مجاز نیست.")
    if gemini or not checked.is_internal:
        offline = await _offline_libraries(session, owner_id)
        if offline:
            raise HTTPException(
                status_code=409,
                detail="این مدل بیرون از شبکه شماست و این مجموعه‌ها در حالت آفلاین هستند: " + "، ".join(offline),
            )
    return "" if gemini else checked.normalized


@router.get("")
async def list_embedding_indexes(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, Any]:
    st = request.app.state
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        return await _listing(session, user.uid, st.qdrant_settings.default_index_id)


@router.post("/activate", status_code=202)
async def activate_embedding_index(
    body: ActivateIndexBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """Start embedding every document again. Search moves to the new index when the build ends."""
    st = request.app.state
    if st.qdrant is None:
        raise HTTPException(status_code=503, detail="موتور جست‌وجو در دسترس نیست.")

    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        known = None
        if body.index_id:
            if body.model_fields_set != {"index_id"}:
                raise HTTPException(status_code=422, detail="نمایه موجود با مدل خودش دوباره ساخته می‌شود؛ برای مدل دیگر نمایه تازه بسازید.")
            known = await session.get(EmbeddingIndexRow, validate_safe_id(body.index_id, "index_id"))
            if known is None or known.owner_id != user.uid:
                raise HTTPException(status_code=404, detail="این نمایه یافت نشد.")
            if known.status in {"active", "building"}:
                raise HTTPException(status_code=409, detail="این نمایه هم‌اکنون فعال یا در حال ساخت است.")
            stored = {name: getattr(known, name) for name in ActivateIndexBody.model_fields if name != "index_id"}
            body = body.model_copy(update=stored)
        base_url = await _checked_address(session, user.uid, body)

        # People with the same model share its collections. An index made before that keeps its own.
        collection_key = vector_space_key(
            runner_kind=body.runner_kind, base_url=base_url, model_id=body.model_id, dimensions=body.dimensions,
            document_prefix=body.document_prefix, send_dimensions_param=body.send_dimensions_param,
        )
        if known is not None and known.chunks_collection == physical_collection_name("chunks", known.id, known.dimensions):
            collection_key = known.id
        index_id = body.index_id
        if index_id is None:
            # One index for each model: a second one would put every document into the shared collection twice.
            index_id = await session.scalar(
                select(EmbeddingIndexRow.id).where(
                    EmbeddingIndexRow.owner_id == user.uid,
                    EmbeddingIndexRow.chunks_collection == physical_collection_name("chunks", collection_key, body.dimensions),
                )
            )
    index_id = index_id or f"idx_{uuid.uuid4().hex[:16]}"
    collections = await st.qdrant.ensure_index_collections(
        collection_key=collection_key, dimensions=body.dimensions, bind_active_aliases=False
    )
    values = {
        "label": sanitize_bounded_text(body.label, 200),
        "model_id": body.model_id.strip() or "bm25",
        "runner_kind": body.runner_kind,
        "base_url": base_url,
        "dimensions": body.dimensions,
        "send_dimensions_param": body.send_dimensions_param,
        "query_prefix": body.query_prefix,
        "document_prefix": body.document_prefix,
        "cosine_floor": body.cosine_floor,
        "chunks_collection": collections["chunks"],
        "sections_collection": collections["sections"],
        "tables_collection": collections["tables"],
        "status": "building",
        "build_done": 0,
        "build_total": 0,
        "build_error": None,
        "build_heartbeat_at": None,
    }
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        # One build at a time: the newest choice wins.
        await session.execute(
            update(EmbeddingIndexRow)
            .where(EmbeddingIndexRow.owner_id == user.uid, EmbeddingIndexRow.status == "building")
            .values(status="inactive")
        )
        row = await session.get(EmbeddingIndexRow, index_id, populate_existing=True)
        if row is None:
            session.add(EmbeddingIndexRow(id=index_id, owner_id=user.uid, **values))
        elif row.status == "active":
            raise HTTPException(status_code=409, detail="این نمایه هم‌اکنون فعال یا در حال ساخت است.")
        else:
            for name, value in values.items():
                setattr(row, name, value)
        await session.flush()
        listing = await _listing(session, user.uid, st.qdrant_settings.default_index_id)

    if getattr(st, "arq_pool", None) is not None:
        try:
            await st.arq_pool.enqueue_job("run_index_build_job", index_id, user.uid)
        except Exception as exc:
            # The build is recorded, and the worker looks for unstarted builds every minute.
            logger.warning("Index build %s could not be queued: %s", index_id, type(exc).__name__)
    else:
        start_build_here(
            index_id=index_id,
            owner_id=user.uid,
            session_factory=st.db_pool.session_factory,
            qdrant=st.qdrant,
            redis_client=st.redis_client,
        )
    return {"indexId": index_id, **listing}
