"""Risk review of a document against the active packs, decisions on its clauses, and a Markdown export."""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import delete, select

from access_control.workspace_guard import (
    assert_document_access,
    require_workspace_read_access,
    require_workspace_write_access,
    require_workspace_write_context,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, RedlineClauseRow
from domain_profiles.prompt_resolver import resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from job_packs.active_packs import load_active_packs
from persian_writing.polish import polish_values
from persian_writing.rules import FIELD_RULES
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block
from redline.document_review import keyword_findings, review_document
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.model_resolution import resolve_model_config

router = APIRouter(prefix="/redline", tags=["redline"])

_EN_TO_FA_RISK = {"low": "کم", "medium": "متوسط", "high": "بالا", "critical": "بالا"}
_FA_TO_EN_RISK = {"کم": "low", "متوسط": "medium", "بالا": "high", "بحرانی": "critical"}

_DOMAIN_FALLBACK_KEYWORDS: dict[str, tuple[str, ...]] = {
    "financial": (
        "انحراف", "زیان", "مغایرت", "ذخیره", "جریمه مالیاتی", "عدم تطابق", "معوق", "بدهی", "ریسک نقدینگی",
        "variance", "audit finding", "material", "impairment", "deficit", "tax penalty",
    ),
    "management": (
        "تاخیر", "تأخیر", "گلوگاه", "انحراف", "عدم تحقق", "ریسک", "بحرانی", "عقب‌ماندگی", "تعارض",
        "blocker", "slippage", "delay", "bottleneck", "kpi miss", "risk",
    ),
    "corporate_governance": (
        "تعارض منافع", "حد نصاب", "معامله با اشخاص وابسته", "تخلف", "انضباطی", "قانون کار", "فسخ",
        "جریمه", "مسئولیت", "کنترل داخلی", "هیئت‌مدیره", "conflict of interest", "related party",
        "quorum", "non-compliance", "hr violation", "audit",
    ),
    "clinical_patient": (
        "حساسیت", "آلرژی", "تداخل دارویی", "منع مصرف", "هشدار", "غیرطبیعی", "اورژانسی", "بالا", "بحرانی",
        "allergy", "contraindication", "interaction", "red flag", "abnormal", "critical", "adverse",
    ),
    "general": (
        "فسخ", "جریمه", "خسارت", "محرمانگی", "مسئولیت", "تضمین", "داوری", "عدم رقابت", "مغایرت", "ریسک",
        "liability", "indemnity", "termination", "penalty", "risk",
    ),
}


class AnalyzeRedlineBody(ApiModel):
    workspace_id: str
    document_id: str | None = None
    contract_doc_id: str | None = None
    playbook_doc_id: str | None = None
    playbook_guidance: str = Field(default="", max_length=20_000)
    job_pack_ids: list[str] = []
    rag_config: dict[str, Any] = {}
    air_gapped: bool | None = None


class UpdateClauseBody(ApiModel):
    status: Literal["pending", "accepted", "rejected"] | None = None
    decision: Literal["pending", "accepted", "rejected"] | None = None
    proposed_text: str | None = None
    rationale: str | None = None
    comment: str | None = None
    internal_note: str | None = None
    risk_level: Literal["low", "medium", "high", "critical", "کم", "متوسط", "بالا"] | None = None


def _normalize_risk_db(raw: str | None) -> str:
    val = (raw or "medium").strip().lower()
    if val in _FA_TO_EN_RISK:
        return _FA_TO_EN_RISK[val]
    return val if val in {"low", "medium", "high", "critical"} else "medium"


def _in_document_order(rows: Iterable[RedlineClauseRow]) -> list[RedlineClauseRow]:
    """Rows of one review share their creation time, so the position keeps them in the order of the document."""
    by_position = sorted(rows, key=lambda r: int((r.metadata_json or {}).get("position") or 0))
    return sorted(by_position, key=lambda r: r.created_at, reverse=True)


def _serialize(row: RedlineClauseRow, idx: int = 1) -> dict[str, Any]:
    meta = row.metadata_json if isinstance(row.metadata_json, dict) else {}
    fa_risk = _EN_TO_FA_RISK.get(row.risk_level, "متوسط")
    return {
        "id": row.id,
        "workspaceId": row.workspace_id,
        "documentId": row.document_id,
        "clauseNumber": str(meta.get("clauseNumber") or f"ماده {idx}"),
        "heading": row.clause_title,
        "clauseTitle": row.clause_title,
        "playbookRef": str(meta.get("playbookRef") or ""),
        "riskLevel": fa_risk,
        "riskLevelCode": row.risk_level,
        "originalText": row.original_text,
        "proposedText": row.proposed_text,
        "comment": row.rationale,
        "rationale": row.rationale,
        "internalNote": str(meta.get("internalNote") or ""),
        "decision": row.status,
        "status": row.status,
        "metadata": meta,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


@router.get("/workspaces/{workspace_id}")
async def list_clauses(
    workspace_id: str,
    request: Request,
    document_id: str | None = None,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        await require_workspace_read_access(session, ws_id, user.uid)
        stmt = select(RedlineClauseRow).where(RedlineClauseRow.workspace_id == ws_id)
        if document_id:
            stmt = stmt.where(RedlineClauseRow.document_id == validate_safe_id(document_id, "document_id"))
        rows = (await session.execute(stmt)).scalars()
        return {"clauses": [_serialize(r, idx=i + 1) for i, r in enumerate(_in_document_order(rows))]}


@router.post("/analyze", status_code=201)
async def analyze_document_redlines(
    body: AnalyzeRedlineBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Review one document. A repeated review replaces the undecided clauses of that document and keeps the decided ones."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    raw_doc_id = body.document_id or body.contract_doc_id
    if not raw_doc_id:
        raise HTTPException(status_code=400, detail="شناسه سند قرارداد ارسال نشده است.")
    doc_id = validate_safe_id(raw_doc_id, "document_id")

    playbook_doc_text = ""
    playbook_doc_id: str | None = None
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.is_deleted:
            raise HTTPException(status_code=404, detail="سند مورد نظر یافت نشد.")
        if doc.container_type == "workspace":
            if doc.container_id != ws_id:
                raise HTTPException(status_code=403, detail="این سند متعلق به فضای کاری انتخاب‌شده نیست.")
            assert_document_access(
                role,
                gate,
                document_id=doc.id,
                folder_id=doc.folder_id,
                folders=ws_folders,
                # A new review replaces the open findings of this document, so reading it is not enough.
                write=True,
            )
        elif doc.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="مجوز دسترسی به این سند را ندارید.")
        if body.playbook_doc_id:
            pb_doc = await session.get(DocumentRow, validate_safe_id(body.playbook_doc_id, "playbook_doc_id"))
            if pb_doc is None or pb_doc.is_deleted:
                raise HTTPException(status_code=404, detail="سند پلی‌بوک یافت نشد.")
            if pb_doc.container_type == "workspace":
                if pb_doc.container_id != ws_id:
                    raise HTTPException(status_code=403, detail="سند پلی‌بوک متعلق به این فضای کاری نیست.")
                assert_document_access(
                    role,
                    gate,
                    document_id=pb_doc.id,
                    folder_id=pb_doc.folder_id,
                    folders=ws_folders,
                    write=False,
                )
            elif pb_doc.owner_id != user.uid:
                raise HTTPException(status_code=403, detail="مجوز دسترسی به سند پلی‌بوک را ندارید.")
            playbook_doc_id = pb_doc.id
            playbook_doc_text = (pb_doc.raw_text or "")[:12_000]
        ws_owner_id = ws.owner_id
        doc_title = doc.title
        doc_raw_text = doc.raw_text or ""
        if not doc_raw_text.strip():
            raise HTTPException(status_code=409, detail="متن این سند هنوز آماده نیست یا سند متنی ندارد.")
        rag_config, effective_air_gapped = await resolve_model_config(
            session,
            owner_id=ws.owner_id,
            workspace=ws,
            request_rag_config=body.rag_config,
            request_air_gapped=body.air_gapped,
        )
        active_pack_names, pack_rules = await load_active_packs(
            session,
            owner_id=ws.owner_id,
            scope="redline",
            domain_key=ws.domain_key,
            pack_ids=[validate_safe_id(pid, "job_pack_id") for pid in body.job_pack_ids],
        )

        prompt_ctx = await load_workspace_prompt_context(
            session,
            owner_id=ws.owner_id,
            workspace_id=ws_id,
            active_pack_rules=pack_rules,
        )

    domain_profile = prompt_ctx.domain_profile
    domain_key = prompt_ctx.domain_key
    combined_playbook = "\n".join(
        [part for part in [body.playbook_guidance.strip(), *pack_rules, playbook_doc_text.strip()] if part]
    )
    default_playbook_ref = active_pack_names[0] if active_pack_names else f"چارچوب {domain_profile.get('name') or 'لنز'}"

    resolved_review = resolve_stage_prompt(
        "review_redline",
        prompt_ctx,
        runtime_vars={
            "document_title": sanitize_bounded_text(doc_title, 200),
            # Playbook text comes from a document, so it goes only into the untrusted block below.
            "playbook_rules": "\n".join([body.playbook_guidance.strip(), *pack_rules]).strip(),
        },
    )
    instructions = (
        (f"{resolved_review.user_rendered}\n" if resolved_review.user_rendered else "")
        + "بندهایی از سند را بیابید که با معیارهای بازبینی نمی‌خوانند یا برای صاحب سند خطر دارند.\n"
        "معیارها را یکی‌یکی بررسی کنید: برای هر معیار بندی را بیابید که درباره همان موضوع است و عدد، مهلت یا شرط آن را "
        "با معیار بسنجید. اگر با معیار نمی‌خواند، همان بند را ثبت کنید و در playbookRef خود معیار را بنویسید.\n"
        'Reply with one JSON object and nothing else: {"clauses": [{"clauseNumber": "بند ۱", "heading": "...", "playbookRef": "...", '
        '"riskLevel": "high|medium|low", "originalText": "...", "proposedText": "...", "comment": "..."}]}. '
        'Reply with {"clauses": []} when the text holds no risk.\n'
        "قواعد بازبینی:\n"
        "۱. originalText را حرف‌به‌حرف از سند بردارید و هیچ نویسه‌ای از آن را عوض نکنید؛ متن پیشنهادی جای همین متن می‌نشیند.\n"
        "۲. proposedText متن جایگزین کامل همان بند باشد و ایراد را برطرف کند، پس با originalText فرق دارد. آن را به زبان و لحن خود سند بنویسید؛ در متن قراردادی هر تعهد فاعل و مهلت مشخص داشته باشد.\n"
        "۳. comment در یک یا دو جمله بگوید خطر چیست و با کدام معیار نمی‌خواند.\n"
        "۴. riskLevel را از اثر بند بر صاحب سند بگیرید، نه از لحن آن. بندی را که ایرادی ندارد نیاورید.\n"
        f"{FIELD_RULES}\n"
        + f"{UNTRUSTED_NOTICE}\n"
        + (f"Review against this playbook:\n{wrap_untrusted_block('playbook', combined_playbook)}\n" if combined_playbook else "")
        + wrap_untrusted_block("document_title", sanitize_bounded_text(doc_title, 200))
    )
    review = await review_document(
        doc_raw_text,
        instructions=instructions,
        system_instruction=resolved_review.system_rendered or "You are a Persian/English document risk & compliance review analyst.",
        rag_config=rag_config,
        air_gapped=effective_air_gapped,
    )
    # The model's own words are cleaned. originalText is a quote, and the replacement is found by matching it.
    extracted = polish_values(review.clauses, keep=("originalText",))
    if not review.answered:
        extra_terms = tuple(
            str(t).lower()
            for t in (domain_profile.get("terminology") or [])
            if isinstance(t, str) and len(t.strip()) >= 3
        )
        keywords = _DOMAIN_FALLBACK_KEYWORDS.get(domain_key, _DOMAIN_FALLBACK_KEYWORDS["general"]) + extra_terms[:8]
        extracted = keyword_findings(doc_raw_text, keywords)

    async with tenant_session(pool.session_factory, user.uid) as session:
        await require_workspace_write_context(session, ws_id, user.uid)
        same_document = (RedlineClauseRow.workspace_id == ws_id, RedlineClauseRow.document_id == doc_id)
        earlier = (await session.execute(select(RedlineClauseRow).where(*same_document))).scalars().all()
        if earlier and review.failed:
            raise HTTPException(
                status_code=502,
                detail="مدل زبانی بازبینی را کامل نکرد. نتیجه بازبینی پیشین بدون تغییر ماند. اتصال مدل را بررسی و دوباره تلاش کنید.",
            )
        await session.execute(delete(RedlineClauseRow).where(*same_document, RedlineClauseRow.status == "pending"))
        decided = [r for r in earlier if r.status != "pending"]
        decided_texts = {r.original_text.strip() for r in decided}
        created: list[RedlineClauseRow] = []
        for idx, item in enumerate(extracted, start=1):
            original = str(item.get("originalText") or "")[:4000]
            if original.strip() and original.strip() in decided_texts:
                continue
            heading = str(item.get("heading") or item.get("clauseTitle") or f"بند {idx}")
            comment = str(item.get("comment") or item.get("rationale") or "")
            row = RedlineClauseRow(
                id=f"red_{uuid.uuid4().hex[:16]}",
                owner_id=ws_owner_id,
                workspace_id=ws_id,
                document_id=doc_id,
                source_doc_ids=sorted({doc_id, playbook_doc_id} - {None}),
                clause_title=sanitize_bounded_text(heading, 300),
                risk_level=_normalize_risk_db(str(item.get("riskLevel") or "medium")),
                original_text=original,
                proposed_text=str(item.get("proposedText") or "")[:4000],
                rationale=comment[:2000],
                status="pending",
                metadata_json={
                    "position": idx,
                    "clauseNumber": sanitize_bounded_text(str(item.get("clauseNumber") or f"ماده {idx}"), 64),
                    "playbookRef": sanitize_bounded_text(str(item.get("playbookRef") or default_playbook_ref), 160),
                    "internalNote": "",
                    "appliedJobPacks": active_pack_names,
                },
            )
            session.add(row)
            created.append(row)
        await session.flush()
        for row in created:
            await session.refresh(row)
        return {
            "documentId": doc_id,
            "clauses": [_serialize(r, idx=i + 1) for i, r in enumerate(_in_document_order([*created, *decided]))],
            "appliedJobPacks": active_pack_names,
            "fallbackUsed": not review.answered,
            "complete": not review.failed and not review.left_out,
        }


@router.patch("/{clause_id}")
async def update_clause(
    clause_id: str,
    body: UpdateClauseBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    cid = validate_safe_id(clause_id, "clause_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(RedlineClauseRow, cid)
        if row is None:
            raise HTTPException(status_code=404, detail="بند قراردادی یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        next_status = body.decision or body.status
        if next_status is not None:
            row.status = next_status
        if body.proposed_text is not None:
            row.proposed_text = body.proposed_text[:4000]
        next_comment = body.comment if body.comment is not None else body.rationale
        if next_comment is not None:
            row.rationale = next_comment[:2000]
        if body.risk_level is not None:
            row.risk_level = _normalize_risk_db(body.risk_level)
        if body.internal_note is not None:
            meta = dict(row.metadata_json or {})
            meta["internalNote"] = body.internal_note[:2000]
            row.metadata_json = meta
        return {"clause": _serialize(row)}


@router.get("/workspaces/{workspace_id}/export")
async def export_redline_summary(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Export all redline clauses of a workspace as structured Markdown."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, _, _ = await require_workspace_read_access(session, ws_id, user.uid)
        prompt_ctx = await load_workspace_prompt_context(session, owner_id=ws.owner_id, workspace_id=ws_id)
        profile = prompt_ctx.domain_profile
        report_title = str(profile.get("reviewModuleLabel") or "گزارش ممیزی و بازبینی")
        rows = (
            await session.execute(
                select(RedlineClauseRow)
                .where(RedlineClauseRow.workspace_id == ws_id)
            )
        ).scalars()
        rows = _in_document_order(rows)
        lines = [f"# {report_title} — {ws.name}", ""]
        if profile.get("safetyNotice"):
            lines.extend([f"> {profile['safetyNotice']}", ""])
        for i, r in enumerate(rows, start=1):
            item = _serialize(r, idx=i)
            lines.extend(
                [
                    f"## {item['clauseNumber']} — {item['heading']} (ریسک: {item['riskLevel']} | وضعیت: {item['decision']})",
                    f"- **مرجع چارچوب:** {item['playbookRef']}",
                    f"- **متن ثبت‌شده:** {item['originalText']}",
                    f"- **اصلاح / اقدام پیشنهادی:** {item['proposedText']}",
                    f"- **تحلیل تخصصی:** {item['comment']}",
                    "",
                ]
            )
        return {"markdown": "\n".join(lines), "clauseCount": len(rows), "domainKey": ws.domain_key}
