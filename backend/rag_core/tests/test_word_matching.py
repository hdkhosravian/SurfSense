"""Persian words must match whatever punctuation, digits or separators surround them."""

from __future__ import annotations

import pytest

from rag_core.hybrid_scorer import CandidateChunk, evaluate_abstention_gate, rescore_hybrid_candidates
from rag_core.zero_norm import expand_token_variants, tokenize_zero_norm


def _ranked(query: str, text: str, **signals):
    chunk = CandidateChunk(chunk_id="c", document_id="d", parent_section_id=None, text=text, **signals)
    return rescore_hybrid_candidates(query=query, candidates=[chunk])


@pytest.mark.parametrize("text", ["خسارت؛", "خسارت،", "خسارت؟", "«خسارت»", "خسارت."])
def test_punctuation_is_not_part_of_a_word(text):
    assert tokenize_zero_norm(text) == ["خسارت"]


@pytest.mark.parametrize("written", ["1,200", "۱٬۲۰۰", "1200", "۱۲۰۰"])
@pytest.mark.parametrize("asked", ["1,200", "۱٬۲۰۰", "1200", "۱۲۰۰"])
def test_an_amount_is_found_however_it_is_written(written, asked):
    token = tokenize_zero_norm(f"مبلغ {written} ریال")[1]
    assert token in expand_token_variants(tokenize_zero_norm(asked)[0])


def test_question_words_do_not_count_as_search_words():
    assert tokenize_zero_norm("سقف مسئولیت چقدر است و کدام ماده؟") == ["سقف", "مسئولیت", "ماده"]


CLAUSE = "سقف مسئولیت پیمانکار بیست درصد مبلغ قرارداد است و کارفرما می‌تواند خسارت را مطالبه کند."


@pytest.mark.parametrize("query", ["رنگ مورد علاقه کارفرما چیست؟", "قیمت بلیت هواپیما و کارفرما"])
def test_one_shared_word_is_not_an_answer(query):
    assert evaluate_abstention_gate(_ranked(query, CLAUSE)).abstain


@pytest.mark.parametrize("query", ["سقف مسئولیت پیمانکار چقدر است؟", "خسارت", "مطالبه خسارت", "کارفرما چه زمانی خسارت را مطالبه می‌کند؟"])
def test_a_supported_question_is_answered(query):
    assert not evaluate_abstention_gate(_ranked(query, CLAUSE)).abstain


def test_section_and_graph_bonuses_do_not_open_the_gate():
    ranked = _ranked("سقف مسئولیت پیمانکار", "نشانی طرفین", parent_section_boost=1.0, graph_ppr_score=1.0)
    assert evaluate_abstention_gate(ranked).abstain


def test_meaning_opens_the_gate_without_shared_words():
    assert not evaluate_abstention_gate(_ranked("سقف مسئولیت پیمانکار", "حداکثر تعهد مالی مجری", dense_cosine=0.8)).abstain
