"""REST routes for dynamic domain profiles and prompt template management."""

from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import Field
from sqlalchemy import select

from access_control.workspace_guard import (
    require_workspace_read_access,
    require_workspace_write_access,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DomainProfileRow, PromptTemplateRow, WorkspaceRow
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

from .presets import (
    PROMPT_STAGE_DEFINITIONS,
    list_builtin_profiles,
    merge_domain_profile,
)
from .prompt_resolver import (
    VALID_PROMPT_STAGES,
    PromptResolutionContext,
    resolve_stage_prompt,
    resolve_workspace_prompts,
)

router = APIRouter(prefix="/domains", tags=["domains"])


class CreateDomainProfileRequest(ApiModel):
    domain_key: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=1, max_length=160)
    english_name: str = Field(default="", max_length=160)
    description: str = Field(default="", max_length=2000)
    base_preset: str = Field(default="general", max_length=64)
    config: dict[str, Any] = Field(default_factory=dict)


class UpdateDomainProfileRequest(ApiModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    english_name: str | None = Field(default=None, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    config: dict[str, Any] | None = None


class UpsertPromptTemplateRequest(ApiModel):
    workspace_id: str | None = None
    domain_key: str = Field(default="general", max_length=64)
    system_prompt: str = Field(default="", max_length=24000)
    user_template: str = Field(default="", max_length=24000)
    is_active: bool = True


class PreviewPromptRequest(ApiModel):
    workspace_id: str | None = None
    domain_key: str = Field(default="general", max_length=64)
    stage: str = Field(min_length=2, max_length=64)
    system_prompt: str | None = None
    user_template: str | None = None
    domain_profile_override: dict[str, Any] | None = None
    sample_variables: dict[str, Any] = Field(default_factory=dict)


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    return pool


def _serialize_custom_profile(row: DomainProfileRow) -> dict[str, Any]:
    merged = merge_domain_profile(row.domain_key, row.config_json or {})
    merged.update(
        {
            "id": row.id,
            "domainKey": row.domain_key,
            "name": row.name,
            "englishName": row.english_name or merged.get("englishName", ""),
            "description": row.description or merged.get("description", ""),
            "isBuiltin": False,
            "createdAt": row.created_at.isoformat() if row.created_at else None,
            "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
        }
    )
    return merged


async def load_workspace_prompt_context(
    session: Any,
    *,
    owner_id: str,
    workspace_id: str | None = None,
    domain_key: str | None = None,
    active_pack_rules: list[str] | None = None,
) -> PromptResolutionContext:
    """Load merged domain profile and layered DB prompt templates for a workspace."""
    ws: WorkspaceRow | None = None
    if workspace_id:
        ws = await session.get(WorkspaceRow, workspace_id)

    resolved_domain = (domain_key or (ws.domain_key if ws else "general") or "general").strip().lower()
    ws_profile = dict(ws.domain_profile or {}) if ws else {}
    ws_prompt_cfg = dict(ws.prompt_config or {}) if ws else {}

    custom_profile_stmt = select(DomainProfileRow).where(
        DomainProfileRow.owner_id == owner_id,
        DomainProfileRow.domain_key == resolved_domain,
    )
    custom_profile = (await session.execute(custom_profile_stmt)).scalars().first()
    merged_override: dict[str, Any] = {}
    if custom_profile and isinstance(custom_profile.config_json, dict):
        merged_override.update(custom_profile.config_json)
        merged_override["name"] = custom_profile.name
        if custom_profile.description:
            merged_override["description"] = custom_profile.description
    if ws_profile:
        merged_override.update(ws_profile)

    db_templates: dict[str, dict[str, Any]] = {}
    tpl_stmt = select(PromptTemplateRow).where(
        PromptTemplateRow.owner_id == owner_id,
        PromptTemplateRow.is_active.is_(True),
    )
    rows = (await session.execute(tpl_stmt)).scalars().all()

    for row in rows:
        if row.workspace_id is None and row.domain_key == resolved_domain:
            db_templates[row.stage] = {
                "id": row.id,
                "systemPrompt": row.system_prompt,
                "userTemplate": row.user_template,
                "version": row.version,
                "source": "tenant_template",
            }
    if workspace_id:
        for row in rows:
            if row.workspace_id == workspace_id:
                db_templates[row.stage] = {
                    "id": row.id,
                    "systemPrompt": row.system_prompt,
                    "userTemplate": row.user_template,
                    "version": row.version,
                    "source": "workspace_template",
                }

    return PromptResolutionContext(
        workspace_name=ws.name if ws else "فضای کاری",
        domain_key=resolved_domain,
        domain_profile=merged_override,
        workspace_prompt_config=ws_prompt_cfg,
        db_templates=db_templates,
        active_pack_rules=active_pack_rules or [],
    )


@router.get("/profiles")
async def list_domain_profiles(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    async with tenant_session(pool.session_factory, user.uid) as session:
        stmt = (
            select(DomainProfileRow)
            .where(DomainProfileRow.owner_id == user.uid)
            .order_by(DomainProfileRow.updated_at.desc())
        )
        custom_rows = (await session.execute(stmt)).scalars().all()
        builtins = list_builtin_profiles()
        customs = [_serialize_custom_profile(row) for row in custom_rows]
        return {
            "profiles": [*builtins, *customs],
            "builtinCount": len(builtins),
            "customCount": len(customs),
            "stages": PROMPT_STAGE_DEFINITIONS,
        }


@router.post("/profiles", status_code=201)
async def create_domain_profile(
    body: CreateDomainProfileRequest,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    normalized_key = sanitize_bounded_text(body.domain_key, 64).lower().replace(" ", "_")
    base_cfg = merge_domain_profile(body.base_preset, body.config)
    base_cfg["domainKey"] = normalized_key
    base_cfg["name"] = sanitize_bounded_text(body.name, 160)
    if body.english_name:
        base_cfg["englishName"] = sanitize_bounded_text(body.english_name, 160)
    if body.description:
        base_cfg["description"] = sanitize_bounded_text(body.description, 2000)

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = DomainProfileRow(
            id=f"dp_{uuid.uuid4().hex[:16]}",
            owner_id=user.uid,
            domain_key=normalized_key,
            name=base_cfg["name"],
            english_name=sanitize_bounded_text(body.english_name, 160),
            description=sanitize_bounded_text(body.description, 2000),
            config_json=base_cfg,
        )
        session.add(row)
        await session.flush()
        return {"profile": _serialize_custom_profile(row)}


@router.patch("/profiles/{profile_id}")
async def update_domain_profile(
    profile_id: str,
    body: UpdateDomainProfileRequest,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    safe_id = validate_safe_id(profile_id, "profile_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(DomainProfileRow, safe_id)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Domain profile not found.")
        if body.name is not None:
            row.name = sanitize_bounded_text(body.name, 160)
        if body.english_name is not None:
            row.english_name = sanitize_bounded_text(body.english_name, 160)
        if body.description is not None:
            row.description = sanitize_bounded_text(body.description, 2000)
        if body.config is not None:
            row.config_json = merge_domain_profile(
                row.domain_key, {**(row.config_json or {}), **body.config}
            )
        await session.flush()
        return {"profile": _serialize_custom_profile(row)}


@router.delete("/profiles/{profile_id}")
async def delete_domain_profile(
    profile_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    safe_id = validate_safe_id(profile_id, "profile_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(DomainProfileRow, safe_id)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Domain profile not found.")
        await session.delete(row)
        await session.flush()
        return {"deleted": True, "id": safe_id}


@router.get("/prompts")
async def list_resolved_prompts(
    request: Request,
    workspaceId: str | None = Query(default=None),
    domainKey: str | None = Query(default=None),
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspaceId, "workspace_id") if workspaceId else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        if ws_id:
            ws, _, _ = await require_workspace_read_access(session, ws_id, user.uid)
            owner_id = ws.owner_id
        ctx = await load_workspace_prompt_context(
            session,
            owner_id=owner_id,
            workspace_id=ws_id,
            domain_key=domainKey,
        )
        return {
            "workspaceId": ws_id,
            "domainKey": ctx.domain_key,
            "prompts": resolve_workspace_prompts(ctx),
        }


@router.put("/prompts/{stage}")
async def upsert_prompt_template(
    stage: str,
    body: UpsertPromptTemplateRequest,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    stage_key = stage.strip().lower()
    if stage_key not in VALID_PROMPT_STAGES:
        raise HTTPException(status_code=400, detail=f"Unsupported prompt stage: {stage}")

    pool = _db_pool(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        domain_key = (body.domain_key or "general").strip().lower()
        ws: WorkspaceRow | None = None
        if ws_id:
            ws = await require_workspace_write_access(session, ws_id, user.uid)
            owner_id = ws.owner_id
            domain_key = ws.domain_key or domain_key

        stmt = select(PromptTemplateRow).where(
            PromptTemplateRow.owner_id == owner_id,
            PromptTemplateRow.stage == stage_key,
            PromptTemplateRow.workspace_id == ws_id
            if ws_id
            else PromptTemplateRow.workspace_id.is_(None),
            PromptTemplateRow.domain_key == domain_key,
        )
        existing = (await session.execute(stmt)).scalars().first()
        if existing is not None:
            existing.system_prompt = body.system_prompt
            existing.user_template = body.user_template
            existing.is_active = body.is_active
            existing.version = int(existing.version or 1) + 1
            row = existing
        else:
            row = PromptTemplateRow(
                id=f"pt_{uuid.uuid4().hex[:16]}",
                owner_id=owner_id,
                workspace_id=ws_id,
                domain_key=domain_key,
                stage=stage_key,
                system_prompt=body.system_prompt,
                user_template=body.user_template,
                is_active=body.is_active,
                version=1,
            )
            session.add(row)

        if ws is not None:
            cfg = dict(ws.prompt_config or {})
            cfg[stage_key] = {
                "systemPrompt": body.system_prompt,
                "userTemplate": body.user_template,
                "version": row.version,
            }
            ws.prompt_config = cfg

        await session.flush()

        ctx = await load_workspace_prompt_context(
            session,
            owner_id=owner_id,
            workspace_id=ws_id,
            domain_key=domain_key,
        )
        resolved = resolve_stage_prompt(stage_key, ctx)
        return {
            "saved": True,
            "id": row.id,
            "stage": stage_key,
            "version": row.version,
            "source": resolved.source,
            "systemPrompt": resolved.system_template,
            "userTemplate": resolved.user_template,
            "systemRendered": resolved.system_rendered,
            "userRendered": resolved.user_rendered,
        }


@router.delete("/prompts/{stage}")
async def reset_prompt_template(
    stage: str,
    request: Request,
    workspaceId: str | None = Query(default=None),
    domainKey: str = Query(default="general"),
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    stage_key = stage.strip().lower()
    if stage_key not in VALID_PROMPT_STAGES:
        raise HTTPException(status_code=400, detail=f"Unsupported prompt stage: {stage}")

    pool = _db_pool(request)
    ws_id = validate_safe_id(workspaceId, "workspace_id") if workspaceId else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        resolved_domain = domainKey.strip().lower() or "general"
        if ws_id:
            ws = await require_workspace_write_access(session, ws_id, user.uid)
            owner_id = ws.owner_id
            resolved_domain = ws.domain_key or resolved_domain
            cfg = dict(ws.prompt_config or {})
            if stage_key in cfg:
                cfg.pop(stage_key, None)
                ws.prompt_config = cfg

        stmt = select(PromptTemplateRow).where(
            PromptTemplateRow.owner_id == owner_id,
            PromptTemplateRow.stage == stage_key,
            PromptTemplateRow.workspace_id == ws_id
            if ws_id
            else PromptTemplateRow.workspace_id.is_(None),
        )
        rows = (await session.execute(stmt)).scalars().all()
        for row in rows:
            await session.delete(row)

        await session.flush()

        ctx = await load_workspace_prompt_context(
            session,
            owner_id=owner_id,
            workspace_id=ws_id,
            domain_key=resolved_domain,
        )
        resolved = resolve_stage_prompt(stage_key, ctx)
        return {
            "reset": True,
            "stage": stage_key,
            "source": resolved.source,
            "systemPrompt": resolved.system_template,
            "userTemplate": resolved.user_template,
            "systemRendered": resolved.system_rendered,
            "userRendered": resolved.user_rendered,
        }


@router.post("/prompts/preview")
async def preview_prompt_template(
    body: PreviewPromptRequest,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        if ws_id:
            ws, _, _ = await require_workspace_read_access(session, ws_id, user.uid)
            owner_id = ws.owner_id
        ctx = await load_workspace_prompt_context(
            session,
            owner_id=owner_id,
            workspace_id=ws_id,
            domain_key=body.domain_key,
        )
        if body.domain_profile_override:
            ctx.domain_profile = {**ctx.domain_profile, **body.domain_profile_override}
        if body.system_prompt is not None or body.user_template is not None:
            ctx.request_overrides[body.stage] = {
                "systemPrompt": body.system_prompt or "",
                "userTemplate": body.user_template or "",
            }
        resolved = resolve_stage_prompt(body.stage, ctx, body.sample_variables)
        return {
            "stage": resolved.stage,
            "source": resolved.source,
            "systemRendered": resolved.system_rendered,
            "userRendered": resolved.user_rendered,
            "variables": resolved.variables,
        }
