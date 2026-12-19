"""Mandatory tenant, RBAC compiled_member_gates, workspace/global scope, and temporal Qdrant filter compiler."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True, slots=True)
class SearchScopeFilter:
    owner_id: str
    workspace_id: str
    global_owner_id: str | None = None
    include_global_library: bool = False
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
    domains: tuple[str, ...] = ()
    workspace_domains: tuple[str, ...] = ()
    document_categories: tuple[str, ...] = ()
    entity_names: tuple[str, ...] = ()
    entity_types: tuple[str, ...] = ()
    record_subjects: tuple[str, ...] = ()
    custom_tags: tuple[str, ...] = ()
    compliance_tags: tuple[str, ...] = ()
    adaptive_attribute_pairs: tuple[str, ...] = ()
    jalali_year: int | None = None
    strict_jalali_year: bool = False
    iso_from: str | None = None
    iso_to: str | None = None
    exclude_sensitivity_flags: tuple[str, ...] = ()
    include_superseded: bool = False
    extra_must: tuple[dict[str, Any], ...] = field(default_factory=tuple)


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
    )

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

    if scope.domains:
        must.append({"key": "domains", "match": {"any": list(scope.domains)}})
    if scope.workspace_domains:
        must.append({"key": "workspace_domain", "match": {"any": list(scope.workspace_domains)}})
    if scope.document_categories:
        must.append({"key": "document_category", "match": {"any": list(scope.document_categories)}})
    if scope.entity_names:
        must.append({"key": "entity_names", "match": {"any": list(scope.entity_names)}})
    if scope.entity_types:
        must.append({"key": "entity_types", "match": {"any": list(scope.entity_types)}})
    if scope.record_subjects:
        must.append({"key": "record_subject", "match": {"any": list(scope.record_subjects)}})
    if scope.custom_tags:
        must.append({"key": "custom_tags", "match": {"any": list(scope.custom_tags)}})
    if scope.compliance_tags:
        must.append({"key": "compliance_tags", "match": {"any": list(scope.compliance_tags)}})
    if scope.adaptive_attribute_pairs:
        must.append(
            {"key": "adaptive_attribute_pairs", "match": {"any": list(scope.adaptive_attribute_pairs)}}
        )
    if scope.jalali_year is not None and scope.strict_jalali_year:
        must.append(
            {
                "should": [
                    {"key": "jalali_years", "match": {"value": scope.jalali_year}},
                    {"key": "jalali_year", "match": {"value": scope.jalali_year}},
                ]
            }
        )
    if scope.iso_from or scope.iso_to:
        date_range: dict[str, str] = {}
        if scope.iso_from:
            date_range["gte"] = scope.iso_from
        if scope.iso_to:
            date_range["lte"] = scope.iso_to
        overlap_must: list[dict[str, Any]] = []
        if scope.iso_to:
            overlap_must.append({"key": "temporal_valid_from", "range": {"lte": scope.iso_to}})
        if scope.iso_from:
            overlap_must.append({"key": "temporal_valid_to", "range": {"gte": scope.iso_from}})
        temporal_should: list[dict[str, Any]] = [{"key": "iso_date", "range": date_range}]
        if overlap_must:
            temporal_should.append({"must": overlap_must})
        must.append({"should": temporal_should})

    if scope.exclude_sensitivity_flags:
        must_not.append(
            {"key": "sensitivity_flags", "match": {"any": list(scope.exclude_sensitivity_flags)}}
        )

    if scope.extra_must:
        must.extend(scope.extra_must)

    spec: dict[str, Any] = {"must": must}
    if must_not:
        spec["must_not"] = must_not
    return spec
