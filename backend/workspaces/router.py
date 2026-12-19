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
    require_workspace_read_access,
    require_workspace_write_access,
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
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    ExtractedFactRow,
    ExtractedTableRow,
    GlobalLibraryRow,
    ShareLinkRow,
    VectorSyncOutboxRow,
    WorkspaceRow,
)
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from workspaces.policy import (
    MAX_FOLDER_DEPTH,
    MAX_FOLDERS_PER_WORKSPACE,
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    folder_ancestors,
    folder_depth,
    resolve_effective_folder_policy,
    subtree_max_relative_depth,
)

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


from domain_profiles.presets import merge_domain_profile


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
    pii_redaction_mode: str = "none"
    folders: list[dict[str, Any]] = Field(default_factory=list)
    scope: dict[str, Any] = Field(default_factory=dict)
    global_library_policy: dict[str, Any] = Field(default_factory=dict)
    rag_config: dict[str, Any] = Field(default_factory=dict)
    encrypted_payload: dict[str, Any] | None = None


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
    encrypted_payload: dict[str, Any] | None = None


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
        raise HTTPException(status_code=503, detail="Database is not configured.")
    return pool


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
        "piiRedactionMode": row.pii_redaction_mode,
        "folders": row.folders,
        "scope": row.scope,
        "globalLibraryPolicy": row.global_library_policy,
        "ragConfig": row.rag_config,
        "encryptedPayload": row.encrypted_payload,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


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
            if cascade_trash:
                doc.is_deleted = True
                doc.deleted_at = datetime.now(timezone.utc)
                patch["is_deleted"] = True
                changed = True
            else:
                doc.folder_id = fallback_parent_id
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
            role, _ = await resolve_workspace_role(session, r, user.uid)
            out.append(_serialize_workspace(r, access_role=role or "viewer"))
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
    merged_profile = merge_domain_profile(resolved_domain, body.domain_profile or {})

    initial_folders = list(body.folders or [])
    if body.scaffold_default_folders and not initial_folders:
        for folder_name in merged_profile.get("defaultFolders") or []:
            initial_folders.append(
                {
                    "id": f"fld_{uuid.uuid4().hex[:10]}",
                    "name": str(folder_name),
                    "parentId": None,
                    "description": "",
                    "allowUploads": True,
                }
            )

    default_privacy = merged_profile.get("defaultPrivacy") or {}
    air_gapped = body.air_gapped
    if resolved_domain == "clinical_patient" and "air_gapped" not in body.model_fields_set:
        air_gapped = bool(default_privacy.get("airGapMode", True))

    async with tenant_session(pool.session_factory, user.uid) as session:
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
            pii_redaction_mode=body.pii_redaction_mode,
            folders=initial_folders,
            scope=body.scope,
            global_library_policy=body.global_library_policy,
            rag_config=body.rag_config,
            encrypted_payload=body.encrypted_payload,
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
        row = await require_workspace_write_access(session, ws_id, user.uid)
        role, _ = await resolve_workspace_role(session, row, user.uid)

        updates = body.model_dump(exclude_unset=True)
        folders_changed = "folders" in updates
        domain_changed = "domain_key" in updates or "domain_profile" in updates
        for attr, val in updates.items():
            if attr == "domain_key" and val is not None:
                val = str(val).strip().lower() or "general"
            setattr(row, attr, val)

        await session.flush()
        if folders_changed:
            await sync_container_doc_folder_metadata(
                session,
                owner_id=row.owner_id,
                container_type="workspace",
                container_id=ws_id,
                folders=list(row.folders or []),
                force_sync=True,
            )
            await recompile_all_workspace_gates(session, row)
        if domain_changed:
            # Propagate updated workspace domain & compliance tags to all workspace documents in PostgreSQL & Qdrant.
            merged = merge_domain_profile(row.domain_key, row.domain_profile or {})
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
            raise HTTPException(status_code=404, detail="Workspace not found.")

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
        return {
            "documents": [
                {
                    "id": d.id,
                    "title": d.title,
                    "format": d.format,
                    "sizeBytes": d.size_bytes,
                    "folderId": d.folder_id,
                    "folderPath": d.folder_path,
                    "summary": d.summary,
                    "isDeleted": d.is_deleted,
                    "isSuperseded": d.is_superseded,
                    "supersededByDocId": d.superseded_by_doc_id,
                    "vectorIndexingState": d.vector_indexing_state,
                    "isRedactedForServer": d.is_redacted_for_server,
                    "triageReport": d.triage_report,
                    "metadata": d.metadata_json,
                    "encryptedPayload": d.encrypted_payload,
                    "createdAt": d.created_at.isoformat() if d.created_at else None,
                    "updatedAt": d.updated_at.isoformat() if d.updated_at else None,
                }
                for d in rows
            ]
        }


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
            raise HTTPException(status_code=404, detail="Document not found.")
        assert_document_access(
            role,
            gate,
            document_id=doc.id,
            folder_id=doc.folder_id,
            folders=list(ws.folders or []),
            write=False,
        )

        sections = (
            await session.execute(
                select(DocumentSectionRow)
                .where(DocumentSectionRow.document_id == doc_id)
                .order_by(DocumentSectionRow.position.asc())
            )
        ).scalars().all()
        chunks = (
            await session.execute(
                select(DocumentChunkRow)
                .where(DocumentChunkRow.document_id == doc_id)
                .order_by(DocumentChunkRow.position.asc())
            )
        ).scalars().all()
        tables = (
            await session.execute(
                select(ExtractedTableRow)
                .where(ExtractedTableRow.document_id == doc_id)
                .order_by(ExtractedTableRow.page_number.asc(), ExtractedTableRow.id.asc())
            )
        ).scalars().all()
        facts = (
            await session.execute(
                select(ExtractedFactRow).where(ExtractedFactRow.document_id == doc_id)
            )
        ).scalars().all()

        return {
            "document": {
                "id": doc.id,
                "title": doc.title,
                "format": doc.format,
                "sizeBytes": doc.size_bytes,
                "folderId": doc.folder_id,
                "folderPath": doc.folder_path,
                "summary": doc.summary,
                "rawText": doc.raw_text,
                "isDeleted": doc.is_deleted,
                "isSuperseded": doc.is_superseded,
                "supersededByDocId": doc.superseded_by_doc_id,
                "vectorIndexingState": doc.vector_indexing_state,
                "triageReport": doc.triage_report,
                "metadata": doc.metadata_json,
                "encryptedPayload": doc.encrypted_payload,
                "sections": [
                    {
                        "id": s.id,
                        "position": s.position,
                        "heading": s.heading_path,
                        "headingPath": s.heading_path,
                        "level": max(1, len([p for p in s.heading_path.split(" > ") if p.strip()])),
                        "summary": str((s.schema_json or {}).get("summary") or ""),
                        "pageStart": s.page_start,
                        "pageEnd": s.page_end,
                        "startLine": s.start_line,
                        "endLine": s.end_line,
                        "tokenEstimate": s.token_estimate,
                        "extractionStatus": s.extraction_status,
                        "schema": s.schema_json,
                    }
                    for s in sections
                ],
                "chunks": [
                    {
                        "id": c.id,
                        "chunkIndex": c.position,
                        "position": c.position,
                        "parentSectionId": c.parent_section_id,
                        "sectionHeading": c.heading_path,
                        "headingPath": c.heading_path,
                        "page": c.page_start,
                        "pageStart": c.page_start,
                        "pageEnd": c.page_end,
                        "startLine": c.start_line,
                        "endLine": c.end_line,
                        "isTable": c.is_table,
                        "llmContext": c.llm_context,
                        "metadata": c.metadata_json,
                        "text": c.text,
                    }
                    for c in chunks
                ],
                "tables": [
                    {
                        "id": t.id,
                        "title": t.sheet_name,
                        "sheetName": t.sheet_name,
                        "tablePurpose": t.table_purpose,
                        "headers": t.headers,
                        "columnSemantics": t.column_semantics,
                        "rows": t.rows,
                        "footnotes": t.footnotes,
                        "keyTakeaways": t.key_takeaways,
                        "page": t.page_number,
                        "pageNumber": t.page_number,
                    }
                    for t in tables
                ],
                "facts": [
                    {
                        "id": f.id,
                        "metric": f.metric,
                        "entity": f.entity,
                        "period": f.period,
                        "subject": f.entity,
                        "predicate": f.metric,
                        "object": f.source_quote,
                        "numericValue": float(f.numeric_value),
                        "unit": f.unit,
                        "currency": f.currency,
                        "sourceQuote": f.source_quote,
                        "metadata": f.metadata_json,
                        "confidence": (f.metadata_json or {}).get("confidence", 0.9),
                    }
                    for f in facts
                ],
            }
        }


@router.patch("/{workspace_id}/documents/{document_id}")
async def update_workspace_document(
    workspace_id: str,
    document_id: str,
    body: DocumentPatchBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Update note/document title, rawText, summary, or folder placement."""
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "workspace" or doc.container_id != ws_id:
            raise HTTPException(status_code=404, detail="Document not found.")

        assert_document_access(
            role,
            gate,
            document_id=doc.id,
            folder_id=doc.folder_id,
            folders=ws_folders,
            write=True,
        )
        if doc.folder_id:
            src_mut = evaluate_folder_mutation_policy(
                folders=ws_folders,
                folder_id=doc.folder_id,
                action="edit",
            )
            if not src_mut.allowed:
                raise HTTPException(status_code=src_mut.status, detail=src_mut.reason)

        updates = body.model_dump(exclude_unset=True)
        qdrant_patch: dict[str, Any] = {}
        if "title" in updates and updates["title"] is not None:
            doc.title = sanitize_bounded_text(updates["title"], 400)
            qdrant_patch["document_title"] = doc.title
        if "summary" in updates and updates["summary"] is not None:
            doc.summary = sanitize_bounded_text(updates["summary"], 2000)
        if "raw_text" in updates and updates["raw_text"] is not None:
            new_text = str(updates["raw_text"])
            if new_text != doc.raw_text:
                doc.raw_text = new_text
                doc.size_bytes = len(doc.raw_text.encode("utf-8"))
                doc.vector_indexing_state = "stale"
        if "folder_id" in updates:
            next_folder_id = updates["folder_id"] or None
            if next_folder_id != doc.folder_id:
                assert_folder_access(role, gate, ws_folders, next_folder_id, write=True)
                existing_rows = (
                    await session.execute(
                        select(DocumentRow.folder_id, DocumentRow.size_bytes).where(
                            DocumentRow.container_type == "workspace",
                            DocumentRow.container_id == ws_id,
                            DocumentRow.is_deleted.is_(False),
                            DocumentRow.id != doc.id,
                        )
                    )
                ).all()
                decision = evaluate_upload_policy(
                    folders=ws_folders,
                    folder_id=next_folder_id,
                    file_name=doc.title,
                    fmt=doc.format,
                    size_bytes=int(doc.size_bytes or 0),
                    existing_docs=[(r[0], int(r[1] or 0)) for r in existing_rows],
                )
                if not decision.allowed:
                    raise HTTPException(status_code=decision.status, detail=decision.reason)
            doc.folder_id = next_folder_id
            ancestors, new_path = folder_ancestors(ws_folders, doc.folder_id)
            doc.folder_path = new_path
            qdrant_patch["folder_id"] = doc.folder_id
            qdrant_patch["folder_ancestor_ids"] = ancestors
            qdrant_patch["folder_path"] = new_path or ""

        await session.flush()
        if qdrant_patch:
            target_collections = await resolve_tenant_qdrant_collections(session, doc.owner_id)
            session.add(
                VectorSyncOutboxRow(
                    owner_id=doc.owner_id,
                    operation="patch_metadata",
                    entity_id=doc.id,
                    payload_json={"patch": qdrant_patch, "collections": target_collections},
                )
            )
        return {
            "document": {
                "id": doc.id,
                "title": doc.title,
                "summary": doc.summary,
                "folderId": doc.folder_id,
                "folderPath": doc.folder_path,
                "sizeBytes": doc.size_bytes,
                "vectorIndexingState": doc.vector_indexing_state,
                "updatedAt": doc.updated_at.isoformat() if doc.updated_at else None,
            }
        }


@router.post("/{workspace_id}/documents/{document_id}/trash")
async def soft_delete_document(
    workspace_id: str,
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Move a document to Recycle Bin (zero re-embedding: 1ms Qdrant set_payload outbox)."""
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "workspace" or doc.container_id != ws_id:
            raise HTTPException(status_code=404, detail="Document not found.")
        assert_document_access(
            role,
            gate,
            document_id=doc.id,
            folder_id=doc.folder_id,
            folders=ws_folders,
            write=True,
        )
        if doc.folder_id:
            mut = evaluate_folder_mutation_policy(folders=ws_folders, folder_id=doc.folder_id, action="delete")
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)
        doc.is_deleted = True
        doc.deleted_at = datetime.now(timezone.utc)
        target_collections = await resolve_tenant_qdrant_collections(session, doc.owner_id)
        session.add(
            VectorSyncOutboxRow(
                owner_id=doc.owner_id,
                operation="patch_metadata",
                entity_id=doc_id,
                payload_json={"patch": {"is_deleted": True}, "collections": target_collections},
            )
        )
        return {"trashed": True, "documentId": doc_id}


@router.post("/{workspace_id}/documents/{document_id}/restore")
async def restore_document(
    workspace_id: str,
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    doc_id = validate_safe_id(document_id, "document_id")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_write_context(session, ws_id, user.uid)
        ws_folders = list(ws.folders or [])
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "workspace" or doc.container_id != ws_id:
            raise HTTPException(status_code=404, detail="Document not found.")
        assert_document_access(
            role,
            gate,
            document_id=doc.id,
            folder_id=doc.folder_id,
            folders=ws_folders,
            write=True,
        )
        if doc.folder_id:
            mut = evaluate_folder_mutation_policy(folders=ws_folders, folder_id=doc.folder_id, action="edit")
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)
        doc.is_deleted = False
        doc.deleted_at = None
        target_collections = await resolve_tenant_qdrant_collections(session, doc.owner_id)
        session.add(
            VectorSyncOutboxRow(
                owner_id=doc.owner_id,
                operation="patch_metadata",
                entity_id=doc_id,
                payload_json={"patch": {"is_deleted": False}, "collections": target_collections},
            )
        )
        return {"restored": True, "documentId": doc_id}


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
        ws, role, gate = await require_workspace_read_access(session, ws_id, user.uid)
        if role not in {"owner", "admin"}:
            raise HTTPException(status_code=403, detail="Only workspace owners or admins can permanently purge documents.")
        ws_folders = list(ws.folders or [])
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.container_type != "workspace" or doc.container_id != ws_id:
            raise HTTPException(status_code=404, detail="Document not found.")
        assert_document_access(
            role,
            gate,
            document_id=doc.id,
            folder_id=doc.folder_id,
            folders=ws_folders,
            write=True,
        )
        if doc.folder_id:
            mut = evaluate_folder_mutation_policy(folders=ws_folders, folder_id=doc.folder_id, action="delete")
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)
        blob_key = doc.storage_key
        doc_owner = doc.owner_id
        await session.delete(doc)
        await session.flush()

        if blob_key:
            await session.execute(
                text("SELECT mark_blob_orphan_if_unreferenced(:key, :owner)"),
                {"key": blob_key, "owner": doc_owner},
            )

        target_collections = await resolve_tenant_qdrant_collections(session, doc_owner)
        session.add(
            VectorSyncOutboxRow(
                owner_id=doc_owner,
                operation="delete_document",
                entity_id=doc_id,
                payload_json={"collections": target_collections},
            )
        )
        return {"purged": True, "documentId": doc_id}


@router.post("/directories/action")
async def directory_action(
    body: DirectoryActionBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Create, update, delete, or validate_upload against workspace or Global Library folders with Qdrant sync."""
    pool = _db_pool(request)
    if not body.is_global and not body.workspace_id:
        raise HTTPException(status_code=400, detail="workspace_id is required unless is_global=true.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id and not body.is_global else None

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws: WorkspaceRow | None = None
        lib: GlobalLibraryRow | None = None
        role = "owner"
        gate: CompiledMemberGateRow | None = None
        container_owner_id = user.uid
        quota_limit_bytes: int | None = None
        if body.is_global:
            lib = await session.get(GlobalLibraryRow, user.uid)
            if lib is None:
                lib = GlobalLibraryRow(owner_id=user.uid)
                session.add(lib)
                await session.flush()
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
            container_owner_id = ws.owner_id
            folders = [dict(f) for f in (ws.folders or [])]
            container_type = "workspace"
            container_id = ws_id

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

        if body.action == "create":
            if len(folders) >= MAX_FOLDERS_PER_WORKSPACE:
                raise HTTPException(
                    status_code=400,
                    detail=f"سقف مجاز تعداد پوشه‌ها ({MAX_FOLDERS_PER_WORKSPACE} پوشه) تکمیل شده است.",
                )
            parent_id = body.parent_id or None
            if parent_id and not any(f.get("id") == parent_id for f in folders):
                raise HTTPException(status_code=404, detail="Parent folder not found.")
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
            if lib is not None:
                lib.folders = folders
            else:
                assert ws is not None
                ws.folders = folders
                await session.flush()
                await recompile_all_workspace_gates(session, ws)
            return {"folder": new_folder, "folders": folders}

        if body.action == "update" and body.folder_id:
            target = next((f for f in folders if f.get("id") == body.folder_id), None)
            if target is None:
                raise HTTPException(status_code=404, detail="Folder not found.")
            if not body.is_global:
                assert_folder_access(role, gate, folders, body.folder_id, write=True)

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
                        raise HTTPException(status_code=404, detail="Target parent folder not found.")
                    if _creates_folder_cycle(folders, body.folder_id, next_parent_id):
                        raise HTTPException(
                            status_code=400, detail="Folder reparenting would create a circular hierarchy."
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
                raise HTTPException(status_code=404, detail="Folder not found.")
            if lib is not None:
                lib.folders = folders
            else:
                assert ws is not None
                ws.folders = folders
                await session.flush()
                await recompile_all_workspace_gates(session, ws)
            synced = await sync_container_doc_folder_metadata(
                session,
                owner_id=container_owner_id,
                container_type=container_type,
                container_id=container_id,
                folders=folders,
                force_sync=reparented,
            )
            return {"folder": updated, "folders": folders, "syncedDocuments": synced}

        if body.action == "delete" and body.folder_id:
            target = next((f for f in folders if f.get("id") == body.folder_id), None)
            if target is None:
                raise HTTPException(status_code=404, detail="Folder not found.")
            if not body.is_global:
                assert_folder_access(role, gate, folders, body.folder_id, write=True)
            mut = evaluate_folder_mutation_policy(folders=folders, folder_id=body.folder_id, action="delete")
            if not mut.allowed:
                raise HTTPException(status_code=mut.status, detail=mut.reason)

            parent_id = target.get("parentId")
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
                remaining = [f for f in folders if f.get("id") not in removed_ids]
            else:
                if not body.is_global and parent_id is not None:
                    assert_folder_access(role, gate, folders, str(parent_id), write=True)
                for f in folders:
                    if f.get("parentId") == body.folder_id:
                        f["parentId"] = parent_id
                remaining = [f for f in folders if f.get("id") != body.folder_id]

            if lib is not None:
                lib.folders = remaining
            else:
                assert ws is not None
                ws.folders = remaining
                await session.flush()
                await recompile_all_workspace_gates(session, ws)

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
            return {"removedFolderIds": sorted(removed_ids), "folders": remaining, "syncedDocuments": synced}

        raise HTTPException(status_code=400, detail="Unsupported directory action.")
