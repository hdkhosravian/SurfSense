"""The global library: its documents, folders, storage limit and recycle bin."""

from __future__ import annotations

import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import func, select

from access_control.workspace_guard import assert_document_access, require_workspace_read_access
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, GlobalLibraryRow, IngestionJobRow
from global_library.library_row import load_global_library
from ingestion.router import _enqueue_or_run, _parser_file_name, _resolve_active_index
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.model_resolution import resolve_model_config
from workspaces.document_trash import (
    assert_removable,
    move_document,
    purge_document_row,
    queue_vector_change,
    restore_document,
    trash_document,
)
from workspaces.document_view import serialize_document, serialize_document_detail, serialize_documents
from workspaces.policy import (
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    expand_descendant_folder_ids,
    folder_ancestors,
    folder_tree_error,
    resolve_effective_folder_policy,
)
from workspaces.router import replace_folders, sync_container_doc_folder_metadata

router = APIRouter(prefix="/global-library", tags=["global_library"])


class GlobalLibraryUpdateBody(ApiModel):
    """Replaces the folder list. The storage limit is the server's, so it is not accepted here."""

    folders: list[dict[str, Any]] | None = None
    folders_version: int | None = None


class GlobalDocumentPatchBody(ApiModel):
    title: str | None = Field(default=None, min_length=1, max_length=400)
    folder_id: str | None = None
    prevent_delete: bool | None = None


class PromoteDocumentBody(ApiModel):
    workspace_id: str
    document_id: str
    target_folder_id: str | None = None


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool


async def _global_document(session: Any, doc_id: str, owner_id: str) -> DocumentRow:
    doc = await session.get(DocumentRow, validate_safe_id(doc_id, "document_id"))
    if doc is None or doc.container_type != "global_library" or doc.owner_id != owner_id:
        raise HTTPException(status_code=404, detail="سند در کتابخانهٔ سراسری پیدا نشد.")
    return doc


async def _used_bytes(session: Any, owner_id: str) -> int:
    used = await session.scalar(
        select(func.coalesce(func.sum(DocumentRow.size_bytes), 0)).where(
            DocumentRow.owner_id == owner_id,
            DocumentRow.container_type == "global_library",
            DocumentRow.is_deleted.is_(False),
        )
    )
    return int(used or 0)


async def _assert_within_quota(session: Any, lib: GlobalLibraryRow, added_bytes: int) -> None:
    limit = lib.quota_limit_bytes
    if limit and await _used_bytes(session, lib.owner_id) + added_bytes > limit:
        raise HTTPException(status_code=413, detail="فضای مجاز مخزن سراسری برای این بازیابی کافی نیست.")


async def _library_view(session: Any, owner_id: str) -> dict[str, Any]:
    """Return the whole library as the interface keeps it: live and trashed items apart."""
    lib = await load_global_library(session, owner_id)
    docs = (
        await session.execute(
            select(DocumentRow)
            .where(DocumentRow.container_type == "global_library", DocumentRow.owner_id == owner_id)
            .order_by(DocumentRow.updated_at.desc())
        )
    ).scalars().all()
    items = await serialize_documents(session, list(docs))
    return {
        "ownerId": lib.owner_id,
        "quotaLimitBytes": lib.quota_limit_bytes,
        "usedBytes": await _used_bytes(session, owner_id),
        "folders": lib.folders,
        "foldersVersion": lib.folders_version,
        "trashedFolders": lib.trashed_folders,
        "updatedAt": lib.updated_at.isoformat() if lib.updated_at else None,
        "documents": [d for d in items if not d["isDeleted"]],
        "trashedDocuments": [d for d in items if d["isDeleted"]],
    }


@router.get("")
async def get_global_library(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        return {"globalLibrary": await _library_view(session, user.uid)}


@router.patch("")
async def update_global_library(
    body: GlobalLibraryUpdateBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        lib = await load_global_library(session, user.uid, lock=True)
        synced = 0
        if body.folders is not None:
            removed = replace_folders(lib, body.folders, body.folders_version)
            synced = await sync_container_doc_folder_metadata(
                session,
                owner_id=user.uid,
                container_type="global_library",
                container_id=user.uid,
                folders=list(lib.folders),
                removed_folder_ids=removed,
            )
        await session.flush()
        return {"globalLibrary": await _library_view(session, user.uid), "syncedDocuments": synced}


@router.get("/documents/{document_id}")
async def get_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        return {"document": await serialize_document_detail(session, await _global_document(session, document_id, user.uid))}


@router.patch("/documents/{document_id}")
async def update_global_document(
    document_id: str,
    body: GlobalDocumentPatchBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Rename a document, move it, or set and release its legal hold."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        doc = await _global_document(session, document_id, user.uid)
        if doc.is_deleted:
            raise HTTPException(status_code=409, detail="این سند در سطل بازیافت است؛ ابتدا آن را بازیابی کنید.")
        folders = list((await load_global_library(session, user.uid)).folders or [])
        patch: dict[str, Any] = {}
        moves = "folder_id" in body.model_fields_set and (body.folder_id or None) != doc.folder_id
        if body.title is not None or moves:
            decision = evaluate_folder_mutation_policy(folders=folders, folder_id=doc.folder_id, action="edit")
            if not decision.allowed and decision.code != "FOLDER_NOT_FOUND":
                raise HTTPException(status_code=decision.status, detail=decision.reason)
        if body.title is not None:
            doc.title = sanitize_bounded_text(body.title, 400)
            patch["document_title"] = doc.title
        if moves:
            patch.update(await move_document(session, doc, folders, body.folder_id or None, may_leave_hold=True))
        if body.prevent_delete is not None:
            doc.prevent_delete = body.prevent_delete
        if patch:
            await queue_vector_change(session, doc, patch)
        await session.flush()
        return {"documentId": doc.id, "globalLibrary": await _library_view(session, user.uid)}


@router.post("/documents/{document_id}/trash")
async def trash_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        doc = await _global_document(session, document_id, user.uid)
        lib = await load_global_library(session, user.uid)
        await trash_document(session, doc, list(lib.folders or []))
        await session.flush()
        return {"trashed": True, "documentId": doc.id, "globalLibrary": await _library_view(session, user.uid)}


@router.post("/documents/{document_id}/restore")
async def restore_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        doc = await _global_document(session, document_id, user.uid)
        lib = await load_global_library(session, user.uid)
        if doc.is_deleted:
            await _assert_within_quota(session, lib, int(doc.size_bytes or 0))
        await restore_document(session, doc, list(lib.folders or []))
        await session.flush()
        return {"restored": True, "documentId": doc.id, "globalLibrary": await _library_view(session, user.uid)}


@router.delete("/documents/{document_id}/purge")
async def purge_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        doc = await _global_document(session, document_id, user.uid)
        if not doc.is_deleted:
            raise HTTPException(status_code=409, detail="برای حذف دائمی، سند باید ابتدا به سطل بازیافت منتقل شود.")
        lib = await load_global_library(session, user.uid)
        await purge_document_row(session, doc, list(lib.folders or []))
        return {"purged": True, "documentId": doc.id, "globalLibrary": await _library_view(session, user.uid)}


@router.post("/folders/{folder_id}/restore")
async def restore_global_folder(
    folder_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Bring a trashed folder back with its trashed subfolders and the documents that were in them."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        lib = await load_global_library(session, user.uid, lock=True)
        trashed = list(lib.trashed_folders or [])
        if not any(f.get("id") == folder_id for f in trashed):
            raise HTTPException(status_code=404, detail="پوشه در سطل بازیافت یافت نشد.")
        back_ids = set(expand_descendant_folder_ids(trashed, [folder_id]))
        live = list(lib.folders or [])
        live_ids = {f["id"] for f in live}
        back = []
        for folder in trashed:
            if folder["id"] not in back_ids or folder["id"] in live_ids:
                continue
            parent = folder.get("originalParentId")
            open_parent = parent in back_ids or (
                parent in live_ids and not resolve_effective_folder_policy(live, parent).read_only
            )
            kept = {k: v for k, v in folder.items() if k not in {"deletedAt", "originalParentId", "originalPath"}}
            back.append({**kept, "parentId": parent if open_parent else None})
        folders = [*live, *back]
        error = folder_tree_error(folders)
        if error:
            raise HTTPException(status_code=409, detail=error)
        replace_folders(lib, folders, lib.folders_version)
        lib.trashed_folders = [f for f in trashed if f["id"] not in back_ids]

        docs = (
            await session.execute(
                select(DocumentRow).where(
                    DocumentRow.owner_id == user.uid,
                    DocumentRow.container_type == "global_library",
                    DocumentRow.is_deleted.is_(True),
                    DocumentRow.original_folder_id.in_(back_ids),
                )
            )
        ).scalars().all()
        await _assert_within_quota(session, lib, sum(int(d.size_bytes or 0) for d in docs))
        for doc in docs:
            await restore_document(session, doc, folders)
        await session.flush()
        return {
            "restored": True,
            "folderId": folder_id,
            "restoredDocuments": len(docs),
            "globalLibrary": await _library_view(session, user.uid),
        }


@router.post("/promote", status_code=201)
async def promote_workspace_document(
    body: PromoteDocumentBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Copy a workspace document into the caller's library and index the copy."""
    st = request.app.state
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    src_doc_id = validate_safe_id(body.document_id, "document_id")
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_read_access(session, ws_id, user.uid)
        src = await session.get(DocumentRow, src_doc_id)
        if src is None or src.container_type != "workspace" or src.container_id != ws_id or src.is_deleted:
            raise HTTPException(status_code=404, detail="سند مبدأ در فضای کاری پیدا نشد.")
        assert_document_access(
            role,
            gate,
            document_id=src.id,
            folder_id=src.folder_id,
            folders=list(ws.folders or []),
            write=False,
        )
        reuse_blob = src.owner_id == user.uid and bool(src.storage_key)
        if not reuse_blob and not src.raw_text.strip():
            raise HTTPException(status_code=409, detail="متن این سند هنوز استخراج نشده است؛ پس از پایان نمایه‌سازی دوباره تلاش کنید.")

        lib = await load_global_library(session, user.uid)
        lib_folders = list(lib.folders or [])
        existing = (
            await session.execute(
                select(DocumentRow.folder_id, DocumentRow.size_bytes).where(
                    DocumentRow.owner_id == user.uid,
                    DocumentRow.container_type == "global_library",
                    DocumentRow.is_deleted.is_(False),
                )
            )
        ).all()
        folder_id = body.target_folder_id or None
        decision = evaluate_upload_policy(
            folders=lib_folders,
            folder_id=folder_id,
            file_name=src.title,
            fmt=src.format,
            size_bytes=int(src.size_bytes or 0),
            quota_limit_bytes=lib.quota_limit_bytes,
            used_bytes=await _used_bytes(session, user.uid),
            existing_docs=[(r[0], int(r[1] or 0)) for r in existing],
        )
        if not decision.allowed:
            raise HTTPException(status_code=decision.status, detail=decision.reason)

        # The copy belongs to the caller, so it is indexed with the caller's models: the workspace's
        # own when it is theirs, else their settings. Offline text stays offline after the copy.
        rag_config, air_gapped = await resolve_model_config(
            session,
            owner_id=user.uid,
            request_rag_config=ws.rag_config if role == "owner" else None,
            request_air_gapped=ws.air_gapped,
        )

        ancestors, fpath = folder_ancestors(lib_folders, folder_id)
        new_doc = DocumentRow(
            id=f"doc_{uuid.uuid4().hex[:16]}",
            owner_id=user.uid,
            container_type="global_library",
            container_id=user.uid,
            folder_id=folder_id,
            folder_path=fpath,
            title=src.title,
            format=src.format,
            size_bytes=src.size_bytes,
            storage_driver=src.storage_driver if reuse_blob else None,
            storage_key=src.storage_key if reuse_blob else None,
            content_sha256=src.content_sha256,
            raw_text=src.raw_text,
            source_url=src.source_url,
            summary=src.summary,
            metadata_json=dict(src.metadata_json or {}),
            domain_key=src.domain_key,
            subject_ref=src.subject_ref,
            custom_tags=list(src.custom_tags or []),
            is_redacted_for_server=src.is_redacted_for_server,
            default_shared_to_workspaces=resolve_effective_folder_policy(
                lib_folders, folder_id
            ).default_shared_to_workspaces,
            vector_indexing_state="queued",
        )
        session.add(new_doc)
        await session.flush()  # parents first: the models declare no relationship() to order the inserts
        job = IngestionJobRow(
            id=f"job_{uuid.uuid4().hex[:16]}",
            owner_id=user.uid,
            document_id=new_doc.id,
            stage="blob_committed",
            progress_pct=10,
            status="queued",
        )
        session.add(job)
        embedding_index_id, target_collections = await _resolve_active_index(
            session, user.uid, st.qdrant_settings.default_index_id
        )
        await session.flush()

        job_kwargs = {
            "job_id": job.id,
            "owner_id": user.uid,
            "document_id": new_doc.id,
            "container_type": "global_library",
            "container_id": user.uid,
            "folder_id": folder_id,
            "folder_ancestor_ids": ancestors,
            "folder_path": fpath,
            "filename": _parser_file_name(new_doc),
            "storage_driver": new_doc.storage_driver,
            "storage_key": new_doc.storage_key,
            # The file, not its extracted text: the text has lost the tables and page numbers.
            "raw_text_override": None if new_doc.storage_key else new_doc.raw_text,
            "rag_config": rag_config,
            "air_gapped": air_gapped,
            "is_redacted_for_server": new_doc.is_redacted_for_server,
            "embedding_index_id": embedding_index_id,
            "target_collections": target_collections,
            "purge_existing_vectors": False,
            "session_factory": st.db_pool.session_factory,
            "blob_drivers": st.blob_drivers,
            "qdrant": st.qdrant,
            "redis_client": st.redis_client,
        }
        result = {
            "promoted": True,
            "jobId": job.id,
            "document": serialize_document(new_doc, job),
            "globalLibrary": await _library_view(session, user.uid),
        }

    await _enqueue_or_run(st, job_kwargs)
    return result


@router.post("/trash/empty")
async def empty_global_trash(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Remove everything in the recycle bin for good, except documents on legal hold."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        lib = await load_global_library(session, user.uid, lock=True)
        folders = list(lib.folders or [])
        docs = (
            await session.execute(
                select(DocumentRow).where(
                    DocumentRow.owner_id == user.uid,
                    DocumentRow.container_type == "global_library",
                    DocumentRow.is_deleted.is_(True),
                )
            )
        ).scalars().all()
        purged: list[str] = []
        held = 0
        for doc in docs:
            try:
                assert_removable(doc, folders)
            except HTTPException:
                held += 1
                continue
            await purge_document_row(session, doc, folders)
            purged.append(doc.id)
        lib.trashed_folders = []
        await session.flush()
        return {
            "emptied": True,
            "purgedCount": len(purged),
            "heldCount": held,
            "purgedDocumentIds": purged,
            "globalLibrary": await _library_view(session, user.uid),
        }
