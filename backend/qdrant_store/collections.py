"""3-tier Qdrant collection schema, atomic aliases, INT8 quantization, and 7-dimension payload indexes."""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass

CHUNKS_ALIAS = "lenz_chunks_active"
SECTIONS_ALIAS = "lenz_sections_active"
TABLES_ALIAS = "lenz_tables_active"

TIER_ALIASES: dict[str, str] = {
    "chunks": CHUNKS_ALIAS,
    "sections": SECTIONS_ALIAS,
    "tables": TABLES_ALIAS,
}

_SAFE_SLUG_RE = re.compile(r"[^a-zA-Z0-9_]+")


def physical_collection_name(tier: str, collection_key: str, dimensions: int) -> str:
    if tier not in TIER_ALIASES:
        raise ValueError(f"Unknown Qdrant tier: {tier}")
    clean_id = _SAFE_SLUG_RE.sub("_", collection_key.strip()).strip("_") or "default"
    return f"lenz_{tier}__idx_{clean_id}__d{dimensions}"


def vector_space_key(
    *, runner_kind: str, base_url: str, model_id: str, dimensions: int, document_prefix: str, send_dimensions_param: bool
) -> str:
    """Name the collections of everyone whose documents get the same vectors.

    Each collection costs Qdrant a fixed amount of memory, so people with the same model share three collections
    and are kept apart by `owner_id`, as in the default index. The address counts, because two servers can
    serve one model name with different vectors. The query prefix does not: it changes no stored vector.
    """
    settings = f"{runner_kind}|{base_url.strip().rstrip('/')}|{model_id.strip()}|{dimensions}|{document_prefix}|{send_dimensions_param}"
    return f"m_{hashlib.sha256(settings.encode()).hexdigest()[:20]}"


@dataclass(frozen=True, slots=True)
class PayloadIndexSpec:
    field_name: str
    schema_type: str  # keyword | bool | integer | float | datetime | text
    is_tenant: bool = False


# All 7 metadata dimensions explicitly indexed before bulk ingest.
COMMON_PAYLOAD_INDEXES: tuple[PayloadIndexSpec, ...] = (
    # 1. Tenant, RBAC & Scope
    PayloadIndexSpec("owner_id", "keyword", is_tenant=True),
    PayloadIndexSpec("container_type", "keyword"),
    PayloadIndexSpec("container_id", "keyword"),
    PayloadIndexSpec("folder_id", "keyword"),
    PayloadIndexSpec("folder_ancestor_ids", "keyword"),
    PayloadIndexSpec("document_id", "keyword"),
    PayloadIndexSpec("parent_section_id", "keyword"),
    PayloadIndexSpec("is_deleted", "bool"),
    PayloadIndexSpec("default_shared_to_workspaces", "bool"),
    # 2. Provenance & Structure
    PayloadIndexSpec("tier", "keyword"),
    PayloadIndexSpec("position", "integer"),
    PayloadIndexSpec("page_start", "integer"),
    PayloadIndexSpec("page_end", "integer"),
    PayloadIndexSpec("is_table", "bool"),
    PayloadIndexSpec("block_type", "keyword"),
    PayloadIndexSpec("has_math", "bool"),
    PayloadIndexSpec("formula_symbols", "keyword"),
    PayloadIndexSpec("format", "keyword"),
    PayloadIndexSpec("heading_path", "text"),
    PayloadIndexSpec("cross_references", "keyword"),
    # 3. Domain & Glossary (Dynamic Multi-Domain Support)
    PayloadIndexSpec("workspace_domain", "keyword"),
    PayloadIndexSpec("domain_profile_id", "keyword"),
    PayloadIndexSpec("document_category", "keyword"),
    PayloadIndexSpec("domains", "keyword"),
    PayloadIndexSpec("detected_genres", "keyword"),
    PayloadIndexSpec("record_subject", "keyword"),
    PayloadIndexSpec("custom_tags", "keyword"),
    PayloadIndexSpec("compliance_tags", "keyword"),
    PayloadIndexSpec("has_defined_terms", "bool"),
    PayloadIndexSpec("defined_term_names", "keyword"),
    # 4. Entity & Adaptive Graph
    PayloadIndexSpec("entity_names", "keyword"),
    PayloadIndexSpec("entity_types", "keyword"),
    PayloadIndexSpec("adaptive_attribute_keys", "keyword"),
    PayloadIndexSpec("adaptive_attribute_pairs", "keyword"),
    # 5. Bilingual Temporal & Versioning
    PayloadIndexSpec("iso_date", "datetime"),
    PayloadIndexSpec("temporal_valid_from", "datetime"),
    PayloadIndexSpec("temporal_valid_to", "datetime"),
    PayloadIndexSpec("jalali_date", "keyword"),
    PayloadIndexSpec("jalali_year", "integer"),
    PayloadIndexSpec("jalali_years", "integer"),
    PayloadIndexSpec("jalali_month", "integer"),
    PayloadIndexSpec("fiscal_period", "keyword"),
    PayloadIndexSpec("is_superseded", "bool"),
    PayloadIndexSpec("supersedes_doc_id", "keyword"),
    PayloadIndexSpec("superseded_by_doc_id", "keyword"),
    # 6. Privacy, Quality & Sync
    PayloadIndexSpec("sensitivity_flags", "keyword"),
    PayloadIndexSpec("is_redacted_for_server", "bool"),
    PayloadIndexSpec("redaction_policy_version", "keyword"),
    PayloadIndexSpec("triage_score", "float"),
    PayloadIndexSpec("bidi_warning", "bool"),
    PayloadIndexSpec("extraction_source", "keyword"),
    PayloadIndexSpec("content_sha256", "keyword"),
    PayloadIndexSpec("embedding_index_id", "keyword"),
    PayloadIndexSpec("sync_generation", "integer"),
)

# 7. Tier-Specific Routing Facets
TIER_PAYLOAD_INDEXES: dict[str, tuple[PayloadIndexSpec, ...]] = {
    "chunks": (
        PayloadIndexSpec("document_title", "text"),
        PayloadIndexSpec("folder_path", "text"),
    ),
    "sections": (
        PayloadIndexSpec("child_chunk_count", "integer"),
        PayloadIndexSpec("token_estimate", "integer"),
        PayloadIndexSpec("temporal_date_roles", "keyword"),
    ),
    "tables": (
        PayloadIndexSpec("sheet_name", "keyword"),
        PayloadIndexSpec("headers", "keyword"),
        PayloadIndexSpec("column_roles", "keyword"),
        PayloadIndexSpec("currencies", "keyword"),
        PayloadIndexSpec("units", "keyword"),
        PayloadIndexSpec("row_count", "integer"),
        PayloadIndexSpec("fact_metrics", "keyword"),
    ),
}
