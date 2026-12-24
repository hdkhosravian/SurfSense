"""Store what a document says about itself, and leave alone what a person has corrected."""

from __future__ import annotations

from dataclasses import replace
from typing import Any

from db.schema import DocumentRegisterRow
from document_register.read_header import Header
from ledger.periods import FiscalPeriod
from rag_core.zero_norm import to_jalali

_LISTED = 200
_FROM_HEADER = frozenset({"company", "basis", "audited", "issued_on", "period"})


async def save_register(session: Any, *, document_id: str, owner_id: str, read: Header) -> DocumentRegisterRow:
    row = await session.get(DocumentRegisterRow, document_id)
    if row is None:
        row = DocumentRegisterRow(document_id=document_id, owner_id=owner_id, year_end_month=12, set_by_person=[])
        session.add(row)
    fields: dict[str, Any] = {
        "company": read.company[:240],
        "basis": read.basis,
        "audited": read.audited,
        "issued_on": read.issued_on,
        "period_start": read.period.start if read.period else None,
        "period_end": read.period.end if read.period else None,
        "year_end_month": _year_end_month(read.period),
    }
    for name, value in fields.items():
        if name not in row.set_by_person:
            setattr(row, name, value)
    row.evidence = {**{k: v for k, v in (row.evidence or {}).items() if k not in _FROM_HEADER}, **read.evidence}
    await session.flush()
    return row


def _year_end_month(period: FiscalPeriod | None) -> int:
    """A report for a whole year shows in which month the company closes its year."""
    if period is None or period.months != 12:
        return 12
    return to_jalali(period.end)[1]


def note_unread(row: DocumentRegisterRow, unread: list[str]) -> None:
    row.unread_count, row.unread_cells = len(unread), unread[:_LISTED]


def header_of(row: DocumentRegisterRow) -> Header:
    """The register as a header, with the corrections of a person in place."""
    period = (
        FiscalPeriod("duration" if row.period_start else "instant", row.period_start, row.period_end, 0)
        if row.period_end
        else None
    )
    return replace(
        Header(), company=row.company, basis=row.basis, audited=row.audited, issued_on=row.issued_on, period=period
    )
