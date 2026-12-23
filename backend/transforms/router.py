"""File operations: build a new document from existing ones, store it and send it to indexing."""

from __future__ import annotations

import asyncio
import uuid
from dataclasses import dataclass
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field

from access_control.inherited_denials import copy_denials
from access_control.workspace_guard import assert_document_access, require_workspace_read_access
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from blob_store.commit import store_blob
from db.rls import tenant_session
from db.schema import DocumentRow
from ingestion.parse_in_thread import _PDF_LOCK, parse_in_thread
from ingestion.router import _assert_workspace_write_access, _enqueue_or_run, _parser_file_name, prepare_reindex
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from transforms import pdf_files
from transforms.spreadsheet_analysis import analyze
from workspaces.document_view import latest_jobs, serialize_document
from workspaces.policy import folder_ancestors

router = APIRouter(prefix="/transforms", tags=["transforms"])

MAX_TRANSFORM_DOCS = 25
_PERSIAN_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
_SHEET_FORMATS = {"xlsx", "xlsm", "xls", "csv", "tsv"}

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
    # Only pdf-merge takes more than one document.
    document_ids: list[str] = Field(min_length=1, max_length=MAX_TRANSFORM_DOCS)
    output_title: str | None = None
    watermark_text: str = Field(default="محرمانه — استفاده داخلی", max_length=120)
    # Both are needed for pdf-split; pages count from 1 and the last page is included.
    page_start: int | None = None
    page_end: int | None = None


@dataclass(frozen=True)
class _Source:
    id: str
    title: str
    file_name: str
    format: str
    folder_id: str | None
    in_workspace: bool
    raw_text: str
    data: bytes


@dataclass(frozen=True)
class _Output:
    title: str
    format: Literal["pdf", "md"]
    data: bytes
    raw_text: str = ""
    sheets: list[dict[str, Any]] | None = None


async def _read_sources(state: Any, session: Any, body: TransformRequestBody, ws_id: str | None, uid: str) -> list[_Source]:
    role, gate, folders = "owner", None, []
    if ws_id is not None:
        ws, role, gate = await require_workspace_read_access(session, ws_id, uid)
        folders = list(ws.folders or [])
    sources: list[_Source] = []
    for raw_id in body.document_ids:
        doc = await session.get(DocumentRow, validate_safe_id(raw_id, "document_id"))
        if doc is None or doc.is_deleted:
            raise HTTPException(status_code=404, detail="یکی از سندهای انتخاب‌شده یافت نشد.")
        in_workspace = doc.container_type == "workspace"
        if in_workspace:
            if ws_id is None or doc.container_id != ws_id:
                raise HTTPException(status_code=403, detail="سند متعلق به فضای کاری انتخاب‌شده نیست.")
            assert_document_access(role, gate, document_id=doc.id, folder_id=doc.folder_id, folders=folders, write=False)
        elif doc.owner_id != uid:
            raise HTTPException(status_code=403, detail="مجوز دسترسی به این سند را ندارید.")
        driver = state.blob_drivers.get(doc.storage_driver) if doc.storage_key else None
        if doc.storage_key and driver is None:
            raise HTTPException(status_code=503, detail=f"فایل سند «{doc.title}» در دسترس نیست.")
        sources.append(
            _Source(
                id=doc.id,
                title=doc.title,
                file_name=_parser_file_name(doc),
                format=(doc.format or "").lower(),
                folder_id=doc.folder_id,
                in_workspace=in_workspace,
                raw_text=doc.raw_text or "",
                data=await driver.get_bytes(doc.storage_key) if driver else (doc.raw_text or "").encode(),
            )
        )
    return sources


def _with_extension(title: str, extension: str) -> str:
    return title if title.lower().endswith(f".{extension}") else f"{title}.{extension}"


async def _run_pdf(function: Any, *args: Any) -> bytes:
    def locked() -> bytes:
        with _PDF_LOCK:
            return function(*args)

    return await asyncio.to_thread(locked)


async def _build(body: TransformRequestBody, sources: list[_Source]) -> _Output:
    first = sources[0]
    stem = first.title.rsplit(".", 1)[0] if first.title.lower().endswith(f".{first.format}") else first.title
    if body.operation == "pdf-merge":
        data = await _run_pdf(pdf_files.merge, [(s.title, s.data) for s in sources])
        return _Output(f"ادغام {len(sources)} سند".translate(_PERSIAN_DIGITS), "pdf", data)
    if body.operation == "pdf-split":
        if body.page_start is None or body.page_end is None:
            raise pdf_files.TransformError("برای تفکیک، صفحه آغاز و پایان را وارد کنید.")
        data = await _run_pdf(pdf_files.split, first.title, first.data, body.page_start, body.page_end)
        pages = f"صفحه {body.page_start} تا {body.page_end}".translate(_PERSIAN_DIGITS)
        return _Output(f"{stem} — {pages}", "pdf", data)
    if body.operation == "pdf-watermark":
        mark = sanitize_bounded_text(body.watermark_text, 120)
        if not mark:
            raise pdf_files.TransformError("متن مهر را وارد کنید.")
        return _Output(f"{stem} — مهرشده", "pdf", await _run_pdf(pdf_files.watermark, first.title, first.data, mark))
    if body.operation == "pdf-page-numbers":
        return _Output(f"{stem} — شماره‌گذاری‌شده", "pdf", await _run_pdf(pdf_files.number_pages, first.title, first.data))
    if body.operation == "office-to-pdf":
        if first.format == "pdf":
            raise pdf_files.TransformError("این سند از پیش PDF است.")
        content = first.raw_text
        if not content:
            content = (await parse_in_thread(filename=first.file_name, data=first.data, vlm_repair=None)).raw_text
        return _Output(stem, "pdf", await _run_pdf(pdf_files.render_text, content))
    if first.format not in _SHEET_FORMATS:
        raise pdf_files.TransformError("تحلیل جدول فقط برای فایل‌های Excel و CSV است.")
    parsed = await parse_in_thread(filename=first.file_name, data=first.data, vlm_repair=None)
    if not parsed.tables:
        raise pdf_files.TransformError("در این فایل جدولی پیدا نشد.")
    sheets, markdown = analyze(first.title, parsed.tables)
    return _Output(f"تحلیل {stem}", "md", markdown.encode(), raw_text=markdown, sheets=sheets)


async def _save(
    state: Any,
    session: Any,
    output: _Output,
    *,
    sources: list[_Source],
    title: str,
    ws_id: str | None,
    folder_id: str | None,
    uid: str,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Store the file and return the new document with the indexing job to start after the commit."""
    owner_id, folder_path = uid, ""
    if ws_id is not None:
        ws, _, _ = await require_workspace_read_access(session, ws_id, uid)
        owner_id = ws.owner_id
        _, folder_path = folder_ancestors(list(ws.folders or []), folder_id)
    mime_type = "application/pdf" if output.format == "pdf" else "text/markdown"
    blob = await store_blob(session, state.blob_store, owner_id=owner_id, data=output.data, mime_type=mime_type)
    doc = DocumentRow(
        id=f"doc_{uuid.uuid4().hex[:16]}",
        owner_id=owner_id,
        container_type="workspace" if ws_id else "global_library",
        container_id=ws_id or uid,
        folder_id=folder_id,
        folder_path=folder_path,
        title=_with_extension(title, output.format),
        format=output.format,
        size_bytes=blob.byte_size,
        storage_driver=blob.storage_driver,
        storage_key=blob.storage_key,
        content_sha256=blob.content_sha256,
        raw_text=output.raw_text,
        vector_indexing_state="queued",
    )
    session.add(doc)
    await session.flush()
    if ws_id is not None:
        from_here = [(s.id, s.folder_id) for s in sources if s.in_workspace]
        await copy_denials(session, ws, sources=from_here, document_id=doc.id, folder_id=folder_id)
    # Checks write access to the folder, and that a vault workspace allows server indexing.
    job = await prepare_reindex(state, session, doc, uid)
    if output.raw_text:
        # The analysis is text already, so nothing has to be parsed. A PDF is read back, which gives its page numbers.
        job["raw_text_override"] = output.raw_text
    jobs = await latest_jobs(session, [doc.id])
    return serialize_document(doc, jobs.get(doc.id)), job


@router.post("/run", status_code=201)
async def execute_transform(
    body: TransformRequestBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Build one new document. The source files stay as they are."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    if body.operation != "pdf-merge" and len(body.document_ids) != 1:
        raise HTTPException(status_code=400, detail="این عملیات فقط روی یک سند انجام می‌شود؛ یک سند را انتخاب کنید.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None

    async with tenant_session(pool.session_factory, user.uid) as session:
        sources = await _read_sources(st, session, body, ws_id, user.uid)
        # The folder of the sources, so that its limits hold for the output too.
        folders = {s.folder_id if s.in_workspace == (ws_id is not None) else None for s in sources}
        folder_id = folders.pop() if len(folders) == 1 else None
        if ws_id is not None:
            ws, _, _ = await require_workspace_read_access(session, ws_id, user.uid)
            await _assert_workspace_write_access(session, ws, user.uid, folder_id, [])
    try:
        output = await _build(body, sources)
    except pdf_files.TransformError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    title = sanitize_bounded_text(body.output_title, 300) or sanitize_bounded_text(output.title, 300)
    async with tenant_session(pool.session_factory, user.uid) as session:
        document, job = await _save(
            st, session, output, sources=sources, title=title, ws_id=ws_id, folder_id=folder_id, uid=user.uid
        )
    await _enqueue_or_run(st, job)
    return {"operation": body.operation, "document": document, "sheets": output.sheets}
