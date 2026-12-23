"""Carries deny rules over to a file that someone makes from other documents."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import select

from access_control.gate_compiler import acting_as_owner, recompile_member_gate
from db.schema import AccessGrantRow, WorkspaceRow
from workspaces.policy import folder_ancestors


def _folder_chain(folders: list[dict[str, Any]], folder_id: str | None) -> set[str]:
    return {folder_id, *folder_ancestors(folders, folder_id)[0]} if folder_id else set()


def denials_to_copy(
    grants: list[Any], *, folders: list[dict[str, Any]], sources: list[tuple[str, str | None]], folder_id: str | None
) -> dict[str, datetime | None]:
    """Return who must not open the new file, and until when. `sources` holds document and folder ids."""
    documents = {document_id for document_id, _ in sources}
    # A rule on a folder that also holds the new file covers it already.
    left_folders = set().union(*(_folder_chain(folders, f) for _, f in sources)) - _folder_chain(folders, folder_id)
    denied: dict[str, datetime | None] = {}
    for grant in grants:
        if grant.target_id not in (documents if grant.target_type == "document" else left_folders):
            continue
        known = denied.get(grant.member_uid, grant.expires_at)
        ends = (known, grant.expires_at)
        denied[grant.member_uid] = None if None in ends else max(ends)
    return denied


async def copy_denials(
    session: Any, ws: WorkspaceRow, *, sources: list[tuple[str, str | None]], document_id: str, folder_id: str | None
) -> None:
    # The person who makes the file may not see the rules of other members.
    async with acting_as_owner(session, ws.owner_id):
        grants = (
            await session.execute(
                select(AccessGrantRow).where(
                    AccessGrantRow.workspace_id == ws.id,
                    AccessGrantRow.effect == "deny",
                    AccessGrantRow.status == "accepted",
                    AccessGrantRow.member_uid.is_not(None),
                    AccessGrantRow.target_type.in_(("document", "folder")),
                )
            )
        ).scalars().all()
        emails = {g.member_uid: g.member_email for g in grants}
        denied = denials_to_copy(list(grants), folders=list(ws.folders or []), sources=sources, folder_id=folder_id)
        for member_uid, expires_at in denied.items():
            session.add(
                AccessGrantRow(
                    id=f"grt_{uuid.uuid4().hex[:16]}",
                    owner_id=ws.owner_id,
                    workspace_id=ws.id,
                    target_type="document",
                    target_id=document_id,
                    member_uid=member_uid,
                    member_email=emails[member_uid],
                    invited_by_uid=ws.owner_id,
                    effect="deny",
                    status="accepted",
                    expires_at=expires_at,
                )
            )
        await session.flush()
        for member_uid in denied:
            await recompile_member_gate(session, ws=ws, member_uid=member_uid)
