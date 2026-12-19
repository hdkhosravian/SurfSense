"""Document transformation endpoints powered by PyMuPDF and Polars, saving outputs to BlobStore and queuing indexing."""

from __future__ import annotations

import asyncio
import os
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import text

from access_control.workspace_guard import (
    assert_document_access,
    require_workspace_read_access,
    require_workspace_write_context,
)
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import DocumentRow, IngestionJobRow, WorkspaceRow
from ingestion.pipeline import run_seven_stage_ingestion
from ingestion.router import _resolve_active_index
from rag_core.binary_parser import parse_binary_document
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

router = APIRouter(prefix="/transforms", tags=["transforms"])

MAX_TRANSFORM_DOCS = 25

_UNICODE_FONT_CANDIDATES = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
)

TransformOperation = Literal[
    "pdf-merge",
    "pdf-split",
    "pdf-watermark",
    "pdf-page-numbers",
    "office-to-pdf",
    "spreadsheet-analysis",
]


class TransformRequestBody(ApiModel):
    operation: TransformOperation
    workspace_id: str | None = None
    document_ids: list[str]
    output_title: str | None = None
    watermark_text: str = "CONFIDENTIAL — LENZ RESEARCH"
    page_start: int = 1
    page_end: int | None = None


def _find_unicode_font() -> str | None:
    """Return an installed Unicode/Persian-capable TrueType font path when available."""
    for path in _UNICODE_FONT_CANDIDATES:
        if os.path.isfile(path):
            return path
    return None


async def _load_doc_bytes(state: Any, doc: DocumentRow) -> bytes:
    if doc.storage_key and doc.storage_driver:
        driver = state.blob_drivers.get(doc.storage_driver)
        if driver is not None:
            return await driver.get_bytes(doc.storage_key)
    return doc.raw_text.encode("utf-8")


def _open_pdf_checked(raw: bytes, doc_title: str) -> Any:
    import fitz

    if not raw or not raw.lstrip()[:5].startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail=f"سند «{doc_title}» یک فایل PDF معتبر نیست.",
        )
    try:
        return fitz.open(stream=raw, filetype="pdf")
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"باز کردن فایل PDF «{doc_title}» ناموفق بود: {str(exc)[:160]}",
        ) from exc


async def _enqueue_transform_ingestion(state: Any, payload: dict[str, Any]) -> None:
    arq_pool = getattr(state, "arq_pool", None)
    if arq_pool is not None:
        serializable = {
            k: v
            for k, v in payload.items()
            if k not in {"session_factory", "blob_drivers", "qdrant", "redis_client"}
        }
        await arq_pool.enqueue_job("run_ingestion_job", serializable)
    else:
        asyncio.create_task(run_seven_stage_ingestion(**payload))


async def _save_output_document(
    *,
    state: Any,
    session: Any,
    owner_id: str,
    workspace_id: str | None,
    title: str,
    fmt: str,
    mime_type: str,
    data: bytes,
    raw_text: str = "",
) -> tuple[dict[str, Any], dict[str, Any]]:
    blob_meta = await state.blob_store.put_bytes(
        owner_id=owner_id,
        data=data,
        mime_type=mime_type,
    )
    await session.execute(
        text("SELECT pg_advisory_xact_lock(hashtext('blob:' || :key))"),
        {"key": blob_meta.storage_key},
    )
    await session.execute(
        text(
            """
            INSERT INTO storage_blobs (storage_key, owner_id, storage_driver, content_sha256, byte_size, mime_type, status, orphaned_at)
            VALUES (:key, :owner, :driver, :sha, :size, :mime, 'active', NULL)
            ON CONFLICT (storage_key) DO UPDATE SET status = 'active', orphaned_at = NULL
            """
        ),
        {
            "key": blob_meta.storage_key,
            "owner": owner_id,
            "driver": blob_meta.storage_driver,
            "sha": blob_meta.content_sha256,
            "size": blob_meta.byte_size,
            "mime": blob_meta.mime_type,
        },
    )
    doc_id = f"doc_{uuid.uuid4().hex[:16]}"
    job_id = f"job_{uuid.uuid4().hex[:16]}"
    container_type = "workspace" if workspace_id else "global_library"
    container_id = workspace_id or owner_id
    clean_title = sanitize_bounded_text(title, 300)

    ws_rag_config: dict[str, Any] = {}
    ws_air_gapped = True
    if workspace_id:
        ws = await session.get(WorkspaceRow, workspace_id)
        if ws is not None:
            ws_rag_config = dict(ws.rag_config or {})
            ws_air_gapped = ws.air_gapped

    embedding_index_id, target_collections = await _resolve_active_index(
        session, owner_id, state.qdrant_settings.default_index_id
    )

    session.add(
        DocumentRow(
            id=doc_id,
            owner_id=owner_id,
            container_type=container_type,
            container_id=container_id,
            title=clean_title,
            format=fmt,
            size_bytes=blob_meta.byte_size,
            storage_driver=blob_meta.storage_driver,
            storage_key=blob_meta.storage_key,
            content_sha256=blob_meta.content_sha256,
            raw_text=raw_text,
            vector_indexing_state="queued",
        )
    )
    session.add(
        IngestionJobRow(
            id=job_id,
            owner_id=owner_id,
            document_id=doc_id,
            stage="blob_committed",
            progress_pct=10,
            status="queued",
        )
    )

    job_kwargs = {
        "job_id": job_id,
        "owner_id": owner_id,
        "document_id": doc_id,
        "container_type": container_type,
        "container_id": container_id,
        "folder_id": None,
        "folder_ancestor_ids": [],
        "folder_path": "",
        "filename": clean_title,
        "storage_driver": blob_meta.storage_driver,
        "storage_key": blob_meta.storage_key,
        "raw_text_override": raw_text or None,
        "rag_config": ws_rag_config,
        "air_gapped": ws_air_gapped,
        "is_redacted_for_server": False,
        "embedding_index_id": embedding_index_id,
        "target_collections": target_collections,
        "purge_existing_vectors": False,
        "session_factory": state.db_pool.session_factory,
        "blob_drivers": state.blob_drivers,
        "qdrant": state.qdrant,
        "redis_client": state.redis_client,
    }
    output_meta = {
        "id": doc_id,
        "documentId": doc_id,
        "jobId": job_id,
        "title": clean_title,
        "format": fmt,
        "sizeBytes": blob_meta.byte_size,
        "storageKey": blob_meta.storage_key,
        "vectorIndexingState": "queued",
        "status": "queued",
    }
    return output_meta, job_kwargs


@router.post("/execute")
@router.post("/run", status_code=201)
async def execute_transform(
    body: TransformRequestBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Run real PyMuPDF or Polars document transforms, persist output to BlobStore, and enqueue vector indexing."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    if not body.document_ids or len(body.document_ids) > MAX_TRANSFORM_DOCS:
        raise HTTPException(
            status_code=400,
            detail=f"Provide between 1 and {MAX_TRANSFORM_DOCS} document_ids.",
        )

    clean_ids = [validate_safe_id(d, "document_id") for d in body.document_ids]
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    pending_job: dict[str, Any] | None = None
    response_payload: dict[str, Any] = {}

    async with tenant_session(pool.session_factory, user.uid) as session:
        effective_owner_id = user.uid
        ws_role = "owner"
        ws_gate: Any = None
        ws_folders: list[dict[str, Any]] = []
        if ws_id is not None:
            if body.operation == "spreadsheet-analysis":
                ws, ws_role, ws_gate = await require_workspace_read_access(session, ws_id, user.uid)
            else:
                ws, ws_role, ws_gate = await require_workspace_write_context(
                    session, ws_id, user.uid, require_vault_indexable=True
                )
            effective_owner_id = ws.owner_id
            ws_folders = list(ws.folders or [])

        docs: list[DocumentRow] = []
        for did in clean_ids:
            doc = await session.get(DocumentRow, did)
            if doc is None or doc.is_deleted:
                raise HTTPException(status_code=404, detail=f"Document {did} not found.")
            if doc.container_type == "workspace":
                if ws_id is not None and doc.container_id != ws_id:
                    raise HTTPException(status_code=403, detail="سند متعلق به فضای کاری انتخاب‌شده نیست.")
                doc_ws, doc_role, doc_gate = (
                    (None, ws_role, ws_gate)
                    if ws_id is not None
                    else await require_workspace_read_access(session, doc.container_id, user.uid)
                )
                doc_folders = ws_folders if ws_id is not None else list(doc_ws.folders or [])
                assert_document_access(
                    doc_role,
                    doc_gate,
                    document_id=doc.id,
                    folder_id=doc.folder_id,
                    folders=doc_folders,
                    write=False,
                )
            elif doc.owner_id != user.uid:
                raise HTTPException(status_code=403, detail="مجوز دسترسی به این سند را ندارید.")
            docs.append(doc)

        if body.operation == "spreadsheet-analysis":
            raw = await _load_doc_bytes(st, docs[0])
            parsed = await parse_binary_document(filename=docs[0].title, data=raw, vlm_repair=None)
            analysis_summary = [
                {
                    "sheetName": tbl.sheet_name,
                    "headers": tbl.headers,
                    "rowCount": len(tbl.rows),
                    "sampleRows": tbl.rows[:10],
                }
                for tbl in parsed.tables
            ]
            md_text = parsed.raw_text[:20000]
            saved_out: dict[str, Any] = {
                "id": docs[0].id,
                "documentId": docs[0].id,
                "title": body.output_title or f"تحلیل جدول — {docs[0].title}",
                "format": "md",
                "rawText": md_text,
            }
            return {
                "operation": body.operation,
                "documentId": docs[0].id,
                "sheets": analysis_summary,
                "markdown": md_text,
                "output": saved_out,
                "document": saved_out,
            }

        import fitz

        unicode_font = _find_unicode_font()

        if body.operation == "pdf-merge":
            merged = fitz.open()
            try:
                for doc in docs:
                    raw = await _load_doc_bytes(st, doc)
                    src = _open_pdf_checked(raw, doc.title)
                    try:
                        merged.insert_pdf(src)
                    finally:
                        src.close()
                out_bytes = merged.tobytes(deflate=True)
            finally:
                merged.close()
            saved, pending_job = await _save_output_document(
                state=st,
                session=session,
                owner_id=effective_owner_id,
                workspace_id=ws_id,
                title=body.output_title or f"merged_{len(docs)}_files.pdf",
                fmt="pdf",
                mime_type="application/pdf",
                data=out_bytes,
            )
            response_payload = {"operation": body.operation, "output": saved, "document": saved}

        elif body.operation == "pdf-split":
            raw = await _load_doc_bytes(st, docs[0])
            src = _open_pdf_checked(raw, docs[0].title)
            try:
                start_idx = max(0, body.page_start - 1)
                end_idx = min(len(src) - 1, (body.page_end or len(src)) - 1)
                if start_idx > end_idx:
                    raise HTTPException(status_code=400, detail="Invalid page range for split.")
                out_doc = fitz.open()
                try:
                    out_doc.insert_pdf(src, from_page=start_idx, to_page=end_idx)
                    out_bytes = out_doc.tobytes(deflate=True)
                finally:
                    out_doc.close()
            finally:
                src.close()
            saved, pending_job = await _save_output_document(
                state=st,
                session=session,
                owner_id=effective_owner_id,
                workspace_id=ws_id,
                title=body.output_title or f"{docs[0].title}_p{start_idx + 1}-{end_idx + 1}.pdf",
                fmt="pdf",
                mime_type="application/pdf",
                data=out_bytes,
            )
            response_payload = {"operation": body.operation, "output": saved, "document": saved}

        elif body.operation in {"pdf-watermark", "pdf-page-numbers"}:
            raw = await _load_doc_bytes(st, docs[0])
            pdf = _open_pdf_checked(raw, docs[0].title)
            try:
                wm = sanitize_bounded_text(body.watermark_text, 120)
                font_kwargs: dict[str, Any] = {}
                if unicode_font:
                    font_kwargs = {"fontname": "lenzuni", "fontfile": unicode_font}
                for idx, page in enumerate(pdf, start=1):
                    rect = page.rect
                    if body.operation == "pdf-watermark":
                        page.insert_text(
                            fitz.Point(rect.width * 0.18, rect.height * 0.5),
                            wm,
                            fontsize=28,
                            color=(0.72, 0.72, 0.72),
                            overlay=True,
                            **font_kwargs,
                        )
                    else:
                        page.insert_text(
                            fitz.Point(rect.width * 0.48, rect.height - 24),
                            f"{idx} / {len(pdf)}",
                            fontsize=10,
                            color=(0.35, 0.35, 0.35),
                            overlay=True,
                            **font_kwargs,
                        )
                out_bytes = pdf.tobytes(deflate=True)
            finally:
                pdf.close()
            suffix = "watermarked" if body.operation == "pdf-watermark" else "numbered"
            saved, pending_job = await _save_output_document(
                state=st,
                session=session,
                owner_id=effective_owner_id,
                workspace_id=ws_id,
                title=body.output_title or f"{docs[0].title}_{suffix}.pdf",
                fmt="pdf",
                mime_type="application/pdf",
                data=out_bytes,
            )
            response_payload = {"operation": body.operation, "output": saved, "document": saved}

        else:
            # office-to-pdf: render extracted text/tables cleanly into a PDF with Unicode font support.
            text_body = docs[0].raw_text
            if not text_body and docs[0].format in {"docx", "xlsx", "xls", "csv"}:
                raw = await _load_doc_bytes(st, docs[0])
                parsed = await parse_binary_document(filename=docs[0].title, data=raw, vlm_repair=None)
                text_body = parsed.raw_text

            pdf = fitz.open()
            try:
                font_kwargs = {"fontname": "lenzuni", "fontfile": unicode_font} if unicode_font else {}
                lines = (text_body or docs[0].title).splitlines()
                chunk_size = 42
                for i in range(0, max(1, len(lines)), chunk_size):
                    page = pdf.new_page()
                    block = "\n".join(lines[i : i + chunk_size])
                    page.insert_textbox(
                        fitz.Rect(42, 48, 550, 790),
                        block,
                        fontsize=10.5,
                        **font_kwargs,
                    )
                out_bytes = pdf.tobytes(deflate=True)
            finally:
                pdf.close()
            saved, pending_job = await _save_output_document(
                state=st,
                session=session,
                owner_id=effective_owner_id,
                workspace_id=ws_id,
                title=body.output_title or f"{docs[0].title}.pdf",
                fmt="pdf",
                mime_type="application/pdf",
                data=out_bytes,
                raw_text=text_body,
            )
            response_payload = {"operation": body.operation, "output": saved, "document": saved}

    if pending_job is not None:
        await _enqueue_transform_ingestion(st, pending_job)
    return response_payload
