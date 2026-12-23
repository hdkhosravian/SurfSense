"""Shared workspace, folder, and document RBAC guards plus pure gate compilation & tenant collection resolver."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException
from sqlalchemy import select, text

from access_control.gate_logic import (
    ROLE_RANK,
    CompiledGateSpec,
    closed_inside,
    compile_member_gate_sets,
    effective_role,
    has_whole_workspace,
    is_document_accessible,
    is_folder_accessible,
)
from db.schema import CompiledMemberGateRow, EmbeddingIndexRow, WorkspaceRow
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from workspaces.policy import folder_ancestors

__all__ = [
    "ROLE_RANK",
    "CompiledGateSpec",
    "compile_member_gate_sets",
    "is_folder_accessible",
    "is_document_accessible",
    "assert_folder_access",
    "assert_document_access",
    "resolve_workspace_role",
    "require_workspace_read_access",
    "require_workspace_write_context",
    "require_workspace_write_access",
    "require_workspace_settings_access",
    "require_workspace_admin_access",
    "resolve_tenant_qdrant_collections",
]


def assert_folder_access(
    role: str,
    gate: Any,
    folders: list[dict[str, Any]],
    folder_id: str | None,
    *,
    write: bool = False,
) -> None:
    """Raise 403 if caller lacks read/write access to folder_id under RBAC gate."""
    if role == "owner":
        return
    if write and effective_role(gate, folder_id=folder_id) not in {"admin", "editor"}:
        raise HTTPException(
            status_code=403,
            detail="برای تغییر این پوشه، نقش ویرایشگر، مدیر یا مالک لازم است.",
        )
    ancestors, _ = folder_ancestors(folders, folder_id)
    if not is_folder_accessible(gate, folder_id, ancestors):
        raise HTTPException(
            status_code=403,
            detail="مجوز دسترسی به این پوشه برای شما محدود یا مسدود شده است.",
        )


def assert_document_access(
    role: str,
    gate: Any,
    *,
    document_id: str,
    folder_id: str | None,
    folders: list[dict[str, Any]],
    write: bool = False,
    purge: bool = False,
) -> None:
    """Raise 403 if caller lacks read, write or (admin-only) purge access to document_id under RBAC gate."""
    if role == "owner":
        return
    document_role = effective_role(gate, folder_id=folder_id, document_id=document_id)
    if purge and document_role != "admin":
        raise HTTPException(status_code=403, detail="تنها مدیر یا مالک می‌تواند سند را برای همیشه حذف کند.")
    if write and document_role not in {"admin", "editor"}:
        raise HTTPException(
            status_code=403,
            detail="برای ویرایش این سند، نقش ویرایشگر، مدیر یا مالک لازم است.",
        )
    ancestors, _ = folder_ancestors(folders, folder_id)
    if not is_document_accessible(gate, document_id, folder_id, ancestors):
        raise HTTPException(
            status_code=403,
            detail="مجوز دسترسی به این سند یا پوشه والد آن را ندارید.",
        )


async def resolve_workspace_role(
    session: Any,
    ws: WorkspaceRow,
    caller_uid: str,
) -> tuple[str | None, CompiledMemberGateRow | None]:
    """Return ('owner'|'admin'|'editor'|'viewer'|None, active_gate) for caller_uid on ws."""
    if ws.owner_id == caller_uid:
        return "owner", None
    now = datetime.now(timezone.utc)
    gate = (
        await session.execute(
            select(CompiledMemberGateRow).where(
                CompiledMemberGateRow.workspace_id == ws.id,
                CompiledMemberGateRow.member_uid == caller_uid,
            )
        )
    ).scalar_one_or_none()
    if gate is None:
        return None, None
    if gate.expires_at is not None and gate.expires_at <= now:
        return None, None
    return gate.role, gate


async def require_workspace_read_access(
    session: Any,
    workspace_id: str,
    caller_uid: str,
) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]:
    """Verify workspace exists and caller is owner or an active viewer/editor/admin member."""
    ws = await session.get(WorkspaceRow, workspace_id)
    if ws is None:
        raise HTTPException(status_code=404, detail="فضای کاری یافت نشد.")
    role, gate = await resolve_workspace_role(session, ws, caller_uid)
    if role is None:
        raise HTTPException(status_code=403, detail="مجوز مشاهده این فضای کاری را ندارید.")
    return ws, role, gate


async def require_workspace_write_context(
    session: Any,
    workspace_id: str,
    caller_uid: str,
    *,
    require_vault_indexable: bool = False,
) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]:
    """Verify workspace exists and caller is owner/admin/editor, returning (ws, role, gate)."""
    ws = await session.get(WorkspaceRow, workspace_id)
    if ws is None:
        raise HTTPException(status_code=404, detail="فضای کاری یافت نشد.")

    role, gate = await resolve_workspace_role(session, ws, caller_uid)
    if role not in {"owner", "admin", "editor"}:
        raise HTTPException(
            status_code=403,
            detail="برای ویرایش این فضای کاری، نقش ویرایشگر، مدیر یا مالک لازم است.",
        )

    if require_vault_indexable and ws.vault_enabled and not ws.vault_server_indexing_opt_in:
        raise HTTPException(
            status_code=403,
            detail="ایندکسینگ سرور برای فضای کاری رمزنگاری‌شده (خزانه) غیرفعال است.",
        )
    return ws, role, gate


async def require_workspace_write_access(
    session: Any,
    workspace_id: str,
    caller_uid: str,
    *,
    require_vault_indexable: bool = False,
) -> WorkspaceRow:
    """Verify the caller may write to the workspace itself, not only to one folder or document in it."""
    ws, _, gate = await require_workspace_write_context(
        session,
        workspace_id,
        caller_uid,
        require_vault_indexable=require_vault_indexable,
    )
    # Without a workspace grant `base_role` is the highest role on any folder, so the scope is checked too.
    if gate is not None and (gate.base_role not in {"admin", "editor"} or not has_whole_workspace(gate)):
        raise HTTPException(
            status_code=403,
            detail="برای ویرایش این فضای کاری، نقش ویرایشگر، مدیر یا مالک لازم است.",
        )
    return ws


async def require_workspace_settings_access(
    session: Any, workspace_id: str, caller_uid: str
) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]:
    """Settings reach every document, so a member of only some folders must not change them."""
    ws = await require_workspace_write_access(session, workspace_id, caller_uid)
    _, gate = await resolve_workspace_role(session, ws, caller_uid)
    return ws, "owner" if gate is None else gate.base_role, gate


async def reaches_what_is_closed(
    session: Any, ws: WorkspaceRow, gate: CompiledMemberGateRow | None, target_type: str, target_id: str
) -> bool:
    """True when the target holds a folder or document that a deny rule closes to this member."""
    if gate is None or not (gate.denied_folder_ids or gate.denied_document_ids):
        return False
    document_folders: list[str | None] = []
    if target_type == "folder" and gate.denied_document_ids:
        document_folders = list(
            (
                await session.execute(
                    text("SELECT folders_of_documents_closed_to_caller(:workspace_id)"), {"workspace_id": ws.id}
                )
            ).scalars()
        )
    return closed_inside(
        gate,
        list(ws.folders or []),
        target_type=target_type,
        target_id=target_id,
        closed_document_folders=document_folders,
    )


async def require_workspace_admin_access(
    session: Any,
    workspace_id: str,
    caller_uid: str,
) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]:
    """Verify caller is the owner or an active admin of the whole workspace, returning (ws, role, gate)."""
    ws = await session.get(WorkspaceRow, workspace_id)
    if ws is None:
        raise HTTPException(status_code=404, detail="فضای کاری یافت نشد.")
    role, gate = await resolve_workspace_role(session, ws, caller_uid)
    if role != "owner" and (gate is None or gate.base_role != "admin" or not has_whole_workspace(gate)):
        raise HTTPException(
            status_code=403,
            detail="تنها مالک یا مدیر فضای کاری مجاز به مدیریت دسترسی‌هاست.",
        )
    return ws, str(role), gate


async def resolve_tenant_qdrant_collections(session: Any, owner_id: str) -> list[str]:
    """Collect default aliases plus all physical custom embedding collections owned by this tenant."""
    collections: list[str] = [CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS]
    seen: set[str] = set(collections)
    rows = (
        await session.execute(
            select(
                EmbeddingIndexRow.chunks_collection,
                EmbeddingIndexRow.sections_collection,
                EmbeddingIndexRow.tables_collection,
            ).where(EmbeddingIndexRow.owner_id == owner_id)
        )
    ).all()
    for ch_col, sec_col, tbl_col in rows:
        for col in (ch_col, sec_col, tbl_col):
            if col and col not in seen:
                seen.add(col)
                collections.append(str(col))
    return collections
