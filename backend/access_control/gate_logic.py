"""Pure, framework-independent folder and document RBAC gate compilation & access predicates."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from workspaces.policy import expand_descendant_folder_ids

ROLE_RANK: dict[str, int] = {"viewer": 1, "editor": 2, "admin": 3, "owner": 4}


@dataclass(frozen=True, slots=True)
class CompiledGateSpec:
    role: str
    allowed_folder_ids: tuple[str, ...]
    denied_folder_ids: tuple[str, ...]
    allowed_document_ids: tuple[str, ...]
    denied_document_ids: tuple[str, ...]
    expires_at: datetime | None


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

    role = max((str(g.role) for g in all_allows), key=lambda r: ROLE_RANK.get(r, 0))
    if any(g.expires_at is None for g in all_allows):
        gate_expires_at: datetime | None = None
    else:
        gate_expires_at = max(g.expires_at for g in all_allows if g.expires_at is not None)

    denied_folders_raw = [str(g.target_id) for g in active if g.target_type == "folder" and g.effect == "deny"]
    denied_docs_set = {str(g.target_id) for g in active if g.target_type == "document" and g.effect == "deny"}
    expanded_denied_folders = expand_descendant_folder_ids(folders, denied_folders_raw)
    denied_folders_set = set(expanded_denied_folders)

    if ws_allows and not folder_allows and not doc_allows:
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
