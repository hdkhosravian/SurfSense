"""7-stage checkpointed ingestion DAG: Blob -> Parse/BiDi/VLM -> Chunk -> Schema -> Multi-Vector -> PG -> Qdrant."""

from __future__ import annotations

import asyncio
import logging
import os
import re
from collections import defaultdict
from typing import Any

from sqlalchemy import delete, select

logger = logging.getLogger(__name__)

from blob_store.protocol import BlobStore
from db.rls import tenant_session
from db.schema import (
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    ExtractedFactRow,
    ExtractedTableRow,
    GlobalLibraryRow,
    IngestionJobRow,
    WorkspaceRow,
)
from document_register.read_header import read_header
from document_register.save import header_of, note_unread, save_register
from domain_profiles.prompt_resolver import resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from ingestion.embedding_texts import (
    chunk_content_text,
    chunk_context_text,
    chunk_meta_text,
    section_summary_text,
    table_card_text,
)
from ingestion.failed_jobs import TIMED_OUT, IngestionFailure, failure_message, record_job_failure
from ingestion.parse_in_thread import parse_in_thread
from ledger.aliases import load_aliases
from ledger.document_facts import DocumentFact, facts_of_document
from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from qdrant_store.document_points import reserve_document_write, write_reserved_points
from qdrant_store.point_id import deterministic_point_id
from rag_core.binary_parser import BinaryParseResult, extract_tables_from_markdown
from rag_core.contextual_enricher import enrich_chunks_contextual
from rag_core.embedder import embed_texts
from rag_core.fact_math import extract_prose_facts
from rag_core.knowledge_graph import build_document_kg_artifacts, persist_document_kg_pg
from rag_core.llm_client import repair_pdf_page_with_vlm, user_allowlist_from
from rag_core.persian_triage import triage_pages
from rag_core.schema_extractor import extract_sections_bounded, extract_table_schema
from rag_core.sparse_encoder import encode_six_field_sparse
from rag_core.unified_chunker import build_unified_hierarchy, collect_semantic_boundary_candidates
from rag_core.zero_norm import extract_temporal_markers
from workspaces.policy import folder_ancestors

JOB_TIMEOUT_SECONDS = int(os.environ.get("ARQ_JOB_TIMEOUT_SECONDS", "600"))
_PAGE_MARK_RE = re.compile(r"^## صفحه \d+$", re.MULTILINE)


async def _checkpoint(
    session_factory: Any,
    uid: str,
    job_id: str,
    stage: str,
    pct: int,
    status: str = "running",
    checkpoint_data: dict[str, Any] | None = None,
) -> None:
    async with tenant_session(session_factory, uid) as session:
        job = await session.get(IngestionJobRow, job_id)
        if job is not None:
            job.stage = stage
            job.progress_pct = pct
            job.status = status
            job.error_message = None  # an earlier try of the same job may have left one
            if checkpoint_data:
                merged = dict(job.checkpoint_json or {})
                merged.update(checkpoint_data)
                job.checkpoint_json = merged


async def _current_placement(
    session: Any, container_type: str, container_id: str, owner_id: str, folder_id: str | None
) -> tuple[list[str], str | None]:
    """Return the folder chain as it is now, and keep the container's rules from changing until the commit."""
    if container_type == "workspace":
        ws = await session.get(WorkspaceRow, container_id)
        folders = ws.folders
    else:
        lib = await session.get(GlobalLibraryRow, owner_id)
        folders = lib.folders if lib is not None else []
    return folder_ancestors(list(folders or []), folder_id)


async def _lock_container(session: Any, container_type: str, container_id: str, owner_id: str) -> None:
    """Stop here if the vault was closed to the server while the job ran; hold its settings until the commit."""
    # The container comes before the document, the order in which folder changes lock them.
    if container_type != "workspace":
        await session.get(GlobalLibraryRow, owner_id, with_for_update={"read": True})
        return
    ws = await session.get(WorkspaceRow, container_id, with_for_update={"read": True})
    if ws is None:
        raise IngestionFailure("فضای کاری این سند دیگر وجود ندارد.")
    if ws.vault_enabled and not ws.vault_server_indexing_opt_in:
        raise IngestionFailure("نمایه‌سازی روی سرور برای این گاوصندوق خاموش است.")


async def _ingest_document(
    *,
    job_id: str,
    owner_id: str,
    document_id: str,
    container_type: str,
    container_id: str,
    folder_id: str | None,
    folder_ancestor_ids: list[str],
    folder_path: str | None,
    filename: str,
    storage_driver: str | None,
    storage_key: str | None,
    rag_config: dict[str, Any],
    air_gapped: bool,
    is_redacted_for_server: bool,
    embedding_index_id: str,
    session_factory: Any,
    blob_drivers: dict[str, BlobStore],
    qdrant: QdrantVectorStore | None,
    redis_client: Any | None,
    purge_existing_vectors: bool = False,
    target_collections: dict[str, str] | None = None,
    retry_section_ids: list[str] | None = None,
    raw_text_override: str | None = None,
    use_stored_text: bool = False,
) -> dict[str, Any]:
    """Run the stages for one document. With `retry_section_ids`, only those sections are extracted again."""
    chunks_col = (target_collections or {}).get("chunks") or CHUNKS_ALIAS
    sections_col = (target_collections or {}).get("sections") or SECTIONS_ALIAS
    tables_col = (target_collections or {}).get("tables") or TABLES_ALIAS

    try:
        # Stage 1 [10%]: Load workspace domain/prompt context and binary blob or raw text override.
        await _checkpoint(session_factory, owner_id, job_id, "blob_loaded", 10)

        embed_runner = str(rag_config.get("embeddingRunnerKind") or "openai_compatible")
        embed_url = str(rag_config.get("embeddingBaseUrl") or "")
        embed_model = str(rag_config.get("embeddingModelId") or "")
        embed_dims = int(rag_config.get("embeddingDimensions") or 768)
        embed_args: dict[str, Any] = {
            "runner_kind": embed_runner,
            "base_url": embed_url,
            "model_id": embed_model,
            "dimensions": embed_dims,
            "send_dimensions_param": bool(rag_config.get("embeddingSendDimensions", True)),
            "prefix": str(rag_config.get("embeddingDocumentPrefix") or ""),
            "air_gapped": air_gapped,
            "redis_client": redis_client,
            "user_allowlist": user_allowlist_from(rag_config),
        }
        dense_embedding_configured = bool(embed_model and (embed_url or embed_runner == "gemini"))
        if qdrant is not None and dense_embedding_configured:
            index_dims = await qdrant.dense_dimensions(chunks_col)
            if index_dims and index_dims != embed_dims:
                raise IngestionFailure(
                    f"اندازه بردار مدل نمایه‌سازی ({embed_dims}) با نمایه فعال ({index_dims}) یکی نیست. "
                    "در تنظیمات، برای این مدل نمایه تازه‌ای بسازید یا مدلی با همان اندازه انتخاب کنید."
                )

        domain_profile: dict[str, Any] | None = None
        workspace_domain_key = "general"
        domain_profile_id = "builtin_general"
        compliance_tags: list[str] = []
        vlm_prompt_override: str | None = None
        schema_prompt_override: str | None = None
        table_schema_prompt_override: str | None = None
        contextual_prompt_override: str | None = None
        try:
            async with tenant_session(session_factory, owner_id) as p_session:
                prompt_ctx = await load_workspace_prompt_context(
                    p_session,
                    owner_id=owner_id,
                    workspace_id=container_id if container_type == "workspace" else None,
                )
            domain_profile = prompt_ctx.domain_profile
            workspace_domain_key = str(prompt_ctx.domain_key or "general")
            domain_profile_id = str(domain_profile.get("id") or f"builtin_{workspace_domain_key}")
            compliance_tags = [str(t) for t in (domain_profile.get("complianceTags") or []) if str(t).strip()]
            vlm_prompt_override = resolve_stage_prompt("vlm_ocr", prompt_ctx).system_rendered or None
            schema_prompt_override = resolve_stage_prompt("schema_extraction", prompt_ctx).system_rendered or None
            table_schema_prompt_override = resolve_stage_prompt("table_schema_extraction", prompt_ctx).system_rendered or None
            contextual_prompt_override = resolve_stage_prompt("contextual_enrichment", prompt_ctx).system_rendered or None
        except Exception as dp_exc:
            logger.warning("Failed to resolve workspace domain/prompt context for ingestion (doc=%s): %s", document_id, dp_exc)

        kept_schemas: dict[str, tuple[str, dict[str, Any]]] = {}
        async with tenant_session(session_factory, owner_id) as session:
            await _lock_container(session, container_type, container_id, owner_id)
            if raw_text_override is None and (use_stored_text or not storage_key):
                raw_text_override = await session.scalar(select(DocumentRow.raw_text).where(DocumentRow.id == document_id))
            if retry_section_ids:
                rows = await session.execute(
                    select(DocumentSectionRow.id, DocumentSectionRow.text, DocumentSectionRow.schema_json).where(
                        DocumentSectionRow.document_id == document_id,
                        DocumentSectionRow.extraction_status == "ready",
                        DocumentSectionRow.id.not_in(retry_section_ids),
                    )
                )
                kept_schemas = {sec_id: (sec_text, schema) for sec_id, sec_text, schema in rows}

        data_bytes = b""
        if raw_text_override is None and storage_key and storage_driver:
            driver = blob_drivers.get(storage_driver)
            if driver is None:
                raise RuntimeError(f"Unknown blob driver: {storage_driver}")
            data_bytes = await driver.get_bytes(storage_key)

        # Stage 2 [25%]: Native Parse (PyMuPDF / Polars+Calamine / docx) + Per-Page Persian BiDi Triage -> Selective VLM.
        await _checkpoint(session_factory, owner_id, job_id, "parsed", 25)

        if raw_text_override is not None:
            # Never feed plain-text overrides (e.g. a ".pdf" titled text doc) into binary parsers.
            triage = triage_pages([raw_text_override])
            md_tables = tuple(extract_tables_from_markdown(raw_text_override, page_number=1, sheet_prefix="MarkdownTable"))
            parse_result = BinaryParseResult(
                raw_text=raw_text_override,
                page_count=1,
                triage=triage,
                used_vlm=False,
                vlm_page_numbers=(),
                tables=md_tables,
                extraction_source="raw_text_override",
            )
        else:
            async def _vlm_cb(page_no: int, png: bytes) -> str:
                return await repair_pdf_page_with_vlm(
                    page_number=page_no,
                    png_bytes=png,
                    rag_config=rag_config,
                    air_gapped=air_gapped,
                    prompt_override=vlm_prompt_override,
                )

            # Local loopback VLM servers are allowed even when air_gapped=True; repair_pdf_page_with_vlm enforces SSRF/Air-Gap.
            has_vlm_endpoint = bool(
                rag_config.get("vlmBaseUrl") or rag_config.get("llmBaseUrl") or not air_gapped
            )
            parse_result = await parse_in_thread(
                filename=filename,
                data=data_bytes,
                vlm_repair=_vlm_cb if has_vlm_endpoint else None,
            )
            if not _PAGE_MARK_RE.sub("", parse_result.raw_text).strip():
                raise IngestionFailure(
                    "هیچ متنی از این فایل به دست نیامد. اگر صفحه‌ها تصویر اسکن هستند، در تنظیمات یک مدل بینایی انتخاب کنید و دوباره نمایه‌سازی کنید."
                )
        failed_vlm_pages = list((parse_result.metadata or {}).get("failedVlmPages") or [])

        # Stage 3 [45%]: Zero-Norm Layout Stitching + Semantic Valley Unified v4 Hierarchical Chunker.
        await _checkpoint(session_factory, owner_id, job_id, "chunked", 45)

        parent_max_tokens = int(rag_config.get("parentMaxTokens") or 1400)
        child_target_tokens = int(rag_config.get("childTargetTokens") or 340)

        sentence_embeddings: dict[int, list[float]] | None = None
        if dense_embedding_configured and rag_config.get("enableSemanticBoundarySplit") is not False:
            boundary_lines = await asyncio.to_thread(
                collect_semantic_boundary_candidates,
                parse_result.raw_text,
                parent_max_tokens=parent_max_tokens,
            )
            if len(boundary_lines) >= 4:
                try:
                    line_nums = list(boundary_lines.keys())
                    line_vecs = await embed_texts(texts=[boundary_lines[ln] for ln in line_nums], **embed_args)
                    if len(line_vecs) == len(line_nums):
                        sentence_embeddings = dict(zip(line_nums, line_vecs))
                except Exception as exc:
                    logger.warning("Semantic boundary embedding failed (doc=%s); falling back to punctuation splits: %s", document_id, exc)

        hierarchy = await asyncio.to_thread(
            build_unified_hierarchy,
            doc_id=document_id,
            raw_text=parse_result.raw_text,
            parent_max_tokens=parent_max_tokens,
            child_target_tokens=child_target_tokens,
            sentence_embeddings=sentence_embeddings,
            toc=parse_result.metadata.get("toc") if isinstance(parse_result.metadata, dict) else None,
        )

        # Stage 4 [65%]: Bounded-Parallel Full Section & Table LLM Schema Extraction.
        await _checkpoint(session_factory, owner_id, job_id, "schema_extracted", 65)

        reused = {
            sec.section_id: kept_schemas[sec.section_id][1]
            for sec in hierarchy.sections
            if sec.section_id in kept_schemas and kept_schemas[sec.section_id][0] == sec.text
        }
        section_schemas, failed_section_ids = await extract_sections_bounded(
            [sec for sec in hierarchy.sections if sec.section_id not in reused],
            document_title=filename,
            rag_config=rag_config,
            air_gapped=air_gapped,
            domain_profile=domain_profile,
            system_prompt_override=schema_prompt_override,
        )
        section_schemas.update(reused)

        table_schemas: list[dict[str, Any]] = []
        for tbl in parse_result.tables:
            t_schema = await extract_table_schema(
                sheet_name=tbl.sheet_name,
                headers=tbl.headers,
                sample_rows=tbl.rows[:8],
                document_title=filename,
                rag_config=rag_config,
                air_gapped=air_gapped,
                domain_profile=domain_profile,
                system_prompt_override=table_schema_prompt_override,
            )
            table_schemas.append(t_schema)

        # Stage 4.5: Chunk-Level Contextual Retrieval Enrichment (never mutates chunk.text).
        scale_banners = list(
            dict.fromkeys(
                f"{t.scale_label} {t.currency_hint}".strip() or t.unit_hint
                for t in parse_result.tables
                if (t.scale_label or t.currency_hint or t.unit_hint)
            )
        )
        doc_unit_scale_banner = "، ".join(scale_banners[:3])
        chunk_contexts = await enrich_chunks_contextual(
            chunks=list(hierarchy.chunks),
            document_title=filename,
            section_schemas=section_schemas,
            unit_scale_banner=doc_unit_scale_banner,
            rag_config=rag_config,
            air_gapped=air_gapped,
            use_llm=bool(rag_config.get("enableContextualLlm", False)),
            domain_profile=domain_profile,
            system_prompt_override=contextual_prompt_override,
        )

        # Stage 5 [80%]: Multi-Representation Embeddings + 6-Field Weighted Sparse Vectors.
        await _checkpoint(session_factory, owner_id, job_id, "embedded", 80)

        chunk_content_texts = []
        chunk_context_texts = []
        chunk_sparse_vecs = []
        for chk in hierarchy.chunks:
            sec_meta = section_schemas.get(chk.parent_section_id, {})
            llm_ctx = chunk_contexts.get(chk.chunk_id) or str(sec_meta.get("sectionSummary") or "")
            meta_str = chunk_meta_text(
                sec_meta.get("domains") or [],
                [e.get("name", "") for e in (sec_meta.get("entities") or []) if isinstance(e, dict)],
                chk.formula_symbols,
            )
            chunk_content_texts.append(
                chunk_content_text(
                    folder_path=folder_path or "", heading_path=chk.heading_path, llm_context=llm_ctx, text=chk.text
                )
            )
            chunk_context_texts.append(
                chunk_context_text(heading_path=chk.heading_path, llm_context=llm_ctx, meta_text=meta_str, text=chk.text)
            )
            chunk_sparse_vecs.append(
                encode_six_field_sparse(
                    text=chk.text,
                    heading=chk.heading_path,
                    llm_context=llm_ctx,
                    meta=meta_str,
                    folder_path=folder_path or "",
                    title=filename,
                )
            )

        section_summary_texts = [
            section_summary_text(sec.heading_path, section_schemas.get(sec.section_id, {}).get("sectionSummary", ""))
            for sec in hierarchy.sections
        ]
        table_card_texts = [
            table_card_text(
                sheet_name=tbl.sheet_name,
                purpose=t_schema.get("tablePurpose", ""),
                scale=tbl.unit_hint or tbl.scale_label,
                currency=tbl.currency_hint,
                headers=tbl.headers,
            )
            for tbl, t_schema in zip(parse_result.tables, table_schemas)
        ]

        dense_content: list[list[float]] = []
        dense_context: list[list[float]] = []
        dense_summary: list[list[float]] = []
        dense_table: list[list[float]] = []
        dense_embedding_error: str | None = None

        if dense_embedding_configured:
            try:
                dense_content = await embed_texts(texts=chunk_content_texts, **embed_args)
                dense_context = await embed_texts(texts=chunk_context_texts, **embed_args)
                dense_summary = await embed_texts(texts=section_summary_texts, **embed_args)
                dense_table = await embed_texts(texts=table_card_texts, **embed_args)
            except Exception as exc:
                # Proceed with BM25F sparse indexing when dense provider is offline, but record error honestly.
                logger.warning("Dense embedding failed for document %s; indexing sparse-only: %s", document_id, exc)
                dense_embedding_error = str(exc)[:400]

        # Stage 6 [92%]: Single ACID PostgreSQL Commit.
        await _checkpoint(
            session_factory,
            owner_id,
            job_id,
            "pg_committed",
            92,
            checkpoint_data={"denseEmbeddingError": dense_embedding_error, "failedVlmPages": failed_vlm_pages},
        )

        # Scan the entire document text so multi-year reports capture all referenced Jalali years.
        temporal = extract_temporal_markers(parse_result.raw_text)
        jalali_years = list(temporal.get("jalali_years") or [])
        fallback_period = str(temporal["jalali_date"] or temporal["jalali_year"] or temporal["iso_date"] or "")
        fiscal_period = f"FY{temporal['jalali_year']}" if temporal.get("jalali_year") else fallback_period

        # Aggregate document-level schema facets so DocumentRow.metadata_json and Qdrant payload indexes stay rich.
        all_domains: list[str] = sorted(
            {
                str(d)
                for sc in section_schemas.values()
                for d in (sc.get("domains") or [])
                if d
            }
        )
        all_defined_terms: list[str] = sorted(
            {
                str(dt.get("term"))
                for sc in section_schemas.values()
                for dt in (sc.get("definedTerms") or [])
                if isinstance(dt, dict) and dt.get("term")
            }
        )
        all_entities: list[str] = sorted(
            {
                str(ent.get("name"))
                for sc in section_schemas.values()
                for ent in (sc.get("entities") or [])
                if isinstance(ent, dict) and ent.get("name")
            }
        )
        detected_genres: list[str] = []
        if parse_result.tables:
            detected_genres.append("tabular")
        if all_domains:
            detected_genres.extend(all_domains[:4])
        elif parse_result.extraction_source:
            detected_genres.append(parse_result.extraction_source)
        document_category = all_domains[0] if all_domains else (
            "spreadsheet" if parse_result.tables else "document"
        )
        child_count_by_section: dict[str, int] = {}
        for chk in hierarchy.chunks:
            child_count_by_section[chk.parent_section_id] = child_count_by_section.get(chk.parent_section_id, 0) + 1

        chunk_points: list[dict[str, Any]] = []
        section_points: list[dict[str, Any]] = []
        table_points: list[dict[str, Any]] = []

        async with tenant_session(session_factory, owner_id) as session:
            await _lock_container(session, container_type, container_id, owner_id)
            doc = await session.get(DocumentRow, document_id, with_for_update=True)
            if doc is None:
                raise RuntimeError("Document record disappeared during ingestion.")
            # A note edited while this job ran has a newer job: writing now would put the old text back.
            started_at = select(IngestionJobRow.created_at).where(IngestionJobRow.id == job_id).scalar_subquery()
            newer_job = await session.scalar(
                select(IngestionJobRow.id)
                .where(IngestionJobRow.document_id == document_id, IngestionJobRow.created_at > started_at)
                .limit(1)
            )
            if newer_job is not None:
                job = await session.get(IngestionJobRow, job_id)
                job.stage, job.status, job.progress_pct = "replaced", "ready", 100
                return {"replacedByJobId": newer_job}
            # The document may have been moved while this job ran.
            folder_id = doc.folder_id
            folder_ancestor_ids, folder_path = await _current_placement(
                session, container_type, container_id, owner_id, folder_id
            )

            doc.raw_text = parse_result.raw_text
            if not doc.domain_key:
                doc.domain_key = workspace_domain_key
            effective_doc_domain = doc.domain_key or workspace_domain_key
            doc_subject_ref = doc.subject_ref or ""
            doc_custom_tags = list(doc.custom_tags or [])
            doc.summary = (section_summary_texts[0] if section_summary_texts else parse_result.raw_text[:280])[:800]
            doc.triage_report = {
                "overallScore": parse_result.triage.overall_score,
                "bidiWarning": parse_result.triage.bidi_warning,
                "vlmPageNumbers": list(parse_result.vlm_page_numbers),
                "mathPageNumbers": list(parse_result.triage.math_page_numbers),
                "visualPageNumbers": list(parse_result.triage.visual_page_numbers),
                "hasMath": any(p.has_math for p in parse_result.triage.page_results),
                "hasVisuals": any(p.has_visuals for p in parse_result.triage.page_results),
                "hasTableLayoutRisk": any(p.has_table_layout_risk for p in parse_result.triage.page_results),
                "unrepairedVlmPages": list((parse_result.metadata or {}).get("unrepairedVlmPages") or []),
                "failedVlmPages": failed_vlm_pages,
                "extractionSource": parse_result.extraction_source,
            }
            has_dense = bool(dense_content and any(bool(v) for v in dense_content))
            if is_redacted_for_server:
                doc.vector_indexing_state = "redacted_indexed" if has_dense or not dense_embedding_configured else "lexical_only"
            elif dense_embedding_configured and not has_dense:
                doc.vector_indexing_state = "lexical_only"
            else:
                doc.vector_indexing_state = "indexed"

            kg_artifacts = build_document_kg_artifacts(
                owner_id=owner_id,
                container_type=container_type,
                container_id=container_id,
                document_id=document_id,
                sections=list(hierarchy.sections),
                chunks=list(hierarchy.chunks),
                section_schemas=section_schemas,
            )

            doc.metadata_json = {
                **(doc.metadata_json or {}),
                "fileMetadata": dict(parse_result.metadata or {}),
                "pageCount": parse_result.page_count,
                "extractionSource": parse_result.extraction_source,
                "usedVlm": parse_result.used_vlm,
                "stitchedPageBreaks": hierarchy.stitched_page_breaks,
                "semanticSplitsCount": hierarchy.semantic_splits_count,
                "sectionCount": len(hierarchy.sections),
                "chunkCount": len(hierarchy.chunks),
                "tableCount": len(parse_result.tables),
                "kgEntityCount": len(kg_artifacts.entities),
                "kgEdgeCount": len(kg_artifacts.edges),
                "kgCrossRefCount": len(kg_artifacts.cross_refs),
                "documentCategory": document_category,
                "workspaceDomain": effective_doc_domain,
                "domainProfileId": domain_profile_id,
                "complianceTags": compliance_tags,
                "subjectRef": doc_subject_ref or None,
                "customTags": doc_custom_tags,
                "detectedGenres": detected_genres,
                "domains": all_domains,
                "definedTermNames": all_defined_terms[:60],
                "entityNames": all_entities[:80],
                "jalaliYear": temporal["jalali_year"],
                "jalaliYears": jalali_years,
                "isoDate": temporal["iso_date"],
                "validFrom": temporal.get("valid_from"),
                "validTo": temporal.get("valid_to"),
                "fiscalPeriod": fiscal_period,
                "hasDenseVectors": has_dense,
                "denseEmbeddingError": dense_embedding_error,
            }

            # Make Stage 6 idempotent across ARQ retries by clearing any partial rows from an interrupted attempt.
            await session.execute(delete(DocumentChunkRow).where(DocumentChunkRow.document_id == document_id))
            await session.execute(delete(DocumentSectionRow).where(DocumentSectionRow.document_id == document_id))
            await session.execute(delete(ExtractedFactRow).where(ExtractedFactRow.document_id == document_id))
            await session.execute(delete(ExtractedTableRow).where(ExtractedTableRow.document_id == document_id))

            # Insert sections.
            for idx, sec in enumerate(hierarchy.sections):
                sec_schema = section_schemas.get(sec.section_id, {})
                sec_summary = str(sec_schema.get("sectionSummary") or "")
                raw_attrs = sec_schema.get("adaptiveAttributes") or {}
                attr_keys = [str(k)[:80] for k in raw_attrs.keys()][:24] if isinstance(raw_attrs, dict) else []
                attr_pairs = (
                    [f"{str(k)[:60]}={str(v)[:100]}" for k, v in raw_attrs.items()][:24]
                    if isinstance(raw_attrs, dict)
                    else []
                )
                session.add(
                    DocumentSectionRow(
                        id=sec.section_id,
                        owner_id=owner_id,
                        document_id=document_id,
                        position=sec.position,
                        heading_path=sec.heading_path,
                        page_start=sec.page_start,
                        page_end=sec.page_end,
                        start_line=sec.start_line,
                        end_line=sec.end_line,
                        token_estimate=sec.token_estimate,
                        text=sec.text,
                        schema_json=sec_schema,
                        extraction_status="failed" if sec.section_id in failed_section_ids else "ready",
                    )
                )
                sec_vec_map: dict[str, Any] = {
                    "sparse_section": encode_six_field_sparse(
                        text=sec.text[:1500],
                        heading=sec.heading_path,
                        llm_context=sec_summary,
                        title=filename,
                    )
                }
                if idx < len(dense_summary) and dense_summary[idx]:
                    sec_vec_map["dense_summary"] = dense_summary[idx]
                section_points.append(
                    {
                        "id": deterministic_point_id(
                            owner_id=owner_id,
                            container_type=container_type,
                            container_id=container_id,
                            tier="sections",
                            entity_id=sec.section_id,
                            embedding_index_id=embedding_index_id,
                        ),
                        "vectors": sec_vec_map,
                        "payload": {
                            "schema_version": 2,
                            "entity_id": sec.section_id,
                            "owner_id": owner_id,
                            "container_type": container_type,
                            "container_id": container_id,
                            "folder_id": folder_id,
                            "folder_ancestor_ids": folder_ancestor_ids,
                            "folder_path": folder_path or "",
                            "document_id": document_id,
                            "document_title": doc.title,
                            "is_deleted": doc.is_deleted,
                            "default_shared_to_workspaces": doc.default_shared_to_workspaces,
                            "tier": "sections",
                            "position": sec.position,
                            "page_start": sec.page_start,
                            "page_end": sec.page_end,
                            "heading_path": sec.heading_path,
                            "summary": sec_summary[:600],
                            "document_category": document_category,
                            "workspace_domain": effective_doc_domain,
                            "domain_profile_id": domain_profile_id,
                            "record_subject": doc_subject_ref,
                            "custom_tags": doc_custom_tags,
                            "compliance_tags": compliance_tags,
                            "domains": sec_schema.get("domains") or [],
                            "detected_genres": detected_genres,
                            "adaptive_attribute_keys": attr_keys,
                            "adaptive_attribute_pairs": attr_pairs,
                            "cross_references": sec_schema.get("crossReferences") or [],
                            "defined_term_names": [
                                d.get("term") for d in (sec_schema.get("definedTerms") or []) if isinstance(d, dict)
                            ],
                            "has_defined_terms": bool(sec_schema.get("definedTerms")),
                            "jalali_year": temporal["jalali_year"],
                            "jalali_years": jalali_years,
                            "jalali_date": temporal["jalali_date"],
                            "fiscal_period": fiscal_period,
                            "iso_date": temporal["iso_date"],
                            "temporal_valid_from": temporal.get("valid_from"),
                            "temporal_valid_to": temporal.get("valid_to"),
                            "is_superseded": doc.is_superseded,
                            "supersedes_doc_id": doc.supersedes_doc_id,
                            "superseded_by_doc_id": doc.superseded_by_doc_id,
                            "sensitivity_flags": sec_schema.get("sensitivityFlags") or [],
                            "is_redacted_for_server": is_redacted_for_server,
                            "triage_score": parse_result.triage.overall_score,
                            "bidi_warning": parse_result.triage.bidi_warning,
                            "child_chunk_count": child_count_by_section.get(sec.section_id, 0),
                            "token_estimate": sec.token_estimate,
                            "temporal_date_roles": ["document_date"] if temporal.get("iso_date") or temporal.get("jalali_date") else [],
                            "embedding_index_id": embedding_index_id,
                        },
                    }
                )

            await session.flush()  # parents first: the models declare no relationship() to order the inserts

            # Insert child chunks.
            for idx, chk in enumerate(hierarchy.chunks):
                sec_schema = section_schemas.get(chk.parent_section_id, {})
                llm_ctx = chunk_contexts.get(chk.chunk_id) or str(sec_schema.get("sectionSummary") or "")
                raw_attrs = sec_schema.get("adaptiveAttributes") or {}
                attr_keys = [str(k)[:80] for k in raw_attrs.keys()][:24] if isinstance(raw_attrs, dict) else []
                attr_pairs = (
                    [f"{str(k)[:60]}={str(v)[:100]}" for k, v in raw_attrs.items()][:24]
                    if isinstance(raw_attrs, dict)
                    else []
                )
                session.add(
                    DocumentChunkRow(
                        id=chk.chunk_id,
                        owner_id=owner_id,
                        document_id=document_id,
                        parent_section_id=chk.parent_section_id,
                        position=chk.position,
                        heading_path=chk.heading_path,
                        page_start=chk.page_start,
                        page_end=chk.page_end,
                        start_line=chk.start_line,
                        end_line=chk.end_line,
                        is_table=chk.is_table,
                        text=chk.text,
                        llm_context=llm_ctx,
                        metadata_json={
                            "domains": sec_schema.get("domains") or [],
                            "crossReferences": sec_schema.get("crossReferences") or [],
                            "blockType": chk.block_type,
                            "hasMath": chk.has_math,
                            "formulaSymbols": list(chk.formula_symbols),
                        },
                    )
                )
                chk_vec_map: dict[str, Any] = {"sparse_lexical": chunk_sparse_vecs[idx]}
                if idx < len(dense_content) and dense_content[idx]:
                    chk_vec_map["dense_content"] = dense_content[idx]
                if idx < len(dense_context) and dense_context[idx]:
                    chk_vec_map["dense_context"] = dense_context[idx]
                chunk_points.append(
                    {
                        "id": deterministic_point_id(
                            owner_id=owner_id,
                            container_type=container_type,
                            container_id=container_id,
                            tier="chunks",
                            entity_id=chk.chunk_id,
                            embedding_index_id=embedding_index_id,
                        ),
                        "vectors": chk_vec_map,
                        "payload": {
                            "schema_version": 2,
                            "entity_id": chk.chunk_id,
                            "owner_id": owner_id,
                            "container_type": container_type,
                            "container_id": container_id,
                            "folder_id": folder_id,
                            "folder_ancestor_ids": folder_ancestor_ids,
                            "document_id": document_id,
                            "parent_section_id": chk.parent_section_id,
                            "is_deleted": doc.is_deleted,
                            "default_shared_to_workspaces": doc.default_shared_to_workspaces,
                            "tier": "chunks",
                            "position": chk.position,
                            "page_start": chk.page_start,
                            "page_end": chk.page_end,
                            "start_line": chk.start_line,
                            "end_line": chk.end_line,
                            "is_table": chk.is_table,
                            "block_type": chk.block_type,
                            "has_math": chk.has_math,
                            "formula_symbols": list(chk.formula_symbols),
                            "format": doc.format,
                            "heading_path": chk.heading_path,
                            "document_title": doc.title,
                            "folder_path": folder_path or "",
                            "text_preview": chk.text[:480],
                            "llm_context": llm_ctx[:520],
                            "document_category": document_category,
                            "workspace_domain": effective_doc_domain,
                            "domain_profile_id": domain_profile_id,
                            "record_subject": doc_subject_ref,
                            "custom_tags": doc_custom_tags,
                            "compliance_tags": compliance_tags,
                            "domains": sec_schema.get("domains") or [],
                            "detected_genres": detected_genres,
                            "adaptive_attribute_keys": attr_keys,
                            "adaptive_attribute_pairs": attr_pairs,
                            "cross_references": sec_schema.get("crossReferences") or [],
                            "defined_term_names": [
                                d.get("term") for d in (sec_schema.get("definedTerms") or []) if isinstance(d, dict)
                            ],
                            "has_defined_terms": bool(sec_schema.get("definedTerms")),
                            "entity_names": [
                                e.get("name") for e in (sec_schema.get("entities") or []) if isinstance(e, dict)
                            ],
                            "entity_types": [
                                e.get("type") for e in (sec_schema.get("entities") or []) if isinstance(e, dict)
                            ],
                            "jalali_year": temporal["jalali_year"],
                            "jalali_years": jalali_years,
                            "jalali_month": temporal["jalali_month"],
                            "jalali_date": temporal["jalali_date"],
                            "fiscal_period": fiscal_period,
                            "iso_date": temporal["iso_date"],
                            "temporal_valid_from": temporal.get("valid_from"),
                            "temporal_valid_to": temporal.get("valid_to"),
                            "is_superseded": doc.is_superseded,
                            "supersedes_doc_id": doc.supersedes_doc_id,
                            "superseded_by_doc_id": doc.superseded_by_doc_id,
                            "sensitivity_flags": sec_schema.get("sensitivityFlags") or [],
                            "is_redacted_for_server": is_redacted_for_server,
                            "triage_score": parse_result.triage.overall_score,
                            "bidi_warning": parse_result.triage.bidi_warning,
                            "extraction_source": parse_result.extraction_source,
                            "content_sha256": doc.content_sha256,
                            "embedding_index_id": embedding_index_id,
                            "sync_generation": 1,
                        },
                    }
                )

            # Insert extracted tables + numeric facts (NUMERIC(28,8)) with scale banners & financial/clinical column guards.
            fact_count = 0
            register = await save_register(
                session, document_id=document_id, owner_id=owner_id, read=read_header(filename, parse_result.raw_text)
            )
            # A large workbook takes seconds; other requests must not wait for it.
            ledger = await asyncio.to_thread(
                facts_of_document,
                parse_result.tables,
                header_of(register),
                fallback_period=fallback_period,
                year_end_month=register.year_end_month,
                aliases=await load_aliases(session, owner_id),
            )
            note_unread(register, ledger.unread)
            facts_by_table: dict[int, list[DocumentFact]] = defaultdict(list)
            for item in ledger.facts:
                facts_by_table[item.table_index].append(item)
            for t_idx, (tbl, t_schema) in enumerate(zip(parse_result.tables, table_schemas)):
                tbl_id = f"{document_id}__tbl_{t_idx}"
                merged_footnotes = list(
                    dict.fromkeys([*list(tbl.footnotes), *[str(x) for x in (t_schema.get("footnotes") or []) if x]])
                )
                session.add(
                    ExtractedTableRow(
                        id=tbl_id,
                        owner_id=owner_id,
                        document_id=document_id,
                        sheet_name=tbl.sheet_name[:200],
                        table_purpose=str(t_schema.get("tablePurpose") or ""),
                        headers=tbl.headers,
                        column_semantics=list(t_schema.get("columnSemantics") or []),
                        rows=tbl.rows,
                        footnotes=merged_footnotes,
                        key_takeaways=list(t_schema.get("keyTakeaways") or []),
                        page_number=tbl.page_number,
                        scale_factor=float(tbl.scale_factor or 1.0),
                        unit_hint=(tbl.unit_hint or tbl.scale_label)[:64],
                        currency_hint=(tbl.currency_hint or "")[:32],
                        row_count=len(tbl.rows),
                    )
                )
                await session.flush()
                # Locate the best matching ChildChunk for this table so ExtractedFactRow.chunk_id is populated.
                table_chunk_id: str | None = None
                for chk in hierarchy.chunks:
                    if chk.is_table and chk.page_start <= tbl.page_number <= chk.page_end:
                        if tbl.sheet_name in chk.heading_path or tbl.sheet_name in chk.text:
                            table_chunk_id = chk.chunk_id
                            break
                        if table_chunk_id is None:
                            table_chunk_id = chk.chunk_id
                if table_chunk_id is None:
                    table_chunk_id = next(
                        (chk.chunk_id for chk in hierarchy.chunks if chk.page_start <= tbl.page_number <= chk.page_end),
                        hierarchy.chunks[0].chunk_id if hierarchy.chunks else None,
                    )

                table_years: set[int] = set(jalali_years)
                table_fact_metrics: set[str] = set()
                for item in facts_by_table[t_idx]:
                    fact = item.fact
                    fact_temporal = extract_temporal_markers(f"سال {fact.period}") if fact.period else {}
                    table_years.update(int(yr) for yr in fact_temporal.get("jalali_years") or [])
                    table_fact_metrics.add(fact.metric[:120])
                    session.add(
                        ExtractedFactRow(
                            id=f"{tbl_id}__f_{fact.row}_{fact_count}",
                            owner_id=owner_id,
                            document_id=document_id,
                            table_id=tbl_id,
                            chunk_id=table_chunk_id,
                            row_index=fact.row,
                            metric=fact.metric[:240],
                            entity=fact.entity[:240],
                            period=fact.period,
                            iso_date=str(fact_temporal.get("iso_date") or temporal.get("iso_date") or "") or None,
                            numeric_value=fact.value,
                            scale_factor=fact.scale,
                            normalized_value=fact.normalized,
                            raw_value_text=fact.raw_value[:120],
                            unit=fact.unit[:64],
                            currency=fact.currency[:32],
                            source_quote=f"{tbl.sheet_name} | {fact.entity} | {fact.column}={fact.raw_value}"[:400],
                            metadata_json={"is_summary_row": fact.role != "detail", "scale_label": tbl.scale_label},
                            **item.columns,
                        )
                    )
                    fact_count += 1

                tbl_vec_map: dict[str, Any] = {
                    "sparse_schema": encode_six_field_sparse(
                        text=" ".join(tbl.headers),
                        heading=tbl.sheet_name,
                        llm_context=f"{t_schema.get('tablePurpose') or ''} {tbl.scale_label} {tbl.currency_hint}".strip(),
                        title=filename,
                    )
                }
                if t_idx < len(dense_table) and dense_table[t_idx]:
                    tbl_vec_map["dense_table_card"] = dense_table[t_idx]
                sorted_table_years = sorted(table_years)
                column_roles = [
                    str(cs.get("role") or cs.get("type") or "")
                    for cs in (t_schema.get("columnSemantics") or [])
                    if isinstance(cs, dict) and (cs.get("role") or cs.get("type"))
                ]
                table_points.append(
                    {
                        "id": deterministic_point_id(
                            owner_id=owner_id,
                            container_type=container_type,
                            container_id=container_id,
                            tier="tables",
                            entity_id=tbl_id,
                            embedding_index_id=embedding_index_id,
                        ),
                        "vectors": tbl_vec_map,
                        "payload": {
                            "schema_version": 2,
                            "entity_id": tbl_id,
                            "owner_id": owner_id,
                            "container_type": container_type,
                            "container_id": container_id,
                            "folder_id": folder_id,
                            "folder_ancestor_ids": folder_ancestor_ids,
                            "folder_path": folder_path or "",
                            "document_id": document_id,
                            "document_title": doc.title,
                            "is_deleted": doc.is_deleted,
                            "is_superseded": doc.is_superseded,
                            "default_shared_to_workspaces": doc.default_shared_to_workspaces,
                            "tier": "tables",
                            "document_category": document_category,
                            "workspace_domain": effective_doc_domain,
                            "domain_profile_id": domain_profile_id,
                            "record_subject": doc_subject_ref,
                            "custom_tags": doc_custom_tags,
                            "compliance_tags": compliance_tags,
                            "detected_genres": detected_genres,
                            "sheet_name": tbl.sheet_name,
                            "headers": tbl.headers,
                            "column_roles": column_roles,
                            "fact_metrics": sorted(table_fact_metrics)[:40],
                            "currencies": list(
                                dict.fromkeys([*(t_schema.get("currencies") or []), *([tbl.currency_hint] if tbl.currency_hint else [])])
                            ),
                            "units": list(
                                dict.fromkeys([*(t_schema.get("units") or []), *([tbl.unit_hint or tbl.scale_label] if (tbl.unit_hint or tbl.scale_label) else [])])
                            ),
                            "row_count": len(tbl.rows),
                            "jalali_year": sorted_table_years[-1] if sorted_table_years else temporal["jalali_year"],
                            "jalali_years": sorted_table_years,
                            "fiscal_period": fiscal_period,
                            "iso_date": temporal["iso_date"],
                            "is_redacted_for_server": is_redacted_for_server,
                            "embedding_index_id": embedding_index_id,
                        },
                    }
                )

            # Always extract structured prose facts from non-table text (critical for mixed accounting/legal/clinical PDFs).
            if parse_result.raw_text:
                non_table_lines = [
                    ln for ln in parse_result.raw_text[:200_000].splitlines() if not ln.lstrip().startswith("|")
                ]
                prose_source = "\n".join(non_table_lines)
                prose_facts = extract_prose_facts(
                    prose_source,
                    source_title=doc.title,
                    default_period=fallback_period,
                    max_facts=160,
                )
                for pf_idx, pf in enumerate(prose_facts):
                    prose_chunk_id = next(
                        (
                            chk.chunk_id
                            for chk in hierarchy.chunks
                            if not chk.is_table and pf.metric and pf.metric in chk.text
                        ),
                        hierarchy.chunks[0].chunk_id if hierarchy.chunks else None,
                    )
                    session.add(
                        ExtractedFactRow(
                            id=f"{document_id}__pf_{pf_idx}",
                            owner_id=owner_id,
                            document_id=document_id,
                            table_id=None,
                            chunk_id=prose_chunk_id,
                            metric=pf.metric[:240],
                            entity=(pf.entity or doc.title)[:240],
                            period=pf.period or fallback_period,
                            iso_date=temporal.get("iso_date"),
                            numeric_value=pf.value,
                            scale_factor=pf.scale_factor,
                            normalized_value=pf.normalized_value,
                            raw_value_text=str(pf.value)[:120],
                            unit=pf.unit[:64],
                            currency=pf.currency[:32],
                            source_quote=f"{pf.metric}: {pf.value} {pf.unit}".strip()[:400],
                            metadata_json={"is_summary_row": False, "source": "prose"},
                        )
                    )
                    fact_count += 1

            # Persist PostgreSQL Dual-Node Knowledge Graph (entities, relations, entity-chunk links, cross-refs).
            await persist_document_kg_pg(
                session,
                owner_id=owner_id,
                container_type=container_type,
                container_id=container_id,
                document_id=document_id,
                artifacts=kg_artifacts,
            )

            job = await session.get(IngestionJobRow, job_id)
            if job is not None:
                job.failed_section_ids = failed_section_ids

            reserved = []
            if qdrant is not None:
                reserved = await reserve_document_write(
                    session,
                    owner_id=owner_id,
                    document_id=document_id,
                    container_id=container_id,
                    points_by_collection={
                        chunks_col: chunk_points, sections_col: section_points, tables_col: table_points
                    },
                    purge=purge_existing_vectors,
                )

        # Stage 7 [100%]: write the points to Qdrant, or leave them to the queue when it is away.
        points_written = qdrant is None or await write_reserved_points(
            session_factory, qdrant, reserved, owner_id=owner_id, document_id=document_id, container_id=container_id
        )

        await _checkpoint(
            session_factory,
            owner_id,
            job_id,
            "ready",
            100,
            status="ready",
            checkpoint_data={"vectorSyncPending": not points_written},
        )
        summary = {
            "documentId": document_id,
            "sectionCount": len(hierarchy.sections),
            "chunkCount": len(hierarchy.chunks),
            "tableCount": len(parse_result.tables),
            "kgEntityCount": len(kg_artifacts.entities),
            "kgEdgeCount": len(kg_artifacts.edges),
            "kgCrossRefCount": len(kg_artifacts.cross_refs),
            "failedSectionIds": failed_section_ids,
            "stitchedPageBreaks": hierarchy.stitched_page_breaks,
            "semanticSplitsCount": hierarchy.semantic_splits_count,
            "usedVlm": parse_result.used_vlm,
            "denseEmbeddingError": dense_embedding_error,
            "failedVlmPages": failed_vlm_pages,
            "vectorSyncPending": not points_written,
        }
        return summary
    except Exception as exc:
        await record_job_failure(session_factory, owner_id, job_id, failure_message(exc))
        raise


async def run_seven_stage_ingestion(**job: Any) -> dict[str, Any]:
    """Ingest one document within the time limit, and record a job that had to be stopped as failed."""
    try:
        async with asyncio.timeout(JOB_TIMEOUT_SECONDS) as limit:
            return await _ingest_document(**job)
    except TimeoutError:
        if limit.expired():
            await record_job_failure(job["session_factory"], job["owner_id"], job["job_id"], TIMED_OUT)
        raise
