"""Per-tenant content-addressed key builder preventing cross-tenant dedup oracles and path traversal."""

from __future__ import annotations

import re

from security_guard.validators import validate_safe_id

_SHA256_RE = re.compile(r"^[0-9a-f]{64}$")
_BLOB_KEY_RE = re.compile(
    r"^tenants/[a-zA-Z0-9_\-]{1,128}/blobs/[0-9a-f]{2}/[0-9a-f]{2}/[0-9a-f]{64}$"
)


def blob_key_for_tenant(owner_id: str, content_sha256: str) -> str:
    """Build tenants/<owner_id>/blobs/<ab>/<cd>/<sha256> for per-tenant physical isolation."""
    safe_owner = validate_safe_id(owner_id, "owner_id")
    digest = content_sha256.strip().lower()
    if not _SHA256_RE.match(digest):
        raise ValueError("content_sha256 must be a 64-character lowercase hex SHA-256 digest.")
    return f"tenants/{safe_owner}/blobs/{digest[0:2]}/{digest[2:4]}/{digest}"


def validate_blob_key(storage_key: str) -> str:
    """Strictly validate an opaque storage_key before touching disk or S3."""
    cleaned = storage_key.strip()
    if not _BLOB_KEY_RE.match(cleaned):
        raise ValueError("Invalid storage_key format.")
    return cleaned
