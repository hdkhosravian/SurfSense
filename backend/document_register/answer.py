"""Answer a question about a list of documents from the register of every document in the scope."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date
from typing import Any

from sqlalchemy import or_, select
from sqlalchemy.orm import defer

from db.rls import tenant_session
from db.schema import DocumentChunkRow, DocumentLinkRow, DocumentRegisterRow, DocumentRow
from document_register.in_force import Change
from document_register.register_question import (
    Entry,
    answer_from_register,
    asks_for_all,
    read_register_question,
    register_text,
)
from research.scope import ReadScope

NOT_ALL_READ = (
    "این پاسخ از قطعه‌های پیداشده است، نه از خواندن همه‌ی سندها. ممکن است سندی جا مانده باشد. "
    "برای خواندن تک‌تک سندها، در صفحه‌ی بازبینی «بررسی کامل» را اجرا کنید."
)
_OPENED = 50


@dataclass(frozen=True, slots=True)
class RegisterReply:
    text: str
    found: list[str]
    source_doc_ids: list[str]
    # The first passage of the first documents of the list, from which the interface opens them.
    places: list[dict[str, Any]]


async def ask_register(
    session_factory: Any,
    scope: ReadScope,
    *,
    question: str,
    document_ids: Sequence[str],
    folder_ids: Sequence[str],
    today: date,
) -> RegisterReply | None:
    """None when the question is not about a list of documents, or when no document of its kind has a register."""
    if not asks_for_all(question):
        return None
    # A replaced version was in force once, so it takes part; the links and the dates decide.
    filters = scope.filters(document_ids=list(document_ids), folder_ids=list(folder_ids), include_superseded=True)
    async with tenant_session(session_factory, scope.caller_uid) as session:
        rows = await session.execute(
            select(DocumentRow, DocumentRegisterRow)
            .outerjoin(DocumentRegisterRow, DocumentRegisterRow.document_id == DocumentRow.id)
            .where(*filters)
            # The register answers, so the text of every document in the scope stays in the database.
            .options(defer(DocumentRow.raw_text))
        )
        held = [(doc, row) for doc, row in rows if scope.readable(doc.id, doc.container_type, doc.folder_id)]
        read = {doc.id: (doc, row) for doc, row in held if row is not None and row.kind}
        entries = [_entry(doc.title, row) for doc, row in read.values()]
        request = read_register_question(question, {p for e in entries for p in e.parties}, today=today)
        if request is None or not any(e.kind == request.kind for e in entries):
            return None
        links = (
            (
                await session.execute(
                    select(DocumentLinkRow).where(
                        or_(DocumentLinkRow.document_id.in_(read), DocumentLinkRow.changes_id.in_(read)),
                        DocumentLinkRow.state != "rejected",
                    )
                )
            )
            .scalars()
            .all()
        )
        changes = [
            Change(k.document_id, k.changes_id, k.kind, k.clause)
            for k in links
            if k.changes_id and k.state == "confirmed"
        ]
        # A person who uploads a new version says so there, without a link.
        changes += [
            Change(
                doc.id, doc.supersedes_doc_id, "amends" if row is not None and row.kind == "amendment" else "replaces"
            )
            for doc, row in held
            if doc.supersedes_doc_id
        ]
        result = answer_from_register(request, entries, changes)
        found = [e.document_id for e in result.found]
        places = await _first_passages(session, [read[i][0] for i in found[:_OPENED]])
    text = register_text(request, result, reviewed=len(read), unregistered=len(held) - len(read))
    if waiting := sum(k.state == "proposed" for k in links):
        text += (
            f"\n\n**{waiting} پیوند میان سندها هنوز تأیید نشده است** (مانند الحاقیه یا قرارداد جایگزین) و در این پاسخ اثر ندارد. "
            "آن‌ها را در شناسنامه‌ی سندها تأیید یا رد کنید."
        )
    return RegisterReply(text, found, sorted({e.document_id for e in [*result.found, *result.undated]}), places)


def _entry(title: str, row: DocumentRegisterRow) -> Entry:
    return Entry(
        row.document_id,
        title,
        row.kind,
        row.number,
        tuple(row.parties),
        row.signed_on,
        row.starts_on,
        row.ends_on,
        row.amount,
        row.currency,
    )


async def _first_passages(session: Any, documents: Sequence[DocumentRow]) -> list[dict[str, Any]]:
    """In the form from which the interface opens a passage."""
    rows = await session.execute(
        select(DocumentChunkRow.document_id, DocumentChunkRow.id, DocumentChunkRow.text).where(
            DocumentChunkRow.document_id.in_([d.id for d in documents]), DocumentChunkRow.position == 0
        )
    )
    first = {document_id: (chunk_id, text) for document_id, chunk_id, text in rows}
    return [
        {
            "id": f"cit_{n}",
            "index": n,
            "documentId": d.id,
            "chunkId": first[d.id][0],
            "documentTitle": d.title,
            "headingPath": "",
            "section": "",
            "folderPath": d.folder_path,
            "format": d.format,
            "pageLabel": "",
            "sourceOrigin": "global" if d.container_type == "global_library" else "workspace",
            "excerpt": first[d.id][1][:400],
            "score": 100,
        }
        for n, d in enumerate((d for d in documents if d.id in first), start=1)
    ]
