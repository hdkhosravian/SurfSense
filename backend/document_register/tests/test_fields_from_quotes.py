from datetime import date
from decimal import Decimal

from document_register.fields_from_quotes import day_in, fields_from_quotes, money_in

TEXT = """قرارداد شماره ۱۴۰۲/ق-۱۵
این قرارداد فی‌مابین شرکت آلفا و شرکت بتا در تاریخ ۱۴۰۲/۰۲/۱۰ منعقد شد.
مدت قرارداد از ۱ خرداد ۱۴۰۲ تا ۳۱/۰۲/۱۴۰۴ است.
مبلغ کل قرارداد ۲٫۵ میلیارد ریال است."""


def test_values_come_from_the_words_of_the_document():
    fields = fields_from_quotes(
        {
            "kind": "contract",
            "number": {"quote": "قرارداد شماره 1402/ق-15", "value": "۱۴۰۲/ق-۱۵"},
            "parties": [
                {"quote": "فی‌مابین شرکت آلفا و شرکت بتا", "value": "شرکت آلفا"},
                {"quote": "فی‌مابین شرکت آلفا و شرکت بتا", "value": "شرکت گاما"},
            ],
            "signed_on": {"quote": "در تاریخ ۱۴۰۲/۰۲/۱۰ منعقد شد", "value": "1399/01/01"},
            "ends_on": {"quote": "از ۱ خرداد ۱۴۰۲ تا ۳۱/۰۲/۱۴۰۴ است"},
            "starts_on": {"quote": "شروع قرارداد ۱۴۰۰/۰۱/۰۱"},
            "amount": {"quote": "مبلغ کل قرارداد ۲٫۵ میلیارد ریال است", "value": "9"},
        },
        TEXT,
    )
    assert (fields.number, fields.parties) == ("۱۴۰۲/ق-۱۵", ["شرکت آلفا"])
    assert fields.signed_on == date(2023, 4, 30), "the model's own value is never used"
    assert (fields.amount, fields.currency) == (Decimal(2_500_000_000), "IRR")
    # Two dates in one quote settle nothing, and words that the document lacks are refused.
    assert fields.ends_on is None and fields.starts_on is None
    assert set(fields.refused) == {"ends_on", "starts_on"}


def test_single_values():
    assert day_in("تا 31/02/1404") == date(2025, 5, 21) and day_in("۲۹ اسفند ۱۴۰۲") == date(2024, 3, 19)
    assert money_in("۱۰۰ میلیون تومان (۱٬۰۰۰ میلیون ریال)") is None and money_in("مبلغ ۵ میلیون ریال جدید") == (
        Decimal(5_000_000),
        "IRN",
    )
    assert money_in("مبلغ ۱۲/۵ میلیارد ریال") == (Decimal(12_500_000_000), "IRR")
    assert money_in("مبلغ ۵۰۰٬۰۰۰٬۰۰۰ (پنجاه میلیون) ریال") is None, "digits and words disagree"


def test_a_reply_in_a_wrong_shape_gives_an_empty_register():
    for reply in (
        {},
        {"kind": "poem", "number": "12", "parties": "آلفا", "amount": ["x"]},
        {"signed_on": {"quote": None}},
    ):
        fields = fields_from_quotes(reply, TEXT)
        assert (fields.kind, fields.number, fields.parties, fields.amount, fields.signed_on) == ("", "", [], None, None)
