from __future__ import annotations

from types import SimpleNamespace
from typing import Any

import pytest

from rag_core import hybrid_scorer

RANKED: list[Any] = [SimpleNamespace(name="a"), SimpleNamespace(name="b")]
CONFIG = {"rerankerBaseUrl": "https://rerank.example.test", "rerankerModelId": "m", "enableLlmRerank": True}


async def _fail(**_: Any) -> list[Any]:
    raise RuntimeError("down")


async def _reverse(**call: Any) -> list[Any]:
    return call["ranked"][::-1]


async def test_the_caller_learns_that_no_reranker_answered(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(hybrid_scorer, "_external_cross_encoder_rerank", _fail)
    monkeypatch.setattr(hybrid_scorer, "_llm_listwise_rerank", _fail)
    assert await hybrid_scorer.rerank_cascade(query="q", ranked=RANKED, rag_config=CONFIG) == (RANKED, True)


async def test_a_second_reranker_that_answers_is_no_failure(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(hybrid_scorer, "_external_cross_encoder_rerank", _fail)
    monkeypatch.setattr(hybrid_scorer, "_llm_listwise_rerank", _reverse)
    assert await hybrid_scorer.rerank_cascade(query="q", ranked=RANKED, rag_config=CONFIG) == (RANKED[::-1], False)


async def test_no_reranker_is_no_failure() -> None:
    assert await hybrid_scorer.rerank_cascade(query="q", ranked=RANKED, rag_config={}) == (RANKED, False)


def test_the_reranker_reads_the_heading_that_tells_two_reports_apart() -> None:
    table = hybrid_scorer.CandidateChunk(
        chunk_id="c", document_id="d", parent_section_id=None, title="گزارش فروش مهر ۱۴۰۳.md",
        heading="گزارش فروش ماهانه شعب - مهر ۱۴۰۳ > فروش شعب", text="| شعبه | فروش |\n| شیراز | 2,040 |",
    )
    document = hybrid_scorer.rerank_document(table)
    assert "مهر ۱۴۰۳ > فروش شعب" in document and document.endswith("| شیراز | 2,040 |")
    bare = hybrid_scorer.CandidateChunk(chunk_id="c", document_id="d", parent_section_id=None, text="متن")
    assert hybrid_scorer.rerank_document(bare) == "متن"


def test_the_order_of_a_reranker_survives_the_sort_by_score() -> None:
    def scored(name: str, score: float) -> Any:
        chunk = hybrid_scorer.CandidateChunk(chunk_id=name, document_id=name, parent_section_id=None, text=name)
        return hybrid_scorer.ScoredCandidate(chunk, score, 0.0, 0.0, 0.0, 1.0)

    # The reranker put the third passage first. The cap per document sorts by score afterwards.
    reranked = hybrid_scorer.in_this_order([scored("c", 0.2), scored("a", 0.9), scored("b", 0.5)])
    final = hybrid_scorer.limit_per_document(reranked, 3)
    assert [item.candidate.chunk_id for item in final] == ["c", "a", "b"]
    assert [item.final_score for item in final] == [0.9, 0.5, 0.2]
