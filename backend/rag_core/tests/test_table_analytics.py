"""Calculated values must be shown at the size they were calculated in."""

from __future__ import annotations

import pytest

from rag_core.fact_math import base_unit
from rag_core.pg_table_analytics import AnalyticsQuerySpec, build_safe_pg_analytics_query


@pytest.mark.parametrize(
    ("unit", "currency", "shown"),
    [("میلیون IRR", "IRR", "ریال"), ("میلیارد تومان", "IRT", "تومان"), ("میلیون", "", ""), ("نفر", "", "نفر"), ("%", "", "%"), ("", "USD", "دلار")],
)
def test_unit_of_a_full_size_value(unit, currency, shown):
    assert base_unit(unit, currency) == shown


@pytest.mark.parametrize("operation", ["sum", "growth_pct", "top_n"])
def test_amounts_written_in_different_sizes_form_one_group(operation):
    sql, _ = build_safe_pg_analytics_query(AnalyticsQuerySpec(operation=operation), ["d"])
    assert "f.metric, f.unit" not in sql and "regexp_replace" in sql.split("GROUP BY")[1]
