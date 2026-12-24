from datetime import date
from decimal import Decimal

import pytest

from document_register.in_force import Change
from document_register.register_question import (
    Entry,
    answer_from_register,
    asks_for_all,
    read_register_question,
    register_text,
)

TODAY = date(2024, 6, 1)
ENTRIES = [
    Entry("old", "قدیمی", "contract", "1", ("آلفا",), date(2010, 1, 1), None, date(2030, 1, 1), Decimal(100), "IRT"),
    Entry("new", "تازه", "contract", "2", ("بتا",), date(2020, 1, 1), None, date(2024, 12, 1), Decimal(50), "IRR"),
    Entry("undated", "بی‌تاریخ", "contract"),
    Entry("next", "جایگزین", "contract", "3", ("آلفا",), date(2022, 1, 1), None, date(2030, 1, 1)),
    Entry("a", "الحاقیه", "amendment", signed_on=date(2021, 1, 1), amount=Decimal(70), currency="IRR"),
]
CHANGES = [Change("next", "old", "replaces"), Change("a", "new", "amends")]


def ask(question):
    request = read_register_question(question, ["آلفا", "بتا"], today=TODAY)
    return request, answer_from_register(request, ENTRIES, CHANGES)


def test_all_contracts_before_a_year():
    request, result = ask("همه قراردادهای قبل از سال ۱۳۹۵ را فهرست کن")
    assert request.unread == () and [e.document_id for e in result.found] == ["old"]
    assert [e.document_id for e in result.undated] == ["undated"]
    text = register_text(request, result, reviewed=5, unregistered=3)
    assert "**۱ سند پیدا شد.**" in text and "- بی‌تاریخ" in text and "۳ سند شناسنامه ندارد" in text


def test_the_worth_of_the_contracts_in_force():
    request, result = ask("جمع مبلغ قراردادهای فعال در تاریخ ۱۴۰۳/۰۱/۱۵ چقدر است؟")
    assert [e.document_id for e in result.found] == ["new", "next"], "a replaced contract is not in force"
    assert result.totals == {"IRR": Decimal(50)}
    assert [e.document_id for e in result.without_amount] == ["next"] and [
        e.document_id for e in result.changed_amount
    ] == ["new"]


def test_contracts_that_end_and_one_party():
    assert [e.document_id for e in ask("کدام قراردادها تا پایان سال ۱۴۰۳ منقضی می‌شوند؟")[1].found] == ["new"]
    assert [e.document_id for e in ask("همه قراردادهای آلفا بعد از سال ۱۳۹۵")[1].found] == ["next"]
    request, result = ask("همه قراردادهای محرمانه قبل از سال ۱۳۹۵")
    assert request.unread == ("محرمانه",)
    assert "این شرط‌ها بررسی نشده است: «محرمانه»" in register_text(request, result, reviewed=5, unregistered=0)


def test_all_contracts_of_one_party_or_above_an_amount():
    request, result = ask("همه قراردادهای آلفا")
    assert (request.by, request.unread) == ("any", ()) and [e.document_id for e in result.found] == ["old", "next"]
    assert len(ask("فهرست همه قراردادها")[1].found) == 4
    # One hundred toman is a thousand rials.
    request, result = ask("کدام قراردادها بیش از ۵۰ ریال هستند؟")
    assert request.unread == () and [e.document_id for e in result.found] == ["old"]
    assert [e.document_id for e in result.not_compared] == ["next", "undated"]
    text = register_text(request, result, reviewed=5, unregistered=0)
    assert "مبلغ بیش از ۵۰ ریال" in text and "ممکن است جزو پاسخ باشند:**\n- جایگزین\n- بی‌تاریخ" in text
    request, result = ask("قراردادهای حداقل ۵۰ ریال در سال ۱۳۹۸")
    assert [e.document_id for e in result.found] == ["new"] and [e.document_id for e in result.undated] == ["undated"]


def test_spans_of_years_and_words_for_today():
    def found(question):
        return [e.document_id for e in ask(question)[1].found]

    assert found("قراردادهای بین سال‌های ۱۳۹۸ تا ۱۴۰۰") == ["new", "next"]
    # Today is in 1403.
    assert found("کدام قراردادها امسال منقضی می‌شوند؟") == ["new"]
    assert found("قراردادهای سه سال گذشته") == ["next"]
    assert found("قراردادهای منقضی‌شده را بده") == []
    request, _ = ask("چند قرارداد فعال داریم؟")
    assert request.by == "in_force" and request.unread == ()
    assert ask("همه قراردادهایی که با شرکت آلفا بسته‌ایم")[0].unread == ()


def test_the_largest_contracts_come_first():
    request, result = ask("بزرگ‌ترین قراردادها کدام‌اند؟")
    assert [e.document_id for e in result.found] == ["old", "new"] and len(result.not_compared) == 2
    assert "به ترتیب مبلغ" in register_text(request, result, reviewed=5, unregistered=0)


@pytest.mark.parametrize(
    "question,wants_all,has_a_list",
    [
        ("تمام نامه‌هایی که به مالیات اشاره دارند", True, False),
        ("کدام اسناد درباره فورس ماژور هستند؟", True, False),
        ("همه موافقت‌نامه‌های سال ۱۳۹۸", True, True),
        ("کدام شرکت‌ها در ۱۴۰۲ زیان داشته‌اند؟", True, False),
        ("نامه‌ی آلفا درباره مالیات چه می‌گوید؟", False, False),
        ("قراردادهای بیش از ۱۰ میلیارد ریال", True, True),
        ("کدام قراردادها منقضی می‌شوند؟", True, False),
        ("قراردادهای منعقدشده قبل از سال ۱۳۹۵", True, True),
        ("چند قرارداد در سال ۱۴۰۰ بسته شد؟", True, True),
        ("همه‌ی قرارداد‌های فعال", True, True),
        ("کدام قراردادها جریمه تأخیر بیش از ۱۰ درصد دارند؟", True, False),
        ("سقف جریمه در قراردادهای سال ۱۴۰۲ چقدر است؟", True, False),
        ("سقف جریمه قرارداد چقدر است؟", False, False),
        ("جریمه‌ی تأخیر چند درصد مبلغ قرارداد است؟", False, False),
        ("قرارداد سال ۱۴۰۲ آلفا چند ماده دارد؟", False, False),
    ],
)
def test_which_questions_want_every_document(question, wants_all, has_a_list):
    assert asks_for_all(question) == wants_all
    assert (read_register_question(question, [], today=TODAY) is not None) == has_a_list


def test_an_extended_contract_ends_with_its_amendment():
    entries = [
        Entry("c", "قرارداد", "contract", signed_on=date(2020, 1, 1), ends_on=date(2023, 1, 1)),
        Entry("x", "تمدید", "amendment", signed_on=date(2022, 12, 1), ends_on=date(2025, 1, 1)),
    ]
    changes = [Change("x", "c", "amends")]

    def found(question):
        request = read_register_question(question, [], today=TODAY)
        result = answer_from_register(request, entries, changes)
        return [e.document_id for e in result.found], register_text(request, result, reviewed=2, unregistered=0)

    assert found("همه قراردادهای فعال")[0] == ["c"]
    assert found("همه قراردادهای منقضی شده")[0] == []
    ids, text = found("کدام قراردادها تا پایان سال ۱۴۰۳ منقضی می‌شوند؟")
    assert ids == ["c"] and "۱۴۰۳/۱۰/۱۲" in text, "the list shows the new end"
