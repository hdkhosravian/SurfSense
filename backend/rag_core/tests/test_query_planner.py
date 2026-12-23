from __future__ import annotations

from rag_core.query_planner import canonical_domain, plan_query


def test_domain_words_match_whole_words_only() -> None:
    assert "legal" not in plan_query("گزارش آماده شده درباره کارخانه چیست؟").target_domains
    assert "math" not in plan_query("اعلام علمی نتایج چه بود؟").target_domains
    assert "legal" in plan_query("قراردادهای پیمانکاری چه شرایطی دارند؟").target_domains
    assert "finance" in plan_query("سودهای توزیع‌شده کجاست؟").target_domains


def test_profile_keys_and_chunk_labels_share_one_name() -> None:
    assert canonical_domain("financial") == canonical_domain("finance") == "finance"
    assert canonical_domain("clinical_patient") == "medical"
    plan = plan_query("ترازنامه را توضیح بده", domain_profile={"domainKey": "financial", "terminology": ["ترازنامه"]})
    assert plan.target_domains == ("finance",)


def test_whole_and_problem_do_not_start_a_sum() -> None:
    for question in ("کل سند را خلاصه کن", "مشکل پروژه در سال ۱۴۰۲ چه بود؟", "در سال ۱۴۰۲ چه اتفاقی افتاد؟"):
        plan = plan_query(question)
        assert not plan.needs_math_engine, question
        assert plan.analytics_spec is None


def test_real_sums_still_use_the_math_engine() -> None:
    for question in ("مجموع درآمد سال ۱۴۰۳ چقدر بود؟", "کل هزینه‌ها چقدر است؟", "درآمد سال ۱۴۰۲ چقدر بود؟"):
        assert plan_query(question).needs_math_engine, question


def test_a_rewrite_that_drops_a_word_of_the_question_is_not_used() -> None:
    from rag_core.query_planner import keeps_the_question

    # The person asks for the cap; a model once answered with the question of the turn before.
    assert not keeps_the_question("سقف آن چقدر است؟", "جریمه تأخیر پیمانکار چقدر است؟")
    assert keeps_the_question("سقف آن چقدر است؟", "سقف جریمه تأخیر پیمانکار چقدر است؟")
    assert keeps_the_question("مرخصي زايمان چند ماه است؟", "مرخصی زایمان کارمندان چند ماه است؟")



def test_a_follow_up_carries_the_earlier_question_and_no_words_of_its_own() -> None:
    # A label such as «زمینه پرسش قبلی» would count as words of the question that no passage holds.
    history = [{"role": "user", "content": "سقف جریمه تأخیر چقدر است؟"}]
    resolved = plan_query("آن را چه کسی می‌پردازد؟", history=history).resolved_query
    assert "سقف جریمه تأخیر" in resolved
    assert not {"زمینه", "قبلی"} & set(resolved.replace("(", " ").replace(":", " ").split())
