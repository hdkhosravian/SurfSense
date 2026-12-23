"""The client must speak the real transport: a session, an event stream and the offline switch."""

from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from mcp_hub.client import McpClientError, discover_mcp_tools, invoke_mcp_tool


class _Server(BaseHTTPRequestHandler):
    seen: list[str] = []

    def log_message(self, *args: object) -> None:
        pass

    def do_DELETE(self) -> None:
        self.seen.append("end")
        self.send_response(204)
        self.end_headers()

    def do_POST(self) -> None:
        call = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        method = call["method"]
        self.seen.append(method)
        if method != "initialize" and self.headers.get("Mcp-Session-Id") != "s1":
            self.send_response(400)
            self.end_headers()
            return
        if "id" not in call:
            self.send_response(202)
            self.end_headers()
            return
        params = call.get("params") or {}
        result = {
            "initialize": {"protocolVersion": "2025-03-26"},
            "tools/list": {"tools": [{"name": "second"}]}
            if params.get("cursor")
            else {"tools": [{"name": "first"}], "nextCursor": "p2"},
            "tools/call": {"content": [{"type": "text", "text": json.dumps(params.get("arguments"))}]},
        }[method]
        notice = {"jsonrpc": "2.0", "method": "notifications/progress"}
        answer = {"jsonrpc": "2.0", "id": call["id"], "result": result}
        body = "".join(f"event: message\ndata: {json.dumps(m)}\n\n" for m in (notice, answer)).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Mcp-Session-Id", "s1")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


@pytest.fixture
def mcp_url():
    _Server.seen = []
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Server)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/mcp"
    server.shutdown()


@pytest.mark.asyncio
async def test_reads_every_page_of_tools_over_an_event_stream(mcp_url: str) -> None:
    tools = await discover_mcp_tools(url=mcp_url)
    assert [t["name"] for t in tools] == ["first", "second"]
    assert _Server.seen == ["initialize", "notifications/initialized", "tools/list", "tools/list", "end"]


@pytest.mark.asyncio
async def test_a_tool_receives_its_arguments(mcp_url: str) -> None:
    result = await invoke_mcp_tool(url=mcp_url, tool_name="first", arguments={"a": 1})
    assert result["content"][0]["text"] == '{"a": 1}'


@pytest.mark.asyncio
async def test_offline_mode_refuses_an_external_server() -> None:
    with pytest.raises(McpClientError, match="آفلاین"):
        await discover_mcp_tools(url="https://example.com/mcp", air_gapped=True)
