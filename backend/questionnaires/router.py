"""Answer a checklist from the documents of a workspace, one row for each question."""

from __future__ import annotations

import asyncio
import logging
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

from access_control.workspace_guard import require_workspace_read_access, require_workspace_write_access
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import QuestionnaireRowModel
from domain_profiles.router import load_workspace_prompt_context
from questionnaires.verdict import NEEDS_REVIEW, read_verdict
from research.orchestrator import execute_research_pipeline
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/questionnaires", tags=["questionnaires"])

_DEFAULT_SECURITY_QUESTIONS: tuple[tuple[str, str], ...] = (
    ("رمزنگاری", "آیا داده‌های حساس در حالت سکون و انتقال با رمزنگاری استاندارد محافظت می‌شوند؟"),
    ("کنترل دسترسی", "آیا کنترل دسترسی مبتنی بر نقش (RBAC) و اصل حداقل دسترسی اعمال می‌شود؟"),
    ("ثبت وقایع", "آیا لاگ ممیزی (Audit Log) برای عملیات حساس و ورود کاربران ثبت می‌شود؟"),
    ("حریم خصوصی", "آیا سیاست حذف یا پالایش داده‌های هویتی (PII/PHI) وجود دارد؟"),
)


class QuestionInput(ApiModel):
    category: str = ""
    question: str


class RunQuestionnaireBody(ApiModel):
    workspace_id: str
    # Empty means the checklist of the workspace domain.
    questions: list[QuestionInput] = []
    include_global_library: bool = True
    rag_config: dict[str, Any] = {}
    air_gapped: bool | None = None


class UpdateQuestionRowBody(ApiModel):
    answer: str | None = None
    detail: str | None = None
    confirmed: bool | None = None
    needs_review: bool | None = None


def _serialize(row: QuestionnaireRowModel) -> dict[str, Any]:
    return {
        "id": row.id,
        "workspaceId": row.workspace_id,
        "rowNumber": row.row_number,
        "category": row.category,
        "question": row.question,
        "answer": row.answer,
        "detail": row.detail,
        "sourceTitle": row.source_title,
        "quote": row.quote,
        # Rows from before the interface labels said "پایین".
        "confidence": "نیاز به بازبینی" if row.confidence == "پایین" else row.confidence,
        "confirmed": row.confirmed,
        "needsReview": row.needs_review,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


@router.get("/workspaces/{workspace_id}")
async def list_questionnaire_rows(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        await require_workspace_read_access(session, ws_id, user.uid)
        rows = (
            await session.execute(
                select(QuestionnaireRowModel)
                .where(QuestionnaireRowModel.workspace_id == ws_id)
                .order_by(QuestionnaireRowModel.row_number.asc())
            )
        ).scalars().all()
        return {"rows": [_serialize(r) for r in rows]}


@router.post("/run", status_code=201)
async def run_questionnaire_batch(
    body: RunQuestionnaireBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Answer the questions. A repeated question updates its row, and a confirmed row stays as the person confirmed it."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws = await require_workspace_write_access(session, ws_id, user.uid)
        ws_owner_id = ws.owner_id
        prompt_ctx = await load_workspace_prompt_context(session, owner_id=ws.owner_id, workspace_id=ws_id)
        ws_profile = prompt_ctx.domain_profile

    questions = [q for q in body.questions if q.question.strip()]
    if not questions:
        domain_questions = ws_profile.get("defaultChecklistQuestions")
        if isinstance(domain_questions, list) and any(str(q).strip() for q in domain_questions):
            questions = [QuestionInput(category="عمومی", question=str(q)) for q in domain_questions if str(q).strip()]
        else:
            questions = [QuestionInput(category=category, question=q) for category, q in _DEFAULT_SECURITY_QUESTIONS]
    if len(questions) > 50:
        raise HTTPException(status_code=400, detail="در هر اجرا حداکثر ۵۰ پرسش پاسخ داده می‌شود.")
    # One row for each question, in the order in which they were asked.
    by_question = {
        sanitize_bounded_text(q.question, 1000): sanitize_bounded_text(q.category, 140) for q in questions
    }

    async with tenant_session(pool.session_factory, user.uid) as session:
        confirmed = set(
            (
                await session.execute(
                    select(QuestionnaireRowModel.question).where(
                        QuestionnaireRowModel.workspace_id == ws_id,
                        QuestionnaireRowModel.question.in_(by_question),
                        QuestionnaireRowModel.confirmed.is_(True),
                    )
                )
            ).scalars()
        )
    open_questions = [question for question in by_question if question not in confirmed]

    sem = asyncio.Semaphore(3)

    async def _answer_one(question: str) -> tuple[dict[str, Any], bool]:
        async with sem:
            res = await execute_research_pipeline(
                owner_id=user.uid,
                workspace_id=ws_id,
                query=question,
                mode="questionnaire",
                mentioned_doc_ids=[],
                mentioned_folder_ids=[],
                include_global_library=body.include_global_library,
                rag_config=body.rag_config,
                air_gapped=body.air_gapped,
                history=[],
                session_factory=pool.session_factory,
                qdrant=getattr(st, "qdrant", None),
                redis_client=getattr(st, "redis_client", None),
            )
        content = str(res.get("content") or "")
        # Only a model that read the sources can answer. A list of extracts is not an answer.
        answered = not res.get("abstained") and not res.get("fallbackUsed")
        verdict, detail = read_verdict(content) if answered else (NEEDS_REVIEW, content)
        citations = res.get("citations") or []
        top = citations[0] if citations else {}
        if not answered or verdict == NEEDS_REVIEW:
            confidence = "نیاز به بازبینی"
        else:
            confidence = "بالا" if float(top.get("score") or 0) >= 55 else "متوسط"
        return {
            "answer": verdict,
            "detail": detail[:2000],
            "source_title": str(top.get("documentTitle") or "")[:380],
            "quote": str(top.get("excerpt") or "")[:600],
            "confidence": confidence,
            "needs_review": verdict in (NEEDS_REVIEW, "بخشی") or bool(res.get("numericWarning")),
            "source_doc_ids": list(res.get("sourceDocumentIds") or []),
        }, not res.get("fallbackUsed")

    results = await asyncio.gather(*(_answer_one(q) for q in open_questions), return_exceptions=True)
    answers: dict[str, tuple[dict[str, Any], bool]] = {}
    for question, result in zip(open_questions, results, strict=True):
        if isinstance(result, HTTPException):
            raise result
        if isinstance(result, BaseException):
            logger.error("Checklist question failed (ws=%s)", ws_id, exc_info=result)
            result = ({
                "answer": NEEDS_REVIEW,
                "detail": "پاسخ‌گویی به این پرسش با خطا روبه‌رو شد. دوباره اجرا کنید.",
                "source_title": "",
                "quote": "",
                "confidence": "نیاز به بازبینی",
                "needs_review": True,
                "source_doc_ids": [],
            }, False)
        answers[question] = result

    async with tenant_session(pool.session_factory, user.uid) as session:
        await require_workspace_write_access(session, ws_id, user.uid)
        in_order = select(QuestionnaireRowModel).where(QuestionnaireRowModel.workspace_id == ws_id).order_by(
            QuestionnaireRowModel.row_number.asc()
        )
        stored = list((await session.execute(in_order)).scalars())
        next_number = max((r.row_number for r in stored), default=0) + 1
        for question, (answer, model_answered) in answers.items():
            same = [r for r in stored if r.question == question]
            if any(r.confirmed for r in same):
                continue
            # Runs from before this rule left the same question in several rows.
            for extra in same[1:]:
                await session.delete(extra)
            row = same[0] if same else None
            # An earlier answer is worth more than a notice that the model is unavailable.
            if row is not None and not model_answered:
                continue
            if row is None:
                row = QuestionnaireRowModel(
                    id=f"qrow_{uuid.uuid4().hex[:16]}",
                    owner_id=ws_owner_id,
                    workspace_id=ws_id,
                    row_number=next_number,
                    question=question,
                    confirmed=False,
                )
                next_number += 1
                session.add(row)
            row.category = by_question[question]
            for field, value in answer.items():
                setattr(row, field, value)
        await session.flush()
        rows = (await session.execute(in_order.execution_options(populate_existing=True))).scalars().all()
        return {
            "rows": [_serialize(r) for r in rows],
            "unansweredCount": sum(1 for _, model_answered in answers.values() if not model_answered),
        }


@router.patch("/{row_id}")
async def update_questionnaire_row(
    row_id: str,
    body: UpdateQuestionRowBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    rid = validate_safe_id(row_id, "row_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(QuestionnaireRowModel, rid)
        if row is None:
            raise HTTPException(status_code=404, detail="ردیف پرسش‌نامه یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        if body.answer is not None:
            row.answer = sanitize_bounded_text(body.answer, 60)
        if body.detail is not None:
            row.detail = body.detail[:2000]
        if body.confirmed is not None:
            row.confirmed = body.confirmed
        if body.needs_review is not None:
            row.needs_review = body.needs_review
        return {"row": _serialize(row)}
