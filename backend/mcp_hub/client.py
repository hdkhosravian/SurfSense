"""Standards-compliant JSON-RPC 2.0 MCP HTTP client with mandatory SSRF & egress allowlist validation."""

from __future__ import annotations

import uuid
from typing import Any

from security_guard.ssrf import validate_safe_http_url

_MAX_RESPONSE_BYTES = 2 * 1024 * 1024


class McpClientError(RuntimeError):
    """Raised when an MCP server fails validation, connection, or JSON-RPC execution."""


async def _post_jsonrpc(
    *,
    url: str,
    method: str,
    params: dict[str, Any] | None = None,
    auth_header: str | None = None,
    user_egress_allowlist: set[str] | None = None,
    timeout_seconds: float = 15.0,
) -> dict[str, Any]:
    validation = await validate_safe_http_url(
        url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_MCP_HOSTS",
        user_allowlist=user_egress_allowlist,
        skip_dns_in_offline=False,
    )
    if not validation.valid or not validation.normalized:
        raise McpClientError(validation.error or "آدرس سرور MCP توسط گارد خروج شبکه مسدود شد.")

    import httpx

    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
    }
    if auth_header:
        headers["Authorization"] = auth_header

    payload = {
        "jsonrpc": "2.0",
        "id": uuid.uuid4().hex[:12],
        "method": method,
        "params": params or {},
    }
    try:
        async with httpx.AsyncClient(timeout=timeout_seconds, follow_redirects=False) as client:
            resp = await client.post(validation.normalized, json=payload, headers=headers)
            if resp.status_code >= 400:
                raise McpClientError(f"سرور MCP کد خطای HTTP {resp.status_code} برگرداند.")
            if len(resp.content) > _MAX_RESPONSE_BYTES:
                raise McpClientError("حجم پاسخ سرور MCP از سقف ۲ مگابایت بیشتر است.")
            data = resp.json()
    except McpClientError:
        raise
    except Exception as exc:
        raise McpClientError(f"خطا در برقراری ارتباط با سرور MCP: {exc}") from exc

    if not isinstance(data, dict):
        raise McpClientError("پاسخ سرور MCP ساختار معتبر JSON-RPC ندارد.")
    if "error" in data and data["error"]:
        err = data["error"]
        msg = err.get("message") if isinstance(err, dict) else str(err)
        raise McpClientError(f"خطای MCP: {msg}")
    result = data.get("result")
    return result if isinstance(result, dict) else {"value": result}


async def discover_mcp_tools(
    *,
    url: str,
    auth_header: str | None = None,
    user_egress_allowlist: set[str] | None = None,
) -> list[dict[str, Any]]:
    """Run MCP initialize + tools/list handshake and return normalized tool definitions."""
    try:
        await _post_jsonrpc(
            url=url,
            method="initialize",
            params={
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "lenz-research", "version": "2.0.0"},
            },
            auth_header=auth_header,
            user_egress_allowlist=user_egress_allowlist,
        )
    except McpClientError:
        # Some lightweight MCP endpoints serve tools/list directly without stateful initialize.
        pass

    result = await _post_jsonrpc(
        url=url,
        method="tools/list",
        params={},
        auth_header=auth_header,
        user_egress_allowlist=user_egress_allowlist,
    )
    raw_tools = result.get("tools") if isinstance(result.get("tools"), list) else []
    normalized: list[dict[str, Any]] = []
    for t in raw_tools[:100]:
        if not isinstance(t, dict) or not t.get("name"):
            continue
        normalized.append(
            {
                "name": str(t["name"])[:120],
                "description": str(t.get("description") or "")[:400],
                "inputSchema": t.get("inputSchema") if isinstance(t.get("inputSchema"), dict) else {},
            }
        )
    return normalized


async def invoke_mcp_tool(
    *,
    url: str,
    tool_name: str,
    arguments: dict[str, Any],
    auth_header: str | None = None,
    user_egress_allowlist: set[str] | None = None,
) -> dict[str, Any]:
    """Invoke a specific allowlisted MCP tool over JSON-RPC 2.0."""
    return await _post_jsonrpc(
        url=url,
        method="tools/call",
        params={"name": tool_name, "arguments": arguments},
        auth_header=auth_header,
        user_egress_allowlist=user_egress_allowlist,
    )
