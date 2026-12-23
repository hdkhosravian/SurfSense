"""The cases are answers that a small local model really gave in December 2026."""

from __future__ import annotations

from research.answer_checks import numbers_about_something_else, repair_citations

PENALTY = "[1] سند «قرارداد» | بخش: ماده ۹ - جریمه تأخیر\nاگر پیمانکار کار را دیرتر از مدت قرارداد تمام کند، برای هر روز تأخیر نیم در هزار مبلغ قرارداد جریمه می‌پردازد. سقف جریمه ۱۰ درصد مبلغ قرارداد است."
PAYMENT = "[2] سند «قرارداد» | بخش: ماده ۶ - صورت‌وضعیت و پرداخت\nدستگاه نظارت ظرف ۷ روز آن را بررسی می‌کند و کارفرما ظرف ۲۱ روز پس از تأیید، مبلغ را می‌پردازد."
WARRANTY = "[3] سند «قرارداد» | بخش: ماده ۱۰ - دوره تضمین\nدوره تضمین ۲۴ ماه از تاریخ تحویل موقت است."
PASSAGES = [PENALTY, PAYMENT, WARRANTY]


def test_a_clause_number_cited_as_a_passage_is_pointed_at_the_passage() -> None:
    answer = "برای هر روز تأخیر نیم در هزار مبلغ قرارداد جریمه می‌پردازد. سقف جریمه ۱۰ درصد مبلغ قرارداد است. \n\n[2]"
    assert repair_citations(answer, PASSAGES).endswith("\n\n[1]")


def test_a_citation_that_the_passage_supports_is_kept() -> None:
    answer = "کارفرما ظرف ۲۱ روز پس از تأیید مبلغ را می‌پردازد [2]. دوره تضمین ۲۴ ماه است [3]."
    assert repair_citations(answer, PASSAGES) == answer


def test_an_answer_in_the_models_own_words_keeps_its_marks() -> None:
    answer = "سازنده برای دیرکرد تاوان می‌دهد [3]."
    assert repair_citations(answer, PASSAGES) == answer


def test_an_answer_without_marks_gets_the_passage_it_was_copied_from() -> None:
    assert repair_citations("دوره تضمین ۲۴ ماه از تاریخ تحویل موقت است.", PASSAGES) == "دوره تضمین ۲۴ ماه از تاریخ تحویل موقت است. [3]"
    declined = "این مطلب در سندها نیامده است."
    assert repair_citations(declined, PASSAGES) == declined


REPORT = "[1] سند «گزارش مدیرعامل به سهامداران»\nسالی که گذشت برای ما سال جابه‌جایی بود. انبار قدیمی را تخلیه کردیم."
INCOME = "[2] سند «گزارش مالی سالانه ۱۴۰۳» | بخش: صورت سود و زیان\n| سود عملیاتی | 693,000 | 481,250 |\n| سود خالص | 445,625 | 298,569 |"
BALANCE = "[3] سند «گزارش مالی سالانه ۱۴۰۳» | بخش: ترازنامه\n| حقوق صاحبان سهام | 2,152,000 | 1,708,000 |"
FINANCE = [REPORT, INCOME, BALANCE, WARRANTY]


def test_an_amount_lifted_from_a_passage_about_something_else_is_found() -> None:
    misplaced, words, nothing_else = numbers_about_something_else(
        question="حقوق مدیرعامل شرکت در سال ۱۴۰۳ چقدر بود؟",
        answer="در متن سند، حقوق مدیرعامل شرکت پخش البرز در سال ۱۴۰۳ به 693,000 ریال می‌رسد. [1]",
        passages=FINANCE, semantic_scores=[0.19, 0.08, 0.1, 0.0],
    )
    assert misplaced == ["693000"] and {"حقوق", "مدیرعامل"} <= set(words)
    # The year is the question's own number, so the answer rests on the misplaced amount alone.
    assert nothing_else


def test_an_amount_from_the_passage_that_the_question_is_about_is_accepted() -> None:
    for question, answer, scores in (
        ("سود خالص سال ۱۴۰۳ چقدر بود؟", "سود خالص سال ۱۴۰۳ برابر 445,625 میلیون ریال بود [2].", [0.0, 0.2, 0.1, 0.0]),
        # No word in common, but the passage is close in meaning.
        ("شرکت در سال ۱۴۰۳ چقدر درآورد؟", "سود خالص 445,625 بود [2].", [0.0, 0.45, 0.1, 0.0]),
        ("دوره تضمین چند ماه است؟", "دوره تضمین ۲۴ ماه است [4].", [0.0, 0.0, 0.0, 0.5]),
    ):
        assert numbers_about_something_else(question=question, answer=answer, passages=FINANCE, semantic_scores=scores)[0] == []


def test_a_refusal_gets_no_mark_from_the_words_of_the_passage_labels() -> None:
    # Every passage label holds «سند», and one passage holds «مطلب»: together they are not a source.
    passages = [*PASSAGES, "[4] سند «آیین‌نامه» | بخش: کلیات\nاین مطلب در آیین‌نامه مالی شرح داده شده است."]
    declined = "این مطلب در سندها نیامده است."
    assert repair_citations(declined, passages) == declined


def test_a_table_or_code_block_gets_no_mark_after_it() -> None:
    table = "| دوره تضمین | ۲۴ ماه از تاریخ تحویل موقت |\n|---|---|\n| دوره تضمین | ۲۴ ماه از تاریخ تحویل موقت است |"
    assert repair_citations(table, PASSAGES) == table


def test_a_subject_written_in_two_parts_is_still_the_subject() -> None:
    # The question writes «مدیرعامل», the passage that answers writes «مدیر عامل». Without vectors only words decide.
    passages = [
        "[1] سند «حقوق و مزایا» | بخش: جدول\nدستمزد ماهانه مدیر عامل ۸۵۰ میلیون ریال است.",
        "[2] سند «اساسنامه» | بخش: ماده ۴\nمدیرعامل را هیئت‌مدیره برمی‌گزیند.",
        "[3] سند «صورت سود و زیان» | بخش: خلاصه\nسود عملیاتی شرکت ۱۲۰ میلیارد ریال است.",
        "[4] سند «آیین‌نامه» | بخش: ماده ۲\nمرخصی کارکنان ۲۶ روز است.",
    ]
    misplaced, _, _ = numbers_about_something_else(
        question="حقوق مدیرعامل چقدر است؟", answer="حقوق مدیرعامل ۸۵۰ میلیون ریال است [1].",
        passages=passages, semantic_scores=[0.0] * 4,
    )
    assert misplaced == []
    wrong, _, nothing_else = numbers_about_something_else(
        question="حقوق مدیرعامل چقدر است؟", answer="حقوق مدیرعامل ۱۲۰ میلیارد ریال است [3].",
        passages=passages, semantic_scores=[0.0] * 4,
    )
    assert wrong and nothing_else
