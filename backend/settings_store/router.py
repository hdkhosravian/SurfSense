"""A person's saved settings: the answer model, preferences and the hosts that the server may call for them."""

from __future__ import annotations

import os
import re
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from access_control.workspace_guard import require_workspace_read_access
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import EgressHostRuleRow, UserConnectionRow, UserSettingsRow
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.effective_models import describe_effective_models
from settings_store.egress_rules import default_egress_rules
from settings_store.model_resolution import GEMINI_CHOICE, resolve_model_config
from vault.router import append_hash_chained_audit

router = APIRouter(prefix="/settings", tags=["settings"])

# The helper, vision and rerank models are saved inside ragConfig, and the embedding model with its index.
_ANSWER_SLOT = "text_gen"

_HOST_PATTERN = re.compile(r"^(\*\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$|^(\d{1,3}\.){3}\d{1,3}$")


class UpdateSettingsBody(ApiModel):
    # The endpoint is a saved connection's id, "gemini" or a server address.
    selected_models_by_slot: dict[Literal["text_gen"], str] | None = None
    model_endpoints: dict[Literal["text_gen"], str] | None = None
    rag_config: dict[str, Any] | None = None
    air_gapped: bool | None = None
    searx_url: str | None = Field(default=None, max_length=500)
    reduce_motion: Literal["system", "on", "off"] | None = None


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


async def _ensure_egress_seeded(session: Any, owner_id: str) -> list[EgressHostRuleRow]:
    rows = (
        await session.execute(
            select(EgressHostRuleRow)
            .where(EgressHostRuleRow.owner_id == owner_id)
            .order_by(EgressHostRuleRow.created_at, EgressHostRuleRow.id)
        )
    ).scalars().all()
    if rows:
        return list(rows)
    seeded: list[EgressHostRuleRow] = []
    for rule in default_egress_rules():
        r = EgressHostRuleRow(id=f"egr_{uuid.uuid4().hex[:14]}", owner_id=owner_id, **rule)
        session.add(r)
        seeded.append(r)
    await session.flush()
    return seeded


def _saved_motion(value: Any) -> str:
    # It used to be stored as a boolean.
    return {True: "on", False: "off"}.get(value, value) if value in (True, False, "on", "off") else "system"


def _build_settings_response(
    row: UserSettingsRow,
    egress_rows: list[EgressHostRuleRow],
) -> dict[str, Any]:
    prefs = dict(row.preferences or {})
    endpoint = (row.model_endpoints or {}).get(_ANSWER_SLOT) or ""
    # A name without a server was saved by an older version and selects nothing.
    model_id = (row.selected_models_by_slot or {}).get(_ANSWER_SLOT) if endpoint else ""
    return {
        "settings": {
            "selectedModelsBySlot": {_ANSWER_SLOT: model_id or ""},
            "modelEndpoints": {_ANSWER_SLOT: endpoint},
            "airGapped": prefs.get("airGapped") is not False,
            "searxUrl": prefs.get("searxUrl") or "",
            "reduceMotion": _saved_motion(prefs.get("reduceMotion")),
            "ragConfig": prefs.get("ragConfig"),
        },
        "egressHosts": [_serialize_egress(r) for r in egress_rows],
        "serverCeilingHosts": _server_egress_ceiling(),
    }


async def load_or_create_settings(session: Any, uid: str) -> UserSettingsRow:
    row = await session.get(UserSettingsRow, uid)
    if row is None:
        # Two first requests can arrive together.
        await session.execute(insert(UserSettingsRow).values(owner_id=uid).on_conflict_do_nothing())
        row = await session.get(UserSettingsRow, uid)
    return row


@router.get("")
async def get_settings(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await load_or_create_settings(session, user.uid)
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
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await load_or_create_settings(session, user.uid)
        await session.refresh(row, with_for_update=True)
        audited: dict[str, Any] = {}

        if body.selected_models_by_slot is not None or body.model_endpoints is not None:
            models = {**(row.selected_models_by_slot or {}), **(body.selected_models_by_slot or {})}
            endpoints = {**(row.model_endpoints or {}), **(body.model_endpoints or {})}
            model_id = sanitize_bounded_text(models.get(_ANSWER_SLOT) or "", 180)
            endpoint = sanitize_bounded_text(endpoints.get(_ANSWER_SLOT) or "", 500)
            await _require_usable_endpoint(session, user.uid, endpoint)
            row.selected_models_by_slot = {_ANSWER_SLOT: model_id}
            row.model_endpoints = {_ANSWER_SLOT: endpoint}
            audited["answerModel"] = model_id

        prefs = dict(row.preferences or {})
        if body.rag_config is not None:
            prefs["ragConfig"] = body.rag_config
        if body.air_gapped is not None:
            prefs["airGapped"] = audited["airGapped"] = body.air_gapped
        if body.searx_url is not None:
            prefs["searxUrl"] = sanitize_bounded_text(body.searx_url, 500)
        if body.reduce_motion is not None:
            prefs["reduceMotion"] = body.reduce_motion
        row.preferences = prefs

        await session.flush()
        if audited:
            await append_hash_chained_audit(
                session,
                owner_id=user.uid,
                actor_uid=user.uid,
                workspace_id=None,
                action="settings.updated",
                severity="info",
                details=audited,
            )
        egress_rows = await _ensure_egress_seeded(session, user.uid)
        return {"saved": True, **_build_settings_response(row, egress_rows)}


async def _require_usable_endpoint(session: Any, uid: str, endpoint: str) -> None:
    if not endpoint or endpoint == GEMINI_CHOICE or endpoint.startswith(("http://", "https://")):
        return
    connection = await session.get(UserConnectionRow, endpoint)
    if connection is None or connection.owner_id != uid:
        raise HTTPException(status_code=400, detail="اتصال انتخاب‌شده برای این مدل پیدا نشد.")


@router.get("/effective-models")
async def get_effective_models(
    request: Request,
    workspace_id: str | None = Query(default=None, alias="workspaceId"),
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """The model that each feature would call now, in a workspace or in the caller's own library."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        workspace = None
        if workspace_id:
            workspace, _, _ = await require_workspace_read_access(
                session, validate_safe_id(workspace_id, "workspace_id"), user.uid
            )
        owner_id = workspace.owner_id if workspace is not None else user.uid
        resolved = await resolve_model_config(session, owner_id=owner_id, workspace=workspace)
    return {
        "airGapped": resolved.air_gapped,
        "models": await describe_effective_models(resolved, show_addresses=owner_id == user.uid),
    }


@router.get("/egress-hosts")
async def list_egress_hosts(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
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
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    raw_host = (body.host or body.host_pattern or "").strip().lower().rstrip(".")
    if not raw_host or not _HOST_PATTERN.match(raw_host):
        raise HTTPException(status_code=400, detail="فرمت دامنه یا نشانی میزبان معتبر نیست.")
    if raw_host in {"169.254.169.254", "metadata.google.internal", "metadata.goog"}:
        raise HTTPException(status_code=400, detail="آدرس‌های متادیتای ابری هرگز مجاز نیستند.")

    resolved_label = body.label if body.label is not None else (body.purpose or raw_host)
    resolved_enabled = body.enabled if body.enabled is not None else (True if body.allowed is None else body.allowed)

    async with tenant_session(pool.session_factory, user.uid) as session:
        # One rule off and a copy of it on would leave the host allowed.
        twin = select(EgressHostRuleRow.id).where(
            EgressHostRuleRow.owner_id == user.uid,
            EgressHostRuleRow.host == raw_host,
            EgressHostRuleRow.category == body.category,
        )
        if (await session.execute(twin)).first():
            raise HTTPException(status_code=409, detail="برای این میزبان و این کاربرد قبلاً قانونی ثبت شده است.")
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
                .order_by(EgressHostRuleRow.created_at, EgressHostRuleRow.id)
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
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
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
                .order_by(EgressHostRuleRow.created_at, EgressHostRuleRow.id)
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
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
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
                .order_by(EgressHostRuleRow.created_at, EgressHostRuleRow.id)
            )
        ).scalars().all()
        return {
            "deleted": True,
            "id": rid,
            "egressHosts": [_serialize_egress(r) for r in all_rows],
        }
