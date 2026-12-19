"""Global Library CRUD, server-enforced quota, Recycle Bin purge/restore, and zero-re-embed staging toggle."""

from __future__ import annotations

import asyncio
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select, text

from access_control.workspace_guard import (
    assert_document_access,
    require_workspace_read_access,
    resolve_tenant_qdrant_collections,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, GlobalLibraryRow, IngestionJobRow, VectorSyncOutboxRow
from ingestion.pipeline import run_seven_stage_ingestion
from ingestion.router import _resolve_active_index
from security_guard.schemas import ApiModel
from security_guard.validators import validate_safe_id
from workspaces.policy import (
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    folder_ancestors,
    resolve_effective_folder_policy,
)
from workspaces.router import sync_container_doc_folder_metadata

router = APIRouter(prefix="/global-library", tags=["global_library"])


class GlobalLibraryUpdateBody(ApiModel):
    """Server-owned quota_limit_bytes is intentionally excluded so tenants cannot self-elevate quotas."""

    name: str | None = None
    description: str | None = None
    folders: list[dict[str, Any]] | None = None
    trashed_folders: list[dict[str, Any]] | None = None
    encrypted_payload: dict[str, Any] | None = None


class StagingToggleBody(ApiModel):
    default_shared_to_workspaces: bool


class PromoteDocumentBody(ApiModel):
    workspace_id: str
    document_id: str
    folder_id: str | None = None
    target_folder_id: str | None = None
    default_shared_to_workspaces: bool = True


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    return pool


async def _build_global_library_snapshot(session: Any, owner_id: str) -> dict[str, Any]:
    lib = await session.get(GlobalLibraryRow, owner_id)
    if lib is None:
        lib = GlobalLibraryRow(owner_id=owner_id)
        session.add(lib)
        await session.flush()
    used_bytes = await session.scalar(
        select(func.coalesce(func.sum(DocumentRow.size_bytes), 0)).where(
            DocumentRow.container_type == "global_library",
            DocumentRow.is_deleted.is_(False),
        )
    )
    docs = (
        await session.execute(
            select(DocumentRow)
            .where(DocumentRow.container_type == "global_library")
            .order_by(DocumentRow.updated_at.desc())
        )
    ).scalars().all()
    doc_items = [
        {
            "id": d.id,
            "title": d.title,
            "format": d.format,
            "sizeBytes": d.size_bytes,
            "folderId": d.folder_id,
            "folderPath": d.folder_path,
            "summary": d.summary,
            "defaultSharedToWorkspaces": d.default_shared_to_workspaces,
            "isDeleted": d.is_deleted,
            "vectorIndexingState": d.vector_indexing_state,
            "contentSha256": d.content_sha256,
            "createdAt": d.created_at.isoformat() if d.created_at else None,
            "updatedAt": d.updated_at.isoformat() if d.updated_at else None,
        }
        for d in docs
    ]
    library_obj = {
        "ownerId": lib.owner_id,
        "quotaLimitBytes": lib.quota_limit_bytes,
        "usedBytes": int(used_bytes or 0),
        "folders": lib.folders,
        "trashedFolders": lib.trashed_folders,
        "encryptedPayload": lib.encrypted_payload,
    }
    return {
        "library": library_obj,
        "documents": doc_items,
        "globalLibrary": {**library_obj, "documents": doc_items},
    }


@router.get("")
async def get_global_library(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    async with tenant_session(pool.session_factory, user.uid) as session:
        lib = await session.get(GlobalLibraryRow, user.uid)
        if lib is None:
            lib = GlobalLibraryRow(owner_id=user.uid)
            session.add(lib)
            await session.flush()

        used_bytes = await session.scalar(
            select(func.coalesce(func.sum(DocumentRow.size_bytes), 0)).where(
                DocumentRow.container_type == "global_library",
                DocumentRow.is_deleted.is_(False),
            )
        )
        docs = (
            await session.execute(
                select(DocumentRow)
                .where(DocumentRow.container_type == "global_library")
                .order_by(DocumentRow.updated_at.desc())
            )
        ).scalars().all()

        doc_items = [
            {
                "id": d.id,
                "title": d.title,
                "format": d.format,
                "sizeBytes": d.size_bytes,
                "folderId": d.folder_id,
                "folderPath": d.folder_path,
                "summary": d.summary,
                "defaultSharedToWorkspaces": d.default_shared_to_workspaces,
                "isDeleted": d.is_deleted,
                "vectorIndexingState": d.vector_indexing_state,
                "contentSha256": d.content_sha256,
                "createdAt": d.created_at.isoformat() if d.created_at else None,
                "updatedAt": d.updated_at.isoformat() if d.updated_at else None,
            }
            for d in docs
        ]
        library_obj = {
            "ownerId": lib.owner_id,
            "quotaLimitBytes": lib.quota_limit_bytes,
            "usedBytes": int(used_bytes or 0),
            "folders": lib.folders,
            "trashedFolders": lib.trashed_folders,
            "encryptedPayload": lib.encrypted_payload,
        }
        return {
            "library": library_obj,
            "documents": doc_items,
            "globalLibrary": {**library_obj, "documents": doc_items},
        }


@router.patch("")
async def update_global_library(
    body: GlobalLibraryUpdateBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    async with tenant_session(pool.session_factory, user.uid) as session:
        lib = await session.get(GlobalLibraryRow, user.uid)
        if lib is None:
            lib = GlobalLibraryRow(owner_id=user.uid)
            session.add(lib)
        updates = body.model_dump(exclude_unset=True)
        folders_changed = "folders" in updates
        for attr in ("folders", "trashed_folders", "encrypted_payload"):
            if attr in updates:
                setattr(lib, attr, updates[attr])
        await session.flush()
        synced = 0
        if folders_changed:
            synced = await sync_container_doc_folder_metadata(
                session,
                owner_id=user.uid,
                container_type="global_library",
                container_id=user.uid,
                folders=list(lib.folders or []),
            )
        library_obj = {
            "ownerId": lib.owner_id,
            "quotaLimitBytes": lib.quota_limit_bytes,
            "folders": lib.folders,
            "trashedFolders": lib.trashed_folders,
        }
        return {
            "library": library_obj,
            "globalLibrary": library_obj,
            "syncedDocuments": synced,
        }


@router.patch("/documents/{document_id}/staging")
async def toggle_global_staging(
    document_id: str,
    body: StagingToggleBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Toggle workspace visibility via a 1ms Qdrant set_payload patch (zero re-embedding)."""
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "global_library":
            raise HTTPException(status_code=404, detail="Global library document not found.")
        doc.default_shared_to_workspaces = body.default_shared_to_workspaces
        target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
        session.add(
            VectorSyncOutboxRow(
                owner_id=user.uid,
                operation="patch_metadata",
                entity_id=doc_id,
                payload_json={
                    "patch": {"default_shared_to_workspaces": body.default_shared_to_workspaces},
                    "collections": target_collections,
                },
            )
        )
        await session.flush()
        snap = await _build_global_library_snapshot(session, user.uid)
        return {
            "documentId": doc_id,
            "defaultSharedToWorkspaces": body.default_shared_to_workspaces,
            "globalLibrary": snap["globalLibrary"],
        }


@router.post("/documents/{document_id}/trash")
async def trash_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "global_library" or doc.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Global library document not found.")
        lib = await session.get(GlobalLibraryRow, user.uid)
        if lib is not None and doc.folder_id:
            mut = evaluate_folder_mutation_policy(
                folders=list(lib.folders or []),
                folder_id=doc.folder_id,
                action="delete",
            )
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)
        doc.is_deleted = True
        doc.deleted_at = datetime.now(timezone.utc)
        target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
        session.add(
            VectorSyncOutboxRow(
                owner_id=user.uid,
                operation="patch_metadata",
                entity_id=doc_id,
                payload_json={"patch": {"is_deleted": True}, "collections": target_collections},
            )
        )
        await session.flush()
        snap = await _build_global_library_snapshot(session, user.uid)
        return {"trashed": True, "documentId": doc_id, "globalLibrary": snap["globalLibrary"]}


@router.post("/documents/{document_id}/restore")
async def restore_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "global_library":
            raise HTTPException(status_code=404, detail="Global library document not found.")
        if doc.is_deleted:
            lib = await session.get(GlobalLibraryRow, user.uid)
            quota_limit = lib.quota_limit_bytes if lib is not None else None
            if quota_limit is not None and quota_limit > 0:
                used_bytes = int(
                    (
                        await session.scalar(
                            select(func.coalesce(func.sum(DocumentRow.size_bytes), 0)).where(
                                DocumentRow.container_type == "global_library",
                                DocumentRow.is_deleted.is_(False),
                            )
                        )
                    )
                    or 0
                )
                if used_bytes + (doc.size_bytes or 0) > quota_limit:
                    raise HTTPException(
                        status_code=413,
                        detail="Restoring this document exceeds the Global Library storage quota.",
                    )
        doc.is_deleted = False
        doc.deleted_at = None
        target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
        session.add(
            VectorSyncOutboxRow(
                owner_id=user.uid,
                operation="patch_metadata",
                entity_id=doc_id,
                payload_json={"patch": {"is_deleted": False}, "collections": target_collections},
            )
        )
        await session.flush()
        snap = await _build_global_library_snapshot(session, user.uid)
        return {"restored": True, "documentId": doc_id, "globalLibrary": snap["globalLibrary"]}


@router.delete("/documents/{document_id}/purge")
async def purge_global_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "global_library" or doc.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Global library document not found.")
        lib = await session.get(GlobalLibraryRow, user.uid)
        if lib is not None and doc.folder_id:
            mut = evaluate_folder_mutation_policy(
                folders=list(lib.folders or []),
                folder_id=doc.folder_id,
                action="delete",
            )
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)
        blob_key = doc.storage_key
        await session.delete(doc)
        await session.flush()
        if blob_key:
            await session.execute(
                text("SELECT mark_blob_orphan_if_unreferenced(:key, :owner)"),
                {"key": blob_key, "owner": user.uid},
            )
        target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
        session.add(
            VectorSyncOutboxRow(
                owner_id=user.uid,
                operation="delete_document",
                entity_id=doc_id,
                payload_json={"collections": target_collections},
            )
        )
        await session.flush()
        snap = await _build_global_library_snapshot(session, user.uid)
        return {"purged": True, "documentId": doc_id, "globalLibrary": snap["globalLibrary"]}


@router.post("/promote", status_code=201)
async def promote_workspace_document(
    body: PromoteDocumentBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Copy a workspace document into the user's Global Library and enqueue vector indexing."""
    st = request.app.state
    pool = _db_pool(request)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    src_doc_id = validate_safe_id(body.document_id, "document_id")
    pending_job: dict[str, Any] | None = None

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_read_access(session, ws_id, user.uid)
        src = await session.get(DocumentRow, src_doc_id)
        if src is None or src.container_type != "workspace" or src.container_id != ws_id or src.is_deleted:
            raise HTTPException(status_code=404, detail="Source workspace document not found.")
        assert_document_access(
            role,
            gate,
            document_id=src.id,
            folder_id=src.folder_id,
            folders=list(ws.folders or []),
            write=False,
        )

        lib = await session.get(GlobalLibraryRow, user.uid)
        if lib is None:
            lib = GlobalLibraryRow(owner_id=user.uid)
            session.add(lib)
            await session.flush()

        existing_rows = (
            await session.execute(
                select(DocumentRow.folder_id, DocumentRow.size_bytes).where(
                    DocumentRow.owner_id == user.uid,
                    DocumentRow.container_type == "global_library",
                    DocumentRow.is_deleted.is_(False),
                )
            )
        ).all()
        existing_docs = [(r[0], int(r[1] or 0)) for r in existing_rows]
        used_bytes = sum(sz for _, sz in existing_docs)

        effective_folder_id = body.folder_id or body.target_folder_id
        lib_folders = list(lib.folders or [])
        decision = evaluate_upload_policy(
            folders=lib_folders,
            folder_id=effective_folder_id,
            file_name=src.title,
            fmt=src.format,
            size_bytes=int(src.size_bytes or 0),
            quota_limit_bytes=lib.quota_limit_bytes,
            used_bytes=used_bytes,
            existing_docs=existing_docs,
        )
        if not decision.allowed:
            raise HTTPException(status_code=decision.status, detail=decision.reason)

        effective_policy = resolve_effective_folder_policy(lib_folders, effective_folder_id)
        effective_shared = bool(body.default_shared_to_workspaces) and effective_policy.default_shared_to_workspaces

        ancestors, fpath = folder_ancestors(lib_folders, effective_folder_id)
        new_doc_id = f"doc_{uuid.uuid4().hex[:16]}"
        job_id = f"job_{uuid.uuid4().hex[:16]}"
        reuse_blob = src.owner_id == user.uid and bool(src.storage_key)

        new_doc = DocumentRow(
            id=new_doc_id,
            owner_id=user.uid,
            container_type="global_library",
            container_id=user.uid,
            folder_id=effective_folder_id,
            folder_path=fpath,
            title=src.title,
            format=src.format,
            size_bytes=src.size_bytes,
            storage_driver=src.storage_driver if reuse_blob else None,
            storage_key=src.storage_key if reuse_blob else None,
            content_sha256=src.content_sha256,
            raw_text=src.raw_text,
            summary=src.summary,
            metadata_json=dict(src.metadata_json or {}),
            default_shared_to_workspaces=effective_shared,
            vector_indexing_state="queued",
        )
        session.add(new_doc)
        session.add(
            IngestionJobRow(
                id=job_id,
                owner_id=user.uid,
                document_id=new_doc_id,
                stage="blob_committed",
                progress_pct=10,
                status="queued",
            )
        )
        default_index_id = getattr(getattr(st, "qdrant_settings", None), "default_index_id", "default")
        embedding_index_id, target_collections = await _resolve_active_index(session, user.uid, default_index_id)
        await session.flush()

        pending_job = {
            "job_id": job_id,
            "owner_id": user.uid,
            "document_id": new_doc_id,
            "container_type": "global_library",
            "container_id": user.uid,
            "folder_id": effective_folder_id,
            "folder_ancestor_ids": ancestors,
            "folder_path": fpath,
            "filename": new_doc.title,
            "storage_driver": new_doc.storage_driver,
            "storage_key": new_doc.storage_key,
            "raw_text_override": new_doc.raw_text or None,
            "rag_config": {},
            "air_gapped": True,
            "is_redacted_for_server": False,
            "embedding_index_id": embedding_index_id,
            "target_collections": target_collections,
            "purge_existing_vectors": False,
            "session_factory": st.db_pool.session_factory,
            "blob_drivers": getattr(st, "blob_drivers", {}),
            "qdrant": getattr(st, "qdrant", None),
            "redis_client": getattr(st, "redis_client", None),
        }
        promoted_doc = {
            "id": new_doc.id,
            "title": new_doc.title,
            "format": new_doc.format,
            "sizeBytes": new_doc.size_bytes,
            "folderId": new_doc.folder_id,
            "folderPath": new_doc.folder_path,
            "defaultSharedToWorkspaces": new_doc.default_shared_to_workspaces,
            "vectorIndexingState": new_doc.vector_indexing_state,
            "jobId": job_id,
        }

    if pending_job is not None:
        arq_pool = getattr(st, "arq_pool", None)
        if arq_pool is not None:
            serializable = {
                k: v
                for k, v in pending_job.items()
                if k not in {"session_factory", "blob_drivers", "qdrant", "redis_client"}
            }
            await arq_pool.enqueue_job("run_ingestion_job", serializable)
        else:
            asyncio.create_task(run_seven_stage_ingestion(**pending_job))

    return {"promoted": True, "document": promoted_doc}


@router.post("/trash/empty")
async def empty_global_trash(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Permanently purge all trashed Global Library documents and schedule Qdrant + blob cleanup."""
    pool = _db_pool(request)
    async with tenant_session(pool.session_factory, user.uid) as session:
        trashed_docs = (
            await session.execute(
                select(DocumentRow).where(
                    DocumentRow.container_type == "global_library",
                    DocumentRow.is_deleted.is_(True),
                )
            )
        ).scalars().all()
        blob_keys: set[str] = set()
        purged_ids: list[str] = []
        for doc in trashed_docs:
            if doc.storage_key:
                blob_keys.add(doc.storage_key)
            purged_ids.append(doc.id)
            await session.delete(doc)
        lib = await session.get(GlobalLibraryRow, user.uid)
        if lib is not None and lib.trashed_folders:
            lib.trashed_folders = []
        await session.flush()

        for key in blob_keys:
            await session.execute(
                text("SELECT mark_blob_orphan_if_unreferenced(:key, :owner)"),
                {"key": key, "owner": user.uid},
            )
        if purged_ids:
            target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
            for doc_id in purged_ids:
                session.add(
                    VectorSyncOutboxRow(
                        owner_id=user.uid,
                        operation="delete_document",
                        entity_id=doc_id,
                        payload_json={"collections": target_collections},
                    )
                )
        await session.flush()
        snap = await _build_global_library_snapshot(session, user.uid)
        return {
            "emptied": True,
            "purgedCount": len(purged_ids),
            "purgedDocumentIds": purged_ids,
            "globalLibrary": snap["globalLibrary"],
        }
