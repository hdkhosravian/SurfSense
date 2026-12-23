"""Whether a tool outside a workspace's own pipeline may reach the internet."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException

from access_control.workspace_guard import require_workspace_read_access
from db.schema import UserSettingsRow
from security_guard.validators import validate_safe_id


async def stored_air_gapped(session: Any, uid: str, workspace_id: str | None) -> bool:
    """The saved switch of the workspace in use, else the one of the caller's own library. Offline unless saved otherwise."""
    if workspace_id:
        ws, _, _ = await require_workspace_read_access(session, validate_safe_id(workspace_id, "workspace_id"), uid)
        return bool(ws.air_gapped)
    row = await session.get(UserSettingsRow, uid)
    return row is None or (row.preferences or {}).get("airGapped") is not False


async def refuse_when_offline(session: Any, uid: str, workspace_id: str | None, requested: bool | None) -> None:
    # A request can only make this stricter.
    if requested or await stored_air_gapped(session, uid, workspace_id):
        raise HTTPException(status_code=403, detail="حالت آفلاین روشن است؛ هیچ نشانی بیرونی خوانده نمی‌شود.")
