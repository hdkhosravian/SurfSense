"""Ingestion REST & SSE endpoints: streaming size-capped uploads (202), download, re-index, retry sections, embed probe, and per-tenant index activation."""

from __future__ import annotations

import asyncio
import json
import time
import uuid
from datetime import datetime, timezone
from typing import Any
from urllib.parse import quote

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy import delete, func, select, text, update

from access_control.workspace_guard import (
    assert_document_access,
    assert_folder_access,
    require_workspace_read_access,
    resolve_workspace_role,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import (
    CompiledMemberGateRow,
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    EmbeddingIndexRow,
    ExtractedFactRow,
    ExtractedTableRow,
    GlobalLibraryRow,
    IngestionJobRow,
    VectorSyncOutboxRow,
    WorkspaceRow,
)
from domain_profiles.prompt_resolver import resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from ingestion.pipeline import run_seven_stage_ingestion
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from rag_core.embedder import probe_embedding_model
from rag_core.schema_extractor import extract_sections_bounded
from rag_core.unified_chunker import ChunkSection
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from workspaces.policy import evaluate_upload_policy, folder_ancestors, resolve_effective_folder_policy

router = APIRouter(prefix="/ingestion", tags=["ingestion"])

MAX_UPLOAD_BYTES = 50 * 1024 * 1024
_READ_CHUNK_BYTES = 64 * 1024
_SSE_HEARTBEAT_SECONDS = 15.0


class TextIngestBody(ApiModel):
    workspace_id: str | None = None
    is_global: bool = False
    folder_id: str | None = None
    title: str
    format: str = "txt"
    raw_text: str
    supersedes_doc_id: str | None = None
    domain_key: str | None = None
    subject_ref: str | None = None
    custom_tags: list[str] = []
    rag_config: dict[str, Any] = {}
    air_gapped: bool | None = None
    is_redacted_for_server: bool = False


class EmbedProbeBody(ApiModel):
    runner_kind: str
    base_url: str = ""
    model_id: str
    dimensions: int = 768
    send_dimensions_param: bool = True
    query_prefix: str = ""
    document_prefix: str = ""
    air_gapped: bool = False


class RetrySectionsBody(ApiModel):
    section_ids: list[str] | None = None
    rag_config: dict[str, Any] = {}
    air_gapped: bool | None = None


class ActivateIndexBody(ApiModel):
    index_id: str
    model_id: str = ""
    runner_kind: str = "openai_compatible"
    dimensions: int = 768
    cosine_floor: float = 0.32
    semantic_weight: float = 0.58


def _state(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    return request.app.state


async def _read_upload_bounded(upload: UploadFile, max_bytes: int = MAX_UPLOAD_BYTES) -> bytes:
    """Stream UploadFile in 64KB chunks and abort immediately with 413 if it exceeds max_bytes."""
    buf = bytearray()
    while True:
        chunk = await upload.read(_READ_CHUNK_BYTES)
        if not chunk:
            break
        buf.extend(chunk)
        if len(buf) > max_bytes:
            raise HTTPException(status_code=413, detail="File exceeds 50 MB limit.")
    if not buf:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    return bytes(buf)


def _parse_rag_config_json(raw: str) -> dict[str, Any]:
    cleaned = raw.strip()
    if not cleaned:
        return {}
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="Invalid JSON in rag_config form field.") from exc
    if not isinstance(parsed, dict):
        raise HTTPException(status_code=400, detail="rag_config must be a JSON object.")
    return parsed


async def _resolve_active_index(
    session: Any,
    owner_id: str,
    default_index_id: str,
) -> tuple[str, dict[str, str]]:
    """Resolve the active embedding index and physical 3-tier collections for a tenant without global alias races."""
    row = (
        await session.execute(
            select(EmbeddingIndexRow)
            .where(EmbeddingIndexRow.owner_id == owner_id, EmbeddingIndexRow.status == "active")
            .order_by(EmbeddingIndexRow.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    if row is not None and row.chunks_collection and row.sections_collection and row.tables_collection:
        return row.id, {
            "chunks": row.chunks_collection,
            "sections": row.sections_collection,
            "tables": row.tables_collection,
        }
    return default_index_id, {
        "chunks": CHUNKS_ALIAS,
        "sections": SECTIONS_ALIAS,
        "tables": TABLES_ALIAS,
    }


async def _assert_workspace_write_access(
    session: Any,
    ws: WorkspaceRow,
    caller_uid: str,
    folder_id: str | None,
    ancestors: list[str],
    *,
    document_id: str | None = None,
) -> None:
    """Allow workspace owner or non-expired editor/admin collaborators, enforcing folder & document allow/deny lists."""
    _ = ancestors
    role, gate = await resolve_workspace_role(session, ws, caller_uid)
    if role not in {"owner", "admin", "editor"}:
        raise HTTPException(
            status_code=403,
            detail="Editor or owner permission is required to write to this workspace.",
        )
    ws_folders = list(ws.folders or [])
    if document_id is not None:
        assert_document_access(
            role,
            gate,
            document_id=document_id,
            folder_id=folder_id,
            folders=ws_folders,
            write=True,
        )
    else:
        assert_folder_access(role, gate, ws_folders, folder_id, write=True)


async def _enqueue_or_run(
    state: Any,
    kwargs: dict[str, Any],
) -> None:
    arq_pool = getattr(state, "arq_pool", None)
    if arq_pool is not None:
        # Strip non-serializable service handles before handing to ARQ worker.
        serializable = {
            k: v
            for k, v in kwargs.items()
            if k not in {"session_factory", "blob_drivers", "qdrant", "redis_client"}
        }
        await arq_pool.enqueue_job("run_ingestion_job", serializable)
    else:
        asyncio.create_task(run_seven_stage_ingestion(**kwargs))


@router.post("/upload", status_code=202)
async def upload_binary_document(
    request: Request,
    file: UploadFile = File(...),
    workspace_id: str | None = Form(default=None),
    workspaceId: str | None = Form(default=None),
    is_global: bool | None = Form(default=None),
    isGlobal: bool | None = Form(default=None),
    folder_id: str | None = Form(default=None),
    folderId: str | None = Form(default=None),
    supersedes_doc_id: str | None = Form(default=None),
    supersedesDocId: str | None = Form(default=None),
    air_gapped: bool | None = Form(default=None),
    airGapped: bool | None = Form(default=None),
    is_redacted_for_server: bool | None = Form(default=None),
    isRedactedForServer: bool | None = Form(default=None),
    rag_config: str | None = Form(default=None),
    ragConfig: str | None = Form(default=None),
    domain_key: str | None = Form(default=None),
    domainKey: str | None = Form(default=None),
    subject_ref: str | None = Form(default=None),
    subjectRef: str | None = Form(default=None),
    custom_tags: str | None = Form(default=None),
    customTags: str | None = Form(default=None),
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Stream upload to per-tenant BlobStore, persist PG ledger + job, and return 202 Accepted."""
    st = _state(request)
    data = await _read_upload_bounded(file, MAX_UPLOAD_BYTES)

    eff_workspace_id = workspace_id or workspaceId
    eff_is_global = bool(is_global if is_global is not None else (isGlobal if isGlobal is not None else False))
    eff_folder_id = folder_id or folderId or None
    eff_supersedes = supersedes_doc_id or supersedesDocId or None
    eff_air_gapped_in = air_gapped if air_gapped is not None else airGapped
    eff_redacted = bool(
        is_redacted_for_server
        if is_redacted_for_server is not None
        else (isRedactedForServer if isRedactedForServer is not None else False)
    )
    eff_rag_config_str = rag_config if rag_config is not None else (ragConfig if ragConfig is not None else "{}")
    eff_domain_key = (domain_key or domainKey or "").strip().lower() or None
    eff_subject_ref = sanitize_bounded_text((subject_ref or subjectRef or "").strip(), 160) or None
    raw_tags = custom_tags if custom_tags is not None else (customTags or "")
    eff_custom_tags: list[str] = []
    if raw_tags.strip():
        try:
            parsed_tags = json.loads(raw_tags)
            if isinstance(parsed_tags, list):
                eff_custom_tags = [sanitize_bounded_text(str(t), 64) for t in parsed_tags if str(t).strip()][:24]
        except json.JSONDecodeError:
            eff_custom_tags = [sanitize_bounded_text(t.strip(), 64) for t in raw_tags.split(",") if t.strip()][:24]

    filename = sanitize_bounded_text(file.filename or "document.bin", 300)
    fmt = filename.rsplit(".", 1)[-1].lower() if "." in filename else "txt"
    container_type = "global_library" if eff_is_global else "workspace"
    container_id = user.uid if eff_is_global else validate_safe_id(eff_workspace_id or "", "workspace_id")
    parsed_cfg = _parse_rag_config_json(eff_rag_config_str)
    effective_air_gapped = bool(eff_air_gapped_in) if eff_air_gapped_in is not None else False
    effective_owner_id = user.uid

    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        folders: list[dict[str, Any]] = []
        quota_limit: int | None = None
        used_bytes = 0
        if eff_is_global:
            lib = await session.get(GlobalLibraryRow, user.uid)
            if lib is not None:
                folders = list(lib.folders or [])
                quota_limit = lib.quota_limit_bytes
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
            ancestors, fpath = folder_ancestors(folders, eff_folder_id)
        else:
            ws = await session.get(WorkspaceRow, container_id)
            if ws is None:
                raise HTTPException(status_code=404, detail="Workspace not found.")
            if ws.vault_enabled and not ws.vault_server_indexing_opt_in:
                raise HTTPException(
                    status_code=403,
                    detail="Zero-Knowledge Vault workspace has server indexing disabled.",
                )
            folders = list(ws.folders or [])
            ancestors, fpath = folder_ancestors(folders, eff_folder_id)
            await _assert_workspace_write_access(session, ws, user.uid, eff_folder_id, ancestors)
            effective_owner_id = ws.owner_id
            effective_air_gapped = ws.air_gapped if eff_air_gapped_in is None else (eff_air_gapped_in or ws.air_gapped)
            if not eff_domain_key and ws.domain_key:
                eff_domain_key = ws.domain_key
            if not parsed_cfg and ws.rag_config:
                parsed_cfg = dict(ws.rag_config)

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

        decision = evaluate_upload_policy(
            folders=folders,
            folder_id=eff_folder_id,
            file_name=filename,
            fmt=fmt,
            size_bytes=len(data),
            used_bytes=used_bytes,
            quota_limit_bytes=quota_limit,
            existing_docs=existing_docs,
        )
        if not decision.allowed:
            raise HTTPException(status_code=decision.status, detail=decision.reason)
        effective_shared = (
            resolve_effective_folder_policy(folders, eff_folder_id).default_shared_to_workspaces
            if eff_is_global
            else True
        )

        embedding_index_id, target_collections = await _resolve_active_index(
            session, effective_owner_id, st.qdrant_settings.default_index_id
        )

        blob_meta = await st.blob_store.put_bytes(
            owner_id=effective_owner_id,
            data=data,
            mime_type=file.content_type or "application/octet-stream",
        )

        # Serialize with blob GC on the same storage_key before reviving & inserting the referencing document.
        await session.execute(
            text("SELECT pg_advisory_xact_lock(hashtext('blob:' || :key))"),
            {"key": blob_meta.storage_key},
        )
        await session.execute(
            text(
                """
                INSERT INTO storage_blobs (storage_key, owner_id, storage_driver, content_sha256, byte_size, mime_type, status, orphaned_at)
                VALUES (:key, :owner, :driver, :sha, :size, :mime, 'active', NULL)
                ON CONFLICT (storage_key) DO UPDATE
                SET status = 'active', orphaned_at = NULL
                """
            ),
            {
                "key": blob_meta.storage_key,
                "owner": effective_owner_id,
                "driver": blob_meta.storage_driver,
                "sha": blob_meta.content_sha256,
                "size": blob_meta.byte_size,
                "mime": blob_meta.mime_type,
            },
        )

        doc_id = f"doc_{uuid.uuid4().hex[:16]}"
        job_id = f"job_{uuid.uuid4().hex[:16]}"
        validated_supersedes = (
            validate_safe_id(eff_supersedes, "supersedes_doc_id") if eff_supersedes else None
        )
        session.add(
            DocumentRow(
                id=doc_id,
                owner_id=effective_owner_id,
                container_type=container_type,
                container_id=container_id,
                folder_id=eff_folder_id,
                folder_path=fpath,
                title=filename,
                format=fmt,
                size_bytes=blob_meta.byte_size,
                storage_driver=blob_meta.storage_driver,
                storage_key=blob_meta.storage_key,
                content_sha256=blob_meta.content_sha256,
                supersedes_doc_id=validated_supersedes,
                default_shared_to_workspaces=effective_shared,
                is_redacted_for_server=eff_redacted,
                domain_key=eff_domain_key,
                subject_ref=eff_subject_ref,
                custom_tags=eff_custom_tags,
                vector_indexing_state="queued",
            )
        )
        if validated_supersedes:
            older = await session.get(DocumentRow, validated_supersedes)
            if older is not None and older.container_id == container_id:
                older.is_superseded = True
                older.superseded_by_doc_id = doc_id
                session.add(
                    VectorSyncOutboxRow(
                        owner_id=effective_owner_id,
                        operation="patch_metadata",
                        entity_id=validated_supersedes,
                        payload_json={
                            "patch": {"is_superseded": True, "superseded_by_doc_id": doc_id},
                            "collections": list(target_collections.values()),
                        },
                    )
                )

        session.add(
            IngestionJobRow(
                id=job_id,
                owner_id=effective_owner_id,
                document_id=doc_id,
                stage="blob_committed",
                progress_pct=10,
                status="queued",
            )
        )

    await _enqueue_or_run(
        st,
        {
            "job_id": job_id,
            "owner_id": effective_owner_id,
            "document_id": doc_id,
            "container_type": container_type,
            "container_id": container_id,
            "folder_id": eff_folder_id,
            "folder_ancestor_ids": ancestors,
            "folder_path": fpath,
            "filename": filename,
            "storage_driver": blob_meta.storage_driver,
            "storage_key": blob_meta.storage_key,
            "raw_text_override": None,
            "rag_config": parsed_cfg,
            "air_gapped": effective_air_gapped,
            "is_redacted_for_server": eff_redacted,
            "embedding_index_id": embedding_index_id,
            "target_collections": target_collections,
            "purge_existing_vectors": False,
            "session_factory": st.db_pool.session_factory,
            "blob_drivers": st.blob_drivers,
            "qdrant": st.qdrant,
            "redis_client": st.redis_client,
        },
    )

    return {
        "jobId": job_id,
        "documentId": doc_id,
        "status": "queued",
        "progressUrl": f"/api/v2/ingestion/jobs/{job_id}/events",
        "document": {
            "id": doc_id,
            "title": filename,
            "format": fmt,
            "sizeBytes": blob_meta.byte_size,
            "folderId": eff_folder_id,
            "folderPath": fpath,
            "defaultSharedToWorkspaces": effective_shared,
            "vectorIndexingState": "queued",
            "status": "indexing",
            "indexProgress": 15,
            "contentSha256": blob_meta.content_sha256,
            "domainKey": eff_domain_key,
            "subjectRef": eff_subject_ref,
            "customTags": eff_custom_tags,
        },
    }


@router.get("/documents/{document_id}/download")
async def download_document_blob(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> StreamingResponse:
    """Stream the original binary blob from Local/S3 BlobStore with RLS and safe attachment headers."""
    st = _state(request)
    doc_id = validate_safe_id(document_id, "document_id")

    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None or doc.is_deleted:
            raise HTTPException(status_code=404, detail="Document not found.")
        if doc.container_type == "workspace":
            ws, role, gate = await require_workspace_read_access(session, doc.container_id, user.uid)
            assert_document_access(
                role,
                gate,
                document_id=doc.id,
                folder_id=doc.folder_id,
                folders=list(ws.folders or []),
                write=False,
            )
        elif doc.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="مجوز دریافت این سند را ندارید.")
        storage_driver = doc.storage_driver
        storage_key = doc.storage_key
        title = doc.title
        raw_text = doc.raw_text

    safe_name = quote(title or f"{doc_id}.bin")
    headers = {
        "Content-Disposition": f"attachment; filename*=UTF-8''{safe_name}",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
    }

    if storage_key and storage_driver:
        driver = st.blob_drivers.get(storage_driver)
        if driver is None:
            raise HTTPException(status_code=503, detail="Storage driver unavailable.")
        return StreamingResponse(
            driver.get_stream(storage_key),
            media_type="application/octet-stream",
            headers=headers,
        )

    async def _text_iter():
        yield raw_text.encode("utf-8")

    return StreamingResponse(_text_iter(), media_type="text/plain; charset=utf-8", headers=headers)


@router.post("/text", status_code=202)
async def ingest_text_document(
    body: TextIngestBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Ingest pasted or locally PII-redacted Vault text through the 7-stage pipeline."""
    st = _state(request)
    container_type = "global_library" if body.is_global else "workspace"
    container_id = user.uid if body.is_global else validate_safe_id(body.workspace_id or "", "workspace_id")
    doc_id = f"doc_{uuid.uuid4().hex[:16]}"
    job_id = f"job_{uuid.uuid4().hex[:16]}"
    effective_air_gapped = bool(body.air_gapped) if body.air_gapped is not None else False
    effective_cfg = dict(body.rag_config or {})
    effective_owner_id = user.uid
    clean_title = sanitize_bounded_text(body.title, 300)
    raw_size = len(body.raw_text.encode("utf-8"))
    if raw_size > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Text document exceeds 50 MB limit.")

    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        folders: list[dict[str, Any]] = []
        quota_limit: int | None = None
        used_bytes = 0
        if body.is_global:
            lib = await session.get(GlobalLibraryRow, user.uid)
            if lib is not None:
                folders = list(lib.folders or [])
                quota_limit = lib.quota_limit_bytes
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
            ancestors, fpath = folder_ancestors(folders, body.folder_id)
        else:
            ws = await session.get(WorkspaceRow, container_id)
            if ws is None:
                raise HTTPException(status_code=404, detail="Workspace not found.")
            if ws.vault_enabled and not ws.vault_server_indexing_opt_in:
                raise HTTPException(status_code=403, detail="Vault server indexing opt-in is OFF.")
            folders = list(ws.folders or [])
            ancestors, fpath = folder_ancestors(folders, body.folder_id)
            await _assert_workspace_write_access(session, ws, user.uid, body.folder_id, ancestors)
            effective_owner_id = ws.owner_id
            effective_air_gapped = ws.air_gapped if body.air_gapped is None else (body.air_gapped or ws.air_gapped)
            if not body.domain_key and ws.domain_key:
                body.domain_key = ws.domain_key
            if not effective_cfg and ws.rag_config:
                effective_cfg = dict(ws.rag_config)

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

        decision = evaluate_upload_policy(
            folders=folders,
            folder_id=body.folder_id,
            file_name=clean_title,
            fmt=body.format,
            size_bytes=raw_size,
            used_bytes=used_bytes,
            quota_limit_bytes=quota_limit,
            existing_docs=existing_docs,
        )
        if not decision.allowed:
            raise HTTPException(status_code=decision.status, detail=decision.reason)
        effective_shared = (
            resolve_effective_folder_policy(folders, body.folder_id).default_shared_to_workspaces
            if body.is_global
            else True
        )

        embedding_index_id, target_collections = await _resolve_active_index(
            session, effective_owner_id, st.qdrant_settings.default_index_id
        )
        validated_supersedes = (
            validate_safe_id(body.supersedes_doc_id, "supersedes_doc_id") if body.supersedes_doc_id else None
        )

        clean_subject_ref = sanitize_bounded_text(body.subject_ref.strip(), 160) if body.subject_ref else None
        clean_custom_tags = [sanitize_bounded_text(str(t), 64) for t in (body.custom_tags or []) if str(t).strip()][:24]
        session.add(
            DocumentRow(
                id=doc_id,
                owner_id=effective_owner_id,
                container_type=container_type,
                container_id=container_id,
                folder_id=body.folder_id,
                folder_path=fpath,
                title=clean_title,
                format=body.format,
                size_bytes=raw_size,
                raw_text=body.raw_text,
                supersedes_doc_id=validated_supersedes,
                default_shared_to_workspaces=effective_shared,
                is_redacted_for_server=body.is_redacted_for_server,
                domain_key=(body.domain_key or "").strip().lower() or None,
                subject_ref=clean_subject_ref,
                custom_tags=clean_custom_tags,
                vector_indexing_state="queued",
            )
        )
        if validated_supersedes:
            older = await session.get(DocumentRow, validated_supersedes)
            if older is not None and older.container_id == container_id:
                older.is_superseded = True
                older.superseded_by_doc_id = doc_id
                session.add(
                    VectorSyncOutboxRow(
                        owner_id=effective_owner_id,
                        operation="patch_metadata",
                        entity_id=validated_supersedes,
                        payload_json={
                            "patch": {"is_superseded": True, "superseded_by_doc_id": doc_id},
                            "collections": list(target_collections.values()),
                        },
                    )
                )

        session.add(
            IngestionJobRow(
                id=job_id,
                owner_id=effective_owner_id,
                document_id=doc_id,
                stage="blob_committed",
                progress_pct=10,
                status="queued",
            )
        )

    await _enqueue_or_run(
        st,
        {
            "job_id": job_id,
            "owner_id": effective_owner_id,
            "document_id": doc_id,
            "container_type": container_type,
            "container_id": container_id,
            "folder_id": body.folder_id,
            "folder_ancestor_ids": ancestors,
            "folder_path": fpath,
            "filename": clean_title,
            "storage_driver": None,
            "storage_key": None,
            "raw_text_override": body.raw_text,
            "rag_config": effective_cfg,
            "air_gapped": effective_air_gapped,
            "is_redacted_for_server": body.is_redacted_for_server,
            "embedding_index_id": embedding_index_id,
            "target_collections": target_collections,
            "purge_existing_vectors": False,
            "session_factory": st.db_pool.session_factory,
            "blob_drivers": st.blob_drivers,
            "qdrant": st.qdrant,
            "redis_client": st.redis_client,
        },
    )
    return {
        "jobId": job_id,
        "documentId": doc_id,
        "status": "queued",
        "progressUrl": f"/api/v2/ingestion/jobs/{job_id}/events",
        "document": {
            "id": doc_id,
            "title": clean_title,
            "format": body.format,
            "sizeBytes": raw_size,
            "folderId": body.folder_id,
            "folderPath": fpath,
            "defaultSharedToWorkspaces": effective_shared,
            "vectorIndexingState": "queued",
            "status": "indexing",
            "indexProgress": 15,
            "rawText": body.raw_text,
            "domainKey": (body.domain_key or "").strip().lower() or None,
            "subjectRef": clean_subject_ref,
            "customTags": clean_custom_tags,
        },
    }


@router.get("/jobs/{job_id}")
async def get_ingestion_job(
    job_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    st = _state(request)
    jid = validate_safe_id(job_id, "job_id")
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        job = await session.get(IngestionJobRow, jid)
        if job is None:
            raise HTTPException(status_code=404, detail="Ingestion job not found.")
        return {
            "jobId": job.id,
            "documentId": job.document_id,
            "stage": job.stage,
            "progressPct": job.progress_pct,
            "status": job.status,
            "failedSectionIds": job.failed_section_ids,
            "error": job.error_message,
        }


@router.get("/jobs/{job_id}/events")
async def stream_ingestion_job_events(
    job_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> StreamingResponse:
    """Stream live 7-stage ingestion progress over SSE with keepalive heartbeats and DB fallback."""
    st = _state(request)
    jid = validate_safe_id(job_id, "job_id")

    def _format_sse_job_event(payload: dict[str, Any]) -> str:
        status = str(payload.get("status") or "")
        pct = int(payload.get("progressPct") or payload.get("progress") or 0)
        enriched = {
            **payload,
            "progressPct": pct,
            "progress": pct,
        }
        ev_name = "done" if status == "ready" else ("error" if status == "failed" else "progress")
        return f"event: {ev_name}\ndata: {json.dumps(enriched)}\n\n"

    async def _gen():
        async with tenant_session(st.db_pool.session_factory, user.uid) as session:
            job = await session.get(IngestionJobRow, jid)
            if job is None:
                yield f"event: error\ndata: {json.dumps({'error': 'Job not found'})}\n\n"
                return
            snap = {
                "jobId": job.id,
                "documentId": job.document_id,
                "stage": job.stage,
                "progressPct": job.progress_pct,
                "status": job.status,
                "error": job.error_message,
            }
            yield _format_sse_job_event(snap)
            if job.status in {"ready", "failed"}:
                return

        if st.redis_client is None:
            # Poll PostgreSQL briefly when Redis Pub/Sub is unavailable.
            for _ in range(40):
                if await request.is_disconnected():
                    return
                await asyncio.sleep(1.5)
                async with tenant_session(st.db_pool.session_factory, user.uid) as session:
                    job = await session.get(IngestionJobRow, jid)
                    if job is None:
                        return
                    yield _format_sse_job_event(
                        {
                            "jobId": job.id,
                            "documentId": job.document_id,
                            "stage": job.stage,
                            "progressPct": job.progress_pct,
                            "status": job.status,
                            "error": job.error_message,
                        }
                    )
                    if job.status in {"ready", "failed"}:
                        return
            return

        pubsub = st.redis_client.pubsub()
        await pubsub.subscribe(f"lenz:job:{jid}")
        last_heartbeat = time.monotonic()
        try:
            while True:
                if await request.is_disconnected():
                    break
                try:
                    message = await asyncio.wait_for(
                        pubsub.get_message(ignore_subscribe_messages=True, timeout=1.0),
                        timeout=2.0,
                    )
                except asyncio.TimeoutError:
                    message = None

                if message is None:
                    now_mono = time.monotonic()
                    if now_mono - last_heartbeat >= _SSE_HEARTBEAT_SECONDS:
                        last_heartbeat = now_mono
                        yield ": keepalive\n\n"
                        async with tenant_session(st.db_pool.session_factory, user.uid) as session:
                            job = await session.get(IngestionJobRow, jid)
                            if job is not None and job.status in {"ready", "failed"}:
                                yield _format_sse_job_event(
                                    {
                                        "jobId": job.id,
                                        "documentId": job.document_id,
                                        "stage": job.stage,
                                        "progressPct": job.progress_pct,
                                        "status": job.status,
                                        "error": job.error_message,
                                    }
                                )
                                break
                    continue

                if message.get("type") != "message":
                    continue
                last_heartbeat = time.monotonic()
                raw = message.get("data")
                text_data = raw.decode("utf-8") if isinstance(raw, bytes) else str(raw)
                try:
                    parsed = json.loads(text_data)
                    if isinstance(parsed, dict):
                        yield _format_sse_job_event(parsed)
                        if parsed.get("status") in {"ready", "failed"}:
                            break
                        continue
                except json.JSONDecodeError:
                    pass
                yield f"event: progress\ndata: {text_data}\n\n"
        finally:
            await pubsub.unsubscribe(f"lenz:job:{jid}")
            await pubsub.close()

    return StreamingResponse(
        _gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/documents/{document_id}/reindex", status_code=202)
async def reindex_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Re-parse and re-index a document directly from BlobStore, purging stale Qdrant points before upsert."""
    st = _state(request)
    doc_id = validate_safe_id(document_id, "document_id")
    job_id = f"job_{uuid.uuid4().hex[:16]}"
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None:
            raise HTTPException(status_code=404, detail="Document not found.")

        folders: list[dict[str, Any]] = []
        ws_rag_config: dict[str, Any] = {}
        ws_air_gapped = True
        if doc.container_type == "workspace":
            ws = await session.get(WorkspaceRow, doc.container_id)
            if ws is None:
                raise HTTPException(status_code=404, detail="Workspace not found.")
            folders = list(ws.folders or [])
            ancestors, fpath = folder_ancestors(folders, doc.folder_id)
            await _assert_workspace_write_access(
                session, ws, user.uid, doc.folder_id, ancestors, document_id=doc.id
            )
            ws_rag_config = dict(ws.rag_config or {})
            ws_air_gapped = ws.air_gapped
            effective_owner_id = ws.owner_id
        else:
            if doc.owner_id != user.uid:
                raise HTTPException(status_code=403, detail="Only the document owner can reindex.")
            lib = await session.get(GlobalLibraryRow, user.uid)
            if lib is not None:
                folders = list(lib.folders or [])
            ancestors, fpath = folder_ancestors(folders, doc.folder_id)
            effective_owner_id = user.uid

        embedding_index_id, target_collections = await _resolve_active_index(
            session, effective_owner_id, st.qdrant_settings.default_index_id
        )

        await session.execute(delete(DocumentChunkRow).where(DocumentChunkRow.document_id == doc_id))
        await session.execute(delete(DocumentSectionRow).where(DocumentSectionRow.document_id == doc_id))
        await session.execute(delete(ExtractedFactRow).where(ExtractedFactRow.document_id == doc_id))
        await session.execute(delete(ExtractedTableRow).where(ExtractedTableRow.document_id == doc_id))
        doc.vector_indexing_state = "queued"
        session.add(IngestionJobRow(id=job_id, owner_id=effective_owner_id, document_id=doc_id, status="queued"))
        doc_snapshot = {
            "container_type": doc.container_type,
            "container_id": doc.container_id,
            "folder_id": doc.folder_id,
            "folder_ancestors": ancestors,
            "folder_path": fpath,
            "title": doc.title,
            "storage_driver": doc.storage_driver,
            "storage_key": doc.storage_key,
            "raw_text": doc.raw_text,
            "is_redacted": doc.is_redacted_for_server,
        }

    await _enqueue_or_run(
        st,
        {
            "job_id": job_id,
            "owner_id": effective_owner_id,
            "document_id": doc_id,
            "container_type": doc_snapshot["container_type"],
            "container_id": doc_snapshot["container_id"],
            "folder_id": doc_snapshot["folder_id"],
            "folder_ancestor_ids": doc_snapshot["folder_ancestors"],
            "folder_path": doc_snapshot["folder_path"],
            "filename": doc_snapshot["title"],
            "storage_driver": doc_snapshot["storage_driver"],
            "storage_key": doc_snapshot["storage_key"],
            "raw_text_override": None if doc_snapshot["storage_key"] else doc_snapshot["raw_text"],
            "rag_config": ws_rag_config,
            "air_gapped": ws_air_gapped,
            "is_redacted_for_server": doc_snapshot["is_redacted"],
            "embedding_index_id": embedding_index_id,
            "target_collections": target_collections,
            "purge_existing_vectors": True,
            "session_factory": st.db_pool.session_factory,
            "blob_drivers": st.blob_drivers,
            "qdrant": st.qdrant,
            "redis_client": st.redis_client,
        },
    )
    return {"jobId": job_id, "documentId": doc_id, "status": "queued"}


@router.post("/documents/{document_id}/retry-sections")
async def retry_failed_sections(
    document_id: str,
    body: RetrySectionsBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Retry LLM schema extraction strictly on failed sections without holding a DB transaction across LLM calls."""
    st = _state(request)
    doc_id = validate_safe_id(document_id, "document_id")

    # Phase 1: short read transaction to verify access, enforce workspace air_gapped, and snapshot sections.
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None:
            raise HTTPException(status_code=404, detail="Document not found.")

        effective_air_gapped = bool(body.air_gapped) if body.air_gapped is not None else False
        effective_cfg = dict(body.rag_config or {})
        effective_owner_id = doc.owner_id
        if doc.container_type == "workspace":
            ws = await session.get(WorkspaceRow, doc.container_id)
            if ws is None:
                raise HTTPException(status_code=404, detail="Workspace not found.")
            ancestors, _ = folder_ancestors(list(ws.folders or []), doc.folder_id)
            await _assert_workspace_write_access(
                session, ws, user.uid, doc.folder_id, ancestors, document_id=doc.id
            )
            effective_air_gapped = ws.air_gapped if body.air_gapped is None else (body.air_gapped or ws.air_gapped)
            if not effective_cfg and ws.rag_config:
                effective_cfg = dict(ws.rag_config)
        elif doc.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="Only the document owner can retry sections.")

        stmt = select(DocumentSectionRow).where(DocumentSectionRow.document_id == doc_id)
        if body.section_ids:
            stmt = stmt.where(DocumentSectionRow.id.in_(body.section_ids))
        else:
            stmt = stmt.where(DocumentSectionRow.extraction_status == "failed")
        sec_rows = (await session.execute(stmt)).scalars().all()
        if not sec_rows:
            return {"retriedCount": 0, "failedSectionIds": []}

        doc_title = doc.title
        to_run = [
            ChunkSection(
                section_id=r.id,
                position=r.position,
                heading_path=r.heading_path,
                page_start=r.page_start,
                page_end=r.page_end,
                start_line=r.start_line,
                end_line=r.end_line,
                token_estimate=r.token_estimate,
                text=r.text,
            )
            for r in sec_rows
        ]
        target_ids = [r.id for r in sec_rows]
        _, target_collections = await _resolve_active_index(
            session, effective_owner_id, st.qdrant_settings.default_index_id
        )

        effective_domain_profile: dict[str, Any] | None = None
        schema_sys_override: str | None = None
        if doc.container_type == "workspace":
            prompt_ctx = await load_workspace_prompt_context(
                session,
                owner_id=effective_owner_id,
                workspace_id=doc.container_id,
            )
            effective_domain_profile = prompt_ctx.domain_profile
            resolved_schema = resolve_stage_prompt("schema_extraction", prompt_ctx)
            schema_sys_override = resolved_schema.system_prompt

    # Phase 2: lock-free LLM schema extraction outside PostgreSQL transactions.
    schemas, failed_ids = await extract_sections_bounded(
        to_run,
        document_title=doc_title,
        rag_config=effective_cfg,
        air_gapped=effective_air_gapped,
        domain_profile=effective_domain_profile,
        system_prompt_override=schema_sys_override,
    )

    # Phase 3: short write transaction to update sections, child chunk llm_context, and enqueue metadata sync.
    async with tenant_session(st.db_pool.session_factory, effective_owner_id) as session:
        rows = (
            await session.execute(
                select(DocumentSectionRow).where(
                    DocumentSectionRow.document_id == doc_id,
                    DocumentSectionRow.id.in_(target_ids),
                )
            )
        ).scalars().all()
        for r in rows:
            if r.id not in schemas:
                continue
            sec_schema = schemas[r.id]
            r.schema_json = sec_schema
            r.extraction_status = "failed" if r.id in failed_ids else "ready"
            llm_ctx = str(sec_schema.get("sectionSummary") or "")
            domains = list(sec_schema.get("domains") or [])
            xrefs = list(sec_schema.get("crossReferences") or [])
            # Preserve existing chunk metadata keys (blockType, hasMath, formulaSymbols, etc.) while updating section schema fields.
            chunk_rows = (
                await session.execute(
                    select(DocumentChunkRow).where(
                        DocumentChunkRow.document_id == doc_id,
                        DocumentChunkRow.parent_section_id == r.id,
                    )
                )
            ).scalars().all()
            for ch in chunk_rows:
                ch.llm_context = llm_ctx
                merged_meta = dict(ch.metadata_json or {})
                merged_meta["domains"] = domains
                merged_meta["crossReferences"] = xrefs
                ch.metadata_json = merged_meta

        if schemas:
            # Aggregate domains across all sections of the document and avoid overwriting whole-document llm_context.
            all_secs = (
                await session.execute(
                    select(DocumentSectionRow.schema_json).where(DocumentSectionRow.document_id == doc_id)
                )
            ).scalars().all()
            all_domains: set[str] = set()
            for s_json in all_secs:
                if isinstance(s_json, dict):
                    for d in s_json.get("domains") or []:
                        if d:
                            all_domains.add(str(d))
            session.add(
                VectorSyncOutboxRow(
                    owner_id=effective_owner_id,
                    operation="patch_metadata",
                    entity_id=doc_id,
                    payload_json={
                        "patch": {
                            "domains": sorted(all_domains),
                        },
                        "collections": list(target_collections.values()),
                    },
                )
            )

    return {"retriedCount": len(target_ids), "failedSectionIds": failed_ids}


@router.post("/embed-probe")
async def run_embed_probe(
    body: EmbedProbeBody,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Port of /api/rag/embed-probe: 4-probe empirical MRL & ADR 0033 cosineFloor calibration."""
    _ = user
    result = await probe_embedding_model(
        runner_kind=body.runner_kind,
        base_url=body.base_url,
        model_id=body.model_id,
        dimensions=body.dimensions,
        send_dimensions_param=body.send_dimensions_param,
        query_prefix=body.query_prefix,
        document_prefix=body.document_prefix,
        air_gapped=body.air_gapped,
    )
    return {
        "ok": result.ok,
        "actualDimensions": result.actual_dimensions,
        "requestedDimensions": result.requested_dimensions,
        "dimensionsMatched": result.dimensions_matched,
        "calibratedCosineFloor": result.calibrated_cosine_floor,
        "relatedSimilarity": result.related_similarity,
        "unrelatedSimilarity": result.unrelated_similarity,
        "latencyMs": result.latency_ms,
        "providerLabel": result.provider_label,
        "message": result.message,
    }


@router.get("/indexes")
async def list_embedding_indexes(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """List tenant embedding indexes persisted in PostgreSQL."""
    st = _state(request)
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.owner_id == user.uid)
                .order_by(EmbeddingIndexRow.created_at.desc())
            )
        ).scalars().all()
        serialized = [
            {
                "id": r.id,
                "modelId": r.model_id,
                "runnerKind": r.runner_kind,
                "dimensions": r.dimensions,
                "cosineFloor": r.cosine_floor,
                "semanticWeight": r.semantic_weight,
                "status": r.status,
                "chunksCollection": r.chunks_collection,
                "sectionsCollection": r.sections_collection,
                "tablesCollection": r.tables_collection,
                "createdAt": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]
        active_row = next((r for r in rows if r.status == "active"), None)
        return {
            "activeIndexId": active_row.id if active_row is not None else st.qdrant_settings.default_index_id,
            "indexes": serialized,
        }


@router.post("/indexes/activate")
async def activate_embedding_index(
    body: ActivateIndexBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Create physical 3-tier Qdrant collections and activate this index strictly for the calling tenant."""
    st = _state(request)
    idx_id = validate_safe_id(body.index_id, "index_id")
    if st.qdrant is None:
        raise HTTPException(status_code=503, detail="Qdrant is not configured.")

    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        existing_pre = await session.get(EmbeddingIndexRow, idx_id)
        if existing_pre is not None and existing_pre.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="Index ID belongs to another tenant.")
        eff_dims = body.dimensions or (existing_pre.dimensions if existing_pre else 768)
        eff_model_id = body.model_id or (existing_pre.model_id if existing_pre else "default")
        eff_runner_kind = body.runner_kind or (existing_pre.runner_kind if existing_pre else "openai_compatible")

    # Never swap shared global aliases per-tenant; bind physical collection names in tenant EmbeddingIndexRow.
    collections = await st.qdrant.ensure_index_collections(
        embedding_index_id=idx_id,
        dimensions=eff_dims,
        bind_active_aliases=False,
    )
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        await session.execute(
            update(EmbeddingIndexRow)
            .where(EmbeddingIndexRow.owner_id == user.uid, EmbeddingIndexRow.id != idx_id)
            .values(status="inactive")
        )
        existing = await session.get(EmbeddingIndexRow, idx_id)
        if existing is None:
            session.add(
                EmbeddingIndexRow(
                    id=idx_id,
                    owner_id=user.uid,
                    model_id=eff_model_id,
                    runner_kind=eff_runner_kind,
                    dimensions=eff_dims,
                    cosine_floor=body.cosine_floor,
                    semantic_weight=body.semantic_weight,
                    status="active",
                    chunks_collection=collections["chunks"],
                    sections_collection=collections["sections"],
                    tables_collection=collections["tables"],
                )
            )
        elif existing.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="Index ID belongs to another tenant.")
        else:
            existing.model_id = eff_model_id
            existing.runner_kind = eff_runner_kind
            existing.dimensions = eff_dims
            existing.cosine_floor = body.cosine_floor
            existing.semantic_weight = body.semantic_weight
            existing.chunks_collection = collections["chunks"]
            existing.sections_collection = collections["sections"]
            existing.tables_collection = collections["tables"]
            existing.status = "active"
        await session.flush()
        all_rows = (
            await session.execute(
                select(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.owner_id == user.uid)
                .order_by(EmbeddingIndexRow.created_at.desc())
            )
        ).scalars().all()
        serialized = [
            {
                "id": r.id,
                "modelId": r.model_id,
                "runnerKind": r.runner_kind,
                "dimensions": r.dimensions,
                "cosineFloor": r.cosine_floor,
                "semanticWeight": r.semantic_weight,
                "status": r.status,
                "chunksCollection": r.chunks_collection,
                "sectionsCollection": r.sections_collection,
                "tablesCollection": r.tables_collection,
                "createdAt": r.created_at.isoformat() if r.created_at else None,
            }
            for r in all_rows
        ]
    return {
        "activated": True,
        "indexId": idx_id,
        "activeIndexId": idx_id,
        "collections": collections,
        "indexes": serialized,
    }
