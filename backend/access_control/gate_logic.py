"""Pure, framework-independent folder and document RBAC gate compilation & access predicates."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from workspaces.policy import expand_descendant_folder_ids, folder_ancestors

ROLE_RANK: dict[str, int] = {"viewer": 1, "editor": 2, "admin": 3, "owner": 4}


@dataclass(frozen=True, slots=True)
class CompiledGateSpec:
    """`role` is the highest role held anywhere; `base_role` applies where no folder or document rule does."""

    role: str
    base_role: str
    folder_roles: dict[str, str]
    document_roles: dict[str, str]
    allowed_folder_ids: tuple[str, ...]
    denied_folder_ids: tuple[str, ...]
    allowed_document_ids: tuple[str, ...]
    denied_document_ids: tuple[str, ...]
    expires_at: datetime | None


def _highest_role(grants: list[Any]) -> str:
    return max((str(g.role) for g in grants), key=lambda r: ROLE_RANK.get(r, 0))


def _nearest_folder_roles(folders: list[dict[str, Any]], folder_allows: list[Any]) -> dict[str, str]:
    """Give every folder the role of the closest folder rule at or above it."""
    direct = {
        str(g.target_id): _highest_role([o for o in folder_allows if o.target_id == g.target_id])
        for g in folder_allows
    }
    roles: dict[str, str] = {}
    for folder in folders:
        folder_id = str(folder.get("id") or "") if isinstance(folder, dict) else ""
        ancestors, _ = folder_ancestors(folders, folder_id)
        nearest = next((fid for fid in (folder_id, *ancestors) if fid in direct), None)
        if nearest is not None:
            roles[folder_id] = direct[nearest]
    return roles


def compile_member_gate_sets(
    *,
    workspace_id: str,
    folders: list[dict[str, Any]],
    valid_folder_ids: set[str],
    valid_doc_ids: set[str],
    grants: list[Any],
    now: datetime | None = None,
) -> CompiledGateSpec | None:
    """Compile accepted non-expired grants (workspace, folder, or document) with deny-overrides-allow."""
    ref_now = now or datetime.now(timezone.utc)
    active = [
        g
        for g in grants
        if getattr(g, "status", None) == "accepted"
        and (getattr(g, "expires_at", None) is None or g.expires_at > ref_now)
        and (getattr(g, "workspace_id", None) is None or g.workspace_id == workspace_id)
        and (
            (g.target_type == "workspace" and g.target_id == workspace_id)
            or (g.target_type == "folder" and g.target_id in valid_folder_ids)
            or (g.target_type == "document" and g.target_id in valid_doc_ids)
        )
    ]

    ws_allows = [
        g for g in active if g.target_type == "workspace" and g.target_id == workspace_id and g.effect == "allow"
    ]
    folder_allows = [g for g in active if g.target_type == "folder" and g.effect == "allow"]
    doc_allows = [g for g in active if g.target_type == "document" and g.effect == "allow"]
    all_allows = [*ws_allows, *folder_allows, *doc_allows]
    if not all_allows:
        return None

    if any(g.target_type == "workspace" and g.effect == "deny" for g in active):
        return None

    role = _highest_role(all_allows)
    base_role = _highest_role(ws_allows) if ws_allows else role
    # The row must be rebuilt when any rule ends, so it can never outlive the shortest one.
    gate_expires_at = min((g.expires_at for g in active if g.expires_at is not None), default=None)

    denied_folders_raw = [str(g.target_id) for g in active if g.target_type == "folder" and g.effect == "deny"]
    denied_docs_set = {str(g.target_id) for g in active if g.target_type == "document" and g.effect == "deny"}
    expanded_denied_folders = expand_descendant_folder_ids(folders, denied_folders_raw)
    denied_folders_set = set(expanded_denied_folders)

    if ws_allows:
        allowed_folders: tuple[str, ...] = ()
        allowed_docs: tuple[str, ...] = ()
    else:
        expanded_allowed = expand_descendant_folder_ids(
            folders, [str(g.target_id) for g in folder_allows]
        )
        allowed_folders = tuple(fid for fid in expanded_allowed if fid not in denied_folders_set)
        allowed_docs = tuple(
            sorted(str(g.target_id) for g in doc_allows if str(g.target_id) not in denied_docs_set)
        )
        if not allowed_folders and not allowed_docs:
            return None

    return CompiledGateSpec(
        role=role,
        base_role=base_role,
        folder_roles=_nearest_folder_roles(folders, folder_allows),
        document_roles={
            doc_id: _highest_role([g for g in doc_allows if str(g.target_id) == doc_id])
            for doc_id in {str(g.target_id) for g in doc_allows}
        },
        allowed_folder_ids=allowed_folders,
        denied_folder_ids=tuple(expanded_denied_folders),
        allowed_document_ids=allowed_docs,
        denied_document_ids=tuple(sorted(denied_docs_set)),
        expires_at=gate_expires_at,
    )


def _gate_sets(gate: Any) -> tuple[set[str], set[str], set[str], set[str]]:
    if gate is None:
        return set(), set(), set(), set()
    allowed_folders = {str(x) for x in (getattr(gate, "allowed_folder_ids", None) or []) if x}
    denied_folders = {str(x) for x in (getattr(gate, "denied_folder_ids", None) or []) if x}
    allowed_docs = {str(x) for x in (getattr(gate, "allowed_document_ids", None) or []) if x}
    denied_docs = {str(x) for x in (getattr(gate, "denied_document_ids", None) or []) if x}
    return allowed_folders, denied_folders, allowed_docs, denied_docs


def effective_role(gate: Any, *, folder_id: str | None, document_id: str | None = None) -> str:
    """Return the member's role on one document or folder; the closest rule wins."""
    document_roles = getattr(gate, "document_roles", None) or {}
    folder_roles = getattr(gate, "folder_roles", None) or {}
    return str(
        document_roles.get(document_id or "")
        or folder_roles.get(folder_id or "")
        or getattr(gate, "base_role", None)
        or gate.role
    )


def closed_inside(
    gate: Any,
    folders: list[dict[str, Any]],
    *,
    target_type: str,
    target_id: str,
    closed_document_folders: list[str | None] | tuple[str | None, ...] = (),
) -> bool:
    """True when sharing or removing this target would reach a folder or document that is closed to the member.

    `closed_document_folders` holds the folder of each document that is denied to the member. The member cannot
    read those rows, so the caller asks the database for them.
    """
    if gate is None or target_type == "document":
        return False
    _, denied_folders, _, denied_docs = _gate_sets(gate)
    if target_type == "workspace":
        return bool(denied_folders or denied_docs)
    inside = set(expand_descendant_folder_ids(folders, [target_id]))
    return bool(inside & denied_folders) or any(folder in inside for folder in closed_document_folders)


def has_whole_workspace(gate: Any) -> bool:
    """False when the member was given only some folders or documents."""
    return not (getattr(gate, "allowed_folder_ids", None) or getattr(gate, "allowed_document_ids", None))


def is_folder_accessible(
    gate: Any,
    folder_id: str | None,
    ancestors: list[str] | tuple[str, ...] = (),
) -> bool:
    """Return True if a collaborator gate permits accessing folder_id (None = workspace root)."""
    if gate is None:
        return True
    allowed_folders, denied_folders, allowed_docs, _ = _gate_sets(gate)
    if folder_id:
        if folder_id in denied_folders or any(a in denied_folders for a in ancestors):
            return False
    if allowed_folders or allowed_docs:
        if not folder_id:
            return False
        return folder_id in allowed_folders or any(a in allowed_folders for a in ancestors)
    return True


def is_document_accessible(
    gate: Any,
    document_id: str,
    folder_id: str | None,
    ancestors: list[str] | tuple[str, ...] = (),
) -> bool:
    """Return True if a collaborator gate permits access to document_id inside folder_id."""
    if gate is None:
        return True
    allowed_folders, denied_folders, allowed_docs, denied_docs = _gate_sets(gate)
    if document_id in denied_docs:
        return False
    if folder_id and (folder_id in denied_folders or any(a in denied_folders for a in ancestors)):
        return False
    if allowed_folders or allowed_docs:
        if document_id in allowed_docs:
            return True
        if folder_id and (folder_id in allowed_folders or any(a in allowed_folders for a in ancestors)):
            return True
        return False
    return True
