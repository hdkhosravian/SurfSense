"""Workspaces, directories (with cycle checks, global support, & Qdrant folder-path sync), and Recycle Bin REST endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import delete, select, text

from access_control.router import recompile_all_workspace_gates
from access_control.workspace_guard import (
    assert_document_access,
    assert_folder_access,
    is_document_accessible,
    is_folder_accessible,
    reaches_what_is_closed,
    require_workspace_read_access,
    require_workspace_settings_access,
    require_workspace_write_context,
    resolve_tenant_qdrant_collections,
    resolve_workspace_role,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import (
    AccessGrantRow,
    CompiledMemberGateRow,
    DocumentRow,
    GlobalLibraryRow,
    KgEntityRow,
    ShareLinkRow,
    VectorSyncOutboxRow,
    WorkspaceRow,
)
from global_library.library_row import load_global_library
from ingestion.router import _enqueue_or_run, prepare_reindex
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from workspaces.document_trash import (
    mark_trashed,
    move_document,
    purge_document_row,
    queue_vector_change,
    restore_document as restore_document_row,
    restore_target,
    set_older_superseded,
    trash_document,
)
from workspaces.document_view import serialize_document_detail, serialize_documents
from workspaces.policy import (
    MAX_FOLDER_DEPTH,
    MAX_FOLDERS_PER_WORKSPACE,
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    folder_ancestors,
    folder_depth,
    folder_tree_error,
    resolve_effective_folder_policy,
    subtree_max_relative_depth,
)

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


from domain_profiles.router import load_domain_profile


class WorkspaceCreateBody(ApiModel):
    id: str | None = None
    name: str = Field(min_length=1, max_length=240)
    description: str = Field(default="", max_length=2000)
    domain_key: str = Field(default="general", max_length=64)
    domain_profile: dict[str, Any] = Field(default_factory=dict)
    prompt_config: dict[str, Any] = Field(default_factory=dict)
    scaffold_default_folders: bool = False
    air_gapped: bool = True
    vault_enabled: bool = False
    vault_server_indexing_opt_in: bool = False
    folders: list[dict[str, Any]] = Field(default_factory=list)
    scope: dict[str, Any] = Field(default_factory=dict)
    global_library_policy: dict[str, Any] = Field(default_factory=dict)
    rag_config: dict[str, Any] = Field(default_factory=dict)


class WorkspaceUpdateBody(ApiModel):
    """Vault security flags are intentionally excluded here; use step-up PUT /api/v2/vault/workspaces/{id}/indexing-policy."""

    name: str | None = Field(default=None, min_length=1, max_length=240)
    description: str | None = Field(default=None, max_length=2000)
    domain_key: str | None = Field(default=None, max_length=64)
    domain_profile: dict[str, Any] | None = None
    prompt_config: dict[str, Any] | None = None
    air_gapped: bool | None = None
    folders: list[dict[str, Any]] | None = None
    scope: dict[str, Any] | None = None
    global_library_policy: dict[str, Any] | None = None
    rag_config: dict[str, Any] | None = None
    # Adds the default folders of the (new) domain that the workspace does not have yet.
    scaffold_default_folders: bool = False
    # The version the client read; needed only to replace the whole folder list.
    folders_version: int | None = None


# What an editor or a scoped admin may change. The rest decides where data goes and what is protected.
_EDITOR_WORKSPACE_FIELDS = {"name", "description"}
MAX_TRASHED_FOLDERS = 200


class DocumentPatchBody(ApiModel):
    title: str | None = Field(default=None, min_length=1, max_length=400)
    raw_text: str | None = None
    folder_id: str | None = None
    summary: str | None = None


class DirectoryActionBody(ApiModel):
    action: str
    workspace_id: str | None = None
    is_global: bool = False
    folder_id: str | None = None
    parent_id: str | None = None
    name: str | None = None
    description: str | None = None
    allow_uploads: bool | None = None
    policy: dict[str, Any] | None = None
    delete_mode: str = "move_up"
    file_name: str | None = None
    format: str = "txt"
    size_bytes: int = 0


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool


def _folders_shown(gate: CompiledMemberGateRow | None, folders: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Folder names alone can reveal what a member was not given, so a member gets only the folders they can open."""
    if gate is None:
        return folders
    return [f for f in folders if is_folder_accessible(gate, str(f.get("id")))]


def _serialize_workspace(row: WorkspaceRow, access_role: str = "owner") -> dict[str, Any]:
    domain_key = getattr(row, "domain_key", None) or "general"
    domain_profile = getattr(row, "domain_profile", None) or {}
    prompt_config = getattr(row, "prompt_config", None) or {}
    return {
        "id": row.id,
        "ownerId": row.owner_id,
        "accessRole": access_role,
        "name": row.name,
        "description": row.description,
        "domainKey": domain_key,
        "domainProfile": domain_profile,
        "promptConfig": prompt_config,
        "airGapped": row.air_gapped,
        "vaultEnabled": row.vault_enabled,
        "vaultServerIndexingOptIn": row.vault_server_indexing_opt_in,
        "folders": row.folders,
        "foldersVersion": row.folders_version,
        "scope": row.scope,
        "globalLibraryPolicy": row.global_library_policy,
        "ragConfig": row.rag_config,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


def _controls_workspace(role: str | None, gate: CompiledMemberGateRow | None) -> bool:
    """Return True for the owner, and for an admin whose grant covers the whole workspace."""
    if role == "owner":
        return True
    return gate is not None and gate.base_role == "admin" and not (
        gate.allowed_folder_ids
        or gate.denied_folder_ids
        or gate.allowed_document_ids
        or gate.denied_document_ids
    )


def _missing_default_folders(profile: dict[str, Any], present: list[dict[str, Any]]) -> list[dict[str, Any]]:
    names = {str(f.get("name")) for f in present}
    return [
        {"id": f"fld_{uuid.uuid4().hex[:10]}", "name": str(name), "parentId": None, "description": "", "allowUploads": True}
        for name in profile.get("defaultFolders") or []
        if str(name) not in names
    ]


def replace_folders(row: WorkspaceRow | GlobalLibraryRow, folders: list[dict[str, Any]], seen_version: int | None) -> set[str]:
    """Store a whole new folder list and return the ids that went away. The row must be locked."""
    if seen_version != row.folders_version:
        raise HTTPException(
            status_code=409, detail="پوشه‌ها در دستگاه دیگری تغییر کرده‌اند؛ صفحه را تازه کنید و دوباره تلاش کنید."
        )
    error = folder_tree_error(folders)
    if error:
        raise HTTPException(status_code=400, detail=error)
    removed = {str(f.get("id")) for f in row.folders or []} - {str(f["id"]) for f in folders}
    row.folders = folders
    row.folders_version += 1
    return removed


def _creates_folder_cycle(
    folders: list[dict[str, Any]],
    folder_id: str,
    candidate_parent_id: str | None,
) -> bool:
    """Return True if assigning candidate_parent_id to folder_id would create a cycle."""
    if not candidate_parent_id:
        return False
    if candidate_parent_id == folder_id:
        return True
    by_id = {str(f.get("id")): f for f in folders if isinstance(f, dict) and f.get("id")}
    cursor: str | None = candidate_parent_id
    visited: set[str] = {folder_id}
    while cursor:
        if cursor in visited:
            return True
        visited.add(cursor)
        node = by_id.get(cursor)
        if node is None:
            break
        raw_parent = node.get("parentId")
        cursor = str(raw_parent) if raw_parent else None
    return False


async def sync_container_doc_folder_metadata(
    session: Any,
    *,
    owner_id: str,
    container_type: str,
    container_id: str,
    folders: list[dict[str, Any]],
    removed_folder_ids: set[str] | None = None,
    fallback_parent_id: str | None = None,
    cascade_trash: bool = False,
    force_sync: bool = False,
) -> int:
    """Update PostgreSQL document folder paths and enqueue Qdrant set_payload patches."""
    docs = (
        await session.execute(
            select(DocumentRow).where(
                DocumentRow.container_type == container_type,
                DocumentRow.container_id == container_id,
            )
        )
    ).scalars().all()
    target_collections = await resolve_tenant_qdrant_collections(session, owner_id)
    updated_count = 0
    for doc in docs:
        changed = False
        patch: dict[str, Any] = {}
        if removed_folder_ids and doc.folder_id in removed_folder_ids:
            if cascade_trash and not doc.is_deleted:
                mark_trashed(doc)
                patch["is_deleted"] = True
                await set_older_superseded(session, doc, False)
            # A document must never keep the id of a folder that is gone: every later check would 404.
            doc.folder_id = fallback_parent_id
            changed = True
        if container_type == "global_library":
            shared = resolve_effective_folder_policy(folders, doc.folder_id).default_shared_to_workspaces
            if shared != doc.default_shared_to_workspaces:
                doc.default_shared_to_workspaces = shared
                patch["default_shared_to_workspaces"] = shared
                changed = True

        ancestors, new_path = folder_ancestors(folders, doc.folder_id)
        if doc.folder_path != new_path or changed or (force_sync and doc.folder_id is not None):
            doc.folder_path = new_path
            patch["folder_id"] = doc.folder_id
            patch["folder_ancestor_ids"] = ancestors
            patch["folder_path"] = new_path or ""
            session.add(
                VectorSyncOutboxRow(
                    owner_id=owner_id,
                    operation="patch_metadata",
                    entity_id=doc.id,
                    payload_json={"patch": patch, "collections": target_collections},
                )
            )
            updated_count += 1
    return updated_count


@router.get("")
async def list_workspaces(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (await session.execute(select(WorkspaceRow).order_by(WorkspaceRow.updated_at.desc()))).scalars().all()
        out: list[dict[str, Any]] = []
        for r in rows:
            role, gate = await resolve_workspace_role(session, r, user.uid)
            item = _serialize_workspace(r, access_role=(gate.base_role if gate else role) or "viewer")
            item["folders"] = _folders_shown(gate, item["folders"] or [])
            out.append(item)
        return {"workspaces": out}


@router.post("", status_code=201)
async def create_workspace(
    body: WorkspaceCreateBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    ws_id = validate_safe_id(body.id, "workspace_id") if body.id else f"ws_{uuid.uuid4().hex[:16]}"
    resolved_domain = (body.domain_key or "general").strip().lower() or "general"

    initial_folders = list(body.folders or [])
    tree_error = folder_tree_error(initial_folders)
    if tree_error:
        raise HTTPException(status_code=400, detail=tree_error)

    async with tenant_session(pool.session_factory, user.uid) as session:
        profile = await load_domain_profile(
            session, owner_id=user.uid, domain_key=resolved_domain, override=body.domain_profile
        )
        if body.scaffold_default_folders and not initial_folders:
            initial_folders = _missing_default_folders(profile, [])
        air_gapped = body.air_gapped
        if resolved_domain == "clinical_patient" and "air_gapped" not in body.model_fields_set:
            air_gapped = bool((profile.get("defaultPrivacy") or {}).get("airGapMode", True))
        row = WorkspaceRow(
            id=ws_id,
            owner_id=user.uid,
            name=sanitize_bounded_text(body.name, 240),
            description=sanitize_bounded_text(body.description, 2000),
            domain_key=resolved_domain,
            domain_profile=body.domain_profile or {},
            prompt_config=body.prompt_config or {},
            air_gapped=air_gapped,
            vault_enabled=body.vault_enabled,
            vault_server_indexing_opt_in=body.vault_server_indexing_opt_in,
            folders=initial_folders,
            scope=body.scope,
            global_library_policy=body.global_library_policy,
            rag_config=body.rag_config,
        )
        session.add(row)
        await session.flush()
        return {"workspace": _serialize_workspace(row, access_role="owner")}


@router.patch("/{workspace_id}")
async def update_workspace(
    workspace_id: str,
    body: WorkspaceUpdateBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row, role, gate = await require_workspace_settings_access(session, ws_id, user.uid)

        updates = body.model_dump(exclude_unset=True)
        if set(updates) - _EDITOR_WORKSPACE_FIELDS and not _controls_workspace(role, gate):
            raise HTTPException(
                status_code=403, detail="تنها مالک یا مدیر کل فضای کاری می‌تواند این تنظیمات را تغییر دهد."
            )
        await session.refresh(row, with_for_update=True)
        new_folders = updates.pop("folders", None)
        seen_version = updates.pop("folders_version", None)
        scaffold = updates.pop("scaffold_default_folders", False)
        domain_changed = "domain_key" in updates or "domain_profile" in updates
        if str(updates.get("domain_key") or row.domain_key) != row.domain_key:
            # The changes were made to the old domain; its role and terms do not belong to the new one.
            updates.setdefault("domain_profile", {})
        for attr, val in updates.items():
            if val is None:
                continue  # the columns are NOT NULL: null means "leave it"
            if attr == "domain_key":
                val = str(val).strip().lower() or "general"
            setattr(row, attr, val)

        removed_ids: set[str] = set()
        if new_folders is not None:
            removed_ids = replace_folders(row, new_folders, seen_version)
        if scaffold:
            profile = await load_domain_profile(
                session, owner_id=row.owner_id, domain_key=row.domain_key, override=row.domain_profile
            )
            added = _missing_default_folders(profile, row.folders or [])
            if added:
                replace_folders(row, [*(row.folders or []), *added], row.folders_version)
        folders_changed = new_folders is not None or scaffold

        await session.flush()
        if folders_changed:
            await sync_container_doc_folder_metadata(
                session,
                owner_id=row.owner_id,
                container_type="workspace",
                container_id=ws_id,
                folders=list(row.folders or []),
                removed_folder_ids=removed_ids,
                force_sync=True,
            )
            await recompile_all_workspace_gates(session, row)
        if domain_changed:
            # Propagate updated workspace domain & compliance tags to all workspace documents in PostgreSQL & Qdrant.
            merged = await load_domain_profile(
                session, owner_id=row.owner_id, domain_key=row.domain_key, override=row.domain_profile
            )
            compliance_tags = list(merged.get("complianceTags") or [])
            profile_id = str(merged.get("id") or f"preset-{row.domain_key}")
            docs = (
                await session.execute(
                    select(DocumentRow).where(
                        DocumentRow.container_type == "workspace",
                        DocumentRow.container_id == ws_id,
                    )
                )
            ).scalars().all()
            target_collections = await resolve_tenant_qdrant_collections(session, row.owner_id)
            for doc in docs:
                doc.domain_key = row.domain_key
                session.add(
                    VectorSyncOutboxRow(
                        owner_id=row.owner_id,
                        operation="patch_metadata",
                        entity_id=doc.id,
                        payload_json={
                            "patch": {
                                "workspace_domain": row.domain_key,
                                "domain_profile_id": profile_id,
                                "compliance_tags": compliance_tags,
                            },
                            "collections": target_collections,
                        },
                    )
                )
        return {"workspace": _serialize_workspace(row, access_role=role or "editor")}


@router.delete("/{workspace_id}")
async def delete_workspace(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Delete a workspace, purge all RBAC grants/links/gates, mark orphaned blobs, and purge Qdrant vectors."""
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(WorkspaceRow, ws_id)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="فضای کاری پیدا نشد.")

        blob_keys = {
            str(r[0])
            for r in (
                await session.execute(
                    select(DocumentRow.storage_key).where(
                        DocumentRow.container_type == "workspace",
                        DocumentRow.container_id == ws_id,
                        DocumentRow.storage_key.is_not(None),
                    )
                )
            ).all()
            if r[0]
        }

        ws_docs = (
            await session.execute(
                select(DocumentRow).where(
                    DocumentRow.container_type == "workspace",
                    DocumentRow.container_id == ws_id,
                )
            )
        ).scalars().all()
        doc_ids = [d.id for d in ws_docs]
        folder_ids = [str(f.get("id")) for f in (row.folders or []) if isinstance(f, dict) and f.get("id")]

        for doc in ws_docs:
            await session.delete(doc)

        # Defense-in-depth cleanup of RBAC rows (in addition to FK ON DELETE CASCADE).
        target_ids = [ws_id, *folder_ids, *doc_ids]
        await session.execute(
            delete(AccessGrantRow).where(
                AccessGrantRow.owner_id == user.uid,
                (AccessGrantRow.workspace_id == ws_id) | (AccessGrantRow.target_id.in_(target_ids)),
            )
        )
        await session.execute(
            delete(ShareLinkRow).where(
                ShareLinkRow.owner_id == user.uid,
                ShareLinkRow.workspace_id == ws_id,
            )
        )
        await session.execute(
            delete(CompiledMemberGateRow).where(
                CompiledMemberGateRow.owner_id == user.uid,
                CompiledMemberGateRow.workspace_id == ws_id,
            )
        )

        await session.execute(
            delete(KgEntityRow).where(
                KgEntityRow.owner_id == user.uid,
                KgEntityRow.container_type == "workspace",
                KgEntityRow.container_id == ws_id,
            )
        )

        await session.delete(row)
        await session.flush()

        for key in blob_keys:
            await session.execute(
                text("SELECT mark_blob_orphan_if_unreferenced(:key, :owner)"),
                {"key": key, "owner": user.uid},
            )

        target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
        session.add(
            VectorSyncOutboxRow(
                owner_id=user.uid,
                operation="purge_container",
                entity_id=ws_id,
                payload_json={"container_type": "workspace", "collections": target_collections},
            )
        )
        return {"deleted": True, "workspaceId": ws_id, "orphanedBlobsChecked": len(blob_keys)}


@router.get("/{workspace_id}/documents")
async def list_workspace_documents(
    workspace_id: str,
    request: Request,
    include_deleted: bool = False,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Return lightweight document headers without heavy raw_text/chunk arrays."""
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_read_access(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])
        stmt = select(DocumentRow).where(
            DocumentRow.container_type == "workspace",
            DocumentRow.container_id == ws_id,
        )
        if not include_deleted:
            stmt = stmt.where(DocumentRow.is_deleted.is_(False))
        rows = (await session.execute(stmt.order_by(DocumentRow.updated_at.desc()))).scalars().all()
        if role != "owner" and gate is not None:
            visible_rows = []
            for d in rows:
                ancestors, _ = folder_ancestors(ws_folders, d.folder_id)
                if is_document_accessible(gate, d.id, d.folder_id, ancestors):
                    visible_rows.append(d)
            rows = visible_rows
        return {"documents": await serialize_documents(session, list(rows))}


@router.get("/{workspace_id}/documents/{document_id}")
async def get_workspace_document_detail(
    workspace_id: str,
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Lazy-load full document raw_text, sections, chunks, tables, and extracted facts."""
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_read_access(session, ws_id, user.uid)
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "workspace" or doc.container_id != ws_id:
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
        assert_document_access(
            role,
            gate,
            document_id=doc.id,
            folder_id=doc.folder_id,
            folders=list(ws.folders or []),
            write=False,
        )

        return {"document": await serialize_document_detail(session, doc)}


@router.patch("/{workspace_id}/documents/{document_id}")
async def update_workspace_document(
    workspace_id: str,
    document_id: str,
    body: DocumentPatchBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Update a document's title, summary or folder, or the text of a note, which queues a reindex."""
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    doc_id = validate_safe_id(document_id, "document_id")
    reindex_job: dict[str, Any] | None = None
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate, doc = await _writable_document(session, ws_id, doc_id, user.uid)
        ws_folders = list(ws.folders or [])
        if doc.is_deleted:
            raise HTTPException(status_code=409, detail="این سند در سطل بازیافت است؛ ابتدا آن را بازیابی کنید.")
        if doc.folder_id:
            src_mut = evaluate_folder_mutation_policy(
                folders=ws_folders,
                folder_id=doc.folder_id,
                action="edit",
            )
            if not src_mut.allowed and src_mut.code != "FOLDER_NOT_FOUND":
                raise HTTPException(status_code=src_mut.status, detail=src_mut.reason)

        updates = body.model_dump(exclude_unset=True)
        qdrant_patch: dict[str, Any] = {}
        if updates.get("title") is not None:
            doc.title = sanitize_bounded_text(updates["title"], 400)
            qdrant_patch["document_title"] = doc.title
        if updates.get("summary") is not None:
            doc.summary = sanitize_bounded_text(updates["summary"], 2000)
        if "folder_id" in updates and (updates["folder_id"] or None) != doc.folder_id:
            next_folder_id = updates["folder_id"] or None
            assert_folder_access(role, gate, ws_folders, next_folder_id, write=True)
            qdrant_patch.update(
                await move_document(
                    session, doc, ws_folders, next_folder_id, may_leave_hold=_controls_workspace(role, gate)
                )
            )
        new_text = updates.get("raw_text")
        if new_text is not None and new_text != doc.raw_text:
            if not new_text.strip():
                raise HTTPException(status_code=400, detail="متن یادداشت نمی‌تواند خالی باشد.")
            if doc.storage_key:
                # The next reindex reads the stored file again and would silently undo the edit.
                raise HTTPException(status_code=409, detail="متن فایل بارگذاری‌شده قابل ویرایش نیست؛ نسخه جدید آن را بارگذاری کنید.")
            doc.raw_text = new_text
            doc.size_bytes = len(new_text.encode("utf-8"))
            await session.flush()
            reindex_job = await prepare_reindex(request.app.state, session, doc, user.uid)

        if qdrant_patch:
            await queue_vector_change(session, doc, qdrant_patch)
        await session.flush()
        updated = await serialize_document_detail(session, doc)
    if reindex_job is not None:
        await _enqueue_or_run(request.app.state, reindex_job)
    return {"document": updated, "jobId": reindex_job["job_id"] if reindex_job else None}


async def _writable_document(
    session: Any, ws_id: str, doc_id: str, caller_uid: str
) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None, DocumentRow]:
    """Return the workspace, the caller's role and gate, and a document the caller may change."""
    ws, role, gate = await require_workspace_write_context(session, ws_id, caller_uid)
    doc = await session.get(DocumentRow, doc_id)
    if doc is None or doc.container_type != "workspace" or doc.container_id != ws_id:
        raise HTTPException(status_code=404, detail="سند پیدا نشد.")
    assert_document_access(
        role, gate, document_id=doc.id, folder_id=doc.folder_id, folders=list(ws.folders or []), write=True
    )
    return ws, role, gate, doc


@router.post("/{workspace_id}/documents/{document_id}/trash")
async def soft_delete_document(
    workspace_id: str,
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Move a document to the recycle bin; its search points are kept and marked."""
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, _, _, doc = await _writable_document(session, ws_id, doc_id, user.uid)
        await trash_document(session, doc, list(ws.folders or []))
        return {"trashed": True, "documentId": doc_id}


@router.post("/{workspace_id}/documents/{document_id}/restore")
async def restore_document(
    workspace_id: str,
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Bring a document back to its folder, or to the root when that folder is gone or closed."""
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate, doc = await _writable_document(session, ws_id, doc_id, user.uid)
        folders = list(ws.folders or [])
        assert_folder_access(role, gate, folders, restore_target(doc, folders), write=True)
        await restore_document_row(session, doc, folders)
        await session.flush()
        return {"restored": True, "documentId": doc_id, "document": (await serialize_documents(session, [doc]))[0]}


@router.delete("/{workspace_id}/documents/{document_id}/purge")
async def purge_document(
    workspace_id: str,
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Permanently purge a document and mark zero-ref blob orphan_pending via atomic SQL function."""
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate, doc = await _writable_document(session, ws_id, doc_id, user.uid)
        assert_document_access(
            role, gate, document_id=doc.id, folder_id=doc.folder_id, folders=list(ws.folders or []), purge=True
        )
        if not doc.is_deleted:
            raise HTTPException(status_code=409, detail="برای حذف دائمی، سند باید ابتدا به سطل بازیافت منتقل شود.")
        await purge_document_row(session, doc, list(ws.folders or []))
        return {"purged": True, "documentId": doc_id}


async def _store_folders(session: Any, container: WorkspaceRow | GlobalLibraryRow, folders: list[dict[str, Any]]) -> None:
    container.folders = folders
    container.folders_version += 1
    await session.flush()
    if isinstance(container, WorkspaceRow):
        await recompile_all_workspace_gates(session, container)


@router.post("/directories/action")
async def directory_action(
    body: DirectoryActionBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Create, update, delete, or validate_upload against workspace or Global Library folders with Qdrant sync."""
    pool = _db_pool(request)
    if not body.is_global and not body.workspace_id:
        raise HTTPException(status_code=400, detail="فضای کاری مشخص نشده است.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id and not body.is_global else None

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws: WorkspaceRow | None = None
        lib: GlobalLibraryRow | None = None
        role = "owner"
        gate: CompiledMemberGateRow | None = None
        container_owner_id = user.uid
        quota_limit_bytes: int | None = None
        if body.is_global:
            lib = await load_global_library(session, user.uid, lock=body.action != "validate_upload")
            folders = [dict(f) for f in (lib.folders or [])]
            quota_limit_bytes = lib.quota_limit_bytes
            container_type = "global_library"
            container_id = user.uid
        else:
            assert ws_id is not None
            if body.action == "validate_upload":
                ws, role, gate = await require_workspace_read_access(session, ws_id, user.uid)
            else:
                ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
                # The list is changed as a whole, so two devices must take turns.
                await session.refresh(ws, with_for_update=True)
            container_owner_id = ws.owner_id
            folders = [dict(f) for f in (ws.folders or [])]
            container_type = "workspace"
            container_id = ws_id
        container = lib if lib is not None else ws
        assert container is not None

        if body.action == "validate_upload":
            if not body.is_global:
                assert_folder_access(role, gate, folders, body.folder_id, write=True)
            existing_rows = (
                await session.execute(
                    select(DocumentRow.folder_id, DocumentRow.size_bytes).where(
                        DocumentRow.container_type == container_type,
                        DocumentRow.container_id == container_id,
                        DocumentRow.is_deleted.is_(False),
                    )
                )
            ).all()
            existing_docs = [(r[0], int(r[1] or 0)) for r in existing_rows]
            used_bytes = sum(sz for _, sz in existing_docs) if body.is_global else 0
            decision = evaluate_upload_policy(
                folders=folders,
                folder_id=body.folder_id,
                file_name=body.file_name or "file",
                fmt=body.format,
                size_bytes=body.size_bytes,
                quota_limit_bytes=quota_limit_bytes,
                used_bytes=used_bytes,
                existing_docs=existing_docs,
            )
            if not decision.allowed:
                raise HTTPException(status_code=decision.status, detail=decision.reason)
            _, fpath = folder_ancestors(folders, body.folder_id)
            return {"allowed": True, "folderPath": fpath}

        may_protect = body.is_global or _controls_workspace(role, gate)

        def _assert_may_protect(changes_protection: bool) -> None:
            if changes_protection and not may_protect:
                raise HTTPException(
                    status_code=403, detail="تنها مالک یا مدیر کل فضای کاری می‌تواند محافظت پوشه‌ها را تغییر دهد."
                )

        if body.action == "create":
            _assert_may_protect(bool(body.policy) or body.allow_uploads is False)
            if len(folders) >= MAX_FOLDERS_PER_WORKSPACE:
                raise HTTPException(
                    status_code=400,
                    detail=f"سقف مجاز تعداد پوشه‌ها ({MAX_FOLDERS_PER_WORKSPACE} پوشه) تکمیل شده است.",
                )
            parent_id = body.parent_id or None
            if parent_id and not any(f.get("id") == parent_id for f in folders):
                raise HTTPException(status_code=404, detail="پوشهٔ بالادست پیدا نشد.")
            if not body.is_global:
                assert_folder_access(role, gate, folders, parent_id, write=True)
            if parent_id:
                parent_mut = evaluate_folder_mutation_policy(
                    folders=folders, folder_id=parent_id, action="create_child"
                )
                if not parent_mut.allowed:
                    raise HTTPException(status_code=parent_mut.status, detail=parent_mut.reason)
                if folder_depth(folders, parent_id) >= MAX_FOLDER_DEPTH:
                    raise HTTPException(
                        status_code=400,
                        detail=f"حداکثر عمق مجاز برای زیرپوشه‌ها ({MAX_FOLDER_DEPTH} سطح) رسیده است.",
                    )
            new_id = f"fld_{uuid.uuid4().hex[:12]}"
            new_folder = {
                "id": new_id,
                "name": sanitize_bounded_text(body.name or "پوشه جدید", 120),
                "description": sanitize_bounded_text(body.description or "", 500),
                "parentId": parent_id,
                "allowUploads": True if body.allow_uploads is None else body.allow_uploads,
                "policy": body.policy or {},
            }
            folders.append(new_folder)
            await _store_folders(session, container, folders)
            return {
                "folder": new_folder,
                "folders": _folders_shown(gate, folders),
                "foldersVersion": container.folders_version,
            }

        if body.action == "update" and body.folder_id:
            target = next((f for f in folders if f.get("id") == body.folder_id), None)
            if target is None:
                raise HTTPException(status_code=404, detail="پوشه پیدا نشد.")
            if not body.is_global:
                assert_folder_access(role, gate, folders, body.folder_id, write=True)

            _assert_may_protect(
                (body.policy is not None and body.policy != (target.get("policy") or {}))
                or (body.allow_uploads is not None and body.allow_uploads != (target.get("allowUploads") is not False))
            )
            parent_in_request = "parent_id" in body.model_fields_set
            next_parent_id = (body.parent_id or None) if parent_in_request else target.get("parentId")

            # Allow owner/admin to toggle policy (e.g. unlocking readOnly) on the folder itself,
            # while still enforcing ancestor readOnly and blocking structural edits on readOnly folders.
            is_policy_only_update = (
                body.policy is not None
                and body.name is None
                and body.description is None
                and not parent_in_request
                and role in {"owner", "admin"}
            )
            if is_policy_only_update:
                parent_id_curr = target.get("parentId")
                if parent_id_curr:
                    anc_eff = resolve_effective_folder_policy(folders, str(parent_id_curr))
                    if anc_eff.read_only:
                        raise HTTPException(
                            status_code=403,
                            detail="قفل فقط‌خواندنی از پوشه والد به ارث رسیده است؛ ابتدا پوشه والد را باز کنید.",
                        )
            else:
                mut = evaluate_folder_mutation_policy(folders=folders, folder_id=body.folder_id, action="edit")
                if not mut.allowed:
                    raise HTTPException(status_code=mut.status, detail=mut.reason)

            reparented = parent_in_request and next_parent_id != target.get("parentId")
            if reparented:
                if not body.is_global:
                    assert_folder_access(role, gate, folders, next_parent_id, write=True)
                if next_parent_id:
                    if not any(f.get("id") == next_parent_id for f in folders):
                        raise HTTPException(status_code=404, detail="پوشهٔ مقصد پیدا نشد.")
                    if _creates_folder_cycle(folders, body.folder_id, next_parent_id):
                        raise HTTPException(
                            status_code=400, detail="پوشه را نمی‌توان به زیرپوشهٔ خودش منتقل کرد."
                        )
                    dest_mut = evaluate_folder_mutation_policy(
                        folders=folders, folder_id=next_parent_id, action="create_child"
                    )
                    if not dest_mut.allowed:
                        raise HTTPException(status_code=dest_mut.status, detail=dest_mut.reason)
                    if (
                        folder_depth(folders, next_parent_id) + 1 + subtree_max_relative_depth(folders, body.folder_id)
                        > MAX_FOLDER_DEPTH
                    ):
                        raise HTTPException(
                            status_code=400,
                            detail=f"حداکثر عمق مجاز پوشه‌بندی ({MAX_FOLDER_DEPTH} سطح) با این انتقال نقض می‌شود.",
                        )

            held_before = resolve_effective_folder_policy(folders, body.folder_id).prevent_delete
            updated = None
            for f in folders:
                if f.get("id") == body.folder_id:
                    if body.name is not None:
                        f["name"] = sanitize_bounded_text(body.name, 120)
                    if body.description is not None:
                        f["description"] = sanitize_bounded_text(body.description, 500)
                    if parent_in_request:
                        f["parentId"] = next_parent_id
                    if body.allow_uploads is not None:
                        f["allowUploads"] = body.allow_uploads
                    if body.policy is not None:
                        f["policy"] = body.policy
                    updated = f
                    break
            if updated is None:
                raise HTTPException(status_code=404, detail="پوشه پیدا نشد.")
            # Moving a folder out of a held parent releases it, which is the same as lifting the hold.
            _assert_may_protect(
                held_before and not resolve_effective_folder_policy(folders, body.folder_id).prevent_delete
            )
            await _store_folders(session, container, folders)
            synced = await sync_container_doc_folder_metadata(
                session,
                owner_id=container_owner_id,
                container_type=container_type,
                container_id=container_id,
                folders=folders,
                force_sync=reparented,
            )
            return {
                "folder": updated,
                "folders": _folders_shown(gate, folders),
                "foldersVersion": container.folders_version,
                "syncedDocuments": synced,
            }

        if body.action == "delete" and body.folder_id:
            target = next((f for f in folders if f.get("id") == body.folder_id), None)
            if target is None:
                raise HTTPException(status_code=404, detail="پوشه پیدا نشد.")
            if not body.is_global:
                assert_folder_access(role, gate, folders, body.folder_id, write=True)
            if ws is not None and await reaches_what_is_closed(session, ws, gate, "folder", body.folder_id):
                # The member cannot see those documents, so the delete would move or trash them blindly.
                raise HTTPException(
                    status_code=403,
                    detail="این پوشه بخشی دارد که برای شما بسته است؛ تنها مالک یا مدیر کل فضا می‌تواند آن را حذف کند.",
                )
            mut = evaluate_folder_mutation_policy(folders=folders, folder_id=body.folder_id, action="delete")
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)

            parent_id = target.get("parentId")
            before = [dict(f) for f in folders]
            removed_ids = {body.folder_id}
            if body.delete_mode == "cascade":
                changed = True
                while changed:
                    changed = False
                    for f in folders:
                        if f.get("parentId") in removed_ids and f.get("id") not in removed_ids:
                            removed_ids.add(str(f["id"]))
                            changed = True
                # Verify no descendant folder has readOnly or Legal Hold before cascade delete.
                for sub_id in removed_ids:
                    if not body.is_global:
                        assert_folder_access(role, gate, folders, sub_id, write=True)
                    sub_mut = evaluate_folder_mutation_policy(folders=folders, folder_id=sub_id, action="delete")
                    if not sub_mut.allowed:
                        raise HTTPException(status_code=sub_mut.status, detail=sub_mut.reason)
                held_title = await session.scalar(
                    select(DocumentRow.title)
                    .where(
                        DocumentRow.container_type == container_type,
                        DocumentRow.container_id == container_id,
                        DocumentRow.folder_id.in_(removed_ids),
                        DocumentRow.is_deleted.is_(False),
                        DocumentRow.prevent_delete.is_(True),
                    )
                    .limit(1)
                )
                if held_title is not None:
                    raise HTTPException(
                        status_code=403,
                        detail=f"سند «{held_title}» دارای محافظت حذف (Legal Hold) است؛ ابتدا آن را آزاد کنید.",
                    )
                remaining = [f for f in folders if f.get("id") not in removed_ids]
            else:
                if not body.is_global and parent_id is not None:
                    assert_folder_access(role, gate, folders, str(parent_id), write=True)
                for f in folders:
                    if f.get("parentId") == body.folder_id:
                        f["parentId"] = parent_id
                remaining = [f for f in folders if f.get("id") != body.folder_id]

            if lib is not None:
                now = datetime.now(timezone.utc).isoformat()
                trashed = [
                    {
                        **f,
                        "deletedAt": now,
                        "originalParentId": f.get("parentId"),
                        "originalPath": folder_ancestors(before, str(f["id"]))[1],
                    }
                    for f in before
                    if f.get("id") in removed_ids
                ]
                lib.trashed_folders = [*trashed, *(lib.trashed_folders or [])][:MAX_TRASHED_FOLDERS]
            await _store_folders(session, container, remaining)

            synced = await sync_container_doc_folder_metadata(
                session,
                owner_id=container_owner_id,
                container_type=container_type,
                container_id=container_id,
                folders=remaining,
                removed_folder_ids=removed_ids,
                fallback_parent_id=parent_id,
                cascade_trash=(body.delete_mode == "cascade"),
                force_sync=True,
            )
            return {
                "removedFolderIds": sorted(removed_ids),
                "folders": _folders_shown(gate, remaining),
                "foldersVersion": container.folders_version,
                "syncedDocuments": synced,
            }

        raise HTTPException(status_code=400, detail="این عملیات پوشه پشتیبانی نمی‌شود.")
