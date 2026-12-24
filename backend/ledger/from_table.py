"""Give a table cell its identity: which figure, of which company, for which dates, on which basis."""

from __future__ import annotations

import re
from collections.abc import Mapping
from datetime import date
from typing import Any

from document_register.read_header import Header, basis_in
from ingestion.table_facts import TableFact
from ledger.concepts import BY_KEY, concept_key, name_key
from ledger.periods import YEAR, FiscalPeriod, as_long_as, balance_day, parse_period, within
from rag_core.zero_norm import to_ascii_digits

_BALANCE = re.compile(r"مانده|موجودی|دارایی|بدهی|سرمایه|اندوخته|حقوق مالکانه|مطالبات|ذخیره|balance", re.IGNORECASE)
_BALANCE_SHEET = re.compile(r"ترازنامه|وضعیت مالی|balance sheet|financial position", re.IGNORECASE)
_GROUP_COLUMN = re.compile(r"\s*(گروه|شرکت)\s*(?:$|[—–\-\d]|سال|دوره)")


def is_balance(concept: str, metric: str, place: str) -> bool:
    """A balance belongs to one day and is never added across days."""
    if concept in BY_KEY:
        return BY_KEY[concept].kind == "balance"
    return bool(_BALANCE.search(metric.replace("\u200c", " ")) or _BALANCE_SHEET.search(place.replace("\u200c", " ")))


def period_dates(
    stated: str, report: FiscalPeriod | None, *, column: str, balance: bool, year_end_month: int
) -> tuple[date | None, date | None]:
    """The first and last day of a figure. The first is None for a balance; both are None when nothing settles them."""
    period = parse_period(stated, year_end_month=year_end_month) if stated else report
    if period is None and stated and report:
        period = within(stated, report, year_end_month=year_end_month)
    if period is None:
        return None, None
    if balance:
        return None, balance_day(period.end)
    if period.start is None:
        if stated and not re.search(YEAR, to_ascii_digits(column)):
            # An amount beside a day of its own is an entry of that day, such as a payment.
            return period.end, period.end
        # A column that shows only its last day may hold a year or a quarter; only the report can tell.
        period = as_long_as(report, period.end) if report else None
    return (period.start, period.end) if period else (None, None)


def _basis_of_group(column: str) -> str:
    """Statements print the consolidated figures under "گروه" and those of the parent under "شرکت"."""
    group = _GROUP_COLUMN.match(column)
    return "" if group is None else "consolidated" if group[1] == "گروه" else "separate"


def ledger_columns(
    fact: TableFact, header: Header, *, place: str, year_end_month: int = 12, aliases: Mapping[str, str] | None = None
) -> dict[str, Any]:
    """The ledger columns of one stored fact. `place` is the sheet name and the title of the table.

    Dates stay empty when neither the table nor the report names a period: such a fact is found by
    search but is never part of a calculation.
    """
    metric = fact.metric
    concept = concept_key(metric, dict(aliases or {}))
    start, end = period_dates(
        fact.stated_period,
        header.period,
        column=fact.column,
        balance=is_balance(concept, metric, place),
        year_end_month=year_end_month,
    )
    part = "" if name_key(fact.entity) in ("", name_key(metric), name_key(header.company)) else fact.entity
    return {
        "concept": concept,
        "part": part[:240],
        "stated_period": fact.stated_period[:120],
        "period_start": start,
        "period_end": end,
        "basis": basis_in(fact.column) or _basis_of_group(fact.column) or basis_in(place),
        "print_step": fact.scale.scaleb(min(0, fact.value.as_tuple().exponent)),
        "row_role": fact.role,
        "column_label": fact.column[:240],
        "cell": fact.cell[:16],
        "check_state": fact.tie,
    }
