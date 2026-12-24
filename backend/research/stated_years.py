"""Find the years for which the cited documents state an amount, so that a figure of 1402 is not told as one of 1403."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Collection, Sequence
from decimal import Decimal
from typing import Any

from sqlalchemy import or_, select

from db.schema import ExtractedFactRow
from rag_core.zero_norm import to_jalali


async def stated_years(
    session: Any, amounts: Collection[Decimal], document_ids: Sequence[str]
) -> dict[int, dict[Decimal, set[int]]]:
    """For each passage number, starting at 1: the Jalali and Gregorian years of every amount that its tables state."""
    fact = ExtractedFactRow
    rows = await session.execute(
        select(fact.document_id, fact.numeric_value, fact.normalized_value, fact.period_start, fact.period_end).where(
            fact.document_id.in_(set(document_ids)),
            fact.table_id.is_not(None),
            fact.period_end.is_not(None),
            or_(fact.numeric_value.in_(amounts), fact.normalized_value.in_(amounts)),
        )
    )
    found: dict[str, dict[Decimal, set[int]]] = defaultdict(lambda: defaultdict(set))
    for document_id, printed, full, start, end in rows:
        years = {day.year for day in (start or end, end)} | {to_jalali(day)[0] for day in (start or end, end)}
        for amount in (printed, full):
            found[document_id][amount] |= years
    return {n: found[document_id] for n, document_id in enumerate(document_ids, start=1) if document_id in found}
