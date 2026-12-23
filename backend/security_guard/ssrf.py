"""DNS-rebinding-aware outbound URL validation for LLM, embedder, reranker, and web-import requests."""

from __future__ import annotations

import asyncio
import ipaddress
import os
import socket
from dataclasses import dataclass
from urllib.parse import urlparse

_METADATA_HOSTNAMES = frozenset(
    {
        "metadata.google.internal",
        "metadata.goog",
    }
)

_METADATA_IPS = frozenset(
    {
        ipaddress.ip_address("169.254.169.254"),
        ipaddress.ip_address("100.100.100.200"),
        ipaddress.ip_address("fd00:ec2::254"),
    }
)

LOCAL_HOST_NAMES = frozenset({"localhost", "127.0.0.1", "::1", "host.docker.internal"})


@dataclass(frozen=True, slots=True)
class SsrfValidationResult:
    valid: bool
    normalized: str | None = None
    hostname: str | None = None
    is_internal: bool = False
    error: str | None = None
    resolved_ips: tuple[str, ...] = ()


def _normalize_ip(raw_ip: str) -> ipaddress.IPv4Address | ipaddress.IPv6Address | None:
    try:
        addr = ipaddress.ip_address(raw_ip)
    except ValueError:
        return None
    # Unwrap IPv4-mapped IPv6 addresses (e.g. ::ffff:169.254.169.254 -> 169.254.169.254).
    if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped is not None:
        return addr.ipv4_mapped
    return addr


def _is_metadata_ip(raw_ip: str) -> bool:
    addr = _normalize_ip(raw_ip)
    if addr is None:
        return False
    return addr in _METADATA_IPS or addr.is_link_local


def _is_non_public_ip(raw_ip: str) -> bool:
    addr = _normalize_ip(raw_ip)
    if addr is None:
        return True
    return bool(
        addr.is_private
        or addr.is_loopback
        or addr.is_link_local
        or addr.is_multicast
        or addr.is_reserved
        or addr.is_unspecified
    )


def _is_loopback_ip(raw_ip: str) -> bool:
    addr = _normalize_ip(raw_ip)
    if addr is None:
        return False
    return bool(addr.is_loopback)


def _parse_allowlist(env_name: str | None) -> set[str]:
    hosts: set[str] = set()
    for name in ("ALLOWED_OUTBOUND_HOSTS", env_name):
        if not name:
            continue
        raw = os.environ.get(name, "")
        for part in raw.split(","):
            cleaned = part.strip().lower()
            if cleaned:
                hosts.add(cleaned)
    return hosts


def _matches_allowlist(hostname: str, allowlist: set[str]) -> bool:
    if not allowlist:
        return True
    norm_host = hostname.lower().rstrip(".")
    for entry in allowlist:
        if entry == norm_host:
            return True
        if entry.startswith("*.") and norm_host.endswith(entry[1:]):
            return True
    return False


async def validate_safe_http_url(
    raw_url: str,
    *,
    allow_loopback_only: bool = False,
    allow_private_hosts: bool = False,
    specific_allowlist_env: str | None = None,
    user_allowlist: set[str] | None = None,
    skip_dns_in_offline: bool = False,
) -> SsrfValidationResult:
    """Validate scheme, hostname, server ceiling + user allowlist, and every resolved IP address."""
    cleaned = raw_url.strip()
    if not cleaned or len(cleaned) > 2048:
        return SsrfValidationResult(valid=False, error="URL is empty or exceeds maximum length.")

    parsed = urlparse(cleaned)
    if parsed.scheme not in {"http", "https"}:
        return SsrfValidationResult(valid=False, error="Only http:// and https:// URLs are allowed.")
    if parsed.username or parsed.password:
        return SsrfValidationResult(valid=False, error="Embedded credentials in URLs are not allowed.")
    if not parsed.hostname:
        return SsrfValidationResult(valid=False, error="URL hostname is missing.")

    hostname = parsed.hostname.lower().rstrip(".")
    if hostname in _METADATA_HOSTNAMES or _is_metadata_ip(hostname):
        return SsrfValidationResult(valid=False, hostname=hostname, error="Cloud metadata endpoints are blocked.")

    server_allowlist = _parse_allowlist(specific_allowlist_env)
    # Enforce server ceiling first; if user also configured rules, intersect safely without ever bypassing server ceiling.
    if server_allowlist and not _matches_allowlist(hostname, server_allowlist):
        return SsrfValidationResult(
            valid=False,
            hostname=hostname,
            error="دامنه مورد نظر در سقف مجاز خروج شبکه سرور قرار ندارد.",
        )
    # This covers local servers too, so switching a local host off in settings really stops the calls.
    if user_allowlist and not _matches_allowlist(hostname, user_allowlist):
        return SsrfValidationResult(
            valid=False,
            hostname=hostname,
            error=f"میزبان «{hostname}» در فهرست میزبان‌های مجاز روشن نیست. مالک فضا می‌تواند آن را در تنظیمات، بخش «امنیت و شبکه»، روشن کند.",
        )
    allowlist = user_allowlist if user_allowlist else server_allowlist
    global_private_allowed = (
        os.environ.get("ALLOW_PRIVATE_NETWORK_ENDPOINTS", "false").strip().lower() == "true"
    )
    is_loopback_name = hostname in LOCAL_HOST_NAMES

    if is_loopback_name:
        if allow_loopback_only or allow_private_hosts or global_private_allowed:
            return SsrfValidationResult(
                valid=True,
                normalized=cleaned,
                hostname=hostname,
                is_internal=True,
                resolved_ips=("127.0.0.1",),
            )
        return SsrfValidationResult(valid=False, hostname=hostname, error="Loopback hosts are blocked for this endpoint.")

    # Direct IP literal check before DNS lookup.
    literal_addr = _normalize_ip(hostname)
    if literal_addr is not None:
        norm_ip_str = str(literal_addr)
        if _is_metadata_ip(norm_ip_str):
            return SsrfValidationResult(valid=False, hostname=hostname, error="Cloud metadata endpoints are blocked.")
        if _is_loopback_ip(norm_ip_str):
            if allow_loopback_only or allow_private_hosts or global_private_allowed:
                return SsrfValidationResult(
                    valid=True,
                    normalized=cleaned,
                    hostname=hostname,
                    is_internal=True,
                    resolved_ips=(norm_ip_str,),
                )
            return SsrfValidationResult(valid=False, hostname=hostname, error="Loopback hosts are blocked for this endpoint.")
        if _is_non_public_ip(norm_ip_str):
            if allow_private_hosts or global_private_allowed or (server_allowlist and _matches_allowlist(norm_ip_str, server_allowlist)):
                return SsrfValidationResult(
                    valid=True,
                    normalized=cleaned,
                    hostname=hostname,
                    is_internal=True,
                    resolved_ips=(norm_ip_str,),
                )
            return SsrfValidationResult(valid=False, hostname=hostname, error="Private or reserved IP addresses are blocked.")
        # Public IP literals MUST still obey outbound host allowlists.
        if allowlist and not (_matches_allowlist(hostname, allowlist) or _matches_allowlist(norm_ip_str, allowlist)):
            return SsrfValidationResult(
                valid=False,
                hostname=hostname,
                error="Host is not permitted by outbound allowlist policy.",
            )
        return SsrfValidationResult(
            valid=True,
            normalized=cleaned,
            hostname=hostname,
            is_internal=False,
            resolved_ips=(norm_ip_str,),
        )

    if skip_dns_in_offline:
        if allowlist and _matches_allowlist(hostname, allowlist):
            return SsrfValidationResult(valid=True, normalized=cleaned, hostname=hostname, is_internal=False)
        return SsrfValidationResult(
            valid=False,
            hostname=hostname,
            is_internal=False,
            error=f"حالت آفلاین روشن است؛ میزبان بیرونی «{hostname}» خوانده نمی‌شود.",
        )

    # Resolve DNS and inspect EVERY returned address (no early exit before inspecting all records).
    try:
        loop = asyncio.get_running_loop()
        infos = await loop.getaddrinfo(
            hostname,
            parsed.port or (443 if parsed.scheme == "https" else 80),
            type=socket.SOCK_STREAM,
        )
    except OSError:
        return SsrfValidationResult(valid=False, hostname=hostname, error="Could not resolve target hostname.")

    resolved_ips = sorted({str(_normalize_ip(info[4][0]) or info[4][0]) for info in infos if info[4]})
    if not resolved_ips:
        return SsrfValidationResult(valid=False, hostname=hostname, error="Target hostname resolved to no addresses.")

    any_internal = False
    for ip_str in resolved_ips:
        if _is_metadata_ip(ip_str):
            return SsrfValidationResult(valid=False, hostname=hostname, error="Target resolves to metadata IP.")
        if _is_loopback_ip(ip_str):
            if not (allow_loopback_only or allow_private_hosts or global_private_allowed):
                return SsrfValidationResult(
                    valid=False,
                    hostname=hostname,
                    error="Target resolves to a loopback address.",
                )
            any_internal = True
        elif _is_non_public_ip(ip_str):
            if not (
                allow_private_hosts
                or global_private_allowed
                or (server_allowlist and (_matches_allowlist(hostname, server_allowlist) or _matches_allowlist(ip_str, server_allowlist)))
            ):
                return SsrfValidationResult(
                    valid=False,
                    hostname=hostname,
                    error="Target resolves to a private or non-routable IP address.",
                )
            any_internal = True

    if allowlist and not _matches_allowlist(hostname, allowlist):
        return SsrfValidationResult(
            valid=False,
            hostname=hostname,
            error="Host is not permitted by outbound allowlist policy.",
        )

    return SsrfValidationResult(
        valid=True,
        normalized=cleaned,
        hostname=hostname,
        is_internal=any_internal,
        resolved_ips=tuple(resolved_ips),
    )
