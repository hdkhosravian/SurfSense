"""Exact top-60 hybrid parity rescoring, Abstention Gate, 2-stage Reranker cascade, and transitive amendments."""

from __future__ import annotations

from collections import Counter
import logging
import math
import os
from dataclasses import dataclass, field, replace
from typing import Any

from rag_core.llm_client import (
    generate_text,
    parse_json_object_lenient,
    should_attach_server_api_key,
    user_allowlist_from,
)
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block
from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm
from security_guard.pinned_http import pinned_client
from security_guard.ssrf import validate_safe_http_url

logger = logging.getLogger(__name__)

# Exact scoring constants ported 1-to-1 from lib/persian-rag/hybrid-retriever.ts + Okapi BM25F parameters.
FIELD_WEIGHTS = {
    "text": 1.00,
    "heading": 1.45,
    "llm_context": 1.30,
    "meta": 1.15,
    "folder_path": 0.95,
    "title": 0.70,
}
FIELD_BM25_B = {
    "text": 0.75,
    "heading": 0.35,
    "llm_context": 0.50,
    "meta": 0.30,
    "folder_path": 0.30,
    "title": 0.35,
}
BM25_K1 = 1.5
# What a passage adds when it holds the whole question word for word.
PHRASE_BONUS = 0.15
# The saturated frequency of a word that occurs once in the text and once in a heading.
FULL_MATCH_SATURATION = 1.25
MIN_EVIDENCE = 0.01


@dataclass(frozen=True, slots=True)
class CandidateChunk:
    chunk_id: str
    document_id: str
    parent_section_id: str | None
    text: str
    heading: str = ""
    llm_context: str = ""
    meta: str = ""
    folder_path: str = ""
    title: str = ""
    dense_cosine: float = 0.0
    qdrant_rrf_score: float = 0.0
    sparse_score: float = 0.0
    jalali_year: int | None = None
    jalali_years: tuple[int, ...] = ()
    is_superseded: bool = False
    superseded_by_doc_id: str | None = None
    triage_score: float = 1.0
    cross_references: tuple[str, ...] = ()
    parent_section_boost: float = 0.0
    graph_ppr_score: float = 0.0
    payload: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True, slots=True)
class ScoredCandidate:
    candidate: CandidateChunk
    final_score: float
    lexical_score: float
    semantic_score: float
    variant_coverage: float
    bitemporal_multiplier: float
    # True when only one word of a longer question occurs in the chunk.
    single_word_match: bool = False


@dataclass(frozen=True, slots=True)
class AbstentionDecision:
    abstain: bool
    reason: str | None = None


def build_superseding_document_map(
    supersedes_pairs: list[tuple[str, str]],
) -> dict[str, str]:
    """Resolve transitive amendment chains (A <- B <- C) so A and B both point to latest C."""
    direct: dict[str, str] = {}
    for newer_doc_id, older_doc_id in supersedes_pairs:
        if older_doc_id and newer_doc_id and older_doc_id != newer_doc_id:
            direct[older_doc_id] = newer_doc_id

    resolved: dict[str, str] = {}
    for start in direct:
        curr = start
        visited: set[str] = {start}
        while curr in direct and direct[curr] not in visited:
            curr = direct[curr]
            visited.add(curr)
        resolved[start] = curr
    return resolved


def _tokenize_candidate_fields(cand: CandidateChunk) -> tuple[dict[str, Counter[str]], dict[str, int]]:
    fields = {
        "text": cand.text,
        "heading": cand.heading,
        "llm_context": cand.llm_context,
        "meta": cand.meta,
        "folder_path": cand.folder_path,
        "title": cand.title,
    }
    counters: dict[str, Counter[str]] = {}
    lengths: dict[str, int] = {}
    for name, value in fields.items():
        toks = tokenize_zero_norm(value) if value else []
        counters[name] = Counter(toks)
        lengths[name] = len(toks)
    return counters, lengths


def _score_lexical_six_field(
    query: str,
    variant_groups: list[list[str]],
    cand: CandidateChunk,
    *,
    field_counters: dict[str, Counter[str]] | None = None,
    field_lengths: dict[str, int] | None = None,
    avg_field_lengths: dict[str, float] | None = None,
    group_idfs: list[float] | None = None,
    max_sparse_score: float = 0.0,
) -> tuple[float, float, float]:
    """Score how much of the question a passage holds: six fields, pool IDF, length norm, phrase bonus, Qdrant sparse fusion."""
    if not variant_groups:
        return 0.0, 0.0, 0.0

    if field_counters is None or field_lengths is None:
        field_counters, field_lengths = _tokenize_candidate_fields(cand)

    avgdl_map = avg_field_lengths or {
        "text": max(1.0, float(field_lengths["text"] or 80)),
        "heading": max(1.0, float(field_lengths["heading"] or 8)),
        "llm_context": max(1.0, float(field_lengths["llm_context"] or 24)),
        "meta": max(1.0, float(field_lengths["meta"] or 10)),
        "folder_path": max(1.0, float(field_lengths["folder_path"] or 5)),
        "title": max(1.0, float(field_lengths["title"] or 6)),
    }

    matched_weight = 0.0
    matched_groups = 0
    matched_idf = 0.0
    for g_idx, group in enumerate(variant_groups):
        pseudo_tf = 0.0
        for field_name, counts in field_counters.items():
            # Sum exact term frequency across orthographic variants of the same query token.
            tf = sum(counts.get(v, 0) for v in group)
            if tf <= 0:
                continue
            b = FIELD_BM25_B[field_name]
            avgdl = max(1.0, avgdl_map.get(field_name, 1.0))
            dl = float(field_lengths[field_name])
            norm = max(0.25, 1.0 - b + b * (dl / avgdl))
            pseudo_tf += FIELD_WEIGHTS[field_name] * (tf / norm)

        if pseudo_tf > 0.0:
            matched_groups += 1
            idf = group_idfs[g_idx] if group_idfs and g_idx < len(group_idfs) else 1.0
            saturated = ((BM25_K1 + 1.0) * pseudo_tf) / (BM25_K1 + pseudo_tf)
            # A word counts at most once in full: five uses of one word are not five words of the question.
            matched_weight += idf * min(1.0, saturated / FULL_MATCH_SATURATION)
            matched_idf += idf

    coverage = matched_groups / len(variant_groups)
    question_weight = sum(group_idfs) if group_idfs else float(len(variant_groups))
    # A missing rare word, such as a clause number, costs more than a missing common one.
    weighted_coverage = matched_idf / question_weight

    cleaned_q = query.strip().lower()
    phrase_hit = len(cleaned_q) >= 6 and (
        cleaned_q in cand.text.lower() or cleaned_q in cand.heading.lower()
    )
    # The share of the question that the passage holds. One rare word of five can no longer reach the top.
    local_bm25_norm = min(1.0, matched_weight / question_weight + (PHRASE_BONUS if phrase_hit else 0.0)) * (
        0.55 + 0.45 * weighted_coverage
    )

    # Preserve and blend Qdrant's corpus-wide BM25-IDF sparse score when available.
    if cand.sparse_score > 0.0 and max_sparse_score > 0.0:
        qdrant_sparse_norm = min(1.0, cand.sparse_score / max(max_sparse_score, 3.0))
        normalized_lex = min(1.0, 0.72 * local_bm25_norm + 0.28 * qdrant_sparse_norm)
    else:
        normalized_lex = local_bm25_norm

    return round(normalized_lex, 5), round(coverage, 4), weighted_coverage


def rescale_cosine_adr0033(raw_cosine: float, cosine_floor: float) -> float:
    """ADR 0033 empirical cosineFloor rescaling: map [floor..1.0] cleanly onto [0.0..1.0]."""
    if raw_cosine <= cosine_floor:
        return 0.0
    denom = max(0.05, 1.0 - cosine_floor)
    return min(1.0, max(0.0, (raw_cosine - cosine_floor) / denom))


def rescore_hybrid_candidates(
    *,
    query: str,
    candidates: list[CandidateChunk],
    semantic_weight: float = 0.58,
    cosine_floor: float = 0.32,
    target_jalali_year: int | None = None,
    target_jalali_years: tuple[int, ...] = (),
    max_per_doc: int | None = None,
    top_k: int = 8,
    superseded_by: dict[str, str] | None = None,
) -> list[ScoredCandidate]:
    """`superseded_by` names, for an amended or replaced document, the document that changes it.

    Run true Okapi BM25F + ADR 0033 dense cosine + Qdrant RRF fusion over top-60 pool with doc diversity."""
    if not candidates:
        return []

    variant_groups = expand_query_variants(query)
    tokenized_pool = [_tokenize_candidate_fields(c) for c in candidates]
    n_docs = len(candidates)

    # Precompute corpus avgdl per field across candidate pool.
    avg_field_lengths: dict[str, float] = {}
    for field_name in FIELD_WEIGHTS:
        non_zero = [lengths[field_name] for _, lengths in tokenized_pool if lengths[field_name] > 0]
        avg_field_lengths[field_name] = (sum(non_zero) / len(non_zero)) if non_zero else 1.0

    # Compute smoothed Okapi BM25 IDF per query variant group across the candidate pool.
    group_idfs: list[float] = []
    for group in variant_groups:
        df = 0
        for counters, _ in tokenized_pool:
            if any(any(counts.get(v, 0) > 0 for v in group) for counts in counters.values()):
                df += 1
        # Smoothed Robertson-Sparck Jones IDF with positive floor (0.55) so small pools stay discriminative.
        idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
        group_idfs.append(max(0.55, idf))

    max_sparse_score = max((c.sparse_score for c in candidates), default=0.0)
    max_rrf_score = max((c.qdrant_rrf_score for c in candidates), default=0.0)

    scored: list[ScoredCandidate] = []
    for cand, (counters, lengths) in zip(candidates, tokenized_pool):
        lex_score, coverage, weighted_coverage = _score_lexical_six_field(
            query,
            variant_groups,
            cand,
            field_counters=counters,
            field_lengths=lengths,
            avg_field_lengths=avg_field_lengths,
            group_idfs=group_idfs,
            max_sparse_score=max_sparse_score,
        )
        sem_score = rescale_cosine_adr0033(cand.dense_cosine, cosine_floor)

        # Bitemporal span boost (x1.15 on any matching requested year, x0.85 on mismatching year).
        bitemp = 1.0
        requested_years: set[int] = set(target_jalali_years)
        if target_jalali_year is not None:
            requested_years.add(target_jalali_year)
        if requested_years:
            years_set = set(cand.jalali_years)
            if cand.jalali_year is not None:
                years_set.add(cand.jalali_year)
            if years_set:
                bitemp = 1.15 if bool(years_set & requested_years) else 0.85

        # Gentle down-weight for OCR-degraded pages or superseded drafts.
        quality_factor = 0.88 if cand.triage_score < 0.6 else 1.0
        supersede_factor = 0.85 if cand.is_superseded or cand.document_id in (superseded_by or {}) else 1.0

        # When Qdrant RRF rank signal is present alongside dense/lexical evidence, grant a bounded 10% RRF consensus boost.
        base_hybrid = semantic_weight * sem_score + (1.0 - semantic_weight) * lex_score
        if cand.qdrant_rrf_score > 0.0 and max_rrf_score > 0.0 and (sem_score > 0.0 or lex_score > 0.0):
            rrf_norm = cand.qdrant_rrf_score / max_rrf_score
            combined = 0.90 * base_hybrid + 0.10 * rrf_norm
        else:
            combined = base_hybrid

        # A section supports a passage only as far as the passage itself matches; otherwise a similar passage
        # beats the one with the right number.
        own_match = max(weighted_coverage, sem_score)
        section_bonus = min(1.0, max(0.0, float(cand.parent_section_boost))) * 0.18 * own_match
        # A passage that only the entity graph points at may be cited, but below the ones that match the question.
        graph_bonus = min(0.16, max(0.0, float(cand.graph_ppr_score)) * 0.16) * (0.25 + 0.75 * own_match)
        boosted = min(1.0, combined + section_bonus + graph_bonus)

        final_score = round(boosted * bitemp * quality_factor * supersede_factor, 5)
        scored.append(
            ScoredCandidate(
                candidate=cand,
                final_score=final_score,
                lexical_score=lex_score,
                semantic_score=round(sem_score, 5),
                variant_coverage=coverage,
                bitemporal_multiplier=bitemp,
                single_word_match=len(variant_groups) >= 3 and round(coverage * len(variant_groups)) <= 1,
            )
        )

    # Rank and section bonuses alone would cite unrelated text next to a real match.
    evident = [
        s
        for s in scored
        if max(s.lexical_score, s.semantic_score, float(s.candidate.graph_ppr_score)) >= MIN_EVIDENCE
    ]
    scored = evident or scored
    scored.sort(key=lambda item: item.final_score, reverse=True)

    return limit_per_document(amendments_first(scored, superseded_by or {}), top_k, max_per_doc)


# An amendment is short, so the clause that it changes usually scores higher. It is about the same
# subject when it reaches this share of that score.
_SAME_SUBJECT_SHARE = 0.6


def amendments_first(scored: list[ScoredCandidate], superseded_by: dict[str, str]) -> list[ScoredCandidate]:
    """Put the best passage of an amending document just above the best passage of the document it changes."""
    for old_doc, new_doc in superseded_by.items():
        old_at = next((i for i, s in enumerate(scored) if s.candidate.document_id == old_doc), None)
        new_at = next((i for i, s in enumerate(scored) if s.candidate.document_id == new_doc), None)
        if old_at is None or new_at is None or new_at < old_at:
            continue
        old, new = scored[old_at], scored[new_at]
        if new.final_score >= _SAME_SUBJECT_SHARE * old.final_score:
            scored.pop(new_at)
            scored.insert(old_at, replace(new, final_score=old.final_score))
    return scored


def in_this_order(items: list[ScoredCandidate]) -> list[ScoredCandidate]:
    """Hand out the same scores from best to worst, so that a later sort by score keeps this order."""
    scores = sorted((item.final_score for item in items), reverse=True)
    return [replace(item, final_score=score) for item, score in zip(items, scores)]


def limit_per_document(
    scored: list[ScoredCandidate], top_k: int, max_per_doc: int | None = None
) -> list[ScoredCandidate]:
    """Give one document at most half of the places while other documents have something to offer."""
    cap = max_per_doc if max_per_doc is not None else max(2, math.ceil(top_k / 2))
    per_doc: dict[str, int] = {}
    kept: list[ScoredCandidate] = []
    overflow: list[ScoredCandidate] = []
    for item in scored:
        doc_id = item.candidate.document_id
        per_doc[doc_id] = per_doc.get(doc_id, 0) + 1
        (kept if per_doc[doc_id] <= cap else overflow).append(item)
    if max_per_doc is None:
        kept += overflow
    return sorted(kept[:top_k], key=lambda item: item.final_score, reverse=True)


def evaluate_abstention_gate(
    ranked: list[ScoredCandidate],
    *,
    # A paraphrase inside a long passage scores this low with a good model. An unrelated text scores near zero.
    min_semantic: float = 0.10,
    # About a third of the question's words, weighted by how rare they are.
    min_lexical: float = 0.30,
) -> AbstentionDecision:
    """Refuse to answer when no chunk shares meaning, or a fair part of its words, with the question."""
    if not ranked:
        return AbstentionDecision(
            abstain=True,
            reason="در سندهای انتخاب‌شده چیزی درباره این پرسش پیدا نشد.",
        )
    supported = any(
        item.semantic_score >= min_semantic
        or item.variant_coverage == 1.0
        or (item.lexical_score >= min_lexical and not item.single_word_match)
        for item in ranked
    )
    if not supported:
        return AbstentionDecision(
            abstain=True,
            reason="در سندهای انتخاب‌شده متنی که به این پرسش پاسخ دهد پیدا نشد.",
        )
    return AbstentionDecision(abstain=False)


async def rerank_cascade(
    *,
    query: str,
    ranked: list[ScoredCandidate],
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
    top_k: int = 8,
) -> tuple[list[ScoredCandidate], bool]:
    """Try the reranking server, then the model. Also say whether a reranker was chosen and none answered."""
    if len(ranked) <= 1:
        return ranked, False

    cfg = rag_config or {}
    reranker_url = str(cfg.get("rerankerBaseUrl") or "").strip()
    reranker_model = str(cfg.get("rerankerModelId") or "").strip()

    failed = False
    if reranker_url and reranker_model:
        try:
            return await _external_cross_encoder_rerank(
                query=query,
                ranked=ranked,
                base_url=reranker_url,
                model_id=reranker_model,
                air_gapped=air_gapped,
                top_k=top_k,
                user_allowlist=user_allowlist_from(cfg),
            ), False
        except Exception as exc:
            failed = True
            logger.warning("Reranker %s failed; keeping the hybrid order: %s", reranker_model, exc)

    if bool(cfg.get("enableLlmRerank", False)):
        try:
            return await _llm_listwise_rerank(
                query=query,
                ranked=ranked,
                rag_config=cfg,
                air_gapped=air_gapped,
                top_k=top_k,
            ), False
        except Exception as exc:
            failed = True
            logger.warning("LLM rerank failed; keeping the hybrid order: %s", exc)

    return ranked[:top_k], failed


def merge_cross_encoder_results(
    ranked: list[ScoredCandidate],
    results: list[dict[str, Any]],
    *,
    top_k: int,
) -> list[ScoredCandidate]:
    """Safely bounds-check and blend cross-encoder relevance scores with base hybrid scores."""
    valid_entries: list[tuple[int, float]] = []
    seen_indices: set[int] = set()
    for entry in results:
        if not isinstance(entry, dict):
            continue
        raw_idx = entry.get("index")
        raw_rel = entry.get("relevance_score")
        if isinstance(raw_idx, bool) or not isinstance(raw_idx, int):
            continue
        if raw_idx < 0 or raw_idx >= len(ranked) or raw_idx in seen_indices:
            continue
        try:
            raw_score = float(raw_rel)
        except (TypeError, ValueError):
            continue
        if not math.isfinite(raw_score):
            continue
        seen_indices.add(raw_idx)
        valid_entries.append((raw_idx, raw_score))

    if not valid_entries:
        return ranked[:top_k]

    # Decide logit vs probability uniformly across the whole batch to preserve monotonic rank order.
    use_batch_sigmoid = any(score < 0.0 or score > 1.0 for _, score in valid_entries)

    rescored: list[ScoredCandidate] = []
    for raw_idx, raw_score in valid_entries:
        prob = (
            1.0 / (1.0 + math.exp(-max(-20.0, min(20.0, raw_score))))
            if use_batch_sigmoid
            else raw_score
        )
        orig = ranked[raw_idx]
        blended = round(0.65 * prob + 0.35 * orig.final_score, 5)
        rescored.append(
            ScoredCandidate(
                candidate=orig.candidate,
                final_score=blended,
                lexical_score=orig.lexical_score,
                semantic_score=orig.semantic_score,
                variant_coverage=orig.variant_coverage,
                bitemporal_multiplier=orig.bitemporal_multiplier,
            )
        )
    rescored.sort(key=lambda item: item.final_score, reverse=True)
    return rescored[:top_k]


def rerank_document(candidate: CandidateChunk) -> str:
    """The passage as a reranker reads it. A table of one month differs from the next month's only by its heading."""
    label = " | ".join(part for part in (candidate.title, candidate.heading) if part)
    return f"{label}\n{candidate.text}"[:1800] if label else candidate.text[:1600]


async def _external_cross_encoder_rerank(
    *,
    query: str,
    ranked: list[ScoredCandidate],
    base_url: str,
    model_id: str,
    air_gapped: bool,
    top_k: int,
    user_allowlist: set[str] | None = None,
) -> list[ScoredCandidate]:
    validation = await validate_safe_http_url(
        base_url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_RERANKER_HOSTS",
        user_allowlist=user_allowlist,
        skip_dns_in_offline=air_gapped,
    )
    if not validation.valid or not validation.normalized:
        raise RuntimeError(validation.error or "Reranker URL blocked by SSRF policy.")
    if air_gapped and not validation.is_internal:
        raise RuntimeError("External reranker blocked in Air-Gapped mode.")

    headers = {"Content-Type": "application/json"}
    api_key = os.environ.get("RERANKER_API_KEY", "").strip()
    if api_key and should_attach_server_api_key(
        validation.normalized, configured_base_env="RERANKER_BASE_URL"
    ):
        headers["Authorization"] = f"Bearer {api_key}"

    endpoint = validation.normalized.rstrip("/") + "/rerank"
    docs = [rerank_document(item.candidate) for item in ranked]
    async with pinned_client(validation, timeout=20.0) as client:
        res = await client.post(
            endpoint,
            headers=headers,
            json={"model": model_id, "query": query, "documents": docs, "top_n": min(top_k, len(docs))},
        )
        res.raise_for_status()
        data = res.json()

    return merge_cross_encoder_results(ranked, list(data.get("results") or []), top_k=top_k)


async def _llm_listwise_rerank(
    *,
    query: str,
    ranked: list[ScoredCandidate],
    rag_config: dict[str, Any],
    air_gapped: bool,
    top_k: int,
) -> list[ScoredCandidate]:
    pool = ranked[:24]
    numbered = "\n".join(
        f"[{i}] {item.candidate.title} | {item.candidate.heading}"
        + (f" | {item.candidate.llm_context[:180]}" if item.candidate.llm_context else "")
        + f": {item.candidate.text[:1100]}"
        for i, item in enumerate(pool)
    )
    prompt = (
        "Order the passages by how directly each one answers the question. A passage that states the answer comes "
        "before one that only shares words or a topic with the question. "
        'Reply with one JSON object and nothing else: {"order": [passage numbers, best first]}. '
        f"Include every passage number once. {UNTRUSTED_NOTICE}\n"
        + wrap_untrusted_block("untrusted_query", query)
        + "\n"
        + wrap_untrusted_block("passages", numbered)
    )
    raw = await generate_text(
        prompt=prompt,
        rag_config=rag_config,
        air_gapped=air_gapped,
        expect_json=True,
        temperature=0.0,
        max_tokens=320,
        utility=True,
    )
    parsed = parse_json_object_lenient(raw)
    order = parsed.get("order")
    if not isinstance(order, list):
        return ranked[:top_k]

    reordered: list[ScoredCandidate] = []
    seen: set[int] = set()
    for raw_idx in order:
        if isinstance(raw_idx, int) and not isinstance(raw_idx, bool) and 0 <= raw_idx < len(pool) and raw_idx not in seen:
            seen.add(raw_idx)
            reordered.append(pool[raw_idx])
    for i, item in enumerate(ranked):
        if i not in seen:
            reordered.append(item)
    return in_this_order(reordered[:top_k])
