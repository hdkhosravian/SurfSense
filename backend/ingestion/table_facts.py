"""Turn the rows of a parsed table into numeric facts with their metric, period, unit and scale."""

from __future__ import annotations

import re
from collections import defaultdict
from dataclasses import dataclass, replace
from decimal import Decimal
from typing import Any, Literal

from ledger.periods import BEFORE_YEAR, PART_OF_YEAR, YEAR
from ledger.tie_out import State, closing_total, tie_out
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
# Between the words of a header stand spaces, dashes and the joins of two header rows.
_GAP = r"(?:[\s\u200c:_\-–—]*)"
_HEADER_YEAR_RE = re.compile(
    rf"(?:(?<!\w)(?:year|fy|{BEFORE_YEAR.replace(' ', _GAP)}){_GAP})?(?:(?<!\d)\d{{1,2}}[/.\-]\d{{1,2}}[/.\-])?"
    rf"(?<!\d)({YEAR}(?:[/.\-]\d{{1,2}}){{0,2}})(?!\d)",
    re.IGNORECASE,
)
_HEADER_PART_RE = re.compile(PART_OF_YEAR.replace(" ", _GAP), re.IGNORECASE)
_YEAR_RE = re.compile(r"(?<!\d)(?:1[34]\d{2}|20\d{2})(?!\d)")
_COUNT_OR_RATIO_RE = re.compile(
    r"%|٪|(?<![\w\u200c])(?:درصد|نرخ|نسبت|تعداد|نفر|عدد|روز|ساعت|امتیاز|رتبه|"
    r"rate|ratio|percent|percentage|pct|count|qty|quantity|days|hours|units|score)(?![\w\u200c])",
    re.IGNORECASE,
)
# Under these headers each row is a measure ("فروش"); under any other header it is a thing measured ("شعبه تهران").
_MEASURE_COLUMN_RE = re.compile(r"^(?:شرح|عنوان|قلم|اقلام|موضوع|پارامتر|آزمایش|شاخص|item|description|account|metric|test)\b", re.IGNORECASE)
# Words beside a year that say how the figure was made, not which figure it is. "بودجه" is not one of them.
_QUALIFIER_RE = re.compile(
    r"تلفیقی|جداگانه|شرکت اصلی|گروه|واقعی|عملکرد|تجدید ارائه شده|حسابرسی (?:شده|نشده)|"
    r"ارقام|مبالغ|مبلغ|پایان|در|به|هزار|میلیون|میلیارد|ریال|تومان|جدید|دلار|یورو|[\s\u200c()\[\]\-–—_/،:]"
)
_GENERATED_SHEET_NAME_RE = re.compile(r"^(?:PDF_Page|Table_|Slide_|HTML_|MD_|Text_|MarkdownTable|CSV|Sheet\s*\d)", re.IGNORECASE)
# How a table writes that there is no amount.
_BLANK_MARK = re.compile(r"[\s\-–—ـ.*]*|n/?a", re.IGNORECASE)
_COUNT_UNITS = ("نفر", "عدد", "روز", "ساعت", "mg/dL", "mg", "mmol/L")
_MONEY_UNITS: tuple[tuple[re.Pattern[str], str, str], ...] = (
    # 10,000 current rials make one new rial, and both circulate during the change, so they are two currencies.
    (re.compile(r"ریال\s+جدید"), "ریال جدید", "IRN"),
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
    # The period that the table itself gives; empty when `period` was borrowed from the document.
    stated_period: str
    value: Decimal
    scale: Decimal
    unit: str
    currency: str
    raw_value: str
    row: int = 0
    # A subtotal of a list repeats rows that are counted already.
    role: Literal["detail", "subtotal", "total"] = "detail"
    # The address of the cell in the workbook, such as C14.
    cell: str = ""
    tie: State = "unchecked"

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


@dataclass(frozen=True, slots=True)
class _Header:
    metric: str
    # The year or the date, and all the words that name the period: "شش ماهه منتهی به 1402/06/31".
    year: str = ""
    stated: str = ""


def _read_header(header: str) -> _Header:
    """Split "فروش — ۱۴۰۲" into the metric and the period; the period is empty when the header names no year."""
    ascii_header = to_ascii_digits(header).replace("ي", "ی").replace("ك", "ک")
    # A longer cell is a sentence, not a header.
    match = _HEADER_YEAR_RE.search(ascii_header[:200])
    if match is None:
        return _Header(header)
    # Digits and letters map one to one, so positions in the converted text are valid in the original.
    rest = (header[: match.start()] + " " + header[match.end() :]).strip(" —–-_/()،:")
    stated = " ".join(re.sub(r"[\u200c:_–—]|(?<!\d)-|-(?!\d)", " ", match.group(0)).split())
    if two_years := re.match(rf"\s*[/\-–—]\s*{YEAR}(?!\d)", ascii_header[match.end() :]):
        # Both years stay in the words, so that nothing later takes the figure for one of them.
        return _Header("", match.group(1), stated + two_years[0].strip())
    return _Header(rest if _QUALIFIER_RE.sub("", rest.replace("\u200c", " ")) else "", match.group(1), stated)


def _read_headers(headers: list[str]) -> dict[str, _Header]:
    read = {col: _read_header(col) for col in headers}
    months = [col for col in headers if _HEADER_PART_RE.fullmatch(to_ascii_digits(col).strip())]
    # One column named "بهمن" may be a name; two are the months of a year.
    return read | {col: _Header("", stated=" ".join(col.split())) for col in months if len(months) > 1}


@dataclass(frozen=True, slots=True)
class TableReading:
    facts: list[TableFact]
    # Cells that hold something in a column of amounts and could not be read as a number.
    unread: list[str]


def _is_total_row(table: ParsedTable, row: dict[str, Any]) -> bool:
    return any(is_summary_row_label(str(row.get(col) or "").strip()) for col in table.headers[:3])


def read_table(table: ParsedTable, *, fallback_period: str) -> TableReading:
    """Read every row, the totals too, and check each total against the rows above it."""
    totals = [_is_total_row(table, row) for row in table.rows]
    facts = [
        replace(f, row=i, cell=getattr(row.get(f.column), "address", ""))
        for i, row in enumerate(table.rows)
        for f in _row_facts(table, row, fallback_period=fallback_period)
    ]
    by_column: dict[str, dict[int, Decimal]] = defaultdict(dict)
    for fact in facts:
        by_column[fact.column][fact.row] = fact.value
    ties: dict[str, list[State]] = {}
    closing: dict[str, int | None] = {}
    for column, values in by_column.items():
        in_order = [values.get(i) for i in range(len(table.rows))]
        ties[column], closing[column] = tie_out(in_order, totals), closing_total(in_order, totals)

    def role(fact: TableFact) -> Literal["detail", "subtotal", "total"]:
        if not totals[fact.row]:
            return "detail"
        # In a statement every total has a name of its own, such as the total of current assets.
        return "total" if fact.metric == fact.entity or closing[fact.column] == fact.row else "subtotal"

    unread = [
        getattr(cell, "address", "") or f"{column} / {i + 1}"
        for column, values in by_column.items()
        for i, row in enumerate(table.rows)
        if i not in values and ((cell := row.get(column)) and not _BLANK_MARK.fullmatch(cell) or getattr(cell, "empty_formula", False))
    ]
    return TableReading(
        [replace(f, tie=ties[f.column][f.row], role=role(f), entity="" if totals[f.row] else f.entity) for f in facts], unread
    )


def table_row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
    """The facts of one row without totals. The pipeline uses it until it writes the ledger."""
    return [] if _is_total_row(table, row) else _row_facts(table, row, fallback_period=fallback_period)


def _row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
    headers = table.headers

    header_years = _read_headers(headers)
    period_cols = {col for col in headers if _PERIOD_HEADER_RE.search(col) and not header_years[col].stated}
    row_period = " ".join(to_ascii_digits(v) for col in headers if col in period_cols and (v := str(row.get(col) or "").strip()))[:120]

    def is_label(col: str) -> bool:
        return not (is_identifier_column(col) or is_unit_column(col) or is_reference_range_column(col))

    candidates = [col for col in headers if col not in period_cols]
    # A list of years and amounts names nothing in its rows, so its amounts belong to the company itself.
    entity_col = next((col for col in candidates if is_label(col) and parse_financial_cell(row.get(col))[0] is None), "")
    entity_col = entity_col or next((col for col in candidates if not is_label(col)), "")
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
        header = header_years[col]
        if header.year and row_period and not _YEAR_RE.search(row_period):
            period = stated = f"{row_period} {header.year}"
        elif header.stated and not header.year:
            # "مهر" beside a column of years is the month of that year.
            stated = f"{header.stated} {row_period}".strip()
            period = stated if row_period else f"{stated} {fallback_period}".strip()
        else:
            # A column without a year beside year columns belongs to no known year.
            period, stated = header.year or row_period, header.stated or row_period
        if not period and not any(h.year for h in header_years.values()):
            period = fallback_period
        facts.append(
            TableFact(
                column=col, metric=header.metric or unnamed_metric or col, entity=entity, period=period,
                stated_period=stated, value=value, scale=scale,
                unit=unit, currency=currency, raw_value=str(raw),
            )
        )
    return facts
