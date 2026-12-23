"""MCP Server management, live tool discovery (tools/list), and audited tool invocation (tools/call)."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import select

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import McpServerRow
from mcp_hub.client import McpClientError, discover_mcp_tools, invoke_mcp_tool
from security_guard.schemas import ApiModel
from security_guard.secret_box import decrypt_secret, encrypt_secret
from security_guard.ssrf import validate_safe_http_url
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.egress_rules import MCP_CATEGORIES, load_user_egress_allowlist
from settings_store.offline_mode import stored_air_gapped
from vault.router import append_hash_chained_audit

router = APIRouter(prefix="/mcp", tags=["mcp"])


class CreateMcpServerBody(ApiModel):
    name: str = Field(min_length=2, max_length=200)
    url: str = Field(min_length=8, max_length=1024)
    description: str = Field(default="", max_length=500)
    enabled: bool = True
    auth_header: str | None = Field(default=None, max_length=512)
    allowed_tool_names: list[str] = Field(default_factory=list, max_length=100)
    workspace_id: str | None = None


class UpdateMcpServerBody(ApiModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    url: str | None = Field(default=None, min_length=8, max_length=1024)
    description: str | None = Field(default=None, max_length=500)
    enabled: bool | None = None
    auth_header: str | None = Field(default=None, max_length=512)
    allowed_tool_names: list[str] | None = Field(default=None, max_length=100)
    workspace_id: str | None = None


class SyncMcpToolsBody(ApiModel):
    # The workspace on screen. Its saved offline switch decides whether an external server may be called.
    workspace_id: str | None = None


class InvokeMcpToolBody(ApiModel):
    workspace_id: str | None = None
    tool_name: str = Field(min_length=1, max_length=120)
    arguments: dict[str, Any] = Field(default_factory=dict)


def _serialize_server(row: McpServerRow) -> dict[str, Any]:
    return {
        "id": row.id,
        "name": row.name,
        "url": row.url,
        "description": row.description,
        "enabled": row.enabled,
        "hasAuthHeader": bool(row.auth_header_encrypted),
        "discoveredTools": row.discovered_tools or [],
        "allowedToolNames": row.allowed_tool_names or [],
        "healthStatus": row.health_status,
        "lastCheckedAt": row.last_checked_at.isoformat() if row.last_checked_at else None,
        "lastError": row.last_error,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
    }


async def _list_owner_servers(session: Any, owner_id: str) -> list[dict[str, Any]]:
    rows = (
        await session.execute(
            select(McpServerRow)
            .where(McpServerRow.owner_id == owner_id)
            .order_by(McpServerRow.created_at.desc())
        )
    ).scalars().all()
    return [_serialize_server(r) for r in rows]


@router.get("/servers")
async def list_mcp_servers(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        return {"servers": await _list_owner_servers(session, user.uid)}


@router.post("/servers", status_code=201)
async def create_mcp_server(
    body: CreateMcpServerBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")

    async with tenant_session(pool.session_factory, user.uid) as session:
        egress = await load_user_egress_allowlist(session, user.uid, MCP_CATEGORIES)
        validation = await validate_safe_http_url(
            body.url,
            allow_loopback_only=True,
            specific_allowlist_env="ALLOWED_MCP_HOSTS",
            user_allowlist=egress,
            skip_dns_in_offline=await stored_air_gapped(session, user.uid, body.workspace_id),
        )
        if not validation.valid or not validation.normalized:
            raise HTTPException(status_code=400, detail=validation.error or "نشانی سرور MCP مجاز نیست.")

        row = McpServerRow(
            id=f"mcp_{uuid.uuid4().hex[:14]}",
            owner_id=user.uid,
            name=sanitize_bounded_text(body.name, 200),
            url=validation.normalized,
            description=sanitize_bounded_text(body.description, 500),
            enabled=body.enabled,
            auth_header_encrypted=encrypt_secret(body.auth_header),
            discovered_tools=[],
            allowed_tool_names=[sanitize_bounded_text(t, 120) for t in body.allowed_tool_names],
            health_status="unknown",
        )
        session.add(row)
        await session.flush()
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="mcp.server.created",
            severity="info",
            details={"serverId": row.id, "name": row.name, "host": validation.hostname},
        )
        return {"server": _serialize_server(row), "servers": await _list_owner_servers(session, user.uid)}


@router.patch("/servers/{server_id}")
async def update_mcp_server(
    server_id: str,
    body: UpdateMcpServerBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    sid = validate_safe_id(server_id, "server_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(McpServerRow, sid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="سرور MCP یافت نشد.")
        if body.name is not None:
            row.name = sanitize_bounded_text(body.name, 200)
        if body.description is not None:
            row.description = sanitize_bounded_text(body.description, 500)
        if body.url is not None:
            egress = await load_user_egress_allowlist(session, user.uid, MCP_CATEGORIES)
            validation = await validate_safe_http_url(
                body.url,
                allow_loopback_only=True,
                specific_allowlist_env="ALLOWED_MCP_HOSTS",
                user_allowlist=egress,
                skip_dns_in_offline=await stored_air_gapped(session, user.uid, body.workspace_id),
            )
            if not validation.valid or not validation.normalized:
                raise HTTPException(status_code=400, detail=validation.error or "نشانی سرور MCP مجاز نیست.")
            row.url = validation.normalized
        if body.enabled is not None:
            row.enabled = body.enabled
        if body.auth_header is not None:
            row.auth_header_encrypted = encrypt_secret(body.auth_header)
        if body.allowed_tool_names is not None:
            row.allowed_tool_names = [sanitize_bounded_text(t, 120) for t in body.allowed_tool_names]
        await session.flush()
        return {"server": _serialize_server(row), "servers": await _list_owner_servers(session, user.uid)}


@router.delete("/servers/{server_id}")
async def delete_mcp_server(
    server_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    sid = validate_safe_id(server_id, "server_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(McpServerRow, sid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="سرور MCP یافت نشد.")
        await session.delete(row)
        await session.flush()
        return {"deleted": True, "id": sid, "servers": await _list_owner_servers(session, user.uid)}


@router.post("/servers/{server_id}/sync-tools")
async def sync_mcp_server_tools(
    server_id: str,
    body: SyncMcpToolsBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Connect to the configured MCP server, run tools/list, and persist discovered tools & health."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    sid = validate_safe_id(server_id, "server_id")

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(McpServerRow, sid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="سرور MCP یافت نشد.")
        url = row.url
        try:
            auth_header = decrypt_secret(row.auth_header_encrypted)
        except ValueError as exc:
            raise HTTPException(status_code=500, detail="رمزگشایی اعتبارنامه سرور MCP ناموفق بود.") from exc
        egress = await load_user_egress_allowlist(session, user.uid, MCP_CATEGORIES)
        air_gapped = await stored_air_gapped(session, user.uid, body.workspace_id)

    now = datetime.now(timezone.utc)
    tools: list[dict[str, Any]] = []
    err_msg: str | None = None
    try:
        tools = await discover_mcp_tools(
            url=url,
            auth_header=auth_header,
            user_egress_allowlist=egress,
            air_gapped=air_gapped,
        )
    except McpClientError as exc:
        err_msg = str(exc)

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(McpServerRow, sid)
        if row is None:
            raise HTTPException(status_code=404, detail="سرور MCP یافت نشد.")
        row.last_checked_at = now
        if err_msg is None:
            row.discovered_tools = tools
            row.health_status = "healthy"
            row.last_error = None
        else:
            row.health_status = "error"
            row.last_error = err_msg[:400]
        await session.flush()
        return {
            "server": _serialize_server(row),
            "servers": await _list_owner_servers(session, user.uid),
            "ok": err_msg is None,
            "error": err_msg,
        }


@router.post("/servers/{server_id}/invoke")
async def invoke_mcp_server_tool(
    server_id: str,
    body: InvokeMcpToolBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Execute a single allowlisted tool on an active MCP server and log it to the audit chain."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    sid = validate_safe_id(server_id, "server_id")

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(McpServerRow, sid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="سرور MCP یافت نشد.")
        if not row.enabled:
            raise HTTPException(status_code=403, detail="این سرور MCP غیرفعال است.")
        # New tools start switched off, so an empty list allows nothing.
        if body.tool_name not in (row.allowed_tool_names or []):
            raise HTTPException(status_code=403, detail="اجرای این ابزار در لیست مجاز سرور نیست.")
        url = row.url
        try:
            auth_header = decrypt_secret(row.auth_header_encrypted)
        except ValueError as exc:
            raise HTTPException(status_code=500, detail="رمزگشایی اعتبارنامه سرور MCP ناموفق بود.") from exc
        egress = await load_user_egress_allowlist(session, user.uid, MCP_CATEGORIES)
        air_gapped = await stored_air_gapped(session, user.uid, body.workspace_id)

    try:
        result = await invoke_mcp_tool(
            url=url,
            tool_name=body.tool_name,
            arguments=body.arguments,
            auth_header=auth_header,
            user_egress_allowlist=egress,
            air_gapped=air_gapped,
        )
    except McpClientError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    async with tenant_session(pool.session_factory, user.uid) as session:
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="mcp.tool.invoked",
            severity="info",
            details={"serverId": sid, "toolName": body.tool_name},
        )
    # A tool reports its own failure inside a normal reply.
    return {"ok": not result.get("isError"), "toolName": body.tool_name, "result": result}
