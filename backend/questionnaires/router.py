"""Batch Qdrant/PG-grounded Security Questionnaire runner persisted in PostgreSQL."""

from __future__ import annotations

import asyncio
import re
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

from access_control.workspace_guard import require_workspace_read_access, require_workspace_write_access
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import QuestionnaireRowModel, WorkspaceRow
from domain_profiles.presets import merge_domain_profile
from research.orchestrator import execute_research_pipeline
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

router = APIRouter(prefix="/questionnaires", tags=["questionnaires"])

# Compliance-affirming expressions ("no vulnerabilities exist", "restricted to admins") must NOT flip to No/Partial.
_AFFIRMATIVE_COMPLIANCE_RE = re.compile(
    r"هیچ\s+(?:آسیب[‌\s]?پذیری|نقض|خطا|مشکل|مغایرت|نقص|تخطی|دسترسی\s+غیرمجاز)(?:ی|هایی)?\s+(?:وجود\s+ندارد|گزارش\s+نشده|مشاهده\s+نشده|ثبت\s+نشده)|"
    r"دسترسی\s+(?:تنها\s+|فقط\s+)?محدود\s+به\s+(?:مدیران|افراد\s+مجاز|کاربران\s+احراز|مالک)|"
    r"\bno\s+(?:vulnerabilities|breaches|violations|findings|issues)\s+(?:were\s+)?(?:found|detected|exist)\b|"
    r"\baccess\s+(?:is\s+)?restricted\s+to\s+(?:admins|authorized|owners)\b",
    re.IGNORECASE,
)

_NEGATION_RE = re.compile(
    r"(?<![\u0600-\u06FF\u200c])(?:پشتیبانی\s+نمی[‌\s]?شود|انجام\s+نمی[‌\s]?شود|وجود\s+ندارد|ممنوع\s+است|غیرفعال\s+است|فاقد\s+|عدم\s+(?:پشتیبانی|وجود|انطباق)|ندارد|نخیر|خیر)(?![\u0600-\u06FF\u200c])|"
    r"\b(?:not\s+supported|not\s+implemented|no|disabled|prohibited|does\s+not)\b",
    re.IGNORECASE,
)
_PARTIAL_RE = re.compile(
    r"(?<![\u0600-\u06FF\u200c])(?:به‌?صورت\s+بخشی|به\s+صورت\s+جزئی|به‌?طور\s+جزئی|جزئی|به‌?صورت\s+محدود|در\s+حال\s+توسعه|در\s+حال\s+پیاده‌?سازی|مشروط\s+به|تنها\s+در\s+حالت)(?![\u0600-\u06FF\u200c])|"
    r"\b(?:partially|partial|limited\s+support|in\s+progress|conditional)\b",
    re.IGNORECASE,
)

_DEFAULT_SECURITY_QUESTIONS: tuple[tuple[int, str, str], ...] = (
    (1, "رمزنگاری", "آیا داده‌های حساس در حالت سکون و انتقال با رمزنگاری استاندارد محافظت می‌شوند؟"),
    (2, "کنترل دسترسی", "آیا کنترل دسترسی مبتنی بر نقش (RBAC) و اصل حداقل دسترسی اعمال می‌شود؟"),
    (3, "ثبت وقایع", "آیا لاگ ممیزی (Audit Log) برای عملیات حساس و ورود کاربران ثبت می‌شود؟"),
    (4, "حریم خصوصی", "آیا سیاست حذف یا پالایش داده‌های هویتی (PII/PHI) وجود دارد؟"),
)


def classify_questionnaire_polarity(content: str, quote: str, abstained: bool) -> tuple[str, bool]:
    """Classify grounded questionnaire answer into بله / خیر / بخشی / نیاز به بررسی."""
    if abstained:
        return "نیاز به بررسی", True
    combined = f"{content}\n{quote}"
    # Strip compliance-affirming phrases before negation/partial detection so "هیچ آسیب‌پذیری وجود ندارد" stays "بله".
    scrubbed = _AFFIRMATIVE_COMPLIANCE_RE.sub(" ", combined)
    has_neg = bool(_NEGATION_RE.search(scrubbed))
    has_partial = bool(_PARTIAL_RE.search(scrubbed))
    if has_partial:
        return "بخشی", True
    if has_neg:
        return "خیر", False
    return "بله", False


class QuestionInput(ApiModel):
    row_number: int = 1
    category: str = ""
    question: str


class RunQuestionnaireBody(ApiModel):
    workspace_id: str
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
        "confidence": row.confidence,
        "confirmed": row.confirmed,
        "needsReview": row.needs_review,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


@router.get("/workspaces/{workspace_id}/rows")
@router.get("/workspaces/{workspace_id}")
async def list_questionnaire_rows(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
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
    """Answer compliance/security questionnaire rows with bounded concurrency and per-row error isolation."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws = await require_workspace_write_access(session, ws_id, user.uid)
        ws_owner_id = ws.owner_id
        ws_cfg = dict(ws.rag_config or {})
        ws_air_gapped = ws.air_gapped
        ws_profile = merge_domain_profile(ws.domain_key, ws.domain_profile or {})

    if body.questions:
        effective_questions = list(body.questions)
    else:
        domain_questions = ws_profile.get("defaultChecklistQuestions") or []
        if isinstance(domain_questions, list) and domain_questions:
            effective_questions = [
                QuestionInput(
                    row_number=idx,
                    category=str(q.get("category") or "عمومی"),
                    question=str(q.get("question") or ""),
                )
                for idx, q in enumerate(domain_questions, start=1)
                if isinstance(q, dict) and q.get("question")
            ]
        else:
            effective_questions = [
                QuestionInput(row_number=num, category=cat, question=q)
                for num, cat, q in _DEFAULT_SECURITY_QUESTIONS
            ]
    if len(effective_questions) > 50:
        raise HTTPException(status_code=400, detail="Provide at most 50 questions per batch.")

    effective_air_gapped = ws_air_gapped if body.air_gapped is None else (body.air_gapped or ws_air_gapped)
    sem = asyncio.Semaphore(3)

    async def _answer_one(q: QuestionInput) -> dict[str, Any]:
        async with sem:
            res = await execute_research_pipeline(
                owner_id=user.uid,
                workspace_id=ws_id,
                query=sanitize_bounded_text(q.question, 1000),
                mode="questionnaire",
                mentioned_doc_ids=[],
                mentioned_folder_ids=[],
                include_global_library=body.include_global_library,
                rag_config=body.rag_config or ws_cfg,
                air_gapped=effective_air_gapped,
                history=[],
                session_factory=pool.session_factory,
                qdrant=getattr(st, "qdrant", None),
                redis_client=getattr(st, "redis_client", None),
            )
            abstained = bool(res.get("abstained"))
            citations = res.get("citations") or []
            top_cit = citations[0] if citations else {}
            content_str = str(res.get("content") or "")[:2000]
            quote_str = str(top_cit.get("excerpt") or "")[:600]
            classified_answer, needs_review = classify_questionnaire_polarity(
                content_str, quote_str, abstained
            )
            return {
                "row_number": q.row_number,
                "category": sanitize_bounded_text(q.category, 140),
                "question": sanitize_bounded_text(q.question, 1000),
                "answer": classified_answer,
                "detail": content_str,
                "source_title": str(top_cit.get("documentTitle") or "")[:380],
                "quote": quote_str,
                "confidence": "پایین" if abstained else ("بالا" if float(top_cit.get("score") or 0) >= 0.55 else "متوسط"),
                "needs_review": needs_review,
            }

    raw_results = await asyncio.gather(*[_answer_one(q) for q in effective_questions], return_exceptions=True)
    answers: list[dict[str, Any]] = []
    for q, res in zip(effective_questions, raw_results):
        if isinstance(res, Exception):
            answers.append(
                {
                    "row_number": q.row_number,
                    "category": sanitize_bounded_text(q.category, 140),
                    "question": sanitize_bounded_text(q.question, 1000),
                    "answer": "نیاز به بررسی",
                    "detail": f"خطا در پردازش این پرسش: {str(res)[:400]}",
                    "source_title": "",
                    "quote": "",
                    "confidence": "پایین",
                    "needs_review": True,
                }
            )
        else:
            answers.append(res)

    async with tenant_session(pool.session_factory, user.uid) as session:
        created: list[QuestionnaireRowModel] = []
        for item in answers:
            row = QuestionnaireRowModel(
                id=f"qrow_{uuid.uuid4().hex[:16]}",
                owner_id=ws_owner_id,
                workspace_id=ws_id,
                row_number=item["row_number"],
                category=item["category"],
                question=item["question"],
                answer=item["answer"],
                detail=item["detail"],
                source_title=item["source_title"],
                quote=item["quote"],
                confidence=item["confidence"],
                confirmed=False,
                needs_review=item["needs_review"],
            )
            session.add(row)
            created.append(row)
        await session.flush()
        return {"rows": [_serialize(r) for r in created]}


@router.patch("/rows/{row_id}")
@router.patch("/{row_id}")
async def update_questionnaire_row(
    row_id: str,
    body: UpdateQuestionRowBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    rid = validate_safe_id(row_id, "row_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(QuestionnaireRowModel, rid)
        if row is None:
            raise HTTPException(status_code=404, detail="Questionnaire row not found.")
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
