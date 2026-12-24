"""Find the amounts that the tables of the cited documents state, and for which years, so that a figure of 1402 is not told as one of 1403."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Collection, Sequence
from decimal import Decimal
from typing import Any

from sqlalchemy import func, or_, select

from db.schema import ExtractedFactRow
from rag_core.zero_norm import to_jalali


async def stated_years(
    session: Any, amounts: Collection[Decimal], document_ids: Sequence[str]
) -> dict[int, dict[tuple[Decimal, bool], set[int]]]:
    """For each passage number, starting at 1: the Jalali and Gregorian years of every amount that its tables state.

    The key is the amount without its sign and whether it is a percentage. The years are empty when the table names none.
    """
    fact = ExtractedFactRow
    printed, full = func.abs(fact.numeric_value), func.abs(fact.normalized_value)
    rows = await session.execute(
        select(fact.document_id, printed, full, fact.unit, fact.period_start, fact.period_end).where(
            fact.document_id.in_(set(document_ids)),
            fact.table_id.is_not(None),
            or_(printed.in_(amounts), full.in_(amounts)),
        )
    )
    found: dict[str, dict[tuple[Decimal, bool], set[int]]] = defaultdict(lambda: defaultdict(set))
    for document_id, *stated, unit, start, end in rows:
        years = {y for day in (start or end, end) if day for y in (day.year, to_jalali(day)[0])}
        for amount in stated:
            if amount is not None:
                found[document_id][amount, unit == "%"] |= years
    return {n: found[document_id] for n, document_id in enumerate(document_ids, start=1) if document_id in found}
