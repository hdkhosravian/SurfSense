from datetime import date
from decimal import Decimal as D

from calculation.compute import CalcResult, Check, Line, Missing
from calculation.record import as_record, same_result
from calculation.request import CalcRequest, Limit, PeriodRef
from calculation.sentence import amount, answer_text, period_label

Y1402 = PeriodRef(start=date(2023, 3, 21), end=date(2024, 3, 19))


def request(**fields):
    return CalcRequest(**{"operation": "total", "concept": "revenue", "periods": [Y1402], **fields})


def test_amounts_keep_every_digit():
    assert amount(D("12345678901234567.89"), "IRR") == "۱۲٬۳۴۵٬۶۷۸٬۹۰۱٬۲۳۴٬۵۶۷٫۸۹ ریال"
    assert amount(D("1000.00000000"), "IRR") == "۱٬۰۰۰ ریال"
    assert amount(D(100) / D(3), "%") == "۳۳٫۳۳ درصد"
    assert amount(D("-5"), "") == "−۵"


def test_period_labels():
    assert period_label(Y1402) == "سال ۱۴۰۲"
    assert period_label(PeriodRef(end=date(2023, 9, 22))) == "در ۱۴۰۲/۰۶/۳۱"
    assert period_label(PeriodRef(start=date(2023, 3, 21), end=date(2023, 9, 22))) == "از ۱۴۰۲/۰۱/۰۱ تا ۱۴۰۲/۰۶/۳۱"


def test_an_answer_says_how_the_question_was_read_and_what_is_not_sure():
    result = CalcResult(
        "computed",
        lines=[Line("", "", Y1402, D(5), "IRR", ("f1",))],
        checks=[Check("sources_tied", False, "جدول منبع جمعی ندارد.")],
    )
    text = answer_text(request(entities=["آلفا"]), result, ("تقریبی",))
    assert "جمع «درآمد عملیاتی» | آلفا | سال ۱۴۰۲" in text
    assert "**نتیجه (محاسبه‌شده):**" in text and "**۵ ریال**" in text
    assert "جدول منبع جمعی ندارد." in text and "«تقریبی»" in text


def test_an_answer_names_the_condition_and_the_owner():
    limit = Limit(compare=">", value=5 * 10**9, unit="IRR")
    result = CalcResult("computed", lines=[Line("آلفا", "تهران", Y1402, D(6 * 10**9), "IRR", ())])
    text = answer_text(request(operation="list", limits=[limit]), result)
    assert "بیش از ۵٬۰۰۰٬۰۰۰٬۰۰۰ ریال" in text and "| آلفا / تهران | سال ۱۴۰۲ | ۶٬۰۰۰٬۰۰۰٬۰۰۰ ریال |" in text


def test_a_partial_answer_lists_what_is_missing():
    result = CalcResult(
        "partial", lines=[Line("آلفا", "", Y1402, D(5), "IRR", ())], missing=[Missing("revenue", "بتا", "", Y1402)]
    )
    assert "**پیدا نشد:**\n- درآمد عملیاتی / بتا / سال ۱۴۰۲" in answer_text(request(), result)


def test_a_refusal_shows_no_number():
    text = answer_text(request(), CalcResult("needs_choice", choices=["آلفا", "بتا"], reason="یک شرکت را انتخاب کنید."))
    assert "نتیجه" not in text and "- بتا" in text


def test_the_record_keeps_every_digit():
    a = as_record(CalcResult("computed", lines=[Line("", "", Y1402, D("12345678901234567.89"), "IRR", ("f",))]))
    b = as_record(CalcResult("computed", lines=[Line("", "", Y1402, D("12345678901234567.88"), "IRR", ("f",))]))
    assert a["lines"][0]["value"] == "12345678901234567.89"
    assert same_result(a, a) and not same_result(a, b)


def test_a_repeat_is_the_same_when_only_its_certainty_changed():
    line = Line("", "", Y1402, D(5), "IRR", ("f",))
    sure, less_sure = as_record(CalcResult("verified", lines=[line])), as_record(CalcResult("computed", lines=[line]))
    assert same_result(sure, less_sure)
    assert not same_result(as_record(CalcResult("not_found")), as_record(CalcResult("refused")))
