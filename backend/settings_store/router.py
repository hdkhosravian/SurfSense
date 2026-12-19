"""Persistent user settings (all 5 model slots) and dynamic egress allowlist rules with server ceiling."""

from __future__ import annotations

import os
import re
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import select

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import EgressHostRuleRow, UserSettingsRow
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from vault.router import append_hash_chained_audit

router = APIRouter(prefix="/settings", tags=["settings"])

DEFAULT_MODELS_BY_SLOT: dict[str, str] = {
    "text_gen": "qwen2.5:14b-instruct",
    "vision_ocr": "qwen2.5vl:7b",
    "transcription": "whisper-large-v3-turbo",
    "embeddings": "qwen3-embedding:0.6b",
    "reranker": "bge-reranker-v2-m3",
}

DEFAULT_EGRESS_SEEDS: tuple[tuple[str, str, str, bool], ...] = (
    ("localhost", "مدل‌های محلی Ollama / vLLM", "local_llm", True),
    ("127.0.0.1", "سرویس محلی Loopback", "local_llm", True),
    ("generativelanguage.googleapis.com", "درگاه مدل Gemini (در حالت آنلاین)", "cloud_llm", False),
)

_HOST_PATTERN = re.compile(r"^(\*\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$|^(\d{1,3}\.){3}\d{1,3}$")


class UpdateModelsBody(ApiModel):
    selected_models_by_slot: dict[str, str]
    model_endpoints: dict[str, str] = Field(default_factory=dict)
    preferences: dict[str, Any] = Field(default_factory=dict)


class UpdateSettingsBody(ApiModel):
    selected_models_by_slot: dict[str, str] | None = None
    model_endpoints: dict[str, str] | None = None
    preferences: dict[str, Any] | None = None
    rag_config: dict[str, Any] | None = None
    air_gapped: bool | None = None
    searx_url: str | None = None
    office_support_enabled: bool | None = None
    reduce_motion: bool | None = None
    locale: str | None = None
    theme: str | None = None
    density: str | None = None
    auto_citation_check: bool | None = None
    active_embedding_index_id: str | None = None


class CreateEgressHostBody(ApiModel):
    host: str | None = Field(default=None, min_length=2, max_length=255)
    host_pattern: str | None = Field(default=None, min_length=2, max_length=255)
    label: str | None = Field(default=None, max_length=200)
    purpose: str | None = Field(default=None, max_length=200)
    category: Literal["local_llm", "cloud_llm", "web_import", "mcp", "general"] = "general"
    enabled: bool | None = None
    allowed: bool | None = None


class UpdateEgressHostBody(ApiModel):
    label: str | None = Field(default=None, max_length=200)
    purpose: str | None = Field(default=None, max_length=200)
    category: Literal["local_llm", "cloud_llm", "web_import", "mcp", "general"] | None = None
    enabled: bool | None = None
    allowed: bool | None = None


def _server_egress_ceiling() -> list[str]:
    raw = os.environ.get("ALLOWED_OUTBOUND_HOSTS", "").strip()
    if not raw:
        return []
    return sorted({part.strip().lower() for part in raw.split(",") if part.strip()})


def _serialize_egress(row: EgressHostRuleRow) -> dict[str, Any]:
    return {
        "id": row.id,
        "host": row.host,
        "hostPattern": row.host,
        "label": row.label,
        "purpose": row.label,
        "category": row.category,
        "enabled": row.enabled,
        "allowed": row.enabled,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


async def load_user_active_egress_hosts(session: Any, owner_id: str) -> set[str]:
    """Return enabled egress host patterns configured by this tenant."""
    rows = (
        await session.execute(
            select(EgressHostRuleRow.host).where(
                EgressHostRuleRow.owner_id == owner_id,
                EgressHostRuleRow.enabled.is_(True),
            )
        )
    ).all()
    return {str(r[0]).lower() for r in rows if r[0]}


async def _ensure_egress_seeded(session: Any, owner_id: str) -> list[EgressHostRuleRow]:
    rows = (
        await session.execute(
            select(EgressHostRuleRow)
            .where(EgressHostRuleRow.owner_id == owner_id)
            .order_by(EgressHostRuleRow.created_at.asc())
        )
    ).scalars().all()
    if rows:
        return list(rows)
    seeded: list[EgressHostRuleRow] = []
    for host, label, category, enabled in DEFAULT_EGRESS_SEEDS:
        r = EgressHostRuleRow(
            id=f"egr_{uuid.uuid4().hex[:14]}",
            owner_id=owner_id,
            host=host,
            label=label,
            category=category,
            enabled=enabled,
        )
        session.add(r)
        seeded.append(r)
    await session.flush()
    return seeded


def _build_settings_response(
    row: UserSettingsRow,
    egress_rows: list[EgressHostRuleRow],
) -> dict[str, Any]:
    merged_slots = {**DEFAULT_MODELS_BY_SLOT, **(row.selected_models_by_slot or {})}
    prefs = dict(row.preferences or {})
    ceiling = _server_egress_ceiling()
    egress_payload = [_serialize_egress(r) for r in egress_rows]
    settings_obj: dict[str, Any] = {
        **prefs,
        "selectedModelsBySlot": merged_slots,
        "modelEndpoints": row.model_endpoints or {},
        "preferences": prefs,
    }
    return {
        "settings": settings_obj,
        "selectedModelsBySlot": merged_slots,
        "modelEndpoints": row.model_endpoints or {},
        "preferences": prefs,
        "egressHosts": egress_payload,
        "serverCeilingHosts": ceiling,
        "serverEnforcedEgressCeiling": ceiling,
    }


@router.get("")
async def get_settings(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserSettingsRow, user.uid)
        if row is None:
            row = UserSettingsRow(
                owner_id=user.uid,
                selected_models_by_slot=dict(DEFAULT_MODELS_BY_SLOT),
                model_endpoints={},
                preferences={},
            )
            session.add(row)
            await session.flush()
        egress_rows = await _ensure_egress_seeded(session, user.uid)
        return _build_settings_response(row, egress_rows)


@router.put("")
async def update_settings(
    body: UpdateSettingsBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    allowed_slots = set(DEFAULT_MODELS_BY_SLOT.keys())
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserSettingsRow, user.uid)
        if row is None:
            row = UserSettingsRow(
                owner_id=user.uid,
                selected_models_by_slot=dict(DEFAULT_MODELS_BY_SLOT),
                model_endpoints={},
                preferences={},
            )
            session.add(row)

        if body.selected_models_by_slot is not None:
            clean_slots = {**DEFAULT_MODELS_BY_SLOT, **(row.selected_models_by_slot or {})}
            for k, v in body.selected_models_by_slot.items():
                if k in allowed_slots and isinstance(v, str) and v.strip():
                    clean_slots[k] = sanitize_bounded_text(v, 180)
            row.selected_models_by_slot = clean_slots

        if body.model_endpoints is not None:
            clean_endpoints = {
                k: sanitize_bounded_text(v, 500)
                for k, v in body.model_endpoints.items()
                if k in allowed_slots and isinstance(v, str)
            }
            row.model_endpoints = {**(row.model_endpoints or {}), **clean_endpoints}

        prefs = dict(row.preferences or {})
        if body.preferences:
            prefs.update(body.preferences)
        if body.rag_config is not None:
            prefs["ragConfig"] = body.rag_config
        if body.air_gapped is not None:
            prefs["airGapped"] = body.air_gapped
        if body.searx_url is not None:
            prefs["searxUrl"] = sanitize_bounded_text(body.searx_url, 500)
        if body.office_support_enabled is not None:
            prefs["officeSupportEnabled"] = body.office_support_enabled
        if body.reduce_motion is not None:
            prefs["reduceMotion"] = body.reduce_motion
        if body.locale is not None:
            prefs["locale"] = sanitize_bounded_text(body.locale, 16)
        if body.theme is not None:
            prefs["theme"] = sanitize_bounded_text(body.theme, 32)
        if body.density is not None:
            prefs["density"] = sanitize_bounded_text(body.density, 32)
        if body.auto_citation_check is not None:
            prefs["autoCitationCheck"] = body.auto_citation_check
        if body.active_embedding_index_id is not None:
            prefs["activeEmbeddingIndexId"] = sanitize_bounded_text(body.active_embedding_index_id, 128)
        row.preferences = prefs

        await session.flush()
        egress_rows = await _ensure_egress_seeded(session, user.uid)
        return {"saved": True, **_build_settings_response(row, egress_rows)}


@router.put("/models")
async def update_models(
    body: UpdateModelsBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    allowed_slots = set(DEFAULT_MODELS_BY_SLOT.keys())
    clean_slots: dict[str, str] = dict(DEFAULT_MODELS_BY_SLOT)
    for k, v in body.selected_models_by_slot.items():
        if k in allowed_slots and isinstance(v, str) and v.strip():
            clean_slots[k] = sanitize_bounded_text(v, 180)
    clean_endpoints = {
        k: sanitize_bounded_text(v, 500)
        for k, v in body.model_endpoints.items()
        if k in allowed_slots and isinstance(v, str)
    }

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserSettingsRow, user.uid)
        if row is None:
            row = UserSettingsRow(
                owner_id=user.uid,
                selected_models_by_slot=clean_slots,
                model_endpoints=clean_endpoints,
                preferences=body.preferences,
            )
            session.add(row)
        else:
            row.selected_models_by_slot = clean_slots
            if clean_endpoints:
                row.model_endpoints = {**(row.model_endpoints or {}), **clean_endpoints}
            if body.preferences:
                row.preferences = {**(row.preferences or {}), **body.preferences}
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="settings.models.updated",
            severity="info",
            details={"slots": clean_slots},
        )
    return {"saved": True, "selectedModelsBySlot": clean_slots, "modelEndpoints": clean_endpoints}


@router.get("/egress-hosts")
async def list_egress_hosts(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = await _ensure_egress_seeded(session, user.uid)
        ceiling = _server_egress_ceiling()
        return {
            "egressHosts": [_serialize_egress(r) for r in rows],
            "serverCeilingHosts": ceiling,
            "serverEnforcedEgressCeiling": ceiling,
        }


@router.post("/egress-hosts", status_code=201)
async def create_egress_host(
    body: CreateEgressHostBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    raw_host = (body.host or body.host_pattern or "").strip().lower().rstrip(".")
    if not raw_host or not _HOST_PATTERN.match(raw_host):
        raise HTTPException(status_code=400, detail="فرمت دامنه یا نشانی میزبان معتبر نیست.")
    if raw_host in {"169.254.169.254", "metadata.google.internal", "metadata.goog"}:
        raise HTTPException(status_code=400, detail="آدرس‌های متادیتای ابری هرگز مجاز نیستند.")

    resolved_label = body.label if body.label is not None else (body.purpose or raw_host)
    resolved_enabled = body.enabled if body.enabled is not None else (True if body.allowed is None else body.allowed)

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = EgressHostRuleRow(
            id=f"egr_{uuid.uuid4().hex[:14]}",
            owner_id=user.uid,
            host=raw_host,
            label=sanitize_bounded_text(resolved_label or raw_host, 200),
            category=body.category,
            enabled=resolved_enabled,
        )
        session.add(row)
        await session.flush()
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="settings.egress_host.created",
            severity="warning",
            details={"host": raw_host, "enabled": resolved_enabled},
        )
        all_rows = (
            await session.execute(
                select(EgressHostRuleRow)
                .where(EgressHostRuleRow.owner_id == user.uid)
                .order_by(EgressHostRuleRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "egressHost": _serialize_egress(row),
            "egressHosts": [_serialize_egress(r) for r in all_rows],
        }


@router.patch("/egress-hosts/{rule_id}")
async def update_egress_host(
    rule_id: str,
    body: UpdateEgressHostBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    rid = validate_safe_id(rule_id, "rule_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(EgressHostRuleRow, rid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="قانون خروج شبکه یافت نشد.")
        new_label = body.label if body.label is not None else body.purpose
        if new_label is not None:
            row.label = sanitize_bounded_text(new_label, 200)
        if body.category is not None:
            row.category = body.category
        new_enabled = body.enabled if body.enabled is not None else body.allowed
        if new_enabled is not None:
            row.enabled = new_enabled
        await session.flush()
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="settings.egress_host.updated",
            severity="warning",
            details={"host": row.host, "enabled": row.enabled},
        )
        all_rows = (
            await session.execute(
                select(EgressHostRuleRow)
                .where(EgressHostRuleRow.owner_id == user.uid)
                .order_by(EgressHostRuleRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "egressHost": _serialize_egress(row),
            "egressHosts": [_serialize_egress(r) for r in all_rows],
        }


@router.delete("/egress-hosts/{rule_id}")
async def delete_egress_host(
    rule_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    rid = validate_safe_id(rule_id, "rule_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(EgressHostRuleRow, rid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="قانون خروج شبکه یافت نشد.")
        host = row.host
        await session.delete(row)
        await session.flush()
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="settings.egress_host.deleted",
            severity="warning",
            details={"host": host},
        )
        all_rows = (
            await session.execute(
                select(EgressHostRuleRow)
                .where(EgressHostRuleRow.owner_id == user.uid)
                .order_by(EgressHostRuleRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "deleted": True,
            "id": rid,
            "egressHosts": [_serialize_egress(r) for r in all_rows],
        }
