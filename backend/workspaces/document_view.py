"""The one JSON shape of a document, shared by workspaces, the global library and ingestion."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select

from db.schema import (
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    ExtractedFactRow,
    ExtractedTableRow,
    IngestionJobRow,
)
from workspaces.policy import canonical_format

_SEARCHABLE_STATES = {"indexed", "lexical_only", "redacted_indexed"}


def document_status(vector_state: str, job: Any | None) -> tuple[str, int, str | None]:
    """Return (status, progress percent, failure reason) from the index state and the newest job."""
    if vector_state in _SEARCHABLE_STATES:
        return "ready", 100, None
    if job is not None and job.status == "failed":
        return "failed", 0, job.error_message or "پردازش سند روی سرور ناموفق بود."
    if job is None or job.status == "ready":
        return "failed", 0, "این سند هنوز نمایه نشده است؛ دوباره نمایه‌سازی کنید."
    return "indexing", int(job.progress_pct or 0), None


async def latest_jobs(session: Any, document_ids: list[str]) -> dict[str, Any]:
    """Return the newest ingestion job of each document."""
    if not document_ids:
        return {}
    rows = (
        await session.execute(
            select(IngestionJobRow)
            .where(IngestionJobRow.document_id.in_(document_ids))
            .distinct(IngestionJobRow.document_id)
            .order_by(IngestionJobRow.document_id, IngestionJobRow.created_at.desc())
        )
    ).scalars().all()
    return {job.document_id: job for job in rows}


def serialize_document(doc: DocumentRow, job: Any | None) -> dict[str, Any]:
    """Return a list item: everything but the text, sections, chunks, tables and facts."""
    meta = doc.metadata_json or {}
    triage = doc.triage_report or {}
    status, progress, error = document_status(doc.vector_indexing_state, job)
    return {
        "id": doc.id,
        "title": doc.title,
        "format": canonical_format(doc.format),
        "sizeBytes": doc.size_bytes,
        "folderId": doc.folder_id,
        "folderPath": doc.folder_path,
        "summary": doc.summary,
        "status": status,
        "progressPercent": progress,
        "errorReason": error,
        "vectorIndexingState": doc.vector_indexing_state,
        "isDeleted": doc.is_deleted,
        "deletedAt": doc.deleted_at.isoformat() if doc.is_deleted and doc.deleted_at else None,
        "originalFolderId": doc.original_folder_id,
        "originalFolderPath": doc.original_folder_path,
        "preventDelete": doc.prevent_delete,
        "sourceUrl": doc.source_url,
        "contentSha256": doc.content_sha256,
        "isSuperseded": doc.is_superseded,
        "supersedesDocId": doc.supersedes_doc_id,
        "supersededByDocId": doc.superseded_by_doc_id,
        "defaultSharedToWorkspaces": doc.default_shared_to_workspaces,
        "isRedactedForServer": doc.is_redacted_for_server,
        "domainKey": doc.domain_key,
        "subjectRef": doc.subject_ref,
        "customTags": doc.custom_tags or [],
        "sectionCount": meta.get("sectionCount"),
        "chunkCount": meta.get("chunkCount") or 0,
        "tableCount": meta.get("tableCount") or 0,
        "entityCount": len(meta["entityNames"]) if "entityNames" in meta else None,
        "glossaryCount": len(meta["definedTermNames"]) if "definedTermNames" in meta else None,
        "documentCategory": meta.get("documentCategory"),
        "domains": meta.get("domains") or [],
        "detectedGenres": meta.get("detectedGenres") or [],
        "isoDate": meta.get("isoDate"),
        "fiscalPeriod": meta.get("fiscalPeriod"),
        "triageScore": triage.get("overallScore"),
        "bidiWarning": bool(triage.get("bidiWarning")),
        "createdAt": doc.created_at.isoformat() if doc.created_at else None,
        "updatedAt": doc.updated_at.isoformat() if doc.updated_at else None,
        "chunks": [],
    }


async def serialize_documents(session: Any, docs: list[DocumentRow]) -> list[dict[str, Any]]:
    jobs = await latest_jobs(session, [d.id for d in docs])
    return [serialize_document(d, jobs.get(d.id)) for d in docs]


def _page_label(start: int, end: int) -> str:
    return f"صفحه {start}" if start == end else f"صفحه {start} تا {end}"


def _section_source(schema: dict[str, Any], status: str) -> str:
    return "llm" if status == "ready" and schema.get("extractionSource") == "llm" else "deterministic_fallback"


def _serialize_section(row: DocumentSectionRow, chunk_ids: list[str]) -> dict[str, Any]:
    schema = row.schema_json or {}
    attributes = schema.get("adaptiveAttributes")
    return {
        "id": row.id,
        "documentId": row.document_id,
        "position": row.position,
        "title": row.heading_path.split(" > ")[-1].strip() or f"بخش {row.position + 1}",
        "headingPath": row.heading_path,
        "text": row.text,
        "startLine": row.start_line,
        "endLine": row.end_line,
        "pageStart": row.page_start,
        "pageEnd": row.page_end,
        "childChunkIds": chunk_ids,
        "tokenEstimate": row.token_estimate,
        "sectionSummary": schema.get("sectionSummary") or "",
        "domains": schema.get("domains") or [],
        "entities": schema.get("entities") or [],
        "temporalSpans": schema.get("temporalSpans") or [],
        "definedTerms": schema.get("definedTerms") or [],
        "keyClaimsOrEvents": schema.get("keyClaimsOrEvents") or [],
        "crossReferences": schema.get("crossReferences") or [],
        "adaptiveAttributes": (
            [{"key": str(k), "value": str(v)} for k, v in attributes.items()] if isinstance(attributes, dict) else []
        ),
        "sensitivityFlags": schema.get("sensitivityFlags") or [],
        "extractionSource": _section_source(schema, row.extraction_status),
        "extractionStatus": row.extraction_status,
    }


async def _rows_of(session: Any, model: Any, document_id: str, *order: Any) -> list[Any]:
    stmt = select(model).where(model.document_id == document_id).order_by(*order)
    return list((await session.execute(stmt)).scalars().all())


async def serialize_document_detail(session: Any, doc: DocumentRow) -> dict[str, Any]:
    """Return one document with its text, sections, chunks, tables and facts."""
    sections = await _rows_of(session, DocumentSectionRow, doc.id, DocumentSectionRow.position)
    chunks = await _rows_of(session, DocumentChunkRow, doc.id, DocumentChunkRow.position)
    tables = await _rows_of(session, ExtractedTableRow, doc.id, ExtractedTableRow.page_number, ExtractedTableRow.id)
    facts = await _rows_of(session, ExtractedFactRow, doc.id, ExtractedFactRow.id)

    chunk_ids: dict[str, list[str]] = {}
    for chunk in chunks:
        chunk_ids.setdefault(chunk.parent_section_id or "", []).append(chunk.id)
    section_domains = {s.id: (s.schema_json or {}).get("domains") or [] for s in sections}
    from_model = [_section_source(s.schema_json or {}, s.extraction_status) == "llm" for s in sections]

    return {
        **(await serialize_documents(session, [doc]))[0],
        "detailLoaded": True,
        "rawText": doc.raw_text,
        "chunkCount": len(chunks),
        "extractionStatus": "complete" if all(from_model) else "partial" if any(from_model) else "fallback",
        "sensitivitySummary": sorted(
            {str(flag) for s in sections for flag in (s.schema_json or {}).get("sensitivityFlags") or []}
        ),
        "sections": [_serialize_section(s, chunk_ids.get(s.id, [])) for s in sections],
        "chunks": [
            {
                "id": c.id,
                "position": c.position,
                "section": c.heading_path or "متن سند",
                "headingPath": c.heading_path,
                "pageLabel": _page_label(c.page_start, c.page_end),
                "pageStart": c.page_start,
                "pageEnd": c.page_end,
                "startLine": c.start_line,
                "endLine": c.end_line,
                "parentSectionId": c.parent_section_id,
                "inheritedDomains": section_domains.get(c.parent_section_id or "", []),
                "isTable": c.is_table,
                "llmContext": c.llm_context,
                "text": c.text,
            }
            for c in chunks
        ],
        "extractedTables": [
            {
                "id": t.id,
                "documentId": doc.id,
                "documentTitle": doc.title,
                "sheetName": t.sheet_name,
                "headers": t.headers,
                "rows": t.rows,
                "rowCount": t.row_count or len(t.rows or []),
                "currencyUnit": t.unit_hint or t.currency_hint or None,
                "tablePurpose": t.table_purpose,
                "columnSemantics": t.column_semantics,
                "footnotes": t.footnotes,
                "keyTakeaways": t.key_takeaways,
                "pageNumber": t.page_number,
            }
            for t in tables
        ],
        "extractedFacts": [
            {
                "id": f.id,
                "documentId": doc.id,
                "documentTitle": doc.title,
                "chunkId": f.chunk_id,
                "metric": f.metric,
                "entity": f.entity,
                "numericValue": float(f.numeric_value),
                "rawValueText": f.raw_value_text,
                "unit": f.unit,
                "currency": f.currency,
                "isoDate": f.iso_date,
                "fiscalPeriod": f.period,
                "sourceQuote": f.source_quote,
                "confidence": (f.metadata_json or {}).get("confidence"),
            }
            for f in facts
        ],
    }
