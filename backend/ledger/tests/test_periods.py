from datetime import date

import pytest

from ledger.periods import only_period_in, parse_period
from rag_core.zero_norm import jalali_to_iso_date


def jalali(year, month, day):
    return date.fromisoformat(jalali_to_iso_date(year, month, day))


@pytest.mark.parametrize(
    "label,start,end,months",
    [
        ("۱۴۰۲", (1402, 1, 1), (1402, 12, 29), 12),
        ("سال مالی ۱۴۰۳", (1403, 1, 1), (1403, 12, 30), 12),
        ("شش ماهه 1402", (1402, 1, 1), (1402, 6, 31), 6),
        ("۹ ماهه ۱۴۰۲", (1402, 1, 1), (1402, 9, 30), 9),
        ("سه‌ماهه دوم ۱۴۰۲", (1402, 4, 1), (1402, 6, 31), 3),
        ("Q4 1402", (1402, 10, 1), (1402, 12, 29), 3),
        ("نیمه دوم 1402", (1402, 7, 1), (1402, 12, 29), 6),
        ("مهر ۱۴۰۲", (1402, 7, 1), (1402, 7, 30), 1),
        ("زمستان ۱۴۰۲", (1402, 10, 1), (1402, 12, 29), 3),
        ("شش ماهه منتهی به ۱۴۰۲/۰۶/۳۱", (1402, 1, 1), (1402, 6, 31), 6),
        ("سال مالی منتهی به 1402/12/29", (1402, 1, 1), (1402, 12, 29), 12),
        ("سه ماهه اول 1402", (1402, 1, 1), (1402, 3, 31), 3),
        ("سال مالی منتهی به ۲۹ اسفند ۱۴۰۲", (1402, 1, 1), (1402, 12, 29), 12),
        ("سال مالی منتهی به ۲۹ اسفند ۱۴۰۳", (1403, 1, 1), (1403, 12, 30), 12),
        ("سال مالی ۱۴۰۲ منتهی به ۲۹/۱۲/۱۴۰۲", (1402, 1, 1), (1402, 12, 29), 12),
        ("سال مالي منتهي به شهريورماه ۱۴۰۳", (1402, 7, 1), (1403, 6, 31), 12),
        ("دوره مالی شش‌ماهه منتهی به ۳۱ شهریور ۱۴۰۳", (1403, 1, 1), (1403, 6, 31), 6),
        ("۶ ماهه منتهی به اسفند ۱۴۰۲", (1402, 7, 1), (1402, 12, 29), 6),
        ("1402/06", (1402, 6, 1), (1402, 6, 31), 1),
    ],
)
def test_a_span_of_time(label, start, end, months):
    p = parse_period(label)
    assert (p.kind, p.start, p.end, p.months) == ("duration", jalali(*start), jalali(*end), months)


def test_one_day_and_other_financial_years():
    p = parse_period("۱۴۰۲/۱۲/۲۹")
    assert (p.kind, p.start, p.end) == ("instant", None, jalali(1402, 12, 29))
    assert parse_period("در ۲۹ اسفند ۱۴۰۲") == p
    p = parse_period("1402", year_end_month=6)
    assert (p.start, p.end) == (jalali(1401, 7, 1), jalali(1402, 6, 31))
    p = parse_period("سه ماهه سوم 1402", year_end_month=6)
    assert (p.start, p.end) == (jalali(1402, 1, 1), jalali(1402, 3, 31))
    p = parse_period("2023")
    assert (p.start, p.end) == (date(2023, 1, 1), date(2023, 12, 31))
    p = parse_period("Q1 2024")
    assert (p.start, p.end) == (date(2024, 1, 1), date(2024, 3, 31))


@pytest.mark.parametrize(
    "label",
    [
        "",
        "تا کنون",
        "بودجه 1402",
        "1401 و 1402",
        "1402/12/30",
        "1402/13/01",
        "سه ماهه",
        "۱۴۰۲ تجدید ارائه شده",
        "1402/22",
        "۳۲ مهر ۱۴۰۲",
        "منتهی به اسفند ۱۴۰۲",
    ],
)
def test_an_unclear_label_gives_nothing(label):
    assert parse_period(label) is None


def test_a_period_inside_a_name():
    assert only_period_in("گزارش فروش سه ماهه اول ۱۴۰۲ شعب").end == jalali(1402, 3, 31)
    assert only_period_in("مانده در ۱۴۰۲/۰۶/۳۱").end == jalali(1402, 6, 31)
    assert only_period_in("سود و زیان سال مالی منتهی به ۳۱ شهریور ۱۴۰۳ شرکت").start == jalali(1402, 7, 1)
    assert only_period_in("مقایسه ۱۴۰۱ و ۱۴۰۲") is None and only_period_in("گزارش فروش") is None
