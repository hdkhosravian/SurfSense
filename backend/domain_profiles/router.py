"""REST routes for dynamic domain profiles and prompt template management."""

from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import Field
from sqlalchemy import and_, select

from access_control.workspace_guard import (
    require_workspace_read_access,
    require_workspace_settings_access,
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
    name: str = Field(min_length=1, max_length=160)
    english_name: str = Field(default="", max_length=160)
    description: str = Field(default="", max_length=2000)
    base_domain_key: str = Field(default="general", max_length=64)
    persona: str | None = Field(default=None, max_length=4000)
    terminology: list[str] | None = Field(default=None, max_length=200)
    safety_notice: str | None = Field(default=None, max_length=2000)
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


def _template_scope(workspace_id: str | None, domain_key: str) -> Any:
    """A workspace has one template per stage, whatever its domain. Your own templates have one per domain."""
    if workspace_id:
        return PromptTemplateRow.workspace_id == workspace_id
    return and_(PromptTemplateRow.workspace_id.is_(None), PromptTemplateRow.domain_key == domain_key)


async def _workspace_with_open_prompts(session: Any, workspace_id: str, caller_uid: str) -> WorkspaceRow:
    """A workspace prompt steers the answers of every member, so it is a setting for the owner and admins."""
    ws, role, _ = await require_workspace_settings_access(session, workspace_id, caller_uid)
    if role not in {"owner", "admin"}:
        raise HTTPException(status_code=403, detail="تنها مالک یا مدیر کل فضای کاری می‌تواند پرامپت‌ها را تغییر دهد.")
    return ws


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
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


async def load_domain_profile(
    session: Any, *, owner_id: str, domain_key: str | None, override: dict[str, Any] | None = None
) -> dict[str, Any]:
    """The complete profile: the built-in one, or the owner's own, with the workspace's changes on top."""
    key = (domain_key or "general").strip().lower()
    custom = (
        await session.execute(
            select(DomainProfileRow)
            .where(DomainProfileRow.owner_id == owner_id, DomainProfileRow.domain_key == key)
            .order_by(DomainProfileRow.created_at)
        )
    ).scalars().first()
    own = _serialize_custom_profile(custom) if custom is not None else {}
    return merge_domain_profile(key, {**own, **(override or {})})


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
    ws_prompt_cfg = dict(ws.prompt_config or {}) if ws else {}

    # The features read terminology, criteria and the safety notice straight from here.
    profile = await load_domain_profile(
        session, owner_id=owner_id, domain_key=resolved_domain, override=ws.domain_profile if ws else None
    )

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
        domain_profile=profile,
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
    # Made here: two owners' domains must never share a key, because members see both.
    normalized_key = f"custom_{uuid.uuid4().hex[:12]}"
    chosen = {
        "persona": body.persona,
        "terminology": body.terminology,
        "safetyNotice": body.safety_notice,
        "englishName": sanitize_bounded_text(body.english_name, 160) or None,
        "description": sanitize_bounded_text(body.description, 2000) or None,
    }
    base_cfg = merge_domain_profile(body.base_domain_key, {**body.config, **{k: v for k, v in chosen.items() if v is not None}})
    base_cfg["domainKey"] = normalized_key
    base_cfg["name"] = sanitize_bounded_text(body.name, 160)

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
            raise HTTPException(status_code=404, detail="پروفایل حوزه پیدا نشد.")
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
            raise HTTPException(status_code=404, detail="پروفایل حوزه پیدا نشد.")
        used_by = (
            await session.execute(
                select(WorkspaceRow.name).where(
                    WorkspaceRow.owner_id == user.uid, WorkspaceRow.domain_key == row.domain_key
                )
            )
        ).scalars().all()
        if used_by:
            raise HTTPException(
                status_code=409,
                detail="این دامنه در این فضاهای کاری استفاده می‌شود؛ ابتدا دامنه آن‌ها را عوض کنید: " + "، ".join(used_by),
            )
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
            # A member reads the prompts of the workspace's own domain only. Another key would show the
            # owner's own prompts for a domain that this workspace does not use.
            if ws.owner_id != user.uid:
                domainKey = ws.domain_key or "general"
        ctx = await load_workspace_prompt_context(
            session,
            owner_id=owner_id,
            workspace_id=ws_id,
            domain_key=domainKey,
        )
        return {
            "workspaceId": ws_id,
            "domainKey": ctx.domain_key,
            # A member cannot list the owner's own domains, so the profile comes with the prompts.
            "profile": ctx.domain_profile,
            "prompts": resolve_workspace_prompts(ctx),
            "stages": PROMPT_STAGE_DEFINITIONS,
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
        raise HTTPException(status_code=400, detail=f"مرحلهٔ پرامپت ناشناخته است: {stage}")

    pool = _db_pool(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        domain_key = (body.domain_key or "general").strip().lower()
        ws: WorkspaceRow | None = None
        if ws_id:
            ws = await _workspace_with_open_prompts(session, ws_id, user.uid)
            owner_id = ws.owner_id
            domain_key = ws.domain_key or domain_key

        stmt = select(PromptTemplateRow).where(
            PromptTemplateRow.owner_id == owner_id,
            PromptTemplateRow.stage == stage_key,
            _template_scope(ws_id, domain_key),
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
            # The saved template is the only copy. An older one here would win over it, active or not.
            ws.prompt_config = {k: v for k, v in (ws.prompt_config or {}).items() if k != stage_key}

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
        raise HTTPException(status_code=400, detail=f"مرحلهٔ پرامپت ناشناخته است: {stage}")

    pool = _db_pool(request)
    ws_id = validate_safe_id(workspaceId, "workspace_id") if workspaceId else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        resolved_domain = domainKey.strip().lower() or "general"
        if ws_id:
            ws = await _workspace_with_open_prompts(session, ws_id, user.uid)
            owner_id = ws.owner_id
            resolved_domain = ws.domain_key or resolved_domain
            cfg = dict(ws.prompt_config or {})
            if stage_key in cfg:
                cfg.pop(stage_key, None)
                ws.prompt_config = cfg

        stmt = select(PromptTemplateRow).where(
            PromptTemplateRow.owner_id == owner_id,
            PromptTemplateRow.stage == stage_key,
            _template_scope(ws_id, resolved_domain),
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
            # As in the list above: a member previews the workspace's own domain only.
            if ws.owner_id != user.uid:
                body.domain_key = ws.domain_key or "general"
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
