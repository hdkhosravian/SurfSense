"""Turn the rows of a parsed table into numeric facts with their metric, period, unit and scale."""

from __future__ import annotations

import re
from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from rag_core.binary_parser import ParsedTable
from rag_core.fact_math import (
    is_identifier_column,
    is_reference_range_column,
    is_summary_row_label,
    is_unit_column,
    parse_financial_cell,
)
from rag_core.zero_norm import to_ascii_digits

# The columns are NUMERIC(28,8); a longer number is an account or card number, not an amount.
_LARGEST_STORED_VALUE = Decimal(10) ** 20
_PERIOD_HEADER_RE = re.compile(
    r"(?:^|[\s_\-/])(period|year|date|month|quarter|fy|سال|دوره|تاریخ|ماه|فصل|سررسید)(?:$|[\s_\-/])",
    re.IGNORECASE,
)
_HEADER_YEAR_RE = re.compile(
    r"(?:(?:سال|دوره)(?:\s+مالی)?|منتهی\s+به|year|fy)?\s*(?<!\d)((?:1[34]\d{2}|20\d{2})(?:[/\-]\d{1,2}){0,2})(?!\d)",
    re.IGNORECASE,
)
_YEAR_RE = re.compile(r"(?<!\d)(?:1[34]\d{2}|20\d{2})(?!\d)")
_COUNT_OR_RATIO_RE = re.compile(
    r"%|٪|(?<![\w\u200c])(?:درصد|نرخ|نسبت|تعداد|نفر|عدد|روز|ساعت|امتیاز|رتبه|"
    r"rate|ratio|percent|percentage|pct|count|qty|quantity|days|hours|units|score)(?![\w\u200c])",
    re.IGNORECASE,
)
# Under these headers each row is a measure ("فروش"); under any other header it is a thing measured ("شعبه تهران").
_MEASURE_COLUMN_RE = re.compile(r"^(?:شرح|عنوان|قلم|اقلام|موضوع|پارامتر|آزمایش|شاخص|item|description|account|metric|test)\b", re.IGNORECASE)
_GENERATED_SHEET_NAME_RE = re.compile(r"^(?:PDF_Page|Table_|Slide_|HTML_|MD_|Text_|MarkdownTable|CSV|Sheet\s*\d)", re.IGNORECASE)
_COUNT_UNITS = ("نفر", "عدد", "روز", "ساعت", "mg/dL", "mg", "mmol/L")
_MONEY_UNITS: tuple[tuple[re.Pattern[str], str, str], ...] = (
    (re.compile(r"ریال|\bIRR\b", re.IGNORECASE), "ریال", "IRR"),
    (re.compile(r"تومان|\bIRT\b", re.IGNORECASE), "تومان", "IRT"),
    (re.compile(r"دلار|\bUSD\b|\$", re.IGNORECASE), "دلار", "USD"),
    (re.compile(r"یورو|\bEUR\b|€", re.IGNORECASE), "یورو", "EUR"),
)


@dataclass(frozen=True, slots=True)
class TableFact:
    column: str
    metric: str
    entity: str
    period: str
    value: Decimal
    scale: Decimal
    unit: str
    currency: str
    raw_value: str

    @property
    def normalized(self) -> Decimal:
        return self.value * self.scale


def _unit_and_currency(header: str, raw_value: object) -> tuple[str, str]:
    combined = f"{header} {raw_value or ''}"
    if "%" in combined or "٪" in combined or "درصد" in combined or "percent" in combined.lower():
        return "%", ""
    for pattern, name, code in _MONEY_UNITS:
        if pattern.search(combined):
            scale = next((s for s in ("میلیارد", "میلیون") if f"{s} {name}" in combined), "")
            return f"{scale} {name}".strip(), code
    if _COUNT_OR_RATIO_RE.search(header):
        return next((u for u in _COUNT_UNITS if u in combined), ""), ""
    return "", ""


def _split_header_year(header: str) -> tuple[str, str]:
    """Split "فروش — ۱۴۰۲" into the metric and the period; the period is empty when the header names no year."""
    ascii_header = to_ascii_digits(header)
    match = _HEADER_YEAR_RE.search(ascii_header)
    if match is None:
        return header, ""
    # Digits map one to one, so positions in the converted text are valid in the original.
    rest = (header[: match.start()] + " " + header[match.end() :]).strip(" —–-_/()،:")
    return rest, match.group(1)


def table_row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
    """Return the numeric facts of one row; total rows give none, so sums never count twice."""
    headers = table.headers
    if any(is_summary_row_label(str(row.get(col) or "").strip()) for col in headers[:3]):
        return []

    header_years = {col: _split_header_year(col) for col in headers}
    period_cols = {col for col in headers if _PERIOD_HEADER_RE.search(col) and not header_years[col][1]}
    row_period = " ".join(to_ascii_digits(v) for col in headers if col in period_cols and (v := str(row.get(col) or "").strip()))[:120]

    def is_label(col: str) -> bool:
        return not (is_identifier_column(col) or is_unit_column(col) or is_reference_range_column(col))

    candidates = [col for col in headers if col not in period_cols]
    entity_col = next((col for col in candidates if is_label(col)), candidates[0] if candidates else "")
    entity = str(row.get(entity_col) or "").strip()

    subject = table.title or ("" if _GENERATED_SHEET_NAME_RE.match(table.sheet_name) else table.sheet_name)
    unnamed_metric = entity if _MEASURE_COLUMN_RE.match(entity_col) or not subject else subject

    facts: list[TableFact] = []
    for col in candidates:
        if col == entity_col or not is_label(col):
            continue
        raw = row.get(col)
        value, scale, cell_currency, cell_unit = parse_financial_cell(
            raw, table_scale=Decimal(str(table.scale_factor or 1)), default_currency=table.currency_hint or ""
        )
        if value is None:
            continue
        unit, currency = _unit_and_currency(col, raw)
        unit = cell_unit or unit or table.unit_hint or table.scale_label
        currency = cell_currency or currency or table.currency_hint
        names_money = any(pattern.search(col) for pattern, _, _ in _MONEY_UNITS)
        # The table's money scale never applies to percentages, ratios and counts.
        if unit == "%" or (_COUNT_OR_RATIO_RE.search(col) and not names_money):
            scale, currency = Decimal("1"), ""
            unit = "" if unit == (table.unit_hint or table.scale_label) else unit
        if abs(value * scale) >= _LARGEST_STORED_VALUE:
            continue
        metric, year = header_years[col]
        if year and row_period and not _YEAR_RE.search(row_period):
            period = f"{row_period} {year}"
        else:
            # A column without a year beside year columns belongs to no known year.
            period = year or row_period or ("" if any(y for _, y in header_years.values()) else fallback_period)
        facts.append(
            TableFact(
                column=col, metric=metric or unnamed_metric or col, entity=entity, period=period, value=value, scale=scale,
                unit=unit, currency=currency, raw_value=str(raw),
            )
        )
    return facts
