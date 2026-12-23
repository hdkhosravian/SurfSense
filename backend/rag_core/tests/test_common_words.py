"""Words that every Persian text has must not decide which passage answers a question."""

from __future__ import annotations

import pytest

from rag_core.hybrid_scorer import CandidateChunk, evaluate_abstention_gate, rescore_hybrid_candidates
from rag_core.zero_norm import tokenize_zero_norm


def _passages(*texts: str) -> list[CandidateChunk]:
    return [
        CandidateChunk(chunk_id=f"c{i}", document_id=f"d{i}", parent_section_id=None, text=text)
        for i, text in enumerate(texts)
    ]


@pytest.mark.parametrize(
    "question",
    [
        "شرکت چه کرد و چقدر بود؟",
        "آیا می‌شود این کار را کرد یا نه؟",
        "اگه مي شود بگو چیه و کجاست",
        "what is the status of this?",
    ],
)
def test_function_words_are_not_search_words(question: str) -> None:
    left = set(tokenize_zero_norm(question))
    assert left <= {"شرکت", "کار", "بگو", "status"}, left


def test_a_passage_with_one_word_of_the_question_scores_low() -> None:
    question = "شعبه‌های خارج از کشور شرکت چند کارمند ثابت دارند؟"
    ranked = rescore_hybrid_candidates(
        query=question,
        candidates=_passages(
            "کارمند کارمند کارمند: هر کارمند ۲۶ روز مرخصی دارد و کارمند باید درخواست بدهد.",
            "فروش فروردین ماه در تهران بیشتر شد.",
            "هزینه برق سردخانه بالا رفت.",
        ),
    )
    best = ranked[0]
    assert best.candidate.chunk_id == "c0"
    assert best.lexical_score < 0.2, best.lexical_score
    assert evaluate_abstention_gate(ranked).abstain


def test_a_passage_with_every_word_of_the_question_scores_high() -> None:
    ranked = rescore_hybrid_candidates(
        query="دوره تضمین قرارداد چند ماه است؟",
        candidates=_passages(
            "ماده ۱۰ - دوره تضمین: دوره تضمین قرارداد ۲۴ ماه از تاریخ تحویل موقت است.",
            "ماده ۳ - مدت قرارداد ۱۴ ماه شمسی است.",
            "ماده ۱۲ - ایمنی کارگاه بر عهده پیمانکار است.",
        ),
    )
    assert ranked[0].candidate.chunk_id == "c0"
    assert ranked[0].lexical_score >= 0.75, ranked[0].lexical_score
    assert ranked[0].lexical_score > ranked[1].lexical_score + 0.3


def test_a_graph_link_does_not_lift_an_unrelated_passage_over_a_match() -> None:
    match = CandidateChunk(
        chunk_id="match", document_id="d1", parent_section_id=None, dense_cosine=0.62,
        text="پرونده مالیات عملکرد پس از سه سال بسته شد و جریمه کاهش یافت.",
    )
    linked = CandidateChunk(
        chunk_id="linked", document_id="d2", parent_section_id=None, dense_cosine=0.45, graph_ppr_score=1.0,
        qdrant_rrf_score=1.0, text="انبار قدیمی تخلیه شد و کار به شمس‌آباد رفت.",
    )
    ranked = rescore_hybrid_candidates(
        query="دعوای شرکت با اداره دارایی به کجا رسید؟", candidates=[linked, match], cosine_floor=0.43
    )
    assert [item.candidate.chunk_id for item in ranked] == ["match", "linked"]


def test_a_fifth_of_the_question_in_common_words_is_no_evidence() -> None:
    ranked = rescore_hybrid_candidates(
        query="دعوای شرکت با اداره دارایی به کجا رسید؟",
        candidates=_passages(
            "مرخصی استعلاجی تا ۳ روز با گواهی پزشک معتمد شرکت پذیرفته می‌شود.",
            "فروش فروردین ماه در تهران بیشتر شد.",
            "هزینه برق سردخانه بالا رفت.",
        ),
    )
    assert 0 < ranked[0].lexical_score < 0.3
    assert evaluate_abstention_gate(ranked).abstain
