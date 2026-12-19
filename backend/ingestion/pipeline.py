"""7-stage checkpointed ingestion DAG: Blob -> Parse/BiDi/VLM -> Chunk -> Schema -> Multi-Vector -> PG -> Qdrant."""

from __future__ import annotations

import json
import logging
import re
from decimal import Decimal
from typing import Any

from sqlalchemy import delete

logger = logging.getLogger(__name__)

from blob_store.protocol import BlobStore
from db.rls import tenant_session
from db.schema import (
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    ExtractedFactRow,
    ExtractedTableRow,
    IngestionJobRow,
    VectorSyncOutboxRow,
)
from domain_profiles.prompt_resolver import resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from qdrant_store.point_id import deterministic_point_id
from qdrant_store.protocol import serialize_points_for_outbox
from rag_core.binary_parser import BinaryParseResult, extract_tables_from_markdown, parse_binary_document
from rag_core.contextual_enricher import enrich_chunks_contextual
from rag_core.embedder import embed_texts
from rag_core.fact_math import (
    extract_prose_facts,
    is_identifier_column,
    is_reference_range_column,
    is_summary_row_label,
    is_unit_column,
    parse_decimal_safe,
    parse_financial_cell,
)
from rag_core.knowledge_graph import build_document_kg_artifacts, persist_document_kg_pg
from rag_core.llm_client import repair_pdf_page_with_vlm
from rag_core.persian_triage import triage_pages
from rag_core.schema_extractor import extract_sections_bounded, extract_table_schema
from rag_core.sparse_encoder import encode_six_field_sparse
from rag_core.unified_chunker import build_unified_hierarchy, collect_semantic_boundary_candidates
from rag_core.zero_norm import extract_temporal_markers, to_ascii_digits

_MAX_FACT_ROWS_PER_TABLE = 50_000
_PERIOD_HEADER_RE = re.compile(
    r"(?:^|[\s_\-/])(period|year|date|month|quarter|fy|سال|دوره|تاریخ|ماه|فصل)(?:$|[\s_\-/])",
    re.IGNORECASE,
)
_SUMMARY_ROW_RE = re.compile(
    r"^\s*(?:جمع|مجموع|جمع\s+کل|مجموع\s+کل|جمع‌بندی|جمع\s+بندی|سرجمع|total|grand\s+total|subtotal|sum)\s*[:：\-]?\s*$",
    re.IGNORECASE,
)
_PERCENT_OR_COUNT_COL_RE = re.compile(
    r"(?:درصد|%|نرخ|سهم|نسبت|تعداد|نفر|عدد|روز|ماه|سال|ساعت|واحد|امتیاز|رتبه|rate|ratio|percent|pct|count|qty|quantity|days|hours|units|score)",
    re.IGNORECASE,
)
_PROSE_FACT_RE = re.compile(
    r"(?:^|[\n•\-*])\s*([^\n:：]{3,60}?)\s*[:：]\s*([-−]?[0-9۰-۹٠-٩][0-9۰-۹٠-٩,٬٫.]*)\s*(میلیارد\s*ریال|میلیون\s*ریال|میلیارد\s*تومان|میلیون\s*تومان|ریال|تومان|دلار|یورو|درصد|%|نفر|روز|mg/dL|mg|mmol/L|USD|EUR|IRR)?",
    re.IGNORECASE,
)


def _is_summary_row(headers: list[str], row_dict: dict[str, Any]) -> bool:
    """Detect leading-label total/subtotal rows so deterministic aggregations never double-count."""
    for col in headers[:3]:
        val = str(row_dict.get(col) or "").strip()
        if val and (_SUMMARY_ROW_RE.match(val) or is_summary_row_label(val)):
            return True
    return False


def _infer_unit_and_currency(col_header: str, raw_val: object) -> tuple[str, str]:
    """Infer unit and currency strictly from column header or cell value without corrupting %/count columns."""
    combined = f"{col_header} {raw_val or ''}"
    unit = ""
    currency = ""
    if "%" in combined or "درصد" in combined or "percent" in combined.lower():
        return "%", ""
    if _PERCENT_OR_COUNT_COL_RE.search(col_header):
        for u in ("نفر", "عدد", "روز", "ساعت", "ماه", "mg/dL", "mg", "mmol/L"):
            if u in combined:
                unit = u
                break
        return unit, ""
    if "میلیارد ریال" in combined:
        return "میلیارد ریال", "IRR"
    if "میلیون ریال" in combined:
        return "میلیون ریال", "IRR"
    if "میلیارد تومان" in combined:
        return "میلیارد تومان", "IRT"
    if "میلیون تومان" in combined:
        return "میلیون تومان", "IRT"
    if "ریال" in combined or "IRR" in combined:
        return "ریال", "IRR"
    if "تومان" in combined or "IRT" in combined:
        return "تومان", "IRT"
    if "دلار" in combined or "USD" in combined or "$" in combined:
        return "دلار", "USD"
    if "یورو" in combined or "EUR" in combined or "€" in combined:
        return "یورو", "EUR"
    return unit, currency


def _detect_row_period(
    headers: list[str],
    row_dict: dict[str, Any],
    fallback_period: str,
) -> tuple[str, set[str]]:
    """Identify explicit period/date columns in a table row so multi-year spreadsheets keep exact row periods."""
    period_cols: set[str] = set()
    period_values: list[str] = []
    for col in headers:
        if _PERIOD_HEADER_RE.search(col):
            period_cols.add(col)
            val = str(row_dict.get(col) or "").strip()
            if val:
                period_values.append(to_ascii_digits(val))
    if period_values:
        return " ".join(period_values)[:120], period_cols
    return fallback_period, period_cols


async def _publish_stage(
    redis_client: Any | None,
    job_id: str,
    stage: str,
    progress_pct: int,
    status: str = "running",
    extra: dict[str, Any] | None = None,
) -> None:
    if redis_client is None:
        return
    payload = {"jobId": job_id, "stage": stage, "progressPct": progress_pct, "status": status, **(extra or {})}
    try:
        await redis_client.publish(f"lenz:job:{job_id}", json.dumps(payload))
    except Exception:
        pass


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
            if checkpoint_data:
                merged = dict(job.checkpoint_json or {})
                merged.update(checkpoint_data)
                job.checkpoint_json = merged


async def run_seven_stage_ingestion(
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
    raw_text_override: str | None,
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
) -> dict[str, Any]:
    """Execute the complete 7-stage resumable ingestion pipeline for one document."""
    chunks_col = (target_collections or {}).get("chunks") or CHUNKS_ALIAS
    sections_col = (target_collections or {}).get("sections") or SECTIONS_ALIAS
    tables_col = (target_collections or {}).get("tables") or TABLES_ALIAS

    try:
        # Stage 1 [10%]: Load workspace domain/prompt context and binary blob or raw text override.
        await _checkpoint(session_factory, owner_id, job_id, "blob_loaded", 10)
        await _publish_stage(redis_client, job_id, "blob_loaded", 10)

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
            vlm_prompt_override = resolve_stage_prompt("vlm_ocr", prompt_ctx).system_prompt or None
            schema_prompt_override = resolve_stage_prompt("schema_extraction", prompt_ctx).system_prompt or None
            table_schema_prompt_override = resolve_stage_prompt("table_schema_extraction", prompt_ctx).system_prompt or None
            contextual_prompt_override = resolve_stage_prompt("contextual_enrichment", prompt_ctx).system_prompt or None
        except Exception as dp_exc:
            logger.warning("Failed to resolve workspace domain/prompt context for ingestion (doc=%s): %s", document_id, dp_exc)

        data_bytes = b""
        if raw_text_override is None and storage_key and storage_driver:
            driver = blob_drivers.get(storage_driver)
            if driver is None:
                raise RuntimeError(f"Unknown blob driver: {storage_driver}")
            data_bytes = await driver.get_bytes(storage_key)

        # Stage 2 [25%]: Native Parse (PyMuPDF / Polars+Calamine / docx) + Per-Page Persian BiDi Triage -> Selective VLM.
        await _checkpoint(session_factory, owner_id, job_id, "parsed", 25)
        await _publish_stage(redis_client, job_id, "parsed", 25)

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
            parse_result = await parse_binary_document(
                filename=filename,
                data=data_bytes,
                vlm_repair=_vlm_cb if has_vlm_endpoint else None,
            )

        # Stage 3 [45%]: Zero-Norm Layout Stitching + Semantic Valley Unified v4 Hierarchical Chunker.
        await _checkpoint(session_factory, owner_id, job_id, "chunked", 45)
        await _publish_stage(redis_client, job_id, "chunked", 45)

        parent_max_tokens = int(rag_config.get("parentMaxTokens") or 1400)
        child_target_tokens = int(rag_config.get("childTargetTokens") or 340)
        embed_runner = str(rag_config.get("embeddingRunnerKind") or "openai_compatible")
        embed_url = str(rag_config.get("embeddingBaseUrl") or "")
        embed_model = str(rag_config.get("embeddingModelId") or "")
        embed_dims = int(rag_config.get("embeddingDimensions") or 768)
        doc_prefix = str(rag_config.get("embeddingDocumentPrefix") or "")

        sentence_embeddings: dict[int, list[float]] | None = None
        if embed_model and (embed_url or embed_runner == "gemini"):
            boundary_lines = collect_semantic_boundary_candidates(
                parse_result.raw_text,
                parent_max_tokens=parent_max_tokens,
            )
            if len(boundary_lines) >= 4:
                try:
                    line_nums = list(boundary_lines.keys())
                    line_vecs = await embed_texts(
                        texts=[boundary_lines[ln] for ln in line_nums],
                        runner_kind=embed_runner,
                        base_url=embed_url,
                        model_id=embed_model,
                        dimensions=embed_dims,
                        prefix=doc_prefix,
                        air_gapped=air_gapped,
                        redis_client=redis_client,
                    )
                    if len(line_vecs) == len(line_nums):
                        sentence_embeddings = dict(zip(line_nums, line_vecs))
                except Exception as exc:
                    logger.warning("Semantic boundary embedding failed (doc=%s); falling back to punctuation splits: %s", document_id, exc)

        hierarchy = build_unified_hierarchy(
            doc_id=document_id,
            raw_text=parse_result.raw_text,
            parent_max_tokens=parent_max_tokens,
            child_target_tokens=child_target_tokens,
            sentence_embeddings=sentence_embeddings,
            toc=parse_result.metadata.get("toc") if isinstance(parse_result.metadata, dict) else None,
        )

        # Stage 4 [65%]: Bounded-Parallel Full Section & Table LLM Schema Extraction.
        await _checkpoint(session_factory, owner_id, job_id, "schema_extracted", 65)
        await _publish_stage(redis_client, job_id, "schema_extracted", 65)

        section_schemas, failed_section_ids = await extract_sections_bounded(
            list(hierarchy.sections),
            document_title=filename,
            rag_config=rag_config,
            air_gapped=air_gapped,
            domain_profile=domain_profile,
            system_prompt_override=schema_prompt_override,
        )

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
        await _publish_stage(redis_client, job_id, "embedded", 80)

        chunk_content_texts = []
        chunk_context_texts = []
        chunk_sparse_vecs = []
        for chk in hierarchy.chunks:
            sec_meta = section_schemas.get(chk.parent_section_id, {})
            llm_ctx = chunk_contexts.get(chk.chunk_id) or str(sec_meta.get("sectionSummary") or "")
            domains_str = " ".join(str(d) for d in (sec_meta.get("domains") or []))
            ent_names = " ".join(
                str(e.get("name", "")) for e in (sec_meta.get("entities") or []) if isinstance(e, dict)
            )
            formula_str = " ".join(chk.formula_symbols[:10]) if chk.formula_symbols else ""
            meta_str = f"{domains_str} {ent_names} {formula_str}".strip()
            header_prefix = f"[{folder_path or ''} | {chk.heading_path} | {llm_ctx}]"
            chunk_content_texts.append(f"{header_prefix}\n{chk.text}")
            chunk_context_texts.append(f"{chk.heading_path} {llm_ctx} {meta_str}".strip() or chk.text[:240])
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
            f"{sec.heading_path} {section_schemas.get(sec.section_id, {}).get('sectionSummary', '')}".strip()
            for sec in hierarchy.sections
        ]
        table_card_texts = [
            f"{tbl.sheet_name} {t_schema.get('tablePurpose', '')} {tbl.scale_label} {tbl.currency_hint} {' '.join(tbl.headers)}".strip()
            for tbl, t_schema in zip(parse_result.tables, table_schemas)
        ]

        dense_content: list[list[float]] = []
        dense_context: list[list[float]] = []
        dense_summary: list[list[float]] = []
        dense_table: list[list[float]] = []
        dense_embedding_configured = bool(embed_model and (embed_url or embed_runner == "gemini"))
        dense_embedding_error: str | None = None

        if dense_embedding_configured:
            try:
                dense_content = await embed_texts(
                    texts=chunk_content_texts,
                    runner_kind=embed_runner,
                    base_url=embed_url,
                    model_id=embed_model,
                    dimensions=embed_dims,
                    prefix=doc_prefix,
                    air_gapped=air_gapped,
                    redis_client=redis_client,
                )
                dense_context = await embed_texts(
                    texts=chunk_context_texts,
                    runner_kind=embed_runner,
                    base_url=embed_url,
                    model_id=embed_model,
                    dimensions=embed_dims,
                    prefix=doc_prefix,
                    air_gapped=air_gapped,
                    redis_client=redis_client,
                )
                dense_summary = await embed_texts(
                    texts=section_summary_texts,
                    runner_kind=embed_runner,
                    base_url=embed_url,
                    model_id=embed_model,
                    dimensions=embed_dims,
                    prefix=doc_prefix,
                    air_gapped=air_gapped,
                    redis_client=redis_client,
                )
                dense_table = await embed_texts(
                    texts=table_card_texts,
                    runner_kind=embed_runner,
                    base_url=embed_url,
                    model_id=embed_model,
                    dimensions=embed_dims,
                    prefix=doc_prefix,
                    air_gapped=air_gapped,
                    redis_client=redis_client,
                )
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
            checkpoint_data={"denseEmbeddingError": dense_embedding_error} if dense_embedding_error else None,
        )
        await _publish_stage(redis_client, job_id, "pg_committed", 92)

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
            doc = await session.get(DocumentRow, document_id)
            if doc is None:
                raise RuntimeError("Document record disappeared during ingestion.")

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
                            "is_deleted": False,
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
                            "is_deleted": False,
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
            for t_idx, (tbl, t_schema) in enumerate(zip(parse_result.tables, table_schemas)):
                tbl_id = f"{document_id}__tbl_{t_idx}"
                merged_footnotes = list(
                    dict.fromkeys([*list(tbl.footnotes), *[str(x) for x in (t_schema.get("footnotes") or []) if x]])
                )
                tbl_scale = Decimal(str(tbl.scale_factor or 1.0))
                session.add(
                    ExtractedTableRow(
                        id=tbl_id,
                        owner_id=owner_id,
                        document_id=document_id,
                        sheet_name=tbl.sheet_name,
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
                for r_idx, row_dict in enumerate(tbl.rows[:_MAX_FACT_ROWS_PER_TABLE]):
                    if _is_summary_row(tbl.headers, row_dict):
                        continue
                    row_period, period_cols = _detect_row_period(tbl.headers, row_dict, fallback_period)
                    row_iso_date: str | None = temporal.get("iso_date")
                    if row_period:
                        row_temporal = extract_temporal_markers(f"سال {row_period}")
                        for yr in row_temporal.get("jalali_years") or []:
                            table_years.add(int(yr))
                        if row_temporal.get("iso_date"):
                            row_iso_date = str(row_temporal["iso_date"])
                    entity_col = next(
                        (
                            c
                            for c in tbl.headers
                            if c not in period_cols
                            and not is_identifier_column(c)
                            and not is_unit_column(c)
                            and not is_reference_range_column(c)
                        ),
                        next((c for c in tbl.headers if c not in period_cols), tbl.headers[0] if tbl.headers else ""),
                    )
                    entity_label = str(row_dict.get(entity_col, "")).strip() if entity_col else ""
                    for col in tbl.headers:
                        if (
                            col == entity_col
                            or col in period_cols
                            or is_identifier_column(col)
                            or is_reference_range_column(col)
                            or is_unit_column(col)
                        ):
                            continue
                        raw_cell = row_dict.get(col)
                        dec, scale_dec, cell_cur, cell_unit = parse_financial_cell(
                            raw_cell,
                            table_scale=tbl_scale,
                            default_currency=tbl.currency_hint or "",
                        )
                        if dec is not None:
                            inferred_unit, inferred_currency = _infer_unit_and_currency(col, raw_cell)
                            final_unit = cell_unit or inferred_unit or tbl.unit_hint or tbl.scale_label
                            final_cur = cell_cur or inferred_currency or tbl.currency_hint
                            # Percentages/ratios/counts must NEVER inherit the table-wide monetary scale factor.
                            if final_unit == "%" or _PERCENT_OR_COUNT_COL_RE.search(col):
                                scale_dec = Decimal("1")
                                final_cur = ""
                            norm_val = dec * scale_dec
                            table_fact_metrics.add(col[:120])
                            session.add(
                                ExtractedFactRow(
                                    id=f"{tbl_id}__f_{r_idx}_{fact_count}",
                                    owner_id=owner_id,
                                    document_id=document_id,
                                    table_id=tbl_id,
                                    chunk_id=table_chunk_id,
                                    row_index=r_idx,
                                    metric=col[:240],
                                    entity=entity_label[:240],
                                    period=row_period,
                                    iso_date=row_iso_date,
                                    numeric_value=dec,
                                    scale_factor=scale_dec,
                                    normalized_value=norm_val,
                                    raw_value_text=str(raw_cell)[:120],
                                    unit=final_unit[:64],
                                    currency=final_cur[:32],
                                    source_quote=f"{tbl.sheet_name} | {entity_label} | {col}={raw_cell}"[:400],
                                    metadata_json={"is_summary_row": False, "scale_label": tbl.scale_label},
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
                            "is_deleted": False,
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

        # Stage 7 [100%]: Batch Qdrant gRPC Upsert across all 3 tiers.
        if qdrant is not None:
            try:
                if purge_existing_vectors:
                    # Delete stale points synchronously before upserting so reindex never races an async outbox delete.
                    await qdrant.delete_document_points(
                        owner_id=owner_id,
                        document_id=document_id,
                        collections=(chunks_col, sections_col, tables_col),
                    )
                await qdrant.upsert_tier_points(collection_or_alias=chunks_col, points=chunk_points)
                await qdrant.upsert_tier_points(collection_or_alias=sections_col, points=section_points)
                await qdrant.upsert_tier_points(collection_or_alias=tables_col, points=table_points)
            except Exception as q_exc:
                logger.warning("Qdrant direct upsert failed for doc %s; queuing transactional outbox: %s", document_id, q_exc)
                # Fall back to transactional outbox with JSON-safe SparseVector serialization for automatic worker retry.
                async with tenant_session(session_factory, owner_id) as session:
                    if purge_existing_vectors:
                        session.add(
                            VectorSyncOutboxRow(
                                owner_id=owner_id,
                                operation="delete_document",
                                entity_id=document_id,
                                payload_json={"collections": [chunks_col, sections_col, tables_col]},
                            )
                        )
                    for tier_name, col_name, pts in (
                        ("chunks", chunks_col, chunk_points),
                        ("sections", sections_col, section_points),
                        ("tables", tables_col, table_points),
                    ):
                        if pts:
                            session.add(
                                VectorSyncOutboxRow(
                                    owner_id=owner_id,
                                    operation="upsert_tier_points",
                                    entity_id=document_id,
                                    payload_json={
                                        "tier": tier_name,
                                        "collection": col_name,
                                        "points": serialize_points_for_outbox(pts),
                                    },
                                )
                            )

        await _checkpoint(session_factory, owner_id, job_id, "ready", 100, status="ready")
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
        }
        await _publish_stage(redis_client, job_id, "ready", 100, status="ready", extra=summary)
        return summary
    except Exception as exc:
        async with tenant_session(session_factory, owner_id) as session:
            job = await session.get(IngestionJobRow, job_id)
            if job is not None:
                job.status = "failed"
                job.error_message = str(exc)[:1000]
        await _publish_stage(redis_client, job_id, "failed", 0, status="failed", extra={"error": str(exc)})
        raise
