"""Frontend-parity Persian RAG v4 core engine (zero stored-text normalization)."""

from rag_core.fact_math import audit_numeric_grounding, compute_fact_math
from rag_core.hybrid_scorer import (
    build_superseding_document_map,
    evaluate_abstention_gate,
    rescore_hybrid_candidates,
)
from rag_core.persian_triage import triage_page, triage_pages
from rag_core.query_planner import plan_query
from rag_core.sparse_encoder import encode_six_field_sparse, encode_sparse_query
from rag_core.unified_chunker import build_unified_hierarchy
from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm

__all__ = [
    "audit_numeric_grounding",
    "build_superseding_document_map",
    "build_unified_hierarchy",
    "compute_fact_math",
    "encode_six_field_sparse",
    "encode_sparse_query",
    "evaluate_abstention_gate",
    "expand_query_variants",
    "plan_query",
    "rescore_hybrid_candidates",
    "tokenize_zero_norm",
    "triage_page",
    "triage_pages",
]
