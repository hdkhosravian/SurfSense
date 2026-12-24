"""Give stored facts a new identity after a person corrects the register or names a wording. Values never change."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select, update

from db.schema import DocumentRegisterRow, ExtractedFactRow, ExtractedTableRow
from document_register.save import header_of
from ledger.concepts import concept_key
from ledger.from_table import is_balance, period_dates


async def rekey_document(session: Any, register: DocumentRegisterRow, aliases: dict[str, str] | None) -> int:
    """Return how many facts changed. Without `aliases` every fact keeps the meaning that it has."""
    fact = ExtractedFactRow
    groups = await session.execute(
        select(
            fact.metric,
            fact.stated_period,
            fact.column_label,
            fact.concept,
            fact.period_start,
            fact.period_end,
            fact.table_id,
            ExtractedTableRow.sheet_name,
        )
        .join(ExtractedTableRow, ExtractedTableRow.id == fact.table_id)
        .where(fact.document_id == register.document_id)
        .distinct()
    )
    report = header_of(register).period
    changed = 0
    for metric, stated, column, concept, start, end, table_id, sheet in groups.all():
        key = concept if aliases is None else concept_key(metric, aliases)
        balance = is_balance(key, metric, sheet) or (end is not None and start is None and key.startswith("own:"))
        dates = period_dates(stated, report, column=column, balance=balance, year_end_month=register.year_end_month)
        if (key, *dates) == (concept, start, end):
            continue
        result = await session.execute(
            update(fact)
            .where(
                fact.document_id == register.document_id,
                fact.table_id == table_id,
                fact.metric == metric,
                fact.stated_period == stated,
                fact.column_label == column,
                fact.period_start.is_not_distinct_from(start),
                fact.period_end.is_not_distinct_from(end),
            )
            .values(concept=key, period_start=dates[0], period_end=dates[1])
        )
        changed += result.rowcount
    return changed
