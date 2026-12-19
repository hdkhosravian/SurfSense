"""Pure, framework-independent SourceScope parser with recursive folder subtree expansion."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from workspaces.policy import expand_descendant_folder_ids


@dataclass(frozen=True, slots=True)
class ParsedContainerScope:
    scope_all: bool
    folder_ids: tuple[str, ...]
    doc_ids: tuple[str, ...]
    excluded_folder_ids: tuple[str, ...]
    excluded_doc_ids: tuple[str, ...]

    @property
    def is_empty(self) -> bool:
        return (not self.scope_all) and (not self.folder_ids) and (not self.doc_ids)


def parse_container_scope(
    raw_scope: dict[str, Any] | None,
    folders: list[dict[str, Any]],
) -> ParsedContainerScope:
    """Normalize a workspace or global-library SourceScope JSONB object and expand folder subtrees."""
    raw = raw_scope if isinstance(raw_scope, dict) else {}
    scope_all = bool(raw.get("all", True))
    raw_folder_ids = raw.get("folderIds") if raw.get("folderIds") is not None else raw.get("folder_ids")
    raw_excluded_folders = (
        raw.get("excludedFolderIds")
        if raw.get("excludedFolderIds") is not None
        else raw.get("excluded_folder_ids")
    )
    raw_doc_ids = raw.get("documentIds") if raw.get("documentIds") is not None else raw.get("document_ids")
    raw_excluded_docs = (
        raw.get("excludedDocumentIds")
        if raw.get("excludedDocumentIds") is not None
        else raw.get("excluded_document_ids")
    )

    folder_ids = tuple(
        expand_descendant_folder_ids(
            folders,
            [str(x) for x in (raw_folder_ids or []) if x],
        )
    )
    excluded_folder_ids = tuple(
        expand_descendant_folder_ids(
            folders,
            [str(x) for x in (raw_excluded_folders or []) if x],
        )
    )
    doc_ids = tuple(sorted({str(x) for x in (raw_doc_ids or []) if x}))
    excluded_doc_ids = tuple(sorted({str(x) for x in (raw_excluded_docs or []) if x}))
    return ParsedContainerScope(
        scope_all=scope_all,
        folder_ids=folder_ids,
        doc_ids=doc_ids,
        excluded_folder_ids=excluded_folder_ids,
        excluded_doc_ids=excluded_doc_ids,
    )
