"""An outbound request must reach the address that was checked, whatever DNS says afterwards."""

from __future__ import annotations

import asyncio
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import httpx
import pytest

from security_guard.pinned_http import pinned_client
from security_guard.ssrf import SsrfValidationResult


@pytest.fixture
def server():
    hosts: list[str] = []

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            hosts.append(self.headers["Host"])
            self.send_response(200)
            self.send_header("Content-Length", "2")
            self.end_headers()
            self.wfile.write(b"ok")

        def log_message(self, *args: object) -> None:
            pass

    httpd = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    yield httpd.server_port, hosts
    httpd.shutdown()


def _checked(port: int, *ips: str) -> SsrfValidationResult:
    return SsrfValidationResult(
        valid=True, normalized=f"http://model.invalid:{port}/v1", hostname="model.invalid", resolved_ips=ips
    )


async def _get(checked: SsrfValidationResult, url: str) -> int:
    async with pinned_client(checked, timeout=5.0) as client:
        return (await client.get(url)).status_code


def test_request_goes_to_the_checked_address_with_the_real_host_name(server) -> None:
    port, hosts = server
    checked = _checked(port, "127.0.0.1")
    assert asyncio.run(_get(checked, f"{checked.normalized}/models")) == 200
    assert hosts == [f"model.invalid:{port}"]


def test_next_checked_address_is_tried_when_one_does_not_answer(server) -> None:
    port, _ = server
    checked = _checked(port, "127.0.0.2", "127.0.0.1")
    assert asyncio.run(_get(checked, f"{checked.normalized}/models")) == 200


def test_another_host_is_refused(server) -> None:
    port, hosts = server
    with pytest.raises(httpx.ConnectError):
        asyncio.run(_get(_checked(port, "127.0.0.1"), f"http://other.invalid:{port}/"))
    assert hosts == []


def test_unresolved_host_is_refused(server) -> None:
    port, _ = server
    checked = _checked(port)
    with pytest.raises(httpx.ConnectError):
        asyncio.run(_get(checked, f"{checked.normalized}/models"))
