"""HTTP client that connects only to the addresses that the SSRF check approved."""

from __future__ import annotations

from typing import Any

import httpx

from security_guard.ssrf import LOCAL_HOST_NAMES, SsrfValidationResult


class _PinnedTransport(httpx.AsyncHTTPTransport):
    def __init__(self, checked: SsrfValidationResult) -> None:
        super().__init__()
        self._checked = checked

    async def handle_async_request(self, request: httpx.Request) -> httpx.Response:
        host = request.url.host
        if host != httpx.URL(self._checked.normalized or "").host:
            raise httpx.ConnectError(f"Host {host!r} was not checked.", request=request)
        # These names come from the machine or from Docker, not from public DNS.
        if host.lower() in LOCAL_HOST_NAMES:
            return await super().handle_async_request(request)

        failure: httpx.TransportError = httpx.ConnectError(f"Host {host!r} has no checked address.", request=request)
        named_url = request.url
        # The Host header is already set. TLS needs the name too, for SNI and for the certificate check.
        request.extensions = {**request.extensions, "sni_hostname": named_url.raw_host.decode("ascii")}
        for address in self._checked.resolved_ips:
            request.url = named_url.copy_with(host=address)
            try:
                return await super().handle_async_request(request)
            except (httpx.ConnectError, httpx.ConnectTimeout) as exc:
                failure = exc
            finally:
                request.url = named_url
        raise failure


def pinned_client(checked: SsrfValidationResult, **options: Any) -> httpx.AsyncClient:
    """Open a client for the one host in `checked`. DNS is not asked again, and redirects are not followed."""
    return httpx.AsyncClient(transport=_PinnedTransport(checked), follow_redirects=False, **options)
