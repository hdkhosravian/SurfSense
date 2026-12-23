from __future__ import annotations

from rag_core.fact_math import audit_numeric_grounding


def test_list_numbers_are_not_claims() -> None:
    answer = "۱. مبلغ ۲۵۰ ریال است.\n2) مهلت ۳۰ روز است.\n۳- پایان"
    audit = audit_numeric_grounding(answer_text=answer, evidence_texts=["مبلغ ۲۵۰ ریال و مهلت ۳۰ روز"])
    assert audit.passed, audit.ungrounded_numbers


def test_parentheses_around_a_number_are_punctuation_or_a_minus() -> None:
    assert audit_numeric_grounding(answer_text="مبلغ (25,000) ریال", evidence_texts=["مبلغ 25,000 ریال"]).passed
    assert audit_numeric_grounding(answer_text="زیان 25,000 ریال", evidence_texts=["زیان (25,000) ریال"]).passed


def test_a_wrong_number_still_fails() -> None:
    assert not audit_numeric_grounding(answer_text="مبلغ (26,000) ریال", evidence_texts=["مبلغ 25,000 ریال"]).passed
    assert not audit_numeric_grounding(answer_text="۴۵ روز مهلت دارد", evidence_texts=["۳۰ روز مهلت دارد"]).passed


def test_an_amount_written_with_a_scale_word_is_the_same_amount() -> None:
    evidence = ["مبلغ کل قرارداد ۴۸۰٬۰۰۰٬۰۰۰٬۰۰۰ ریال است.", "| سود خالص | 445,625 |"]
    audit = audit_numeric_grounding(answer_text="مبلغ قرارداد ۴۸۰ میلیارد ریال است [1].", evidence_texts=evidence)
    assert audit.passed, audit.ungrounded_numbers
    wrong = audit_numeric_grounding(answer_text="مبلغ قرارداد ۴۸۰ میلیون ریال است [1].", evidence_texts=evidence)
    assert not wrong.passed


def test_a_dash_after_a_clause_number_or_inside_a_date_is_not_a_minus() -> None:
    evidence = ["ماده ۱۰- کارفرما مکلف است.", "از ۱۴۰۱-۱۴۰۲ اجرا شد.", "تاریخ 1403-05-12 است."]
    for answer in ("طبق ماده ۱۰ کارفرما مکلف است.", "از ۱۴۰۱ تا ۱۴۰۲ اجرا شد.", "در تاریخ ۱۲ ماه ۵ سال ۱۴۰۳"):
        audit = audit_numeric_grounding(answer_text=answer, evidence_texts=evidence)
        assert audit.passed, (answer, audit.ungrounded_numbers)


def test_numbers_after_a_persian_comma_or_before_a_full_stop_are_read() -> None:
    assert audit_numeric_grounding(answer_text="سال ۱۴۰۲", evidence_texts=["سال‌های ۱۴۰۱،۱۴۰۲"]).passed
    assert audit_numeric_grounding(answer_text="نرخ ۱۲٫۵ درصد", evidence_texts=["نرخ ۱۲.۵."]).passed
    assert not audit_numeric_grounding(answer_text="نرخ ۱۳ درصد", evidence_texts=["نرخ ۱۲.۵."]).passed
