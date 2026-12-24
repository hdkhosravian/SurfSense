import random
from decimal import Decimal

from research.number_check import check_numbers, unsupported, without_unsupported


def bad(answer, passages, **more):
    return unsupported(check_numbers(answer, passages=passages if isinstance(passages, list) else [passages], **more))


def test_invented_numbers_do_not_pass():
    random.seed(1)
    ev = "مبالغ: " + " ".join(str(random.randint(1000, 99999)) for _ in range(24))
    n = sum(not bad(f"مبلغ {random.randint(1000, 99999)} ریال است [1].", ev) for _ in range(2000))
    assert n <= 2, n
    assert sum(not bad(f"رشد {i / 10} درصد است [1].", ev) for i in range(1, 1000)) == 0


def test_a_number_must_stand_in_the_cited_passage():
    assert not bad("مبلغ قرارداد ۴۸۰ میلیارد ریال است [1].", "مبلغ کل قرارداد ۴۸۰٬۰۰۰٬۰۰۰٬۰۰۰ ریال است.")
    assert bad("مبلغ قرارداد ۴۸۰ میلیون ریال است [1].", "مبلغ کل قرارداد ۴۸۰٬۰۰۰٬۰۰۰٬۰۰۰ ریال است.")
    assert bad("مبلغ 1000499 ریال [1]", "مبلغ 1000000 ریال") == ["1000499"]
    assert bad("سقف ۲۰ درصد است [2].", ["سقف ۲۰ درصد است", "مهلت ۳۰ روز است"]) == ["20 درصد"]
    assert not bad("سقف ۲۰ درصد است [1].", ["سقف ۲۰ درصد است", "مهلت ۳۰ روز است"])
    assert bad("سقف ۲۰ درصد است [1].", "۲۰ روز مهلت دارد")
    assert not bad("۱. مهلت ۳۰ روز است [1].\n۲. نرخ ۱۲/۵ درصد است [1].", "۳۰ روز؛ نرخ ۱۲٫۵ درصد")
    assert not bad("در تاریخ ۱۴۰۳/۵/۱۲ امضا شد [1].", "امضا: 1403-05-12")
    assert bad("در تاریخ ۱۴۰۳/۵/۱۳ امضا شد [1].", "امضا: 1403-05-12")
    assert not bad("در تاریخ ۱۴۰۳/۵/۱۲ امضا شد [1].", "امضا (1403/05/12)")
    assert not bad("حدود ۲٫۵ میلیارد ریال [1]", "2,512,340,000 ریال")
    assert bad("۲٫۵ میلیارد ریال [1]", "2,512,340,000 ریال")
    assert not bad("زیان 25,000 ریال [1]", "زیان (25,000) ریال")
    assert not bad("طبق ماده ۱۴ سقف ۲۰ درصد است [1].", "ماده ۱۴ - سقف مسئولیت ۲۰ درصد")


def test_calculated_numbers_and_numbers_of_the_question():
    assert not bad("جمع 3500 ریال است.", [], calculated=[Decimal(3500)])
    assert not bad("رشد 11.11 درصد است.", [], calculated=[Decimal("11.1111111")])
    assert bad("رشد 11.12 درصد است.", [], calculated=[Decimal("11.1111111")])
    assert bad("جمع 3501 ریال است.", [], calculated=[Decimal(3500)])
    assert not bad("درباره سال ۱۴۰۲ چیزی نیامده است.", ["x"], question="درآمد سال ۱۴۰۲؟")


def test_a_value_of_another_year_does_not_pass():
    r = check_numbers(
        "درآمد سال ۱۴۰۳ برابر 1000 است [1].",
        passages=["| درآمد | 1000 | 1500 | سال 1402 | 1403"],
        ledger={1: {(Decimal(1000), False): {1402}, (Decimal(1500), False): {1403}}},
    )
    assert unsupported(r) == ["1000"]
    assert not bad(
        "درآمد سال ۱۴۰۲ برابر 1000 است [1].",
        "| درآمد | 1000 | 1500 | سال 1402 | 1403",
        ledger={1: {(Decimal(1000), False): {1402}}},
    )


def test_a_comparison_may_name_the_other_year():
    passage = "| درآمد | 1500 | 1000 | سال 1403 | 1402"
    ledger = {1: {(Decimal(1500), False): {1403}}}
    assert not bad("درآمد نسبت به سال ۱۴۰۲ به 1500 رسید [1].", passage, ledger=ledger)


def test_only_the_unsupported_sentence_goes():
    a = "سقف ۲۰ درصد است [1]. جریمه ۷ درصد است [1].\n\n۲. مهلت ۳۰ روز است [1].\n"
    r = check_numbers(a, passages=["سقف ۲۰ درصد؛ مهلت ۳۰ روز"])
    assert unsupported(r) == ["7 درصد"]
    assert without_unsupported(a, r) == "سقف ۲۰ درصد است [1].\n\n۲. مهلت ۳۰ روز است [1]."
    assert without_unsupported("رقم ۹ است.", check_numbers("رقم ۹ است.", passages=[])) == ""


def test_the_unit_of_a_column_belongs_to_its_numbers():
    """The header of a table says «میلیون ریال» or «درصد», and the ledger holds the full amount."""
    passage = "مبالغ به میلیون ریال\n| درآمد | 1,250 | 25"
    ledger = {1: {(Decimal(1250000000), False): {1402}, (Decimal(25), True): set()}}
    assert not bad("درآمد ۱٬۲۵۰ میلیون ریال بود [1].", passage, ledger=ledger)
    assert not bad("درآمد ۲۵ درصد رشد کرد [1].", passage, ledger=ledger)
    assert bad("درآمد سال ۱۴۰۳ برابر ۱٬۲۵۰ میلیون ریال بود [1].", passage, ledger=ledger)
    assert bad("درآمد ۱٬۲۵۰ میلیون ریال بود [1].", passage)
    assert bad("درآمد ۱٬۲۵۰ میلیون ریال بود [2].", [passage, "متن"], ledger=ledger)


def test_numbers_that_code_put_beside_the_passages():
    note = "ماده ۵ با «الحاقیه» (۱۴۰۲/۰۲/۰۲) اصلاح شده است"
    assert not bad("این ماده در تاریخ ۱۴۰۲/۰۲/۰۲ اصلاح شد [1].", "ماده ۵ - جریمه", beside=[note])
    assert bad("این ماده در تاریخ ۱۴۰۲/۰۲/۰۳ اصلاح شد [1].", "ماده ۵ - جریمه", beside=[note])
