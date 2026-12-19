"""Strict input validators enforcing security_spec.md ID, URL, and text bounds."""

from __future__ import annotations

import re

SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9_\-]{1,128}$")


def validate_safe_id(value: str, field_name: str = "id") -> str:
    """Enforce ^[a-zA-Z0-9_-]{1,128}$ on every entity, workspace, folder, or document ID."""
    cleaned = value.strip()
    if not SAFE_ID_RE.match(cleaned):
        raise ValueError(f"Invalid {field_name}: must match ^[a-zA-Z0-9_-]{{1,128}}$.")
    return cleaned


def validate_https_url(value: str | None, max_length: int = 2048) -> str | None:
    """Allow only https:// profile/avatar URLs; reject javascript:, data:, and http://."""
    if not value:
        return None
    cleaned = value.strip()
    if len(cleaned) > max_length or not cleaned.startswith("https://"):
        raise ValueError("URL must use https:// and remain within length bounds.")
    return cleaned


def sanitize_bounded_text(value: object, max_length: int) -> str:
    """Strip control characters (preserving newlines/tabs and exact Persian script) and bound length."""
    if not isinstance(value, str):
        return ""
    # Zero text normalization: never rewrite Persian/Arabic letters, ZWNJ (\u200c), or digits.
    cleaned = "".join(ch for ch in value if ch in ("\n", "\r", "\t") or ord(ch) >= 32)
    return cleaned.strip()[:max_length]


def to_camel(field_name: str) -> str:
    """Convert snake_case Python field names to camelCase JSON aliases."""
    parts = field_name.split("_")
    return parts[0] + "".join(part.capitalize() for part in parts[1:])
