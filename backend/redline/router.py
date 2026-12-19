"""Redline clause CRUD, Job-Pack-aware legal risk analysis, and Markdown/HTML contract export persisted in PostgreSQL."""

from __future__ import annotations

import logging
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

logger = logging.getLogger(__name__)

from access_control.workspace_guard import (
    assert_document_access,
    require_workspace_read_access,
    require_workspace_write_access,
    require_workspace_write_context,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, JobPackRow, RedlineClauseRow
from domain_profiles.presets import merge_domain_profile
from domain_profiles.prompt_resolver import resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.prompt_safety import wrap_untrusted_block
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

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
    playbook_guidance: str = ""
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
        "playbookRef": str(meta.get("playbookRef") or "پلی‌بوک استاندارد لنز"),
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


@router.get("/workspaces/{workspace_id}/clauses")
@router.get("/workspaces/{workspace_id}")
async def list_clauses(
    workspace_id: str,
    request: Request,
    document_id: str | None = None,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        await require_workspace_read_access(session, ws_id, user.uid)
        stmt = select(RedlineClauseRow).where(RedlineClauseRow.workspace_id == ws_id)
        if document_id:
            stmt = stmt.where(RedlineClauseRow.document_id == validate_safe_id(document_id, "document_id"))
        rows = (await session.execute(stmt.order_by(RedlineClauseRow.created_at.desc()))).scalars().all()
        return {"clauses": [_serialize(r, idx=i + 1) for i, r in enumerate(rows)]}


@router.post("/analyze", status_code=201)
async def analyze_document_redlines(
    body: AnalyzeRedlineBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Identify risky legal clauses with active Job Pack playbooks persisted in PostgreSQL."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    raw_doc_id = body.document_id or body.contract_doc_id
    if not raw_doc_id:
        raise HTTPException(status_code=400, detail="شناسه سند قرارداد ارسال نشده است.")
    doc_id = validate_safe_id(raw_doc_id, "document_id")

    playbook_doc_text = ""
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
                write=False,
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
            playbook_doc_text = (pb_doc.raw_text or "")[:3600]
        ws_owner_id = ws.owner_id
        doc_title = doc.title
        doc_raw_text = doc.raw_text or ""
        ws_rag_config = dict(ws.rag_config or {})
        ws_air_gapped = ws.air_gapped

        # Inject active Job Packs scoped to redline/all matching workspace domain.
        ws_domain_key = (ws.domain_key or "general").strip().lower()
        pack_stmt = select(JobPackRow).where(
            JobPackRow.owner_id == user.uid,
            JobPackRow.enabled.is_(True),
            JobPackRow.scope.in_(("redline", "all")),
        )
        if body.job_pack_ids:
            clean_pack_ids = [validate_safe_id(pid, "job_pack_id") for pid in body.job_pack_ids]
            pack_stmt = pack_stmt.where(JobPackRow.id.in_(clean_pack_ids))
        active_packs = (await session.execute(pack_stmt)).scalars().all()
        pack_rules: list[str] = []
        active_pack_names: list[str] = []
        for p in active_packs:
            manifest = p.manifest_json if isinstance(p.manifest_json, dict) else {}
            pack_domains = manifest.get("domains") or ([manifest["domainKey"]] if manifest.get("domainKey") else [])
            if not body.job_pack_ids and pack_domains and "all" not in pack_domains and ws_domain_key not in pack_domains:
                continue
            active_pack_names.append(p.name)
            rules = manifest.get("rules") or manifest.get("playbookRules") or []
            if isinstance(rules, list):
                for r in rules[:12]:
                    pack_rules.append(f"[{p.name}] {str(r)}")

        prompt_ctx = await load_workspace_prompt_context(
            session,
            owner_id=ws.owner_id,
            workspace_id=ws_id,
            active_pack_rules=pack_rules,
        )

    domain_profile = prompt_ctx.domain_profile
    domain_key = prompt_ctx.domain_key
    review_label = str(domain_profile.get("reviewModuleLabel") or "بررسی و ممیزی سند")
    combined_playbook = "\n".join(
        [part for part in [body.playbook_guidance.strip(), playbook_doc_text.strip(), *pack_rules] if part]
    )[:2500]
    default_playbook_ref = active_pack_names[0] if active_pack_names else f"چارچوب {domain_profile.get('name') or 'لنز'}"
    effective_air_gapped = ws_air_gapped if body.air_gapped is None else (body.air_gapped or ws_air_gapped)

    resolved_review = resolve_stage_prompt(
        "review_redline",
        prompt_ctx,
        runtime_variables={
            "document_title": sanitize_bounded_text(doc_title, 200),
            "playbook_rules": sanitize_bounded_text(combined_playbook, 2500),
        },
    )
    prompt = (
        f"{resolved_review.user_template}\n"
        'Return STRICT JSON: {"clauses": [{"clauseNumber": "بند ۱", "heading": "...", "playbookRef": "...", '
        '"riskLevel": "high|medium|low", "originalText": "...", "proposedText": "...", "comment": "..."}]}.\n'
        + (f"Active Playbook & Job Pack Rules:\n{sanitize_bounded_text(combined_playbook, 2500)}\n" if combined_playbook else "")
        + f"\nDocument Title: {sanitize_bounded_text(doc_title, 200)}\n"
        + wrap_untrusted_block("user_document", doc_raw_text[:24000])
    )

    extracted: list[dict[str, Any]] = []
    llm_error: str | None = None
    fallback_used = False
    try:
        raw = await generate_text(
            prompt=prompt,
            system_instruction=resolved_review.system_prompt or "You are a Persian/English document risk & compliance review analyst.",
            rag_config=body.rag_config or ws_rag_config,
            air_gapped=effective_air_gapped,
            expect_json=True,
            temperature=0.1,
            max_tokens=2048,
        )
        parsed = parse_json_object_lenient(raw)
        if isinstance(parsed.get("clauses"), list):
            extracted = [c for c in parsed["clauses"] if isinstance(c, dict)]
    except Exception as exc:
        logger.warning("Redline LLM analysis failed (doc=%s, ws=%s): %s", doc_id, ws_id, exc)
        llm_error = str(exc)[:300]
        extracted = []

    if not extracted:
        fallback_used = True
        extra_terms = tuple(
            str(t).lower()
            for t in (domain_profile.get("terminology") or [])
            if isinstance(t, str) and len(t.strip()) >= 3
        )
        risk_keywords = _DOMAIN_FALLBACK_KEYWORDS.get(domain_key, _DOMAIN_FALLBACK_KEYWORDS["general"]) + extra_terms[:8]
        for idx, para in enumerate(doc_raw_text.split("\n\n"), start=1):
            clean = para.strip()
            if not clean:
                continue
            low = clean.lower()
            if any(k in low for k in risk_keywords):
                extracted.append(
                    {
                        "clauseNumber": f"مورد {idx}",
                        "heading": f"یافته حساس {idx} — {doc_title}",
                        "playbookRef": default_playbook_ref,
                        "riskLevel": "high",
                        "originalText": clean[:1200],
                        "proposedText": clean[:1200],
                        "comment": f"شناسایی خودکار در چارچوب «{review_label}» بر اساس کلیدواژه‌های ریسک و انطباق دامنه.",
                    }
                )
                if len(extracted) >= 20:
                    break

    async with tenant_session(pool.session_factory, user.uid) as session:
        created: list[RedlineClauseRow] = []
        for idx, item in enumerate(extracted[:20], start=1):
            level = _normalize_risk_db(str(item.get("riskLevel") or "medium"))
            heading = str(item.get("heading") or item.get("clauseTitle") or f"بند قراردادی {idx}")
            comment = str(item.get("comment") or item.get("rationale") or "")
            row = RedlineClauseRow(
                id=f"red_{uuid.uuid4().hex[:16]}",
                owner_id=ws_owner_id,
                workspace_id=ws_id,
                document_id=doc_id,
                clause_title=sanitize_bounded_text(heading, 300),
                risk_level=level,
                original_text=str(item.get("originalText") or "")[:4000],
                proposed_text=str(item.get("proposedText") or "")[:4000],
                rationale=comment[:2000],
                status="pending",
                metadata_json={
                    "clauseNumber": sanitize_bounded_text(str(item.get("clauseNumber") or f"ماده {idx}"), 64),
                    "playbookRef": sanitize_bounded_text(str(item.get("playbookRef") or default_playbook_ref), 160),
                    "internalNote": "",
                    "appliedJobPacks": active_pack_names,
                },
            )
            session.add(row)
            created.append(row)
        await session.flush()
        return {
            "clauses": [_serialize(r, idx=i + 1) for i, r in enumerate(created)],
            "appliedJobPacks": active_pack_names,
            "fallbackUsed": fallback_used,
            "llmError": llm_error,
        }


@router.patch("/clauses/{clause_id}")
@router.patch("/{clause_id}")
async def update_clause(
    clause_id: str,
    body: UpdateClauseBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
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


@router.post("/workspaces/{workspace_id}/export")
@router.get("/workspaces/{workspace_id}/export")
async def export_redline_summary(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Export all redline clauses of a workspace as structured Markdown."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, _, _ = await require_workspace_read_access(session, ws_id, user.uid)
        profile = merge_domain_profile(ws.domain_key, ws.domain_profile or {})
        report_title = str(profile.get("reviewModuleLabel") or "گزارش ممیزی و بازبینی")
        rows = (
            await session.execute(
                select(RedlineClauseRow)
                .where(RedlineClauseRow.workspace_id == ws_id)
                .order_by(RedlineClauseRow.created_at.asc())
            )
        ).scalars().all()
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
