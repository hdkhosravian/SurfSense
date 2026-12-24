"""Facts taken from a table must carry the right metric, period, size and unit."""

from __future__ import annotations

from decimal import Decimal

import pytest

from ingestion.table_facts import read_table
from rag_core.binary_parser import extract_smart_table_from_matrix
from rag_core.fact_math import extract_prose_facts


def _facts(matrix: list[list[str]], *context: str, fallback: str = ""):
    table = extract_smart_table_from_matrix(matrix, sheet_name="t", context_lines=list(context))
    return [f for f in read_table(table, fallback_period=fallback).facts if f.role == "detail"]


@pytest.mark.parametrize("years", [("سال ۱۴۰۲", "سال ۱۴۰۳"), ("۱۴۰۲", "۱۴۰۳"), ("1402", "1403")])
def test_year_columns_are_values_of_that_year(years):
    facts = _facts([["شرح", *years], ["فروش", "1200", "1500"], ["هزینه", "800", "900"]])
    assert [(f.metric, f.period, f.value) for f in facts] == [
        ("فروش", "1402", 1200), ("فروش", "1403", 1500), ("هزینه", "1402", 800), ("هزینه", "1403", 900),
    ]


def test_year_columns_of_a_list_of_branches_measure_what_the_title_says():
    facts = _facts([["گزارش فروش شعب"], ["شعبه", "۱۴۰۲", "۱۴۰۳"], ["تهران", "10", "12"]])
    assert [(f.metric, f.entity) for f in facts] == [("گزارش فروش شعب", "تهران")] * 2


def test_balance_sheet_date_columns():
    facts = _facts([["شرح", "۱۴۰۲/۱۲/۲۹", "۱۴۰۳/۱۲/۳۰"], ["موجودی نقد", "10", "12"]])
    assert [f.period for f in facts] == ["1402/12/29", "1403/12/30"]


@pytest.mark.parametrize(
    "header,stated",
    [
        ("سال مالی منتهی به ۲۹ اسفند ۱۴۰۲", "سال مالی منتهی به 29 اسفند 1402"),
        ("سال مالي منتهي به 1402/12/29", "سال مالی منتهی به 1402/12/29"),
        ("۶ ماهه منتهی به ۳۱ شهریور ۱۴۰۲ (حسابرسی نشده)", "6 ماهه منتهی به 31 شهریور 1402"),
        ("شش‌ماهه اول ۱۴۰۲", "شش ماهه اول 1402"),
        ("تلفیقی - سه ماهه دوم ۱۴۰۲", "سه ماهه دوم 1402"),
        ("۲۹ اسفند ۱۴۰۲", "29 اسفند 1402"),
        ("29/12/1402", "29/12/1402"),
        ("فروردین ۱۴۰۲", "فروردین 1402"),
        ("1402/06", "1402/06"),
    ],
)
def test_words_that_say_the_period_are_not_the_figure(header, stated):
    [fact] = _facts([["شرح", header], ["درآمد عملیاتی", "10"]])
    assert (fact.metric, fact.stated_period) == ("درآمد عملیاتی", stated)


def test_a_header_with_two_years_settles_no_period():
    [fact] = _facts([["شرح", "سال مالی ۱۴۰۲-۱۴۰۳"], ["درآمد عملیاتی", "10"]])
    assert (fact.metric, fact.stated_period) == ("درآمد عملیاتی", "سال مالی 1402-1403")


def test_the_end_of_a_word_is_not_a_month():
    [fact] = _facts([["شعبه", "فروش نقدی ۱۴۰۲"], ["تهران", "10"]])
    assert (fact.metric, fact.stated_period) == ("فروش نقدی", "1402")


def test_month_columns_without_a_year():
    facts = _facts([["فروش شعب"], ["شعبه", "فروردین", "اردیبهشت"], ["تهران", "10", "12"]], fallback="1402")
    assert [(f.metric, f.stated_period, f.period) for f in facts] == [
        ("فروش شعب", "فروردین", "فروردین 1402"),
        ("فروش شعب", "اردیبهشت", "اردیبهشت 1402"),
    ]
    # One such column alone may be a name.
    [fact] = _facts([["قطعه", "بهمن"], ["درب", "10"]])
    assert fact.metric == "بهمن" and fact.stated_period == ""


@pytest.mark.parametrize("second", ["سال مالی منتهی به", ""])
def test_a_header_whose_second_row_holds_the_dates(second):
    rows = [["شرح", "سال مالی منتهی به", second], ["", "1402/12/29", "1401/12/29"], ["فروش", "10", "12"]]
    assert [(f.metric, f.stated_period) for f in _facts(rows)] == [
        ("فروش", "سال مالی منتهی به 1402/12/29"),
        ("فروش", "سال مالی منتهی به 1401/12/29"),
    ]


def test_grouped_year_columns_keep_the_group_as_metric():
    facts = _facts([["شعبه", "فروش", ""], ["", "۱۴۰۲", "۱۴۰۳"], ["تهران", "10", "12"]])
    assert [(f.metric, f.entity, f.period) for f in facts] == [("فروش", "تهران", "1402"), ("فروش", "تهران", "1403")]


def test_period_column_applies_to_its_row():
    facts = _facts([["شعبه", "سال", "فروش"], ["تهران", "۱۴۰۲", "10"]], fallback="1399")
    assert [(f.metric, f.period) for f in facts] == [("فروش", "1402")]


@pytest.mark.parametrize("header", ["درآمد سالانه", "حقوق ماهانه", "سهم سود", "مبلغ واحد", "Discount", "Account balance", "Corporate tax"])
def test_amount_columns_use_the_table_scale(header):
    fact = _facts([["شرح", header, "توضیح"], ["الف", "10", "ب"]], "(مبالغ به میلیون ریال)")[0]
    assert fact.normalized == Decimal("10000000") and fact.currency == "IRR"


@pytest.mark.parametrize("header", ["درصد رشد", "تعداد", "نسبت جاری", "Count", "growth rate"])
def test_counts_and_ratios_ignore_the_table_scale(header):
    fact = _facts([["شرح", header, "توضیح"], ["الف", "10", "ب"]], "(مبالغ به میلیون ریال)")[0]
    assert fact.normalized == 10 and fact.currency == ""


def test_account_numbers_and_oversized_numbers_are_not_facts():
    rows = [["نام", "شماره شبا", "شماره کارت", "تلفن همراه", "مانده"], ["الف", "120170000000123456789012", "6037991234567890", "09121234567", "5"]]
    assert [f.metric for f in _facts(rows)] == ["مانده"]
    assert _facts([["نام", "کمیت"], ["الف", "9" * 24], ["ب", "7"]])[0].value == 7


def test_total_rows_are_not_facts():
    assert len(_facts([["شعبه", "فروش"], ["تهران", "10"], ["جمع", "10"]])) == 1


def test_prose_metric_does_not_cross_a_line():
    facts = extract_prose_facts("سقف مسئولیت\nسقف مسئولیت پیمانکار برابر ۲۰ درصد است.")
    assert [f.metric for f in facts] == ["سقف مسئولیت پیمانکار"]
    assert extract_prose_facts("نرخ جریمه: ۱۲/۵ درصد")[0].value == Decimal("12.5")
