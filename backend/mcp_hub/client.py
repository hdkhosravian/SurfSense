"""MCP client for the Streamable HTTP transport. Every address passes the outbound address check first."""

from __future__ import annotations

import asyncio
import json
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

import httpx

from security_guard.pinned_http import pinned_client
from security_guard.ssrf import validate_safe_http_url

_PROTOCOL_VERSION = "2025-06-18"
_MAX_RESPONSE_BYTES = 2 * 1024 * 1024
_MAX_TOOLS = 100
# A server can keep an event stream open with pings, so the read timeout alone never ends a call.
_CALL_SECONDS = 60


class McpClientError(RuntimeError):
    """Raised when an MCP server fails validation, connection, or JSON-RPC execution."""


async def _read_reply(resp: httpx.Response, request_id: str) -> dict[str, Any]:
    """Return the message that answers our request, from a JSON body or from an event stream."""
    is_stream = "text/event-stream" in resp.headers.get("content-type", "")
    size = 0
    lines: list[str] = []
    async for line in resp.aiter_lines():
        size += len(line)
        if size > _MAX_RESPONSE_BYTES:
            raise McpClientError("حجم پاسخ سرور MCP از سقف ۲ مگابایت بیشتر است.")
        if not is_stream:
            lines.append(line)
        elif line.startswith("data:"):
            lines.append(line[5:].removeprefix(" "))
        elif not line and lines:
            message = json.loads("\n".join(lines))
            lines = []
            # Progress notices and the server's own requests share this stream.
            if isinstance(message, dict) and message.get("id") == request_id and "method" not in message:
                return message
    message = json.loads("\n".join(lines))
    if not isinstance(message, dict) or message.get("id") != request_id:
        raise McpClientError("پاسخ سرور MCP ساختار معتبر JSON-RPC ندارد.")
    return message


class _McpSession:
    def __init__(self, client: httpx.AsyncClient, url: str) -> None:
        self._client = client
        self._url = url

    async def notify(self, method: str) -> None:
        resp = await self._client.post(self._url, json={"jsonrpc": "2.0", "method": method})
        self._require_success(resp)

    async def request(self, method: str, params: dict[str, Any]) -> dict[str, Any]:
        request_id = uuid.uuid4().hex[:12]
        payload = {"jsonrpc": "2.0", "id": request_id, "method": method, "params": params}
        async with self._client.stream("POST", self._url, json=payload) as resp:
            self._require_success(resp)
            session_id = resp.headers.get("mcp-session-id")
            if session_id:
                self._client.headers["Mcp-Session-Id"] = session_id
            message = await _read_reply(resp, request_id)
        if message.get("error"):
            err = message["error"]
            raise McpClientError(f"خطای MCP: {err.get('message') if isinstance(err, dict) else err}")
        result = message.get("result")
        return result if isinstance(result, dict) else {"value": result}

    async def start(self) -> None:
        opened = await self.request(
            "initialize",
            {
                "protocolVersion": _PROTOCOL_VERSION,
                "capabilities": {},
                "clientInfo": {"name": "lenz-research", "version": "2.0.0"},
            },
        )
        self._client.headers["MCP-Protocol-Version"] = str(opened.get("protocolVersion") or _PROTOCOL_VERSION)
        await self.notify("notifications/initialized")

    async def end(self) -> None:
        if "Mcp-Session-Id" in self._client.headers:
            try:
                await self._client.delete(self._url)
            except httpx.HTTPError:
                pass  # the server drops idle sessions by itself

    @staticmethod
    def _require_success(resp: httpx.Response) -> None:
        if not resp.is_success:
            raise McpClientError(f"سرور MCP کد خطای HTTP {resp.status_code} برگرداند.")


@asynccontextmanager
async def _open_session(
    *,
    url: str,
    auth_header: str | None,
    user_egress_allowlist: set[str] | None,
    air_gapped: bool,
) -> AsyncIterator[_McpSession]:
    validation = await validate_safe_http_url(
        url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_MCP_HOSTS",
        user_allowlist=user_egress_allowlist,
        skip_dns_in_offline=air_gapped,
    )
    if not validation.valid or not validation.normalized:
        raise McpClientError(validation.error or "آدرس سرور MCP توسط گارد خروج شبکه مسدود شد.")
    if air_gapped and not validation.is_internal:
        raise McpClientError("حالت آفلاین روشن است؛ تنها سرورهای MCP داخلی در دسترس‌اند.")

    headers = {"Accept": "application/json, text/event-stream"}
    if auth_header:
        headers["Authorization"] = auth_header
    try:
        async with (
            asyncio.timeout(_CALL_SECONDS),
            pinned_client(validation, timeout=20.0, headers=headers) as client,
        ):
            session = _McpSession(client, validation.normalized)
            await session.start()
            yield session
            await session.end()
    except (httpx.HTTPError, ValueError, TimeoutError) as exc:
        raise McpClientError(f"خطا در برقراری ارتباط با سرور MCP: {exc or 'پاسخی نرسید.'}") from exc


async def discover_mcp_tools(
    *,
    url: str,
    auth_header: str | None = None,
    user_egress_allowlist: set[str] | None = None,
    air_gapped: bool = True,
) -> list[dict[str, Any]]:
    """Return the tools that the server offers."""
    tools: list[dict[str, Any]] = []
    async with _open_session(
        url=url, auth_header=auth_header, user_egress_allowlist=user_egress_allowlist, air_gapped=air_gapped
    ) as session:
        cursor: str | None = None
        while len(tools) < _MAX_TOOLS:
            page = await session.request("tools/list", {"cursor": cursor} if cursor else {})
            raw_tools = page.get("tools") if isinstance(page.get("tools"), list) else []
            tools += [
                {
                    "name": str(t["name"])[:120],
                    "description": str(t.get("description") or "")[:400],
                    "inputSchema": t.get("inputSchema") if isinstance(t.get("inputSchema"), dict) else {},
                }
                for t in raw_tools
                if isinstance(t, dict) and t.get("name")
            ]
            next_cursor = page.get("nextCursor")
            if not next_cursor or next_cursor == cursor or not raw_tools:
                break
            cursor = str(next_cursor)
    return tools[:_MAX_TOOLS]


async def invoke_mcp_tool(
    *,
    url: str,
    tool_name: str,
    arguments: dict[str, Any],
    auth_header: str | None = None,
    user_egress_allowlist: set[str] | None = None,
    air_gapped: bool = True,
) -> dict[str, Any]:
    async with _open_session(
        url=url, auth_header=auth_header, user_egress_allowlist=user_egress_allowlist, air_gapped=air_gapped
    ) as session:
        return await session.request("tools/call", {"name": tool_name, "arguments": arguments})
