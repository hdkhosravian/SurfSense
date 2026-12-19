"""Exact 6-field weighted zero-normalization Okapi BM25F + char 4-gram sparse encoder for Qdrant Modifier.IDF."""

from __future__ import annotations

import hashlib
from collections import Counter

from qdrant_store.protocol import SparseVectorData
from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm

# Exact 6-field lexical weights ported 1-to-1 from lib/persian-rag/hybrid-retriever.ts.
FIELD_WEIGHTS: dict[str, float] = {
    "text": 1.00,
    "heading": 1.45,
    "llm_context": 1.30,
    "meta": 1.15,
    "folder_path": 0.95,
    "title": 0.70,
}

# Okapi BM25F calibration constants per field (k1 saturation, b length-norm, expected avgdl).
BM25_K1 = 1.5
FIELD_BM25_B: dict[str, float] = {
    "text": 0.75,
    "heading": 0.35,
    "llm_context": 0.50,
    "meta": 0.30,
    "folder_path": 0.30,
    "title": 0.35,
}
FIELD_EXPECTED_AVGDL: dict[str, float] = {
    "text": 160.0,
    "heading": 10.0,
    "llm_context": 35.0,
    "meta": 12.0,
    "folder_path": 6.0,
    "title": 8.0,
}

# 24-bit deterministic hash vocabulary space for Qdrant sparse vectors (zero external tokenizer needed).
_VOCAB_MODULO = 1 << 24
_CHAR_NGRAM_WEIGHT = 0.28


def token_to_sparse_index(token: str) -> int:
    """Map a verbatim token deterministically to a 24-bit positive integer index."""
    digest = hashlib.blake2b(token.encode("utf-8"), digest_size=4).digest()
    return int.from_bytes(digest, "big") % _VOCAB_MODULO


def _extract_char_4grams(token: str) -> list[str]:
    """Emit bounded character 4-grams for long tokens (>= 6 chars) to absorb OCR typos and rare medical/chemical names."""
    if len(token) < 6 or token.startswith("\\") or token.isdigit():
        return []
    clean = token.replace("\u200c", "")
    if len(clean) < 6:
        return []
    grams: list[str] = []
    # Cap at 6 evenly spaced 4-grams per long token to keep sparse vectors compact.
    step = max(1, (len(clean) - 3) // 6)
    for pos in range(0, len(clean) - 3, step):
        grams.append(f"g4:{clean[pos : pos + 4]}")
        if len(grams) >= 6:
            break
    return grams


def encode_six_field_sparse(
    *,
    text: str,
    heading: str = "",
    llm_context: str = "",
    meta: str = "",
    folder_path: str = "",
    title: str = "",
) -> SparseVectorData:
    """Build a 6-field Okapi BM25F + char-ngram sparse vector preserving verbatim Persian/Arabic/Math script."""
    field_inputs = {
        "text": text,
        "heading": heading,
        "llm_context": llm_context,
        "meta": meta,
        "folder_path": folder_path,
        "title": title,
    }
    pseudo_tf: dict[int, float] = {}
    for field_name, content in field_inputs.items():
        if not content:
            continue
        tokens = tokenize_zero_norm(content)
        if not tokens:
            continue
        weight = FIELD_WEIGHTS[field_name]
        b = FIELD_BM25_B[field_name]
        avgdl = FIELD_EXPECTED_AVGDL[field_name]
        dl = float(len(tokens))
        norm = max(0.25, 1.0 - b + b * (dl / avgdl))
        counts = Counter(tokens)
        for tok, count in counts.items():
            idx = token_to_sparse_index(tok)
            pseudo_tf[idx] = pseudo_tf.get(idx, 0.0) + (weight * (count / norm))
            if field_name in ("text", "heading", "title"):
                for gram in _extract_char_4grams(tok):
                    g_idx = token_to_sparse_index(gram)
                    pseudo_tf[g_idx] = pseudo_tf.get(g_idx, 0.0) + (weight * _CHAR_NGRAM_WEIGHT * (count / norm))

    if not pseudo_tf:
        return SparseVectorData(indices=(), values=())

    # Apply global BM25F saturation so Qdrant Modifier.IDF dot product produces true Okapi BM25F scores.
    saturated = {
        idx: ((BM25_K1 + 1.0) * tf_val) / (BM25_K1 + tf_val)
        for idx, tf_val in pseudo_tf.items()
    }
    sorted_items = sorted(saturated.items())
    return SparseVectorData(
        indices=tuple(k for k, _ in sorted_items),
        values=tuple(round(v, 5) for _, v in sorted_items),
    )


def encode_sparse_query(query: str) -> SparseVectorData:
    """Expand query tokens strictly at query time into Persian/Arabic/ZWNJ/digit/LaTeX + char-4gram sparse indices."""
    groups = expand_query_variants(query)
    weights: dict[int, float] = {}
    for group in groups:
        for pos, variant in enumerate(group):
            idx = token_to_sparse_index(variant)
            w = 1.0 if pos == 0 else 0.85
            weights[idx] = max(weights.get(idx, 0.0), w)
        # Add mild char 4-gram fallback for the primary query token (OCR / medical / chemical typo resilience).
        if group:
            for gram in _extract_char_4grams(group[0]):
                g_idx = token_to_sparse_index(gram)
                weights[g_idx] = max(weights.get(g_idx, 0.0), _CHAR_NGRAM_WEIGHT)

    if not weights:
        return SparseVectorData(indices=(), values=())
    sorted_items = sorted(weights.items())
    return SparseVectorData(
        indices=tuple(k for k, _ in sorted_items),
        values=tuple(round(v, 5) for _, v in sorted_items),
    )
