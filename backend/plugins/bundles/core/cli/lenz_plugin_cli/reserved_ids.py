"""Ids Lenz Research keeps for its own plugins, which a contributed plugin cannot take."""

from lenz_plugin_cli.repository import CORE

RESERVED_PREFIX = "lenz-"


def is_reserved(plugin_id: str) -> bool:
    """Listed in backend/plugins/bundles/core/policy/reserved-plugin-ids.txt, or named lenz-*."""
    listed = (CORE / "policy" / "reserved-plugin-ids.txt").read_text(encoding="utf-8")
    return plugin_id in listed.split() or plugin_id.startswith(RESERVED_PREFIX)
