"""Ingestion endpoints: streaming size-capped uploads (202), download, re-index and retry of failed sections."""

from __future__ import annotations

import asyncio
import json
import logging
import uuid
from typing import Any
from urllib.parse import quote

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import Field
from sqlalchemy import func, or_, select, text

from access_control.workspace_guard import (
    assert_document_access,
    assert_folder_access,
    require_workspace_read_access,
    resolve_workspace_role,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from blob_store.commit import store_blob
from blob_store.protocol import BlobNotFoundError
from db.rls import tenant_session
from db.schema import (
    DocumentRow,
    DocumentSectionRow,
    GlobalLibraryRow,
    IngestionJobRow,
    WorkspaceRow,
)
from global_library.library_row import load_global_library
from ingestion.failed_jobs import record_job_failure
from ingestion.pipeline import run_seven_stage_ingestion
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from settings_store.model_resolution import load_active_index, resolve_model_config
from workspaces.document_trash import set_older_superseded
from workspaces.document_view import serialize_document
from workspaces.policy import (
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    folder_ancestors,
    resolve_effective_folder_policy,
)

router = APIRouter(prefix="/ingestion", tags=["ingestion"])

MAX_UPLOAD_BYTES = 50 * 1024 * 1024
_READ_CHUNK_BYTES = 64 * 1024
_JOBS_IN_PROCESS = 2  # without Redis the jobs share the API's own process

logger = logging.getLogger(__name__)


class TextIngestBody(ApiModel):
    workspace_id: str | None = None
    is_global: bool = False
    folder_id: str | None = None
    title: str = Field(min_length=1)
    format: str = Field(default="txt", max_length=32)
    raw_text: str
    # Shown as a link, so nothing but a web address may be stored.
    source_url: str | None = Field(default=None, max_length=2048, pattern=r"^https?://")
    supersedes_doc_id: str | None = None
    domain_key: str | None = None
    subject_ref: str | None = None
    custom_tags: list[str] = []
    rag_config: dict[str, Any] = {}
    air_gapped: bool | None = None
    is_redacted_for_server: bool = False


class RetrySectionsBody(ApiModel):
    section_ids: list[str] | None = None


def _state(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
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
            raise HTTPException(status_code=413, detail="حجم فایل بیشتر از ۵۰ مگابایت است.")
    if not buf:
        raise HTTPException(status_code=400, detail="فایل خالی است.")
    return bytes(buf)


def form_flag(*values: str | None) -> bool | None:
    """Read a yes/no form field sent under either name; None when it was not sent.

    Declaring the field as bool does not work: FastAPI reads a missing one as False.
    """
    sent = next((v.strip().lower() for v in values if v and v.strip()), None)
    return None if sent is None else sent in {"true", "1", "yes", "on"}


def _parse_rag_config_json(raw: str) -> dict[str, Any]:
    cleaned = raw.strip()
    if not cleaned:
        return {}
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail="تنظیمات مدل معتبر نیست.") from exc
    if not isinstance(parsed, dict):
        raise HTTPException(status_code=400, detail="تنظیمات مدل معتبر نیست.")
    return parsed


async def _resolve_active_index(
    session: Any,
    owner_id: str,
    default_index_id: str,
) -> tuple[str, dict[str, str]]:
    """Resolve the active embedding index and physical 3-tier collections for a tenant without global alias races."""
    # Until this transaction ends, a finished index rebuild cannot switch: it must first see the new job.
    await session.execute(text("SELECT pg_advisory_xact_lock_shared(hashtext(:key))"), {"key": f"index:{owner_id}"})
    row = await load_active_index(session, owner_id)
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


def _parser_file_name(doc: DocumentRow) -> str:
    """Return the title with its extension: parsers choose by it, and a rename may have dropped it."""
    suffix = f".{doc.format.lower()}"
    return doc.title if not doc.storage_key or doc.title.lower().endswith(suffix) else f"{doc.title}{suffix}"


async def _replace_older_version(session: Any, doc: DocumentRow, caller_uid: str) -> None:
    """Take the document that `doc` supersedes out of answers, if the caller may change that one."""
    if not doc.supersedes_doc_id:
        return
    older = await session.get(DocumentRow, doc.supersedes_doc_id)
    if older is None or (older.container_type, older.container_id) != (doc.container_type, doc.container_id):
        raise HTTPException(status_code=404, detail="سندی که باید جایگزین شود یافت نشد.")
    if older.container_type == "workspace":
        ws = await session.get(WorkspaceRow, older.container_id)
        folders = list(ws.folders or [])
        await _assert_workspace_write_access(session, ws, caller_uid, older.folder_id, [], document_id=older.id)
    else:
        folders = list((await load_global_library(session, caller_uid)).folders or [])
    decision = evaluate_folder_mutation_policy(folders=folders, folder_id=older.folder_id, action="edit")
    if not decision.allowed and decision.code != "FOLDER_NOT_FOUND":
        raise HTTPException(status_code=decision.status, detail=decision.reason)
    if older.is_superseded:
        raise HTTPException(status_code=409, detail="این سند پیش‌تر با نسخه دیگری جایگزین شده است.")
    await set_older_superseded(session, doc, True)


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
            detail="برای تغییر این فضای کاری، نقش ویرایشگر یا مالک لازم است.",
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
    job_id = kwargs["job_id"]
    arq_pool = getattr(state, "arq_pool", None)
    if arq_pool is not None:
        # The worker has its own service handles, and it reads the text from the database, not from Redis.
        left_out = {"session_factory", "blob_drivers", "qdrant", "redis_client", "raw_text_override"}
        payload = {k: v for k, v in kwargs.items() if k not in left_out}
        payload["use_stored_text"] = kwargs["raw_text_override"] is not None
        try:
            await arq_pool.enqueue_job("run_ingestion_job", payload, _job_id=job_id)
        except Exception as exc:
            logger.warning("Job %s could not be queued: %s", job_id, type(exc).__name__)
            message = "صف پردازش در دسترس نیست. کمی بعد این سند را دوباره نمایه‌سازی کنید."
            await record_job_failure(kwargs["session_factory"], kwargs["owner_id"], job_id, message)
            raise HTTPException(status_code=503, detail=message) from exc
        return

    if not hasattr(state, "ingestion_tasks"):
        state.ingestion_tasks = {}  # the loop keeps only weak references, so a running job could vanish
        state.ingestion_slots = asyncio.Semaphore(_JOBS_IN_PROCESS)

    async def _run() -> None:
        async with state.ingestion_slots:
            try:
                await run_seven_stage_ingestion(**kwargs)
            except Exception as exc:
                logger.warning("Ingestion job %s failed: %s", job_id, type(exc).__name__)

    task = asyncio.create_task(_run())
    state.ingestion_tasks[job_id] = task
    task.add_done_callback(lambda _: state.ingestion_tasks.pop(job_id, None))


async def stop_jobs_here(state: Any) -> None:
    """End the jobs of this process before its connections close. The sweep of stale jobs marks them as lost."""
    jobs = list(getattr(state, "ingestion_tasks", {}).values())
    for task in jobs:
        task.cancel()
    await asyncio.gather(*jobs, return_exceptions=True)


async def start_jobs(state: Any, jobs: list[dict[str, Any]]) -> None:
    """Start jobs that a finished change needs. One that cannot be queued is recorded as failed."""
    for job in jobs:
        try:
            await _enqueue_or_run(state, job)
        except HTTPException:
            continue


@router.post("/upload", status_code=202)
async def upload_binary_document(
    request: Request,
    file: UploadFile = File(...),
    workspace_id: str | None = Form(default=None),
    workspaceId: str | None = Form(default=None),
    is_global: str | None = Form(default=None),
    isGlobal: str | None = Form(default=None),
    folder_id: str | None = Form(default=None),
    folderId: str | None = Form(default=None),
    supersedes_doc_id: str | None = Form(default=None),
    supersedesDocId: str | None = Form(default=None),
    air_gapped: str | None = Form(default=None),
    airGapped: str | None = Form(default=None),
    is_redacted_for_server: str | None = Form(default=None),
    isRedactedForServer: str | None = Form(default=None),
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
    eff_is_global = bool(form_flag(is_global, isGlobal))
    eff_folder_id = folder_id or folderId or None
    eff_supersedes = supersedes_doc_id or supersedesDocId or None
    eff_air_gapped_in = form_flag(air_gapped, airGapped)
    eff_redacted = bool(form_flag(is_redacted_for_server, isRedactedForServer))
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
    effective_owner_id = user.uid
    ws: WorkspaceRow | None = None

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
                raise HTTPException(status_code=404, detail="فضای کاری پیدا نشد.")
            if ws.vault_enabled and not ws.vault_server_indexing_opt_in:
                raise HTTPException(
                    status_code=403,
                    detail="نمایه‌سازی روی سرور برای این خزانه خاموش است.",
                )
            folders = list(ws.folders or [])
            ancestors, fpath = folder_ancestors(folders, eff_folder_id)
            await _assert_workspace_write_access(session, ws, user.uid, eff_folder_id, ancestors)
            effective_owner_id = ws.owner_id
            if not eff_domain_key and ws.domain_key:
                eff_domain_key = ws.domain_key

        parsed_cfg, effective_air_gapped = await resolve_model_config(
            session,
            owner_id=effective_owner_id,
            workspace=ws,
            request_rag_config=parsed_cfg,
            request_air_gapped=eff_air_gapped_in,
        )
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

        blob_meta = await store_blob(
            session,
            st.blob_store,
            owner_id=effective_owner_id,
            data=data,
            mime_type=file.content_type or "application/octet-stream",
        )

        doc_id = f"doc_{uuid.uuid4().hex[:16]}"
        job_id = f"job_{uuid.uuid4().hex[:16]}"
        validated_supersedes = (
            validate_safe_id(eff_supersedes, "supersedes_doc_id") if eff_supersedes else None
        )
        new_doc = DocumentRow(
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
        session.add(new_doc)
        await session.flush()  # parents first: the models declare no relationship() to order the inserts
        await _replace_older_version(session, new_doc, user.uid)

        job = IngestionJobRow(
            id=job_id,
            owner_id=effective_owner_id,
            document_id=doc_id,
            stage="blob_committed",
            progress_pct=10,
            status="queued",
        )
        session.add(job)
        await session.flush()
        view = serialize_document(new_doc, job)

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
        "document": view,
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
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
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
        title = _parser_file_name(doc) if doc.storage_key else f"{doc.title}.md"
        raw_text = doc.raw_text

    safe_name = quote(title, safe="")
    headers = {
        "Content-Disposition": f"attachment; filename*=UTF-8''{safe_name}",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
    }

    if storage_key and storage_driver:
        driver = st.blob_drivers.get(storage_driver)
        if driver is None:
            raise HTTPException(status_code=503, detail="محل ذخیرهٔ فایل‌ها در دسترس نیست.")
        stream = driver.get_stream(storage_key)
        try:
            # Once the headers are out, a missing file could only cut the download short.
            first = await anext(stream, b"")
        except BlobNotFoundError as exc:
            raise HTTPException(status_code=404, detail="فایل اصلی این سند در مخزن فایل‌ها پیدا نشد.") from exc

        async def _file_iter():
            yield first
            async for chunk in stream:
                yield chunk

        return StreamingResponse(
            _file_iter(),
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
    effective_owner_id = user.uid
    ws: WorkspaceRow | None = None
    clean_title = sanitize_bounded_text(body.title, 300)
    if not body.raw_text.strip():
        raise HTTPException(status_code=400, detail="متن سند نمی‌تواند خالی باشد.")
    raw_size = len(body.raw_text.encode("utf-8"))
    if raw_size > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="حجم متن بیشتر از ۵۰ مگابایت است.")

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
                raise HTTPException(status_code=404, detail="فضای کاری پیدا نشد.")
            if ws.vault_enabled and not ws.vault_server_indexing_opt_in:
                raise HTTPException(status_code=403, detail="نمایه‌سازی روی سرور برای این خزانه خاموش است.")
            folders = list(ws.folders or [])
            ancestors, fpath = folder_ancestors(folders, body.folder_id)
            await _assert_workspace_write_access(session, ws, user.uid, body.folder_id, ancestors)
            effective_owner_id = ws.owner_id
            if not body.domain_key and ws.domain_key:
                body.domain_key = ws.domain_key

        effective_cfg, effective_air_gapped = await resolve_model_config(
            session,
            owner_id=effective_owner_id,
            workspace=ws,
            request_rag_config=body.rag_config,
            request_air_gapped=body.air_gapped,
        )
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
        new_doc = DocumentRow(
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
            source_url=body.source_url,
            supersedes_doc_id=validated_supersedes,
            default_shared_to_workspaces=effective_shared,
            is_redacted_for_server=body.is_redacted_for_server,
            domain_key=(body.domain_key or "").strip().lower() or None,
            subject_ref=clean_subject_ref,
            custom_tags=clean_custom_tags,
            vector_indexing_state="queued",
        )
        session.add(new_doc)
        await session.flush()  # parents first: the models declare no relationship() to order the inserts
        await _replace_older_version(session, new_doc, user.uid)

        job = IngestionJobRow(
            id=job_id,
            owner_id=effective_owner_id,
            document_id=doc_id,
            stage="blob_committed",
            progress_pct=10,
            status="queued",
        )
        session.add(job)
        await session.flush()
        view = serialize_document(new_doc, job)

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
        "document": view,
    }


def _job_view(job: IngestionJobRow) -> dict[str, Any]:
    return {
        "jobId": job.id,
        "documentId": job.document_id,
        "stage": job.stage,
        "progressPct": job.progress_pct,
        "status": job.status,
        "failedSectionIds": job.failed_section_ids,
        "error": job.error_message,
        # What the job could not do although it finished.
        "failedVlmPages": (job.checkpoint_json or {}).get("failedVlmPages") or [],
        "denseEmbeddingError": (job.checkpoint_json or {}).get("denseEmbeddingError"),
        "vectorSyncPending": bool((job.checkpoint_json or {}).get("vectorSyncPending")),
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
            raise HTTPException(status_code=404, detail="کار پردازش پیدا نشد.")
        return _job_view(job)


@router.post("/documents/{document_id}/reindex", status_code=202)
async def reindex_document(
    document_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Parse and index a document again: from its stored file, or from its text when it has no file."""
    st = _state(request)
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None:
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
        job = await prepare_reindex(st, session, doc, user.uid)
    await _enqueue_or_run(st, job)
    return {"jobId": job["job_id"], "documentId": doc_id, "status": "queued"}


async def prepare_reindex(st: Any, session: Any, doc: DocumentRow, caller_uid: str) -> dict[str, Any]:
    """Check the caller's rights, record a job, and return the job to start after the commit."""
    if doc.is_deleted:
        # The pipeline marks every point as live, which would bring a trashed document back into answers.
        raise HTTPException(status_code=409, detail="این سند در سطل بازیافت است؛ ابتدا آن را بازیابی کنید.")
    if doc.container_type == "workspace":
        ws = await session.get(WorkspaceRow, doc.container_id)
        if ws is None:
            raise HTTPException(status_code=404, detail="فضای کاری پیدا نشد.")
        await _assert_workspace_write_access(session, ws, caller_uid, doc.folder_id, [], document_id=doc.id)
        if ws.vault_enabled and not ws.vault_server_indexing_opt_in:
            raise HTTPException(status_code=403, detail="نمایه‌سازی روی سرور برای این خزانه خاموش است.")
        folders = list(ws.folders or [])
    else:
        ws = None
        if doc.owner_id != caller_uid:
            raise HTTPException(status_code=403, detail="فقط مالک سند می‌تواند آن را دوباره نمایه کند.")
        folders = list((await load_global_library(session, caller_uid)).folders or [])
    rag_config, air_gapped = await resolve_model_config(session, owner_id=doc.owner_id, workspace=ws)
    ancestors, fpath = folder_ancestors(folders, doc.folder_id)
    embedding_index_id, target_collections = await _resolve_active_index(
        session, doc.owner_id, st.qdrant_settings.default_index_id
    )

    # The old rows stay until the job replaces them, so a job that fails leaves the document searchable.
    doc.vector_indexing_state = "queued"
    job_id = f"job_{uuid.uuid4().hex[:16]}"
    session.add(IngestionJobRow(id=job_id, owner_id=doc.owner_id, document_id=doc.id, status="queued"))
    await session.flush()
    return {
        "job_id": job_id,
        "owner_id": doc.owner_id,
        "document_id": doc.id,
        "container_type": doc.container_type,
        "container_id": doc.container_id,
        "folder_id": doc.folder_id,
        "folder_ancestor_ids": ancestors,
        "folder_path": fpath,
        "filename": _parser_file_name(doc),
        "storage_driver": doc.storage_driver,
        "storage_key": doc.storage_key,
        "raw_text_override": None if doc.storage_key else doc.raw_text,
        "rag_config": rag_config,
        "air_gapped": air_gapped,
        "is_redacted_for_server": doc.is_redacted_for_server,
        "embedding_index_id": embedding_index_id,
        "target_collections": target_collections,
        "purge_existing_vectors": True,
        "session_factory": st.db_pool.session_factory,
        "blob_drivers": st.blob_drivers,
        "qdrant": st.qdrant,
        "redis_client": st.redis_client,
    }


async def prepare_reindex_all(
    st: Any, session: Any, owner_id: str, *, workspace_id: str | None = None
) -> list[dict[str, Any]]:
    """Record a job for every live document of an owner, or of one of their workspaces."""
    stmt = select(DocumentRow).where(
        DocumentRow.owner_id == owner_id,
        DocumentRow.is_deleted.is_(False),
        or_(DocumentRow.storage_key.is_not(None), DocumentRow.raw_text != ""),
    )
    if workspace_id is not None:
        stmt = stmt.where(DocumentRow.container_type == "workspace", DocumentRow.container_id == workspace_id)
    jobs = []
    for doc in (await session.execute(stmt.order_by(DocumentRow.created_at))).scalars().all():
        try:
            jobs.append(await prepare_reindex(st, session, doc, owner_id))
        except HTTPException as exc:
            if exc.status_code != 403:  # a vault that is closed to the server stays out of the index
                raise
    return jobs


@router.post("/documents/{document_id}/retry-sections", status_code=202)
async def retry_failed_sections(
    document_id: str,
    body: RetrySectionsBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Index a document again, asking the model only about its failed sections."""
    st = _state(request)
    doc_id = validate_safe_id(document_id, "document_id")
    async with tenant_session(st.db_pool.session_factory, user.uid) as session:
        doc = await session.get(DocumentRow, doc_id)
        if doc is None:
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
        job = await prepare_reindex(st, session, doc, user.uid)
        stmt = select(DocumentSectionRow.id).where(DocumentSectionRow.document_id == doc_id)
        if body.section_ids:
            stmt = stmt.where(DocumentSectionRow.id.in_(body.section_ids))
        else:
            stmt = stmt.where(DocumentSectionRow.extraction_status == "failed")
        section_ids = list((await session.execute(stmt)).scalars())
        if not section_ids:
            raise HTTPException(status_code=409, detail="این سند بخش ناموفقی ندارد.")
    await _enqueue_or_run(st, {**job, "retry_section_ids": section_ids})
    return {"jobId": job["job_id"], "documentId": doc_id, "status": "queued", "retriedSectionIds": section_ids}
