from datetime import date

import pytest

from calculation.question_periods import periods_in
from calculation.read_question import Known, known_names, may_ask_for_a_figure, names_from_reply, read_question

STORED = {
    "revenue": "درآمدهای عملیاتی",
    "financial_income": "درآمد مالی",
    "net_profit": "سود خالص",
    "current_assets": "دارایی‌های جاری",
    "current_liabilities": "بدهی‌های جاری",
    "own:فروش صادراتی": "فروش صادراتی",
}
KNOWN = Known(known_names(STORED.items()), {"آلفا": "آلفا", "بتا": "بتا"}, {"تهران": "تهران", "شیراز": "شیراز"})
Y1400, Y1401, Y1402, Y1403 = (
    (date(2021, 3, 21), date(2022, 3, 20)),
    (date(2022, 3, 21), date(2023, 3, 20)),
    (date(2023, 3, 21), date(2024, 3, 19)),
    (date(2024, 3, 20), date(2025, 3, 20)),
)


def ask(question, known=KNOWN, **k):
    reading = read_question(question, known, **{"today": date(2024, 12, 24), **k})
    r = reading.request
    return r and (r.operation, r.concept, [(p.start, p.end) for p in r.periods]), reading


@pytest.mark.parametrize(
    "question,operation,concept,periods",
    [
        ("درآمد عملیاتی شرکت آلفا در سال ۱۴۰۲ چقدر است؟", "total", "revenue", [Y1402]),
        ("جمع درآمدهای عملیاتی سال مالی 1402", "total", "revenue", [Y1402]),
        ("رشد سود خالص ۱۴۰۳ نسبت به ۱۴۰۲ چند درصد است؟", "growth", "net_profit", [Y1402, Y1403]),
        ("رشد سود خالص از ۱۴۰۱ تا ۱۴۰۳", "growth", "net_profit", [Y1401, Y1403]),
        ("مجموع فروش صادراتی از سال ۱۴۰۱ تا ۱۴۰۳", "total", "own:فروش صادراتی", [Y1401, Y1402, Y1403]),
        ("نسبت جاری سال ۱۴۰۲ چقدر است؟", "ratio", "current_assets", [Y1402]),
        ("نسبت سود خالص به درآمد عملیاتی در سال ۱۴۰۲", "ratio", "net_profit", [Y1402]),
        ("کدام شعبه بیشترین فروش صادراتی را در ۱۴۰۲ داشته است؟", "rank", "own:فروش صادراتی", [Y1402]),
        ("فهرست فروش صادراتی بیش از ۵ میلیارد ریال در سال ۱۴۰۲", "list", "own:فروش صادراتی", [Y1402]),
        ("میانگین درآمد مالی ۱۴۰۱ و ۱۴۰۲", "average", "financial_income", [Y1401, Y1402]),
        ("سود خالص ۱۴۰۳ چند درصد بیشتر از ۱۴۰۲ بود؟", "growth", "net_profit", [Y1402, Y1403]),
        ("سود خالص ۱۴۰۳ چقدر از ۱۴۰۲ کمتر است؟", "difference", "net_profit", [Y1402, Y1403]),
        ("سود خالص امسال چقدر است؟", "total", "net_profit", [Y1403]),
        ("مجموع سود خالص همه شرکت‌ها در سه سال گذشته", "total", "net_profit", [Y1400, Y1401, Y1402]),
        ("جمع سود خالص در سال‌های ۱۴۰۱ تا ۱۴۰۳", "total", "net_profit", [Y1401, Y1402, Y1403]),
        ("جمع سود خالص بین سال‌های ۱۴۰۱ و ۱۴۰۳", "total", "net_profit", [Y1401, Y1402, Y1403]),
        ("رشد سود خالص ۱۴۰۲ نسبت به سال قبل", "growth", "net_profit", [Y1401, Y1402]),
    ],
)
def test_questions_that_rules_read_completely(question, operation, concept, periods):
    found, reading = ask(question)
    assert found == (operation, concept, periods), reading
    assert reading.unread == ()


def test_details():
    assert ask("درآمد عملیاتی تلفیقی شرکت آلفا و بتا در سال ۱۴۰۲")[1].request.entities == ["آلفا", "بتا"]
    r = ask("سهم شعبه تهران از فروش صادراتی ۱۴۰۲")[1].request
    assert (r.operation, r.parts) == ("share", ["تهران"])
    r = ask("کمترین فروش صادراتی به تفکیک شعبه در ۱۴۰۲")[1].request
    assert (r.highest_first, r.group_by) == (False, "part")
    [limit] = ask("فهرست فروش صادراتی بیش از ۵ میلیون تومان در سال ۱۴۰۲")[1].request.limits
    assert (limit.compare, limit.value, limit.unit) == (">", 5 * 10**7, "IRR")
    r = ask("سه شعبه با بیشترین فروش صادراتی در سال ۱۴۰۲")[1]
    assert (r.request.operation, r.request.limit, r.request.group_by, r.unread) == ("rank", 3, "part", ())


def test_a_condition_is_never_skipped():
    reading = ask("درآمد عملیاتی سال ۱۴۰۲ بدون احتساب معافیت چقدر است؟")[1]
    assert reading.skips_a_condition and "معافیت" in reading.unread
    assert ask("فهرست فروش صادراتی بیش از پنج و ده میلیارد ریال در سال ۱۴۰۲")[1].skips_a_condition
    assert ask("جمع فروش صادراتی ۱۴۰۲ بالای یک سال")[1].skips_a_condition
    for question in (
        "سود خالص آلفا سال ۱۴۰۲ به جز شعبه تهران",
        "سود خالص آلفا سال ۱۴۰۲ به استثنای شعبه تهران",
        "سود خالص پیش‌بینی شده آلفا در ۱۴۰۲",
        "میانگین فروش صادراتی ماهانه در سال ۱۴۰۲",
        "سود خالص ۱۴۰۱ و ۱۴۰۲ نسبت به سال قبل",
    ):
        assert ask(question)[1].skips_a_condition, question
    reading = ask("کدام شرکت در سال ۱۴۰۲ نسبت جاری بالای ۲ دارد؟")[1]
    assert reading.request is None and reading.stops and "بدون شرط" in reading.problem


def test_a_comparison_keeps_its_sides_apart():
    for question, group_by in (
        ("مقایسه سود خالص آلفا و بتا در سال ۱۴۰۲", "entity"),
        ("تفاوت سود خالص آلفا و بتا در سال ۱۴۰۲", "entity"),
        ("سود خالص آلفا در سال ۱۴۰۲ چقدر از بتا بیشتر است؟", "entity"),
        ("سود خالص شرکت‌ها را در سال ۱۴۰۲ مقایسه کن", "entity"),
        ("سود خالص ۱۴۰۲ را با ۱۴۰۳ مقایسه کن", "period"),
        ("مقایسه فروش صادراتی تهران و شیراز در ۱۴۰۲", "part"),
        ("فروش صادراتی تهران چند برابر شیراز است در ۱۴۰۲", "part"),
    ):
        reading = ask(question)[1]
        assert reading.request, question
        assert (reading.request.operation, reading.request.group_by, reading.unread) == ("total", group_by, ()), (
            question
        )


def test_negative_amounts_and_the_figures_of_the_parent():
    request = ask("سود خالص منفی شرکت‌ها در سال ۱۴۰۲")[1].request
    assert request.operation == "list" and [(x.compare, x.value) for x in request.limits] == [("<", 0)]
    assert ask("سود خالص غیر تلفیقی آلفا در ۱۴۰۲")[1].request.basis == "separate"


def test_missing_parts_are_asked_for():
    assert ask("درآمد عملیاتی شرکت آلفا چقدر است؟")[1].problem == "کدام دوره را می‌خواهید؟"
    reading = ask("درآمد سال ۱۴۰۲ چقدر بود؟")[1]
    assert reading.request is None and set(reading.choices) == {"revenue", "financial_income"}
    assert "دو دوره" in ask("رشد سود خالص سال ۱۴۰۲")[1].problem
    assert ask("سقف جریمه تأخیر قرارداد چقدر است؟")[1].problem == ""
    assert "یک رقم" in ask("درآمد عملیاتی و سود خالص سال ۱۴۰۲ چقدر است؟")[1].problem


def test_only_a_question_that_lacks_one_detail_is_stopped():
    for complete_but_one in ("سود خالص شرکت آلفا چقدر است؟", "درآمد سال ۱۴۰۲ چقدر بود؟", "رشد سود خالص سال ۱۴۰۲"):
        assert ask(complete_but_one)[1].stops, complete_but_one
    # These have an answer in the text. The word «صادراتی» or «سود» alone does not make them a calculation.
    for about_the_text in ("هدف رشد فروش صادراتی ماه بعد چند درصد است؟", "RPO سامانه فروش صادراتی چند دقیقه است؟"):
        assert not ask(about_the_text)[1].stops, about_the_text
    assert ask("هدف رشد فروش صادراتی ماه بعد چند درصد است؟")[1].names_an_operation


def test_the_start_of_a_year_is_not_its_end():
    assert ask("دارایی‌های جاری در ابتدای سال ۱۴۰۲ چقدر بود؟")[1].skips_a_condition
    assert ask("دارایی‌های جاری در پایان سال ۱۴۰۲ چقدر بود؟")[1].unread == ()


def test_the_kind_of_a_part_says_nothing_more():
    assert ask("فروش صادراتی شعبه شیراز در مهر ۱۴۰۳ چقدر بود؟")[1].unread == ()


def test_a_model_only_names_what_exists():
    question = "عایدی اصلی شرکت آلفا در ۱۴۰۲ چقدر بود؟"
    reply = {
        "concepts": [{"words": "عایدی اصلی", "name": "revenue"}, {"words": "سود", "name": "net_profit"}],
        "entities": [{"words": "آلفا", "name": "گاما"}],
        "periods": ["1403"],
    }
    meant = names_from_reply(reply, question, KNOWN)
    assert meant == {"concepts": {"عایدی اصلی": "revenue"}, "entities": {}}
    found, reading = ask(question, meant=meant)
    assert found == ("total", "revenue", [Y1402]) and reading.unread == ()


def test_periods():
    assert [p.end for p in periods_in("شش ماهه اول ۱۴۰۲ و ۹ ماهه ۱۴۰۲")[0]] == [date(2023, 9, 22), date(2023, 12, 21)]
    assert [(p.start, p.end) for p in periods_in("مانده در تاریخ ۱۴۰۲/۰۶/۳۱")[0]] == [(None, date(2023, 9, 22))]
    assert [(p.start, p.end) for p in periods_in("مانده در ۱۵ مهر ۱۴۰۲")[0]] == [(None, date(2023, 10, 7))]
    [ended] = periods_in("درآمد سال مالی منتهی به شهریور ۱۴۰۳")[0]
    assert (ended.start, ended.end) == (date(2023, 9, 23), date(2024, 9, 21))
    assert periods_in("بهار ۱۴۰۲")[0][0].start == date(2023, 3, 21)
    assert periods_in("سال ۱۴۰۲", year_end_month=6)[0][0].end == date(2023, 9, 22)


def test_reasons_are_not_a_calculation():
    assert ask("چرا سود خالص ۱۴۰۳ نسبت به ۱۴۰۲ کم شد؟")[1].asks_for_text
    assert not ask("مهلت پرداخت در قرارداد چیست؟")[1].asks_for_a_number


def test_a_plain_question_never_reaches_the_ledger():
    assert not may_ask_for_a_figure("طرفین قرارداد چه کسانی هستند؟")
    assert may_ask_for_a_figure("درآمد سال ۱۴۰۲") and may_ask_for_a_figure("نسبت جاری شرکت")


def test_the_title_of_a_report_does_not_hide_its_figure():
    names = known_names([("own:فروش شعب", "گزارش فروش شعب سال ۱۴۰۲")])
    assert names["فروش شعب"] == "own:فروش شعب"


def test_a_company_whose_year_ends_in_another_month():
    known = Known({}, {"الف": "الف", "ب": "ب"}, year_ends={"الف": 6, "ب": 12})
    assert known.year_end_month("درآمد شرکت الف در سال مالی ۱۴۰۲") == 6
    assert known.year_end_month("درآمد شرکت ب در سال مالی ۱۴۰۲") == 12
    # Companies of two different years have no common year, so the calendar decides.
    assert known.year_end_month("درآمد سال ۱۴۰۲") == 12
    assert Known({}, {"الف": "الف"}, year_ends={"الف": 6}).year_end_month("درآمد سال ۱۴۰۲") == 6


def test_the_last_day_of_a_leap_year():
    known = Known({"جمع دارایی ها": "total_assets"})
    for day in ("۱۴۰۳/۱۲/۲۹", "۱۴۰۳/۱۲/۳۰"):
        read = read_question(f"جمع دارایی‌ها در {day} چقدر است؟", known)
        assert read.request.periods[0].end == date(2025, 3, 20)
