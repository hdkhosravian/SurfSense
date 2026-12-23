"""The hosts a person lets the server call. These rules narrow the server's own limits and never widen them."""

from __future__ import annotations

import os
from collections.abc import Iterable, Mapping
from typing import Any
from urllib.parse import urlparse

from sqlalchemy import select

from db.schema import EgressHostRuleRow

GEMINI_HOST = "generativelanguage.googleapis.com"
MODEL_CATEGORIES = ("local_llm", "cloud_llm", "general")
WEB_CATEGORIES = ("web_import", "general")
MCP_CATEGORIES = ("mcp", "general")

_OPERATOR_ADDRESS_ENVS = (
    "OPENAI_COMPATIBLE_BASE_URL",
    "EMBEDDING_BASE_URL",
    "VLM_BASE_URL",
    "RERANKER_BASE_URL",
)
# No host can match this. An empty allow-list would mean "no limit" to the address check.
_NOTHING_ALLOWED = "-"


def operator_model_hosts() -> set[str]:
    """Hosts of the model servers that the operator configured."""
    hosts = {(urlparse(os.environ.get(name, "").strip()).hostname or "").lower() for name in _OPERATOR_ADDRESS_ENVS}
    return hosts - {""}


def default_egress_rules() -> list[dict[str, Any]]:
    """What a person starts with: local servers, plus whatever the operator already set up."""
    gemini_ready = bool(os.environ.get("GEMINI_API_KEY", "").strip())
    rules = [
        {"host": "localhost", "label": "مدل‌های محلی Ollama / vLLM", "category": "local_llm", "enabled": True},
        {"host": "127.0.0.1", "label": "سرویس محلی Loopback", "category": "local_llm", "enabled": True},
        {"host": GEMINI_HOST, "label": "درگاه مدل Gemini (در حالت آنلاین)", "category": "cloud_llm", "enabled": gemini_ready},
    ]
    known = {rule["host"] for rule in rules}
    rules += [
        {"host": host, "label": "سرور مدل تنظیم‌شده روی سرور", "category": "local_llm", "enabled": True}
        for host in sorted(operator_model_hosts() - known)
    ]
    return rules


def allowed_hosts(rules: Iterable[Mapping[str, Any]], categories: tuple[str, ...]) -> set[str] | None:
    """Hosts allowed for one kind of call, or None when no rule covers that kind."""
    relevant = [r for r in (list(rules) or default_egress_rules()) if r.get("category") in categories]
    if not relevant:
        return None
    allowed = {str(r["host"]).lower() for r in relevant if r.get("enabled")}
    if categories == MODEL_CATEGORIES:
        # Rules saved before the operator added a server must not cut that server off, unless they name it.
        allowed |= operator_model_hosts() - {str(r["host"]).lower() for r in relevant}
    return allowed or {_NOTHING_ALLOWED}


async def load_user_egress_allowlist(
    session: Any, owner_id: str, categories: tuple[str, ...]
) -> set[str] | None:
    rows = (
        await session.execute(select(EgressHostRuleRow).where(EgressHostRuleRow.owner_id == owner_id))
    ).scalars().all()
    return allowed_hosts(
        [{"host": r.host, "category": r.category, "enabled": r.enabled} for r in rows], categories
    )
