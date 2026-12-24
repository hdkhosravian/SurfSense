from datetime import date

from document_register.cited_changes import Link, change_notes
from document_register.in_force import Change, Dated

TODAY = date(2024, 6, 1)
CITED = {"c": ("قرارداد ب", "ماده ۵ - جریمه\nجریمه معادل ۵ درصد است.")}


def notes(*links, dates=None):
    return change_notes(CITED, links, {k: Dated(k, v) for k, v in (dates or {}).items()}, today=TODAY)


def amends(document, clause, *, confirmed=True):
    return Link(Change(document, "c", "amends", clause), confirmed, f"الحاقیه {document}", "ماده ۵ اصلاح می‌شود")


def test_the_quoted_clause_was_changed():
    [note] = notes(amends("a", "ماده:5"), dates={"a": date(2023, 4, 22)})
    assert note == "ماده ۵ از «قرارداد ب» با «الحاقیه a» (۱۴۰۲/۰۲/۰۲) اصلاح شده است. متن تغییر: «ماده ۵ اصلاح می‌شود»"


def test_changes_stand_in_the_order_of_their_dates():
    found = notes(amends("new", "ماده:5"), amends("old", ""), dates={"new": date(2024, 1, 1), "old": date(2022, 1, 1)})
    assert ["«الحاقیه old»" in found[0], "«الحاقیه new»" in found[1]] == [True, True]


def test_an_open_link_is_only_a_possibility():
    [note] = notes(amends("a", "ماده:5", confirmed=False))
    assert note.startswith("ممکن است ") and "تاریخ نامعلوم" in note and "تأیید نکرده است" in note


def test_a_change_of_another_clause_or_of_the_future_is_only_counted():
    assert notes(amends("a", "ماده:9"), dates={"a": date(2022, 1, 1)}) == [
        "برای بخش‌های دیگر «قرارداد ب» ۱ تغییر دیگر ثبت شده است."
    ]
    assert notes(amends("a", "ماده:5"), dates={"a": date(2025, 1, 1)}) != []


def test_a_document_without_changes_gets_no_note():
    assert notes() == []
