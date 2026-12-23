"""The address of the visitor, as seen behind the operator's proxies."""

from __future__ import annotations

import os

from starlette.datastructures import Headers
from starlette.types import Scope


def client_address(scope: Scope, headers: Headers) -> str:
    """Resolve client IP without trusting spoofable leftmost X-Forwarded-For entries."""
    direct_host = scope["client"][0] if scope.get("client") else "unknown"
    try:
        trust_hops = max(0, int(os.environ.get("TRUST_PROXY_HOPS", "0")))
    except ValueError:
        trust_hops = 0
    if trust_hops > 0:
        xff = headers.get("x-forwarded-for", "")
        parts = [p.strip() for p in xff.split(",") if p.strip()]
        if parts:
            idx = max(0, len(parts) - trust_hops)
            return parts[idx]
    return direct_host
