"""Say which documents and cells a calculation could not see, so that a gap in the ledger is never silent."""

from __future__ import annotations

from collections.abc import Collection, Sequence
from dataclasses import dataclass
from typing import Any

from sqlalchemy import func, select

from calculation.compute import CalcResult, Check
from calculation.sentence import count
from db.schema import DocumentRegisterRow, DocumentRow
from research.scope import ReadScope


@dataclass(frozen=True, slots=True)
class Gaps:
    # Documents of this question that were never read into the ledger: stored before it existed, waiting or failed.
    documents: int = 0
    # Amounts that could not be read, in the documents that gave the figures.
    cells: int = 0


async def find_gaps(session: Any, scope: ReadScope, filters: Sequence[Any], used_documents: Collection[str]) -> Gaps:
    unread = await session.execute(
        select(DocumentRow.id, DocumentRow.container_type, DocumentRow.folder_id)
        .outerjoin(DocumentRegisterRow, DocumentRegisterRow.document_id == DocumentRow.id)
        .where(*filters, DocumentRegisterRow.document_id.is_(None))
    )
    # The number of documents that a member may not open is itself not theirs to know.
    documents = sum(scope.readable(*row) for row in unread)
    cells = select(func.coalesce(func.sum(DocumentRegisterRow.unread_count), 0)).where(
        DocumentRegisterRow.document_id.in_(list(used_documents))
    )
    return Gaps(documents, (await session.execute(cells)).scalar_one() if used_documents else 0)


def note_gaps(result: CalcResult, gaps: Gaps) -> None:
    """A result with a gap behind it is never shown as sure."""
    details = []
    if gaps.documents:
        details.append(f"{count(gaps.documents)} سند این محدوده هنوز در دفتر ارقام خوانده نشده است.")
    if gaps.cells:
        details.append(f"{count(gaps.cells)} خانه‌ی جدول در سندهای منبع خوانده نشد. نشانی‌ها در شناسنامه‌ی سند است.")
    result.checks.append(Check("documents_read", not details, " ".join(details)))
    if not details:
        return
    if result.status == "verified":
        result.status = "computed"
    if not result.lines:
        result.reason = f"{result.reason} {' '.join(details)}".strip()
