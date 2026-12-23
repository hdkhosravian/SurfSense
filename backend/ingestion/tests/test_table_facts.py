"""Facts taken from a table must carry the right metric, period, size and unit."""

from __future__ import annotations

from decimal import Decimal

import pytest

from ingestion.table_facts import table_row_facts
from rag_core.binary_parser import extract_smart_table_from_matrix
from rag_core.fact_math import extract_prose_facts


def _facts(matrix: list[list[str]], *context: str, fallback: str = ""):
    table = extract_smart_table_from_matrix(matrix, sheet_name="t", context_lines=list(context))
    return [f for row in table.rows for f in table_row_facts(table, row, fallback_period=fallback)]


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
