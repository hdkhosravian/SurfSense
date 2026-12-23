"""An amendment must be read before the clause that it changes."""

from __future__ import annotations

from rag_core.hybrid_scorer import CandidateChunk, rescore_hybrid_candidates

OLD = CandidateChunk(
    chunk_id="old", document_id="contract", parent_section_id=None, title="قرارداد", heading="ماده ۹ - جریمه تأخیر",
    text="اگر پیمانکار کار را دیرتر تمام کند، برای هر روز تأخیر نیم در هزار مبلغ قرارداد جریمه می‌پردازد.",
)
NEW = CandidateChunk(
    chunk_id="new", document_id="amendment", parent_section_id=None, title="الحاقیه", heading="ماده ۲ - اصلاح جریمه تأخیر",
    text="جریمه هر روز تأخیر از نیم در هزار به یک در هزار مبلغ قرارداد تغییر کرد.",
)
OTHER_OLD = CandidateChunk(
    chunk_id="warranty", document_id="contract", parent_section_id=None, title="قرارداد", heading="ماده ۱۰ - دوره تضمین",
    text="دوره تضمین ۲۴ ماه از تاریخ تحویل موقت است.",
)
OTHER_NEW = CandidateChunk(
    chunk_id="rest", document_id="amendment", parent_section_id=None, title="الحاقیه", heading="ماده ۴ - سایر مواد",
    text="سایر مواد قرارداد اصلی بدون تغییر معتبر است.",
)
POOL = [OLD, NEW, OTHER_OLD, OTHER_NEW]


def _order(question: str, **settings: object) -> list[str]:
    ranked = rescore_hybrid_candidates(query=question, candidates=POOL, **settings)
    return [item.candidate.chunk_id for item in ranked]


def test_without_the_link_the_longer_old_clause_comes_first() -> None:
    assert _order("جریمه هر روز تأخیر پیمانکار چقدر است؟")[0] == "old"


def test_the_amendment_comes_before_the_clause_it_changes() -> None:
    order = _order("جریمه هر روز تأخیر پیمانکار چقدر است؟", superseded_by={"contract": "amendment"})
    assert order[:2] == ["new", "old"]


def test_a_clause_that_was_not_amended_stays_first() -> None:
    order = _order("دوره تضمین چند ماه است؟", superseded_by={"contract": "amendment"})
    assert order[0] == "warranty"
