"""Say which later document changed a clause that an answer quotes. The passage itself does not know."""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import date
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import defer

from calculation.sentence import day as written_day
from db.schema import DocumentLinkRow, DocumentRegisterRow, DocumentRow
from document_register.in_force import Change, Dated, changes_of_clause
from rag_core.knowledge_graph import normalize_ref_key
from research.scope import ReadScope

_CLAUSE = re.compile(r"(?:ماده|بند|تبصره|اصل)\s+[^\s،؛.():\-]{1,12}")
_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
_DID = {"amends": "اصلاح", "replaces": "جایگزین", "repeals": "لغو"}


@dataclass(frozen=True, slots=True)
class Link:
    change: Change
    confirmed: bool
    title: str
    quote: str


def change_notes(
    passages: Mapping[str, tuple[str, str]], links: Iterable[Link], register: dict[str, Dated], *, today: date
) -> list[str]:
    """`passages` maps a cited document to its title and the text that the answer uses of it."""
    by_change = {link.change: link for link in links}
    notes: list[str] = []
    for document_id, (title, text) in passages.items():
        clauses = {normalize_ref_key(c) for c in _CLAUSE.findall(text.replace("\u200c", " "))}
        shown: set[Change] = set()
        for clause in ["", *sorted(clauses)]:
            dated, undated = changes_of_clause(document_id, clause, today, by_change, register)
            for change in [*dated, *undated]:
                if change not in shown:
                    shown.add(change)
                    notes.append(_note(title, by_change[change], register.get(change.document_id)))
        others = sum(change.changes_id == document_id for change in by_change) - len(shown)
        if others:
            notes.append(f"برای بخش‌های دیگر «{title}» {others} تغییر دیگر ثبت شده است.".translate(_DIGITS))
    return notes


def _note(title: str, link: Link, source: Dated | None) -> str:
    where = (
        f"{link.change.clause.replace(':', ' ').translate(_DIGITS)} از «{title}»"
        if link.change.clause
        else f"«{title}»"
    )
    when = f" ({written_day(source.starts)})" if source and source.starts else " (تاریخ نامعلوم)"
    verb = "شده است" if link.confirmed else "شده باشد؛ کسی این پیوند را تأیید نکرده است"
    maybe = "" if link.confirmed else "ممکن است "
    quote = f" متن تغییر: «{link.quote[:300]}»" if link.quote else ""
    return f"{maybe}{where} با «{link.title}»{when} {_DID[link.change.kind]} {verb}.{quote}"


async def changes_of_cited(
    session: Any, scope: ReadScope, passages: Mapping[str, tuple[str, str]], *, today: date
) -> list[str]:
    rows = (
        await session.execute(
            select(DocumentLinkRow, DocumentRow, DocumentRegisterRow)
            .join(DocumentRow, DocumentRow.id == DocumentLinkRow.document_id)
            .outerjoin(DocumentRegisterRow, DocumentRegisterRow.document_id == DocumentLinkRow.document_id)
            .where(
                DocumentLinkRow.changes_id.in_(list(passages)),
                DocumentLinkRow.state != "rejected",
                DocumentRow.is_deleted.is_(False),
            )
            .order_by(DocumentLinkRow.id)
            .options(defer(DocumentRow.raw_text))
        )
    ).all()
    # A change is worth knowing although the person left its document out of this conversation.
    open_rows = [(k, doc, reg) for k, doc, reg in rows if scope.readable(doc.id, doc.container_type, doc.folder_id)]
    links = [
        Link(Change(k.document_id, k.changes_id, k.kind, k.clause), k.state == "confirmed", doc.title, k.quote)
        for k, doc, _ in open_rows
    ]
    register = {doc.id: Dated(doc.id, reg.starts_on or reg.signed_on) for _, doc, reg in open_rows if reg}
    return change_notes(passages, links, register, today=today)
