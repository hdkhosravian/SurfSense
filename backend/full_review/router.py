"""Start a review of every document, follow it, decide about its finds and take the table away."""

from __future__ import annotations

import logging
import random
import uuid
from collections import Counter, defaultdict
from collections.abc import Mapping
from datetime import date
from decimal import Decimal
from typing import Any, Literal
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import Field
from sqlalchemy import func, select, update

from access_control.workspace_guard import require_workspace_read_access, require_workspace_write_access
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRegisterRow, DocumentRow, FullReviewItemRow, FullReviewRow
from full_review.parts import split_parts
from full_review.ruled_out import ruled_out
from full_review.run import start_review_here
from full_review.summary import SAMPLE_SIZE, Item, summarise
from full_review.table_file import as_csv
from research.scope import ReadScope, resolve_scope
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from workspaces.policy import expand_descendant_folder_ids

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/full-reviews", tags=["full-reviews"])

_MAX_DOCUMENTS = 5000
_PART = 12_000


class ThresholdBody(ApiModel):
    compare: Literal[">", ">=", "<", "<="]
    value: Decimal = Field(ge=0, max_digits=28, decimal_places=8)
    unit: Literal["percent", "rial", "day"]


class ReviewScopeBody(ApiModel):
    workspace_id: str
    document_ids: list[str] = Field(default=[], max_length=_MAX_DOCUMENTS)
    folder_ids: list[str] = Field(default=[], max_length=500)
    include_global_library: bool = False
    # Replaced versions matter when the question is about the past.
    include_superseded: bool = False
    # A document is left out only when its register says that it is of another kind or time.
    kind: Literal["", "contract", "law", "regulation", "ruling", "report"] = ""
    starts_from: date | None = None
    starts_to: date | None = None


class StartReviewBody(ReviewScopeBody):
    criterion: str = Field(min_length=5, max_length=1000)
    threshold: ThresholdBody | None = None


class DecisionBody(ApiModel):
    decision: Literal["", "relevant", "not_relevant"]


def _session_factory(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool.session_factory


async def _documents(session: Any, body: ReviewScopeBody, uid: str) -> list[tuple[str, int]]:
    """The documents to read, each with the length of its text."""
    scope = await resolve_scope(
        session,
        workspace_id=validate_safe_id(body.workspace_id, "workspace_id"),
        uid=uid,
        include_global_library=body.include_global_library,
    )
    if scope.is_empty:
        raise HTTPException(status_code=422, detail="هیچ سندی در دامنه‌ی این فضای کاری انتخاب نشده است.")
    folders = [validate_safe_id(f, "folder_id") for f in body.folder_ids]
    filters = scope.filters(
        document_ids=[validate_safe_id(d, "document_id") for d in body.document_ids],
        folder_ids=list(expand_descendant_folder_ids([*scope.folders, *scope.global_folders], folders)),
        include_superseded=body.include_superseded,
    )
    rows = await session.execute(
        select(
            DocumentRow.id,
            DocumentRow.container_type,
            DocumentRow.folder_id,
            func.length(DocumentRow.raw_text),
            func.coalesce(DocumentRegisterRow.kind, ""),
            func.coalesce(DocumentRegisterRow.starts_on, DocumentRegisterRow.signed_on),
        )
        .outerjoin(DocumentRegisterRow, DocumentRegisterRow.document_id == DocumentRow.id)
        .where(*filters)
        .order_by(DocumentRow.id)
    )
    return [
        (document_id, length)
        for document_id, container, folder, length, kind, starts in rows
        if scope.readable(document_id, container, folder)
        and not ruled_out(kind, starts, wanted=body.kind, first=body.starts_from, last=body.starts_to)
    ]


async def _start(request: Request, review_id: str, uid: str) -> None:
    state = request.app.state
    if getattr(state, "arq_pool", None) is not None:
        try:
            await state.arq_pool.enqueue_job("run_full_review_job", review_id, uid)
        except Exception:
            # The worker's periodic check finds it.
            logger.warning("The queue did not take full review %s", review_id)
        return
    start_review_here(review_id=review_id, asked_by=uid, session_factory=state.db_pool.session_factory)


def _serialize(review: FullReviewRow, counts: Mapping[Item, int]) -> dict[str, Any]:
    return {
        "id": review.id,
        "workspaceId": review.workspace_id,
        "criterion": review.criterion,
        "threshold": review.threshold,
        "status": review.status,
        "error": review.error,
        "createdAt": review.created_at.isoformat() if review.created_at else None,
        "summary": summarise(counts),
    }


async def _counts(session: Any, review_ids: list[str]) -> dict[str, Counter[Item]]:
    """How many documents of each review are in each condition, counted in the database."""
    columns = (FullReviewItemRow.state, FullReviewItemRow.decision, FullReviewItemRow.sampled)
    rows = await session.execute(
        select(FullReviewItemRow.review_id, *columns, func.count())
        .where(FullReviewItemRow.review_id.in_(review_ids))
        .group_by(FullReviewItemRow.review_id, *columns)
    )
    counts: dict[str, Counter[Item]] = defaultdict(Counter)
    for review_id, state, decision, sampled, number in rows:
        counts[review_id][Item(state, decision, sampled)] = number
    return counts


async def _reply(session: Any, review: FullReviewRow) -> dict[str, Any]:
    return _serialize(review, (await _counts(session, [review.id]))[review.id])


async def _open(session: Any, review_id: str, uid: str, *, write: bool = False) -> tuple[FullReviewRow, ReadScope]:
    review = await session.get(FullReviewRow, validate_safe_id(review_id, "review_id"))
    if review is None:
        raise HTTPException(status_code=404, detail="این بررسی پیدا نشد.")
    if write:
        await require_workspace_write_access(session, review.workspace_id, uid)
    scope = await resolve_scope(session, workspace_id=review.workspace_id, uid=uid, include_global_library=True)
    return review, scope


@router.post("/estimate")
async def estimate(
    body: ReviewScopeBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """What a review would read, before anybody pays for it."""
    async with tenant_session(_session_factory(request), user.uid) as session:
        await require_workspace_write_access(session, validate_safe_id(body.workspace_id, "workspace_id"), user.uid)
        lengths = [length for _, length in await _documents(session, body, user.uid)]
    # The cut wanders to a blank line, so a part is between half and all of `_PART`.
    calls = sum(len(split_parts("x" * n)) if n < _PART * 50 else n // (_PART // 2) for n in lengths)
    return {
        "documents": len(lengths),
        "unreadable": sum(n == 0 for n in lengths),
        "characters": sum(lengths),
        "modelCalls": calls,
        "tooMany": len(lengths) > _MAX_DOCUMENTS,
    }


@router.post("", status_code=201)
async def start_review(
    body: StartReviewBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    review_id = f"review_{uuid.uuid4().hex[:16]}"
    async with tenant_session(_session_factory(request), user.uid) as session:
        ws = await require_workspace_write_access(
            session, validate_safe_id(body.workspace_id, "workspace_id"), user.uid
        )
        ids = [document_id for document_id, _ in await _documents(session, body, user.uid)]
        if not ids:
            raise HTTPException(status_code=422, detail="در این دامنه سندی نیست.")
        if len(ids) > _MAX_DOCUMENTS:
            raise HTTPException(
                status_code=422, detail=f"هر بررسی حداکثر {_MAX_DOCUMENTS} سند می‌خواند. پوشه‌ی کوچک‌تری انتخاب کنید."
            )
        review = FullReviewRow(
            id=review_id,
            owner_id=ws.owner_id,
            workspace_id=ws.id,
            asked_by=user.uid,
            criterion=sanitize_bounded_text(body.criterion, 1000),
            threshold=body.threshold.model_dump(mode="json") if body.threshold else None,
            status="running",
        )
        session.add(review)
        await session.flush()
        session.add_all(
            FullReviewItemRow(
                id=f"{review_id}_{i:05d}", review_id=review_id, owner_id=ws.owner_id, document_id=document_id
            )
            for i, document_id in enumerate(ids)
        )
        await session.flush()
        reply = _serialize(review, {Item("pending"): len(ids)})
    await _start(request, review_id, user.uid)
    return {"review": reply}


@router.get("/workspaces/{workspace_id}")
async def list_reviews(
    workspace_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        ws_id = validate_safe_id(workspace_id, "workspace_id")
        await require_workspace_read_access(session, ws_id, user.uid)
        reviews = (
            (
                await session.execute(
                    select(FullReviewRow)
                    .where(FullReviewRow.workspace_id == ws_id)
                    .order_by(FullReviewRow.created_at.desc())
                    .limit(50)
                )
            )
            .scalars()
            .all()
        )
        counts = await _counts(session, [r.id for r in reviews])
        return {"reviews": [_serialize(r, counts[r.id]) for r in reviews]}


async def _rows(
    session: Any, review_id: str, scope: ReadScope, *conditions: Any, limit: int, offset: int = 0
) -> list[dict[str, Any]]:
    """A quotation is text of its document, so a member gets only rows of documents that are open to the member."""
    rows = await session.execute(
        select(FullReviewItemRow, DocumentRow.title, DocumentRow.container_type, DocumentRow.folder_id)
        .join(DocumentRow, DocumentRow.id == FullReviewItemRow.document_id)
        .where(FullReviewItemRow.review_id == review_id, *conditions)
        .order_by(FullReviewItemRow.id)
        .limit(limit)
        .offset(offset)
    )
    return [
        {
            "id": item.id,
            "documentId": item.document_id,
            "title": title,
            "state": item.state,
            "quotes": item.quotes,
            "note": item.note,
            "decision": item.decision,
            "sampled": item.sampled,
        }
        for item, title, container, folder in rows
        if scope.readable(item.document_id, container, folder)
    ]


@router.get("/{review_id}")
async def open_review(
    review_id: str,
    request: Request,
    state: Literal["found", "uncertain", "not_found", "failed", "unreadable", "pending", "sample"] | None = None,
    offset: int = Query(default=0, ge=0),
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        review, scope = await _open(session, review_id, user.uid)
        conditions = (
            [FullReviewItemRow.sampled.is_(True)]
            if state == "sample"
            else [FullReviewItemRow.state == state]
            if state
            else []
        )
        return {
            "review": await _reply(session, review),
            "items": await _rows(session, review.id, scope, *conditions, limit=100, offset=offset),
        }


@router.get("/{review_id}/table.csv")
async def download_table(review_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)) -> Response:
    async with tenant_session(_session_factory(request), user.uid) as session:
        review, scope = await _open(session, review_id, user.uid)
        content = as_csv(await _rows(session, review.id, scope, limit=_MAX_DOCUMENTS))
    return Response(
        content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote('بررسی کامل.csv')}"},
    )


@router.patch("/{review_id}/items/{item_id}")
async def decide(
    review_id: str, item_id: str, body: DecisionBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        review, scope = await _open(session, review_id, user.uid, write=True)
        item = await session.get(FullReviewItemRow, validate_safe_id(item_id, "item_id"))
        doc = await session.get(DocumentRow, item.document_id) if item is not None else None
        if (
            item is None
            or doc is None
            or item.review_id != review.id
            or not scope.readable(doc.id, doc.container_type, doc.folder_id)
        ):
            raise HTTPException(status_code=404, detail="این ردیف پیدا نشد.")
        item.decision, item.decided_by = body.decision, user.uid
        await session.flush()
        return {"review": await _reply(session, review)}


@router.post("/{review_id}/sample")
async def draw_sample(
    review_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """Choose once which set-aside documents a person reads. A second draw after a miss would hide the miss."""
    async with tenant_session(_session_factory(request), user.uid) as session:
        review, _ = await _open(session, review_id, user.uid, write=True)
        if review.status != "finished":
            raise HTTPException(status_code=409, detail="نمونه‌گیری پس از پایان بررسی ممکن است.")
        # Two people who press the button at once must get one sample.
        await session.get(FullReviewRow, review.id, with_for_update=True)
        rows = (
            await session.execute(
                select(FullReviewItemRow.id, FullReviewItemRow.sampled).where(
                    FullReviewItemRow.review_id == review.id, FullReviewItemRow.state == "not_found"
                )
            )
        ).all()
        if rows and not any(sampled for _, sampled in rows):
            chosen = random.SystemRandom().sample([item_id for item_id, _ in rows], min(SAMPLE_SIZE, len(rows)))
            await session.execute(
                update(FullReviewItemRow).where(FullReviewItemRow.id.in_(chosen)).values(sampled=True)
            )
        return {"review": await _reply(session, review)}


@router.post("/{review_id}/stop")
async def stop_review(
    review_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        review, _ = await _open(session, review_id, user.uid, write=True)
        if review.status == "running":
            review.status = "stopped"
            await session.flush()
        return {"review": await _reply(session, review)}


@router.post("/{review_id}/resume")
async def resume_review(
    review_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """Read what is left, and try the documents again that could not be read."""
    async with tenant_session(_session_factory(request), user.uid) as session:
        review, _ = await _open(session, review_id, user.uid, write=True)
        if review.status == "running":
            raise HTTPException(status_code=409, detail="این بررسی در حال اجراست.")
        if any(item.sampled for item in (await _counts(session, [review.id]))[review.id]):
            raise HTTPException(
                status_code=409, detail="پس از نمونه‌گیری، یک بررسی تازه شروع کنید تا برآورد درست بماند."
            )
        await session.execute(
            update(FullReviewItemRow)
            .where(FullReviewItemRow.review_id == review.id, FullReviewItemRow.state == "failed")
            .values(state="pending", note="")
        )
        # The one who continues it reads it: the first person may have left the workspace.
        review.status, review.error, review.heartbeat_at, review.asked_by = "running", None, None, user.uid
        # A run that still waits for its model stops here; the next one takes a token of its own.
        review.run_token = ""
        await session.flush()
        reply = await _reply(session, review)
    await _start(request, review_id, user.uid)
    return {"review": reply}
