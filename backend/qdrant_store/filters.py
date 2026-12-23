"""Mandatory tenant, RBAC compiled_member_gates, workspace/global scope, and temporal Qdrant filter compiler."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class SearchScopeFilter:
    owner_id: str
    workspace_id: str
    global_owner_id: str | None = None
    include_global_library: bool = False
    # False for the second search over a member's own library, which lives in the member's collections.
    include_workspace: bool = True
    # Explicit @doc / #folder mentions (applies across the active search corpus).
    allowed_doc_ids: tuple[str, ...] = ()
    allowed_folder_ids: tuple[str, ...] = ()
    # Compiled collaborator RBAC allowlists & denylists (workspace branch).
    rbac_allowed_folder_ids: tuple[str, ...] = ()
    rbac_allowed_doc_ids: tuple[str, ...] = ()
    denied_folder_ids: tuple[str, ...] = ()
    denied_doc_ids: tuple[str, ...] = ()
    # Workspace SourceScope (ws.scope) selection & exclusions.
    workspace_scope_all: bool = True
    workspace_scope_folder_ids: tuple[str, ...] = ()
    workspace_scope_doc_ids: tuple[str, ...] = ()
    workspace_excluded_folder_ids: tuple[str, ...] = ()
    workspace_excluded_doc_ids: tuple[str, ...] = ()
    # Global Library SourceScope (ws.global_library_policy.scope) selection & exclusions.
    global_scope_all: bool = True
    global_scope_folder_ids: tuple[str, ...] = ()
    global_scope_doc_ids: tuple[str, ...] = ()
    global_excluded_folder_ids: tuple[str, ...] = ()
    global_excluded_doc_ids: tuple[str, ...] = ()
    include_superseded: bool = False


def _folder_or_doc_should(
    *,
    doc_ids: tuple[str, ...],
    folder_ids: tuple[str, ...],
) -> dict[str, Any] | None:
    clauses: list[dict[str, Any]] = []
    if doc_ids:
        clauses.append({"key": "document_id", "match": {"any": list(doc_ids)}})
    if folder_ids:
        clauses.append({"key": "folder_id", "match": {"any": list(folder_ids)}})
        clauses.append({"key": "folder_ancestor_ids", "match": {"any": list(folder_ids)}})
    if not clauses:
        return None
    if len(clauses) == 1:
        return clauses[0]
    return {"should": clauses}


def _build_container_branch(
    *,
    base_must: list[dict[str, Any]],
    scope_all: bool,
    scope_folder_ids: tuple[str, ...],
    scope_doc_ids: tuple[str, ...],
    excluded_folder_ids: tuple[str, ...],
    excluded_doc_ids: tuple[str, ...],
    rbac_folder_ids: tuple[str, ...] = (),
    rbac_doc_ids: tuple[str, ...] = (),
) -> dict[str, Any] | None:
    """Compile a single container branch (workspace or global_library), returning None if scope is empty."""
    must = list(base_must)
    must_not: list[dict[str, Any]] = []

    rbac_cond = _folder_or_doc_should(doc_ids=rbac_doc_ids, folder_ids=rbac_folder_ids)
    if rbac_cond is not None:
        must.append(rbac_cond)

    if not scope_all:
        scope_cond = _folder_or_doc_should(doc_ids=scope_doc_ids, folder_ids=scope_folder_ids)
        if scope_cond is None:
            return None
        must.append(scope_cond)

    if excluded_doc_ids:
        must_not.append({"key": "document_id", "match": {"any": list(excluded_doc_ids)}})
    if excluded_folder_ids:
        must_not.append({"key": "folder_id", "match": {"any": list(excluded_folder_ids)}})
        must_not.append({"key": "folder_ancestor_ids", "match": {"any": list(excluded_folder_ids)}})

    branch: dict[str, Any] = {"must": must}
    if must_not:
        branch["must_not"] = must_not
    return branch


def build_filter_spec(scope: SearchScopeFilter) -> dict[str, Any]:
    """Compile a pure-dict Qdrant filter specification verifiable without a live Qdrant server."""
    must: list[dict[str, Any]] = [
        {"key": "is_deleted", "match": {"value": False}},
    ]
    must_not: list[dict[str, Any]] = []

    ws_branch = _build_container_branch(
        base_must=[
            {"key": "owner_id", "match": {"value": scope.owner_id}},
            {"key": "container_type", "match": {"value": "workspace"}},
            {"key": "container_id", "match": {"value": scope.workspace_id}},
        ],
        scope_all=scope.workspace_scope_all,
        scope_folder_ids=scope.workspace_scope_folder_ids,
        scope_doc_ids=scope.workspace_scope_doc_ids,
        excluded_folder_ids=scope.workspace_excluded_folder_ids,
        excluded_doc_ids=scope.workspace_excluded_doc_ids,
        rbac_folder_ids=scope.rbac_allowed_folder_ids,
        rbac_doc_ids=scope.rbac_allowed_doc_ids,
    ) if scope.include_workspace else None

    global_branch: dict[str, Any] | None = None
    if scope.include_global_library:
        # Scope workspace docs strictly to workspace owner, and global library strictly to the calling user.
        global_owner = scope.global_owner_id or scope.owner_id
        global_branch = _build_container_branch(
            base_must=[
                {"key": "owner_id", "match": {"value": global_owner}},
                {"key": "container_type", "match": {"value": "global_library"}},
                {"key": "default_shared_to_workspaces", "match": {"value": True}},
            ],
            scope_all=scope.global_scope_all,
            scope_folder_ids=scope.global_scope_folder_ids,
            scope_doc_ids=scope.global_scope_doc_ids,
            excluded_folder_ids=scope.global_excluded_folder_ids,
            excluded_doc_ids=scope.global_excluded_doc_ids,
        )

    branches = [b for b in (ws_branch, global_branch) if b is not None]
    if len(branches) == 2:
        must.append({"should": branches})
    elif len(branches) == 1:
        must.extend(branches[0]["must"])
        if "must_not" in branches[0]:
            must_not.extend(branches[0]["must_not"])
    else:
        # Both workspace and global scopes are explicitly empty -> match nothing safely.
        must.append({"key": "document_id", "match": {"value": "__empty_scope__"}})

    # When both @doc and #folder mentions are present, union (OR) them rather than intersecting into empty set.
    mention_cond = _folder_or_doc_should(
        doc_ids=scope.allowed_doc_ids,
        folder_ids=scope.allowed_folder_ids,
    )
    if mention_cond is not None:
        must.append(mention_cond)

    # Zero-leak enforcement of compiled_member_gates deny lists.
    if scope.denied_doc_ids:
        must_not.append({"key": "document_id", "match": {"any": list(scope.denied_doc_ids)}})
    if scope.denied_folder_ids:
        must_not.append({"key": "folder_id", "match": {"any": list(scope.denied_folder_ids)}})
        must_not.append(
            {"key": "folder_ancestor_ids", "match": {"any": list(scope.denied_folder_ids)}}
        )

    if not scope.include_superseded:
        must_not.append({"key": "is_superseded", "match": {"value": True}})

    spec: dict[str, Any] = {"must": must}
    if must_not:
        spec["must_not"] = must_not
    return spec
