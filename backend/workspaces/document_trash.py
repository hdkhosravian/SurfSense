"""Recycle bin rules for one document: hold checks, the way back, and permanent removal."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException
from sqlalchemy import delete, select, text

from access_control.workspace_guard import resolve_tenant_qdrant_collections
from db.schema import DocumentRow, KgEntityChunkRow, KgEntityRow, VectorSyncOutboxRow
from workspaces.policy import (
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    folder_ancestors,
    resolve_effective_folder_policy,
)


async def queue_vector_change(
    session: Any, doc: DocumentRow, patch: dict[str, Any] | None = None, *, operation: str = "patch_metadata"
) -> None:
    """Queue a payload change (or a delete) of the document's search points, in the same transaction."""
    payload: dict[str, Any] = {"collections": await resolve_tenant_qdrant_collections(session, doc.owner_id)}
    if patch is not None:
        payload["patch"] = patch
    session.add(
        VectorSyncOutboxRow(owner_id=doc.owner_id, operation=operation, entity_id=doc.id, payload_json=payload)
    )


def place_in_folder(doc: DocumentRow, folders: list[dict[str, Any]], folder_id: str | None) -> dict[str, Any]:
    """Set the folder with everything that follows from it, and return the same for the search points."""
    ancestors, path = folder_ancestors(folders, folder_id)
    doc.folder_id = folder_id
    doc.folder_path = path
    patch: dict[str, Any] = {"folder_id": folder_id, "folder_ancestor_ids": ancestors, "folder_path": path or ""}
    if doc.container_type == "global_library":
        shared = resolve_effective_folder_policy(folders, folder_id).default_shared_to_workspaces
        doc.default_shared_to_workspaces = shared
        patch["default_shared_to_workspaces"] = shared
    return patch


def _folder_exists(folders: list[dict[str, Any]], folder_id: str | None) -> bool:
    return any(f.get("id") == folder_id for f in folders)


async def move_document(
    session: Any, doc: DocumentRow, folders: list[dict[str, Any]], folder_id: str | None, *, may_leave_hold: bool
) -> dict[str, Any]:
    """Move a document after checking the target's limits, and return the change for the search points.

    Leaving a held folder lifts the hold, so only those who control the holds may do it.
    """
    if not may_leave_hold and resolve_effective_folder_policy(folders, doc.folder_id).prevent_delete:
        if not resolve_effective_folder_policy(folders, folder_id).prevent_delete:
            raise HTTPException(status_code=403, detail="خروج سند از پوشه دارای محافظت حذف (Legal Hold) مجاز نیست.")
    others = (
        await session.execute(
            select(DocumentRow.folder_id, DocumentRow.size_bytes).where(
                DocumentRow.container_type == doc.container_type,
                DocumentRow.container_id == doc.container_id,
                DocumentRow.is_deleted.is_(False),
                DocumentRow.id != doc.id,
            )
        )
    ).all()
    decision = evaluate_upload_policy(
        folders=folders,
        folder_id=folder_id,
        file_name=doc.title,
        fmt=doc.format,
        size_bytes=int(doc.size_bytes or 0),
        existing_docs=[(r[0], int(r[1] or 0)) for r in others],
    )
    if not decision.allowed:
        raise HTTPException(status_code=decision.status, detail=decision.reason)
    return place_in_folder(doc, folders, folder_id)


def assert_removable(doc: DocumentRow, folders: list[dict[str, Any]]) -> None:
    """Raise 403 when the document or its folder is on hold. A folder that is gone protects nothing."""
    if doc.prevent_delete:
        raise HTTPException(
            status_code=403, detail=f"محافظت حذف (Legal Hold) روی سند «{doc.title}» فعال است؛ ابتدا آن را آزاد کنید."
        )
    if _folder_exists(folders, doc.folder_id):
        decision = evaluate_folder_mutation_policy(folders=folders, folder_id=doc.folder_id, action="delete")
        if not decision.allowed:
            raise HTTPException(status_code=decision.status, detail=decision.reason)


def mark_trashed(doc: DocumentRow) -> None:
    doc.original_folder_id = doc.folder_id
    doc.original_folder_path = doc.folder_path
    doc.is_deleted = True
    doc.deleted_at = datetime.now(timezone.utc)


async def set_older_superseded(session: Any, doc: DocumentRow, superseded: bool) -> None:
    """Bring the replaced version back while its replacement is out of use, and the other way round."""
    older = await session.get(DocumentRow, doc.supersedes_doc_id) if doc.supersedes_doc_id else None
    if older is None or older.container_id != doc.container_id or older.superseded_by_doc_id not in (None, doc.id):
        return
    older.is_superseded = superseded
    older.superseded_by_doc_id = doc.id if superseded else None
    await queue_vector_change(
        session, older, {"is_superseded": superseded, "superseded_by_doc_id": older.superseded_by_doc_id}
    )


async def trash_document(session: Any, doc: DocumentRow, folders: list[dict[str, Any]]) -> None:
    if doc.is_deleted:
        return
    assert_removable(doc, folders)
    mark_trashed(doc)
    await set_older_superseded(session, doc, False)
    await queue_vector_change(session, doc, {"is_deleted": True})


def restore_target(doc: DocumentRow, folders: list[dict[str, Any]]) -> str | None:
    """Return the folder a trashed document goes back to: its own if it still takes files, else the root."""
    wanted = doc.original_folder_id or doc.folder_id
    if not _folder_exists(folders, wanted):
        return None
    policy = resolve_effective_folder_policy(folders, wanted)
    return None if policy.read_only or not policy.allow_uploads else wanted


async def restore_document(session: Any, doc: DocumentRow, folders: list[dict[str, Any]]) -> None:
    if not doc.is_deleted:
        return
    patch = {"is_deleted": False, **place_in_folder(doc, folders, restore_target(doc, folders))}
    doc.original_folder_id = None
    doc.original_folder_path = None
    doc.is_deleted = False
    doc.deleted_at = None
    await set_older_superseded(session, doc, True)
    await queue_vector_change(session, doc, patch)


async def purge_document_row(session: Any, doc: DocumentRow, folders: list[dict[str, Any]]) -> None:
    """Delete the row, release its file, and queue the removal of its search points."""
    assert_removable(doc, folders)
    if not doc.is_deleted:
        await set_older_superseded(session, doc, False)
    await queue_vector_change(session, doc, operation="delete_document")
    # Entities are shared by the documents of a container, so only those of this document alone go.
    mentioned = select(KgEntityChunkRow.entity_id)
    await session.execute(
        delete(KgEntityRow).where(
            KgEntityRow.id.in_(mentioned.where(KgEntityChunkRow.document_id == doc.id)),
            KgEntityRow.id.not_in(mentioned.where(KgEntityChunkRow.document_id != doc.id)),
        )
    )
    blob_key, owner_id = doc.storage_key, doc.owner_id
    await session.delete(doc)
    await session.flush()
    if blob_key:
        await session.execute(
            text("SELECT mark_blob_orphan_if_unreferenced(:key, :owner)"), {"key": blob_key, "owner": owner_id}
        )
