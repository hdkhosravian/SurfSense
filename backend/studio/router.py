"""Studio Artifacts router supporting all 9 grounded Persian artifact kinds persisted in PostgreSQL."""

from __future__ import annotations

import logging
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

logger = logging.getLogger(__name__)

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
from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.prompt_safety import wrap_untrusted_block
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

router = APIRouter(prefix="/studio", tags=["studio"])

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
        '{"title": "...", "durationEstimate": "۴ دقیقه", "dialogue": [{"speaker": "میزبان", "text": "..."}]}',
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


class GenerateArtifactBody(ApiModel):
    workspace_id: str
    kind: StudioArtifactKind
    title: str | None = None
    source_doc_ids: list[str] = []
    instructions: str = ""
    rag_config: dict[str, Any] = {}
    air_gapped: bool | None = None


class RenameArtifactBody(ApiModel):
    title: str


def _canonical_kind(kind: str) -> str:
    return _ALIAS_TO_CANONICAL.get(kind, kind)


def _serialize(row: StudioArtifactRow) -> dict[str, Any]:
    canonical = _canonical_kind(row.kind)
    payload = row.payload if isinstance(row.payload, dict) else {}
    return {
        "id": row.id,
        "workspaceId": row.workspace_id,
        "kind": canonical,
        "title": row.title,
        "payload": payload,
        "sourceDocIds": row.source_doc_ids,
        "encryptedPayload": row.encrypted_payload,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        # Frontend convenience projection so ArtifactAtelier renders directly without adapters.
        "mindmap": payload if canonical == "mindmap" else None,
        "podcast": payload if canonical == "podcast" else None,
        "brief": payload if canonical == "summary" else None,
        "quiz": payload if canonical == "quiz" else None,
        "slides": payload if canonical == "slides" else None,
        "flashcards": payload if canonical == "flashcards" else None,
        "webpage": payload if canonical == "webpage" else None,
        "infographic": payload if canonical == "infographic" else None,
        "documentOutput": payload if canonical == "document" else None,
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


@router.get("/workspaces/{workspace_id}/artifacts")
@router.get("/workspaces/{workspace_id}")
async def list_artifacts(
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
                select(StudioArtifactRow)
                .where(StudioArtifactRow.workspace_id == ws_id)
                .order_by(StudioArtifactRow.created_at.desc())
            )
        ).scalars().all()
        return {"artifacts": [_serialize(r) for r in rows]}


@router.post("/artifacts/generate", status_code=201)
@router.post("/generate", status_code=201)
async def generate_artifact(
    body: GenerateArtifactBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Generate a grounded Studio artifact without holding a DB session open across LLM calls."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    canonical = _canonical_kind(body.kind)

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])

        stmt = select(DocumentRow).where(
            DocumentRow.container_type == "workspace",
            DocumentRow.container_id == ws_id,
            DocumentRow.is_deleted.is_(False),
        )
        if body.source_doc_ids:
            clean_ids = [validate_safe_id(d, "document_id") for d in body.source_doc_ids]
            stmt = stmt.where(DocumentRow.id.in_(clean_ids))
        raw_docs = (await session.execute(stmt.limit(40))).scalars().all()
        docs: list[DocumentRow] = []
        for d in raw_docs:
            if role == "owner":
                docs.append(d)
                continue
            ancestors, _ = folder_ancestors(ws_folders, d.folder_id)
            if is_document_accessible(gate, d.id, d.folder_id, ancestors):
                docs.append(d)
            elif body.source_doc_ids:
                raise HTTPException(
                    status_code=403,
                    detail="مجوز دسترسی به یکی از اسناد انتخاب‌شده برای تولید خروجی را ندارید.",
                )
        docs = docs[:12]
        if not docs:
            raise HTTPException(status_code=400, detail="هیچ سند فعالی برای تولید خروجی یافت نشد.")

        ws_owner_id = ws.owner_id
        ws_name = ws.name
        ws_rag_config = dict(ws.rag_config or {})
        ws_air_gapped = ws.air_gapped
        prompt_ctx = await load_workspace_prompt_context(
            session,
            owner_id=ws.owner_id,
            workspace_id=ws_id,
        )
        doc_snapshots = [
            {
                "id": d.id,
                "title": d.title,
                "body": (d.summary or d.raw_text)[:2200],
                "snippet": (d.summary or d.raw_text[:280]).strip(),
            }
            for d in docs
        ]

    effective_air_gapped = ws_air_gapped if body.air_gapped is None else (body.air_gapped or ws_air_gapped)
    label, schema_hint = _KIND_SPECS[canonical]
    raw_context = "\n\n".join(f"### {d['title']}\n{d['body']}" for d in doc_snapshots)
    resolved_prompt = resolve_stage_prompt(
        "studio_artifact",
        prompt_ctx,
        runtime_variables={
            "artifact_kind": canonical,
            "artifact_label": label,
            "schema_hint": schema_hint,
            "extra_instructions": sanitize_bounded_text(body.instructions, 500) if body.instructions else "",
        },
    )
    prompt = (
        f"{resolved_prompt.user_template}\n"
        f"Return STRICT JSON matching this shape: {schema_hint}\n"
        + (f"Extra instructions: {sanitize_bounded_text(body.instructions, 500)}\n" if body.instructions else "")
        + "\n"
        + wrap_untrusted_block("retrieved_context", raw_context)
    )

    payload: dict[str, Any] = {}
    llm_error: str | None = None
    fallback_used = False
    try:
        raw = await generate_text(
            prompt=prompt,
            system_instruction=resolved_prompt.system_prompt or "You generate evidence-grounded Persian research artifacts as strict JSON.",
            rag_config=body.rag_config or ws_rag_config,
            air_gapped=effective_air_gapped,
            expect_json=True,
            temperature=0.15,
            max_tokens=2048,
        )
        payload = parse_json_object_lenient(raw)
        if not payload:
            llm_error = "پاسخ مدل ساختار JSON معتبر نداشت؛ نسخه پشتیبان مبتنی بر اسناد تولید شد."
    except Exception as exc:
        logger.warning("Studio artifact LLM generation failed (kind=%s, ws=%s): %s", canonical, ws_id, exc)
        llm_error = str(exc)[:300]
        payload = {}

    if not payload:
        fallback_used = True
        payload = _fallback_payload(canonical, doc_snapshots)

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = StudioArtifactRow(
            id=f"art_{uuid.uuid4().hex[:16]}",
            owner_id=ws_owner_id,
            workspace_id=ws_id,
            kind=canonical,
            title=sanitize_bounded_text(body.title or f"{label} — {ws_name}", 300),
            payload=payload,
            source_doc_ids=[d["id"] for d in doc_snapshots],
        )
        session.add(row)
        await session.flush()
        return {
            "artifact": _serialize(row),
            "fallbackUsed": fallback_used,
            "llmError": llm_error,
        }


@router.patch("/artifacts/{artifact_id}")
@router.patch("/{artifact_id}")
async def rename_artifact(
    artifact_id: str,
    body: RenameArtifactBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    art_id = validate_safe_id(artifact_id, "artifact_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(StudioArtifactRow, art_id)
        if row is None:
            raise HTTPException(status_code=404, detail="خروجی یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        row.title = sanitize_bounded_text(body.title, 300)
        await session.flush()
        return {"artifact": _serialize(row)}


@router.delete("/artifacts/{artifact_id}")
@router.delete("/{artifact_id}")
async def delete_artifact(
    artifact_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    art_id = validate_safe_id(artifact_id, "artifact_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(StudioArtifactRow, art_id)
        if row is None:
            raise HTTPException(status_code=404, detail="خروجی یافت نشد.")
        await require_workspace_write_access(session, row.workspace_id, user.uid)
        await session.delete(row)
        return {"deleted": True, "id": art_id}
