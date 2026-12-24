"""Rows of one table that name the same thing are entries to add, not two versions of one figure."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable
from dataclasses import replace
from decimal import Context, Decimal

from ledger.fact import LedgerFact

_EXACT = Context(prec=60)


def join_rows(facts: Iterable[LedgerFact]) -> list[LedgerFact]:
    """Add up the rows of a table that share an identity: two invoices of one customer on one day are one amount.

    A line of a statement that is printed twice is one figure, and so is a figure in two columns, such as
    "1401" and "1401 (تجدید ارائه شده)". `choose_facts` compares those.
    """
    groups: dict[tuple, list[LedgerFact]] = defaultdict(list)
    for fact in facts:
        entry = fact.table_id and (fact.part or fact.start == fact.end)
        groups[(fact.table_id, fact.column, fact.identity) if entry else (fact.id,)].append(fact)
    return [group[0] if len(group) == 1 else _joined(group) for group in groups.values()]


def _joined(rows: list[LedgerFact]) -> LedgerFact:
    one_scale = len({r.scale for r in rows}) == 1
    value = printed = Decimal(0)
    for row in rows:
        value = _EXACT.add(value, row.value)
        printed = _EXACT.add(printed, row.printed if one_scale else _EXACT.multiply(row.printed, row.scale))
    states = {r.check for r in rows}
    return replace(
        rows[0],
        value=value,
        printed=printed,
        scale=rows[0].scale if one_scale else Decimal(1),
        step=sum((r.step for r in rows), Decimal(0)),
        check="mismatch" if "mismatch" in states else "unchecked" if "unchecked" in states else rows[0].check,
        joined=tuple(r.id for r in rows[1:]),
    )
