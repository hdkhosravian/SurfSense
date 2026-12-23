"""Studio Artifacts router supporting all 9 grounded Persian artifact kinds persisted in PostgreSQL."""

from __future__ import annotations

import logging
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import and_, or_, select

from access_control.workspace_guard import (
    is_document_accessible,
    require_workspace_read_access,
    require_workspace_write_access,
    require_workspace_write_context,
)
from workspaces.policy import folder_ancestors
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, StudioArtifactRow
from domain_profiles.prompt_resolver import resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from job_packs.active_packs import load_active_packs
from rag_core.llm_client import generate_text, parse_json_object_lenient
from persian_writing.polish import polish_values
from persian_writing.rules import FIELD_RULES
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.model_resolution import resolve_model_config
from studio.artifact_view import VIEW_KEYS, artifact_view
from studio.source_text import source_text

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/studio", tags=["studio"])

MAX_SOURCES = 40
_PERSIAN_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
# Shared by all sources, so many short extracts take the place of a few long ones.
_CONTEXT_CHARS = 26_400
_FALLBACK_NOTICE = "مدل زبانی پاسخ قابل‌استفاده نداد؛ این نسخه فقط گزیده اسناد است. اتصال مدل را در تنظیمات بررسی کنید."

# Canonical frontend kinds + legacy backend aliases accepted transparently.
StudioArtifactKind = Literal[
    "mindmap",
    "podcast",
    "summary",
    "quiz",
    "slides",
    "flashcards",
    "webpage",
    "infographic",
    "document",
    "executive_brief",
    "study_guide",
    "faq",
    "timeline",
    "audio_script",
    "mind_map",
    "comparison_matrix",
]

_ALIAS_TO_CANONICAL: dict[str, str] = {
    "mind_map": "mindmap",
    "audio_script": "podcast",
    "executive_brief": "summary",
    "faq": "quiz",
    "study_guide": "document",
    "comparison_matrix": "infographic",
    "timeline": "document",
}

_KIND_SPECS: dict[str, tuple[str, str]] = {
    "mindmap": (
        "نقشه ذهنی",
        '{"root": "...", "branches": [{"label": "...", "summary": "...", "children": ["..."]}]}',
    ),
    "podcast": (
        "پادکست صوتی دو نفره",
        '{"title": "...", "durationEstimate": "۴ دقیقه", "dialogue": [{"speaker": "میزبان", "text": "..."}, {"speaker": "کارشناس", "text": "..."}]}',
    ),
    "summary": (
        "خلاصه مدیریتی",
        '{"summary": "...", "keyFindings": ["..."], "risks": ["..."], "recommendations": ["..."]}',
    ),
    "quiz": (
        "آزمون ارزیابی",
        '{"questions": [{"question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "...", "sourceTitle": "..."}]}',
    ),
    "slides": (
        "اسلایدهای ارائه",
        '{"slides": [{"title": "...", "bullets": ["..."], "speakerNotes": "..."}]}',
    ),
    "flashcards": (
        "فلش‌کارت مرور",
        '{"cards": [{"front": "...", "back": "...", "tag": "..."}]}',
    ),
    "webpage": (
        "گزارش تعاملی وب",
        '{"headline": "...", "subtitle": "...", "sections": [{"heading": "...", "body": "...", "callout": "..."}]}',
    ),
    "infographic": (
        "اینفوگرافیک و ماتریس داده",
        '{"headline": "...", "kpis": [{"label": "...", "value": "...", "note": "..."}], "columns": ["معیار", "..."], "rows": [{"criterion": "...", "values": ["..."]}]}',
    ),
    "document": (
        "سند تحلیلی جامع",
        '{"overview": "...", "sections": [{"heading": "...", "content": "..."}], "concepts": [{"term": "...", "explanation": "..."}], "reviewQuestions": ["..."]}',
    ),
}


# What each kind of output is for, and the register that fits it.
_KIND_GUIDANCE: dict[str, str] = {
    "mindmap": "شاخه‌ها عبارت‌های کوتاه اسمی باشند، نه جمله. هر شاخه یک موضوع سند باشد.",
    "podcast": (
        "دو گوینده دارد که نامشان «میزبان» و «کارشناس» است. میزبان کوتاه می‌پرسد و کارشناس از روی سند جواب "
        "می‌دهد؛ هیچ‌کدام حرف دیگری را تکرار نمی‌کند. زبان گفتاری سبک باشد، مثل «می‌شه» به‌جای «می‌شود»، "
        "ولی «را» و «آن» بماند. خوشامد و تعارف را کوتاه کنید."
    ),
    "summary": (
        "اول نتیجه تعیین‌کننده را با عدد، واحد و دوره‌اش بنویسید. هر یافته یک جمله باشد. "
        "ریسک و پیشنهاد را فقط وقتی بیاورید که از سند برمی‌آید."
    ),
    "quiz": (
        "هر پرسش یک پاسخ درست دارد که در سند آمده است. گزینه‌های نادرست باورپذیر باشند. "
        "توضیح بگوید پاسخ در کدام بخش سند است."
    ),
    "slides": "هر اسلاید یک پیام دارد و عنوانش همان پیام را می‌گوید. نکته‌ها کوتاه باشند و از پنج بیشتر نشوند.",
    "flashcards": "روی کارت یک پرسش مشخص و پشت کارت پاسخ کوتاه آن از سند بیاید.",
    "webpage": "گزارشی برای خواندن روی صفحه بنویسید: تیترهای گویا و بندهای کوتاه.",
    "infographic": "هر عدد با واحد و دوره‌اش بیاید. فقط عددهای خود سند را بنویسید.",
    "document": "به لحن گزارش بنویسید: یافته پیش از تفسیر، و هر بخش پاسخ یک پرسش مشخص.",
}


class GenerateArtifactBody(ApiModel):
    workspace_id: str
    kind: StudioArtifactKind
    title: str | None = None
    # Empty means every document of the workspace. The caller's own library documents are allowed here too.
    source_doc_ids: list[str] = Field(default_factory=list, max_length=1000)
    instructions: str = ""
    rag_config: dict[str, Any] = Field(default_factory=dict)
    air_gapped: bool | None = None


class RenameArtifactBody(ApiModel):
    title: str


def _canonical_kind(kind: str) -> str:
    return _ALIAS_TO_CANONICAL.get(kind, kind)


def _serialize(row: StudioArtifactRow) -> dict[str, Any]:
    kind = _canonical_kind(row.kind)
    payload = row.payload if isinstance(row.payload, dict) else {}
    source_count = len(row.source_doc_ids or [])
    fallback = bool(payload.get("fallbackUsed"))
    return {
        "id": row.id,
        "workspaceId": row.workspace_id,
        "kind": kind,
        "title": row.title,
        "summary": _FALLBACK_NOTICE if fallback else f"ساخته‌شده از {source_count} سند".translate(_PERSIAN_DIGITS),
        "sourceCount": source_count,
        "sourceDocIds": row.source_doc_ids,
        "fallbackUsed": fallback,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        VIEW_KEYS[kind]: artifact_view(kind, payload, title=row.title),
    }

def _fallback_payload(kind: str, doc_snapshots: list[dict[str, str]]) -> dict[str, Any]:
    titles = [d["title"] for d in doc_snapshots]
    snippets = [d["snippet"] for d in doc_snapshots]
    if kind == "quiz":
        return {
            "questions": [
                {
                    "question": f"محور اصلی سند «{t}» کدام است؟",
                    "options": [s[:90] or t, "مورد مرتبط نشده", "گزارش نامرتبط", "هیچ‌کدام"],
                    "correctIndex": 0,
                    "explanation": s[:220],
                    "sourceTitle": t,
                }
                for t, s in zip(titles, snippets)
            ]
        }
    if kind == "slides":
        return {"slides": [{"title": t, "bullets": [s[:180]], "speakerNotes": s} for t, s in zip(titles, snippets)]}
    if kind == "flashcards":
        return {"cards": [{"front": t, "back": s[:220], "tag": "سند"} for t, s in zip(titles, snippets)]}
    if kind == "mindmap":
        return {
            "root": "نقشه اسناد فضای کاری",
            "branches": [{"label": t, "summary": s[:100], "children": [s[:140]]} for t, s in zip(titles, snippets)],
        }
    if kind == "infographic":
        return {
            "headline": "مقایسه کلیدی اسناد فضای کاری",
            "kpis": [{"label": "تعداد اسناد بررسی‌شده", "value": str(len(titles)), "note": "مبتنی بر اسناد فعال"}],
            "columns": ["سند", "چکیده"],
            "rows": [{"criterion": t, "values": [s[:180]]} for t, s in zip(titles, snippets)],
        }
    if kind == "webpage":
        return {
            "headline": "گزارش تحلیلی فضای کاری",
            "subtitle": f"مبتنی بر {len(titles)} سند مستند",
            "sections": [{"heading": t, "body": s, "callout": s[:120]} for t, s in zip(titles, snippets)],
        }
    if kind == "podcast":
        return {
            "title": "گفت‌وگوی پژوهشی",
            "durationEstimate": "۳ دقیقه",
            "dialogue": [{"speaker": "میزبان", "text": f"مرور {t}: {s[:200]}"} for t, s in zip(titles, snippets)],
        }
    if kind == "document":
        return {
            "overview": "سند تحلیلی گردآوری‌شده از اسناد انتخاب‌شده",
            "sections": [{"heading": t, "content": s} for t, s in zip(titles, snippets)],
            "concepts": [{"term": t, "explanation": s[:200]} for t, s in zip(titles, snippets)],
            "reviewQuestions": [f"نکته کلیدی «{t}» چیست؟" for t in titles],
        }
    return {
        "summary": "\n\n".join(f"{t}: {s}" for t, s in zip(titles, snippets)),
        "keyFindings": titles,
        "risks": [],
        "recommendations": [],
    }


@router.get("/workspaces/{workspace_id}")
async def list_artifacts(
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
                select(StudioArtifactRow)
                .where(StudioArtifactRow.workspace_id == ws_id)
                .order_by(StudioArtifactRow.created_at.desc())
            )
        ).scalars().all()
        return {"artifacts": [_serialize(r) for r in rows]}


@router.post("/generate", status_code=201)
async def generate_artifact(
    body: GenerateArtifactBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Generate a grounded Studio artifact without holding a DB session open across LLM calls."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    canonical = _canonical_kind(body.kind)

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])

        in_workspace = and_(DocumentRow.container_type == "workspace", DocumentRow.container_id == ws_id)
        stmt = select(DocumentRow).where(DocumentRow.is_deleted.is_(False)).order_by(DocumentRow.updated_at.desc())
        if body.source_doc_ids:
            clean_ids = {validate_safe_id(d, "document_id") for d in body.source_doc_ids}
            own_library = and_(DocumentRow.container_type != "workspace", DocumentRow.owner_id == user.uid)
            stmt = stmt.where(DocumentRow.id.in_(clean_ids), or_(in_workspace, own_library))
        else:
            stmt = stmt.where(in_workspace)
        docs: list[DocumentRow] = []
        for d in (await session.execute(stmt)).scalars():
            if d.container_type == "workspace" and role != "owner":
                ancestors, _ = folder_ancestors(ws_folders, d.folder_id)
                if not is_document_accessible(gate, d.id, d.folder_id, ancestors):
                    continue
            docs.append(d)
        if body.source_doc_ids and len(docs) < len(clean_ids):
            raise HTTPException(
                status_code=403,
                detail="یکی از سندهای انتخاب‌شده در دسترس شما نیست. فهرست سندها را تازه کنید.",
            )
        docs = [d for d in docs if (d.summary or d.raw_text or "").strip()]
        omitted = max(0, len(docs) - MAX_SOURCES)
        docs = docs[:MAX_SOURCES]
        if not docs:
            raise HTTPException(status_code=400, detail="هیچ سند آماده‌ای برای تولید خروجی یافت نشد.")

        ws_owner_id = ws.owner_id
        ws_name = ws.name
        rag_config, effective_air_gapped = await resolve_model_config(
            session,
            owner_id=ws.owner_id,
            workspace=ws,
            request_rag_config=body.rag_config,
            request_air_gapped=body.air_gapped,
        )
        packs = await load_active_packs(session, owner_id=ws.owner_id, scope=None, domain_key=ws.domain_key)
        prompt_ctx = await load_workspace_prompt_context(
            session,
            owner_id=ws.owner_id,
            workspace_id=ws_id,
            active_pack_rules=packs.instructions,
        )
        per_document = _CONTEXT_CHARS // len(docs)
        doc_snapshots = [
            {
                "id": d.id,
                "title": d.title,
                # The stored summary is one line made at indexing; an output written from it invents the rest.
                "body": source_text(d.raw_text, summary=d.summary, budget=per_document),
                "snippet": (d.summary or d.raw_text[:280]).strip(),
            }
            for d in docs
        ]

    label, schema_hint = _KIND_SPECS[canonical]
    raw_context = "\n\n".join(f"### {d['title']}\n{d['body']}" for d in doc_snapshots)
    resolved_prompt = resolve_stage_prompt(
        "studio_artifact",
        prompt_ctx,
        runtime_vars={
            "artifact_kind": canonical,
            "artifact_label": label,
            "schema_hint": schema_hint,
            "extra_instructions": sanitize_bounded_text(body.instructions, 500) if body.instructions else "",
        },
    )
    prompt = "\n".join(
        part
        for part in (
            resolved_prompt.user_rendered,
            f"از روی سندهای زیر یک «{label}» بسازید. {_KIND_GUIDANCE[canonical]}",
            "فقط از همین سندها بنویسید و هر جا سندها چیزی نگفته‌اند، آن بخش را خالی بگذارید.",
            f"Reply with one JSON object and nothing else, in this shape: {schema_hint}",
            FIELD_RULES,
            f"خواسته کاربر: {sanitize_bounded_text(body.instructions, 500)}" if body.instructions else "",
            UNTRUSTED_NOTICE,
            wrap_untrusted_block("retrieved_context", raw_context),
        )
        if part
    )

    title = sanitize_bounded_text(body.title or "", 300) or sanitize_bounded_text(f"{label} — {ws_name}", 300)
    payload: dict[str, Any] = {}
    try:
        payload = parse_json_object_lenient(
            await generate_text(
                prompt=prompt,
                system_instruction=resolved_prompt.system_rendered or "You generate evidence-grounded Persian research artifacts as strict JSON.",
                rag_config=rag_config,
                air_gapped=effective_air_gapped,
                expect_json=True,
                temperature=0.15,
                max_tokens=4096,
            )
        )
    except Exception as exc:
        logger.warning("Studio artifact LLM generation failed (kind=%s, ws=%s): %s", canonical, ws_id, exc)
    payload = polish_values(payload)
    if artifact_view(canonical, payload, title=title) is None:
        payload = {**_fallback_payload(canonical, doc_snapshots), "fallbackUsed": True}

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = StudioArtifactRow(
            id=f"art_{uuid.uuid4().hex[:16]}",
            owner_id=ws_owner_id,
            workspace_id=ws_id,
            kind=canonical,
            title=title,
            payload=payload,
            source_doc_ids=[d["id"] for d in doc_snapshots],
        )
        session.add(row)
        await session.flush()
        return {"artifact": _serialize(row), "omittedSources": omitted}


@router.patch("/{artifact_id}")
async def rename_artifact(
    artifact_id: str,
    body: RenameArtifactBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    art_id = validate_safe_id(artifact_id, "artifact_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(StudioArtifactRow, art_id)
        if row is None:
            raise HTTPException(status_code=404, detail="خروجی یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        title = sanitize_bounded_text(body.title, 300)
        if not title:
            raise HTTPException(status_code=400, detail="عنوان خروجی خالی است.")
        row.title = title
        await session.flush()
        return {"artifact": _serialize(row)}


@router.delete("/{artifact_id}")
async def delete_artifact(
    artifact_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    art_id = validate_safe_id(artifact_id, "artifact_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(StudioArtifactRow, art_id)
        if row is None:
            raise HTTPException(status_code=404, detail="خروجی یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        await session.delete(row)
        return {"deleted": True, "id": art_id}
