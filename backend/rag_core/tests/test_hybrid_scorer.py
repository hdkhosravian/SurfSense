from __future__ import annotations

from rag_core.hybrid_scorer import CandidateChunk, ScoredCandidate, limit_per_document, rescore_hybrid_candidates


def _chunk(name: str, text: str, **signals) -> CandidateChunk:
    return CandidateChunk(chunk_id=name, document_id="d1", parent_section_id=name, text=text, **signals)


def _rank(*chunks: CandidateChunk) -> dict:
    ranked = rescore_hybrid_candidates(query="سقف مسئولیت پیمانکار", candidates=list(chunks), top_k=8)
    return {r.candidate.chunk_id: r for r in ranked}


def test_chunk_without_any_evidence_is_not_cited():
    ranked = _rank(
        _chunk("cap", "سقف مسئولیت پیمانکار ۲۰ درصد است."),
        _chunk("noise", "طرفین نشانی خود را اعلام کردند.", parent_section_boost=1.0, qdrant_rrf_score=0.5),
    )
    assert list(ranked) == ["cap"]


def test_meaning_alone_is_evidence():
    assert "same_meaning" in _rank(_chunk("same_meaning", "حداکثر تعهد مالی مجری", dense_cosine=0.8))


def test_section_bonus_grows_with_the_section_score():
    text = "سقف مسئولیت پیمانکار ۲۰ درصد است."
    ranked = _rank(_chunk("weak", text, parent_section_boost=0.2), _chunk("strong", text, parent_section_boost=1.0))
    assert ranked["strong"].final_score > ranked["weak"].final_score


def test_final_list_gives_other_documents_half_the_places() -> None:
    def scored(doc: str, n: int, score: float) -> ScoredCandidate:
        return ScoredCandidate(CandidateChunk(f"{doc}{n}", doc, None, "x"), score, 1, 1, 1, 1)

    big = [scored("a", i, 0.9 - i / 100) for i in range(12)]
    small = [scored("b", i, 0.5) for i in range(6)]
    picked = [p.candidate.document_id for p in limit_per_document([*big, *small], 8)]
    assert picked.count("a") == 4 and len(picked) == 8
    assert len(limit_per_document(big, 8)) == 8


def test_the_passage_with_the_rare_number_beats_a_similar_one_from_a_favoured_section():
    def clause(number: int, **signals) -> CandidateChunk:
        text = f"پیمانکار شماره {number} متعهد می‌شود تعهدات موضوع این بند را ظرف ۵ روز انجام دهد."
        return CandidateChunk(chunk_id=f"c{number}", document_id="d", parent_section_id=None, text=text, **signals)

    pool = [clause(100 + i, dense_cosine=0.55, sparse_score=8.0, qdrant_rrf_score=0.5) for i in range(20)]
    pool.append(clause(507, dense_cosine=0.56, sparse_score=9.0, qdrant_rrf_score=0.9, parent_section_boost=0.4))
    pool.append(clause(901, dense_cosine=0.55, sparse_score=8.0, qdrant_rrf_score=1.0, parent_section_boost=1.0))
    ranked = rescore_hybrid_candidates(
        query="پیمانکار شماره 507 ظرف چند روز باید تعهدات را انجام دهد؟", candidates=pool
    )
    assert ranked[0].candidate.chunk_id == "c507"
