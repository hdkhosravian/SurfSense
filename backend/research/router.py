"""Research query (JSON + live SSE streaming) and persisted research_threads endpoints."""

from __future__ import annotations

import asyncio
import json
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import Field
from sqlalchemy import select

from access_control.workspace_guard import (
    require_workspace_read_access,
    require_workspace_write_access,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import ResearchThreadRow
from research.orchestrator import execute_research_pipeline
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

router = APIRouter(prefix="/research", tags=["research"])

_STAGE_LABELS: dict[str, str] = {
    "planned": "تحلیل پرسش و دامنه امنیتی",
    "recalling": "جست‌وجوی ترکیبی ۳-لایه Qdrant",
    "scoring": "امتیازدهی ترکیبی و دروازه مستندسازی",
    "hydrating": "بازیابی بافت مجاور، جداول و محاسبات دقیق",
    "synthesizing": "تولید پاسخ مستند و ممیزی عددی",
}


class ResearchQueryBody(ApiModel):
    workspace_id: str
    thread_id: str | None = None
    query: str = Field(min_length=1, max_length=4000)
    mode: str = "deep_research"
    mentioned_doc_ids: list[str] = Field(default_factory=list)
    mentioned_folder_ids: list[str] = Field(default_factory=list)
    include_global_library: bool = True
    rag_config: dict[str, Any] = Field(default_factory=dict)
    air_gapped: bool | None = None
    history: list[dict[str, str]] = Field(default_factory=list)


class ThreadUpsertBody(ApiModel):
    id: str | None = None
    workspace_id: str
    title: str = "پژوهش جدید"
    messages: list[dict[str, Any]] = Field(default_factory=list)
    encrypted_payload: dict[str, Any] | None = None


def _state(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    return request.app.state


async def _append_thread_exchange(
    session_factory: Any,
    caller_uid: str,
    thread_id: str | None,
    query: str,
    result: dict[str, Any],
) -> None:
    if not thread_id:
        return
    tid = validate_safe_id(thread_id, "thread_id")
    async with tenant_session(session_factory, caller_uid) as session:
        thread = await session.get(ResearchThreadRow, tid)
        if thread is not None:
            try:
                await require_workspace_write_access(session, thread.workspace_id, caller_uid)
            except HTTPException:
                return
            msgs = list(thread.messages or [])
            msgs.append({"role": "user", "content": query})
            msgs.append(
                {
                    "role": "assistant",
                    "content": result["content"],
                    "citations": result["citations"],
                    "numericAudit": result.get("numericAudit"),
                }
            )
            thread.messages = msgs


@router.post("/query")
async def post_research_query(
    body: ResearchQueryBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    st = _state(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    result = await execute_research_pipeline(
        owner_id=user.uid,
        workspace_id=ws_id,
        query=sanitize_bounded_text(body.query, 4000),
        mode=body.mode,
        mentioned_doc_ids=[validate_safe_id(d, "doc_id") for d in body.mentioned_doc_ids[:50]],
        mentioned_folder_ids=[validate_safe_id(f, "folder_id") for f in body.mentioned_folder_ids[:50]],
        include_global_library=body.include_global_library,
        rag_config=body.rag_config,
        air_gapped=body.air_gapped,
        history=body.history[-10:],
        session_factory=st.db_pool.session_factory,
        qdrant=st.qdrant,
        redis_client=st.redis_client,
    )
    await _append_thread_exchange(
        st.db_pool.session_factory, user.uid, body.thread_id, body.query, result
    )
    return result


@router.post("/stream")
async def stream_research_query(
    body: ResearchQueryBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> StreamingResponse:
    """Stream real pipeline stage progress over SSE, persist thread messages, and emit event: error on failure."""
    st = _state(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    clean_query = sanitize_bounded_text(body.query, 4000)
    clean_docs = [validate_safe_id(d, "doc_id") for d in body.mentioned_doc_ids[:50]]
    clean_folders = [validate_safe_id(f, "folder_id") for f in body.mentioned_folder_ids[:50]]

    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        await require_workspace_read_access(session, ws_id, user.uid)

    async def _events():
        queue: asyncio.Queue[tuple[str, dict[str, Any]]] = asyncio.Queue()

        async def _on_stage(stage: str, detail: dict[str, Any]) -> None:
            await queue.put(
                (
                    "stage",
                    {
                        "stage": stage,
                        "label": _STAGE_LABELS.get(stage, stage),
                        **detail,
                    },
                )
            )

        async def _run_pipeline() -> None:
            try:
                result = await execute_research_pipeline(
                    owner_id=user.uid,
                    workspace_id=ws_id,
                    query=clean_query,
                    mode=body.mode,
                    mentioned_doc_ids=clean_docs,
                    mentioned_folder_ids=clean_folders,
                    include_global_library=body.include_global_library,
                    rag_config=body.rag_config,
                    air_gapped=body.air_gapped,
                    history=body.history[-10:],
                    session_factory=st.db_pool.session_factory,
                    qdrant=st.qdrant,
                    redis_client=st.redis_client,
                    on_stage=_on_stage,
                )
                await _append_thread_exchange(
                    st.db_pool.session_factory, user.uid, body.thread_id, body.query, result
                )
                await queue.put(("result", result))
            except Exception as exc:
                await queue.put(("error", {"error": str(exc)[:600]}))
            finally:
                await queue.put(("done", {}))

        task = asyncio.create_task(_run_pipeline())
        try:
            while True:
                event_name, payload = await queue.get()
                yield f"event: {event_name}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"
                if event_name == "done":
                    break
        finally:
            if not task.done():
                task.cancel()

    return StreamingResponse(
        _events(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/threads/{workspace_id}")
async def list_threads(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    st = _state(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        await require_workspace_read_access(session, ws_id, user.uid)
        rows = (
            await session.execute(
                select(ResearchThreadRow)
                .where(ResearchThreadRow.workspace_id == ws_id)
                .order_by(ResearchThreadRow.updated_at.desc())
            )
        ).scalars().all()
        return {
            "threads": [
                {
                    "id": t.id,
                    "workspaceId": t.workspace_id,
                    "title": t.title,
                    "messages": t.messages,
                    "encryptedPayload": t.encrypted_payload,
                    "updatedAt": t.updated_at.isoformat() if t.updated_at else None,
                }
                for t in rows
            ]
        }


@router.put("/threads")
async def upsert_thread(
    body: ThreadUpsertBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    st = _state(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    tid = validate_safe_id(body.id, "thread_id") if body.id else f"thr_{uuid.uuid4().hex[:14]}"
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        ws = await require_workspace_write_access(session, ws_id, user.uid)
        row = await session.get(ResearchThreadRow, tid)
        if row is None:
            row = ResearchThreadRow(
                id=tid,
                owner_id=ws.owner_id,
                workspace_id=ws_id,
                title=sanitize_bounded_text(body.title, 320),
                messages=body.messages,
                encrypted_payload=body.encrypted_payload,
            )
            session.add(row)
        else:
            if row.workspace_id != ws_id:
                raise HTTPException(status_code=403, detail="Thread does not belong to the specified workspace.")
            row.title = sanitize_bounded_text(body.title, 320)
            row.messages = body.messages
            row.encrypted_payload = body.encrypted_payload
        await session.flush()
        return {"thread": {"id": row.id, "workspaceId": row.workspace_id, "title": row.title}}


@router.delete("/threads/{thread_id}")
async def delete_thread(
    thread_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Delete a persisted research thread after enforcing workspace write access."""
    st = _state(request)
    tid = validate_safe_id(thread_id, "thread_id")
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        row = await session.get(ResearchThreadRow, tid)
        if row is None:
            raise HTTPException(status_code=404, detail="رشته پژوهش یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        await session.delete(row)
        return {"deleted": True, "id": tid}
