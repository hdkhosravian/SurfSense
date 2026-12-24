"""Which documents a person may use in one workspace. Every feature that reads many documents asks here."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from sqlalchemy import and_, false, or_

from access_control.gate_logic import is_document_accessible
from access_control.workspace_guard import require_workspace_read_access
from db.schema import DocumentRow, GlobalLibraryRow, WorkspaceRow
from research.scope_parser import ParsedContainerScope, parse_container_scope
from workspaces.policy import expand_descendant_folder_ids, folder_ancestors


def _container_condition(
    *,
    base_parts: list[Any],
    parsed_scope: ParsedContainerScope,
    rbac_allowed_folders: tuple[str, ...] = (),
    rbac_allowed_docs: tuple[str, ...] = (),
) -> Any | None:
    if parsed_scope.is_empty:
        return None
    parts = list(base_parts)
    if rbac_allowed_folders and rbac_allowed_docs:
        parts.append(
            or_(
                DocumentRow.folder_id.in_(rbac_allowed_folders),
                DocumentRow.id.in_(rbac_allowed_docs),
            )
        )
    elif rbac_allowed_folders:
        parts.append(DocumentRow.folder_id.in_(rbac_allowed_folders))
    elif rbac_allowed_docs:
        parts.append(DocumentRow.id.in_(rbac_allowed_docs))

    if not parsed_scope.scope_all:
        inc_clauses: list[Any] = []
        if parsed_scope.doc_ids:
            inc_clauses.append(DocumentRow.id.in_(parsed_scope.doc_ids))
        if parsed_scope.folder_ids:
            inc_clauses.append(DocumentRow.folder_id.in_(parsed_scope.folder_ids))
        if not inc_clauses:
            return None
        parts.append(or_(*inc_clauses) if len(inc_clauses) > 1 else inc_clauses[0])

    if parsed_scope.excluded_doc_ids:
        parts.append(DocumentRow.id.not_in(parsed_scope.excluded_doc_ids))
    if parsed_scope.excluded_folder_ids:
        parts.append(
            or_(
                DocumentRow.folder_id.is_(None),
                DocumentRow.folder_id.not_in(parsed_scope.excluded_folder_ids),
            )
        )
    return and_(*parts)


@dataclass(frozen=True, slots=True)
class ReadScope:
    workspace: WorkspaceRow
    caller_uid: str
    role: str
    gate: Any
    folders: list[dict[str, Any]]
    global_folders: list[dict[str, Any]]
    workspace_scope: ParsedContainerScope
    global_scope: ParsedContainerScope
    include_global_library: bool
    allowed_folders: tuple[str, ...] = ()
    allowed_docs: tuple[str, ...] = ()
    denied_folders: tuple[str, ...] = ()
    denied_docs: tuple[str, ...] = ()

    @property
    def is_empty(self) -> bool:
        return self.workspace_scope.is_empty and (not self.include_global_library or self.global_scope.is_empty)

    def readable(self, document_id: str, container_type: str, folder_id: str | None) -> bool:
        """The rules for one member that the SQL condition cannot express: the nearest folder rule wins."""
        if container_type != "workspace" or self.role == "owner":
            return True
        ancestors, _ = folder_ancestors(self.folders, folder_id)
        return is_document_accessible(self.gate, document_id, folder_id, ancestors)

    def condition(self) -> Any:
        in_workspace = _container_condition(
            base_parts=[
                DocumentRow.owner_id == self.workspace.owner_id,
                DocumentRow.container_type == "workspace",
                DocumentRow.container_id == self.workspace.id,
            ],
            parsed_scope=self.workspace_scope,
            rbac_allowed_folders=self.allowed_folders,
            rbac_allowed_docs=self.allowed_docs,
        )
        in_library = (
            _container_condition(
                base_parts=[
                    DocumentRow.owner_id == self.caller_uid,
                    DocumentRow.container_type == "global_library",
                    DocumentRow.default_shared_to_workspaces.is_(True),
                ],
                parsed_scope=self.global_scope,
            )
            if self.include_global_library
            else None
        )
        branches = [b for b in (in_workspace, in_library) if b is not None]
        return or_(*branches) if len(branches) == 2 else branches[0] if branches else false()

    def filters(
        self,
        *,
        document_ids: list[str] | None = None,
        folder_ids: list[str] | None = None,
        include_superseded: bool = True,
    ) -> list[Any]:
        """The WHERE parts for live documents. `folder_ids` must already contain the folders below them."""
        parts: list[Any] = [DocumentRow.is_deleted.is_(False), self.condition()]
        if not include_superseded:
            parts.append(DocumentRow.is_superseded.is_(False))
        named = []
        if document_ids:
            named.append(DocumentRow.id.in_(document_ids))
        if folder_ids:
            named.append(DocumentRow.folder_id.in_(folder_ids))
        if named:
            parts.append(or_(*named))
        if self.denied_docs:
            parts.append(DocumentRow.id.not_in(self.denied_docs))
        if self.denied_folders:
            parts.append(or_(DocumentRow.folder_id.is_(None), DocumentRow.folder_id.not_in(self.denied_folders)))
        return parts


async def resolve_scope(session: Any, *, workspace_id: str, uid: str, include_global_library: bool) -> ReadScope:
    workspace, role, gate = await require_workspace_read_access(session, workspace_id, uid)
    folders = list(workspace.folders or [])
    policy = workspace.global_library_policy if isinstance(workspace.global_library_policy, dict) else {}
    # Answers are saved in the workspace, where its owner and other members read them. A member's own library
    # is private, so it is searched only in the member's own workspaces.
    with_library = include_global_library and workspace.owner_id == uid and policy.get("enabled") is not False
    global_folders: list[dict[str, Any]] = []
    global_scope = ParsedContainerScope(True, (), (), (), ())
    if with_library:
        library = await session.get(GlobalLibraryRow, uid)
        global_folders = list((library.folders if library is not None else None) or [])
        global_scope = parse_container_scope(policy.get("scope"), global_folders)
    limits: dict[str, tuple[str, ...]] = {}
    if gate is not None:
        limits = {
            "allowed_folders": tuple(expand_descendant_folder_ids(folders, gate.allowed_folder_ids or ())),
            "allowed_docs": tuple(gate.allowed_document_ids or ()),
            "denied_folders": tuple(expand_descendant_folder_ids(folders, gate.denied_folder_ids or ())),
            "denied_docs": tuple(gate.denied_document_ids or ()),
        }
    return ReadScope(
        workspace=workspace,
        caller_uid=uid,
        role=role,
        gate=gate,
        folders=folders,
        global_folders=global_folders,
        workspace_scope=parse_container_scope(workspace.scope, folders),
        global_scope=global_scope,
        include_global_library=with_library,
        **limits,
    )
