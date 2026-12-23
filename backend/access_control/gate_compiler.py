"""Rebuild the compiled_member_gates row that row-level security reads for one member."""

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from sqlalchemy import delete, func, select, text

from access_control.gate_logic import compile_member_gate_sets
from db.schema import AccessGrantRow, CompiledMemberGateRow, DocumentRow, WorkspaceRow


@asynccontextmanager
async def acting_as_owner(session: Any, owner_id: str) -> AsyncIterator[None]:
    """Only the owner may write gates and audit events, so an authorised caller borrows that identity.

    Pending changes are written first, so they are still checked with the caller's own rights.
    """
    await session.flush()
    previous = (await session.execute(text("SELECT current_setting('app.current_uid', true)"))).scalar()
    set_uid = text("SELECT set_config('app.current_uid', :uid, true)")
    await session.execute(set_uid, {"uid": owner_id})
    try:
        yield
        await session.flush()
    finally:
        # Also after an error: a caller that catches it and goes on must not stay the owner.
        try:
            await session.execute(set_uid, {"uid": previous or ""})
        except Exception:
            # The transaction itself failed. It is rolled back, and the setting ends with it.
            pass


async def workspace_target_ids(session: Any, ws: WorkspaceRow) -> tuple[set[str], set[str]]:
    """Collect valid folder IDs and document IDs belonging strictly to one workspace."""
    folder_ids = {str(f.get("id")) for f in (ws.folders or []) if isinstance(f, dict) and f.get("id")}
    doc_rows = await session.execute(
        select(DocumentRow.id).where(DocumentRow.container_type == "workspace", DocumentRow.container_id == ws.id)
    )
    return folder_ids, {str(r[0]) for r in doc_rows.all()}


async def recompile_member_gate(session: Any, *, ws: WorkspaceRow, member_uid: str) -> CompiledMemberGateRow | None:
    """Write the member's gate from their accepted grants, or remove it when nothing is left."""
    async with acting_as_owner(session, ws.owner_id):
        folder_ids, doc_ids = await workspace_target_ids(session, ws)
        grants = (
            await session.execute(
                select(AccessGrantRow).where(
                    AccessGrantRow.workspace_id == ws.id,
                    AccessGrantRow.member_uid == member_uid,
                    AccessGrantRow.status == "accepted",
                )
            )
        ).scalars().all()
        compiled = compile_member_gate_sets(
            workspace_id=ws.id,
            folders=ws.folders if isinstance(ws.folders, list) else [],
            valid_folder_ids=folder_ids,
            valid_doc_ids=doc_ids,
            grants=list(grants),
        )
        gate_id = f"{ws.id}:{member_uid}"
        if compiled is None:
            await session.execute(delete(CompiledMemberGateRow).where(CompiledMemberGateRow.id == gate_id))
            return None

        row = await session.get(CompiledMemberGateRow, gate_id)
        if row is None:
            row = CompiledMemberGateRow(id=gate_id, owner_id=ws.owner_id, workspace_id=ws.id, member_uid=member_uid)
            session.add(row)
        row.role = compiled.role
        row.base_role = compiled.base_role
        row.folder_roles = compiled.folder_roles
        row.document_roles = compiled.document_roles
        row.allowed_folder_ids = list(compiled.allowed_folder_ids)
        row.denied_folder_ids = list(compiled.denied_folder_ids)
        row.allowed_document_ids = list(compiled.allowed_document_ids)
        row.denied_document_ids = list(compiled.denied_document_ids)
        row.expires_at = compiled.expires_at
        return row


async def recompile_all_workspace_gates(session: Any, ws: WorkspaceRow) -> None:
    """Recompile every member of a workspace (call after folder hierarchy mutations)."""
    async with acting_as_owner(session, ws.owner_id):
        members = await session.execute(
            select(AccessGrantRow.member_uid)
            .where(AccessGrantRow.workspace_id == ws.id, AccessGrantRow.status == "accepted")
            .distinct()
        )
        for (member_uid,) in members.all():
            if member_uid:
                await recompile_member_gate(session, ws=ws, member_uid=str(member_uid))


async def recompile_ended_gates(session: Any) -> int:
    """Give back what is left after a temporary rule ends; a gate ends with its shortest rule."""
    ended = (
        await session.execute(
            select(CompiledMemberGateRow.workspace_id, CompiledMemberGateRow.member_uid)
            .where(CompiledMemberGateRow.expires_at <= func.now())
            .limit(500)
        )
    ).all()
    for workspace_id, member_uid in ended:
        ws = await session.get(WorkspaceRow, workspace_id)
        if ws is not None:
            await recompile_member_gate(session, ws=ws, member_uid=member_uid)
    return len(ended)
