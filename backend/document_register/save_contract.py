"""Store the register fields of a contract and the documents that it changes."""

from __future__ import annotations

import hashlib
from collections import defaultdict
from typing import Any

from sqlalchemy import delete, select, update
from sqlalchemy.dialects.postgresql import insert

from db.schema import DocumentLinkRow, DocumentRegisterRow, DocumentRow
from document_register.fields_from_quotes import Fields
from document_register.propose_links import number_key, propose_links

_FIELDS = ("kind", "number", "parties", "signed_on", "starts_on", "ends_on", "amount", "currency")
_MONEY = {"amount", "currency"}


async def save_contract(
    session: Any, *, row: DocumentRegisterRow, document: DocumentRow, text: str, legal: bool, read: Fields | None
) -> None:
    """`read` is None when no model answered. The register then keeps what it knows, and a new document has no kind."""
    if not legal:
        if "kind" not in row.set_by_person:
            row.kind = "report" if row.period_end else "other"
        return
    if read is not None:
        kept = set(row.set_by_person)
        if kept & _MONEY:
            # The number of a person with the currency of a model is an amount that nobody stated.
            kept |= _MONEY
        for name in _FIELDS:
            if name not in kept:
                setattr(row, name, getattr(read, name))
        row.kind = row.kind or "other"
        row.evidence = {**{k: v for k, v in row.evidence.items() if k not in _FIELDS}, **read.evidence}
        row.refused_fields = sorted(set(read.refused))
        row.number_key = number_key(row.number)[:160]
    await session.flush()
    await _save_links(session, row, document, text)


def link_id(document_id: str, target: str, kind: str, clause: str) -> str:
    """`target` is the changed document, or the key of its number while the document is not known."""
    return f"link_{hashlib.sha256('|'.join((document_id, target, kind, clause)).encode()).hexdigest()[:24]}"


async def _save_links(session: Any, row: DocumentRegisterRow, document: DocumentRow, text: str) -> None:
    beside = [DocumentRow.container_type == document.container_type, DocumentRow.container_id == document.container_id]
    by_number: dict[str, list[str]] = defaultdict(list)
    known = await session.execute(
        select(DocumentRegisterRow.number_key, DocumentRegisterRow.document_id)
        .join(DocumentRow, DocumentRow.id == DocumentRegisterRow.document_id)
        .where(
            DocumentRegisterRow.owner_id == row.owner_id,
            DocumentRegisterRow.number_key != "",
            # A contract in the trash would make the number of the new copy unclear.
            DocumentRow.is_deleted.is_(False),
            *beside,
        )
    )
    for key, document_id in known:
        by_number[key].append(document_id)

    # A decision of a person stays; a proposal is made again.
    await session.execute(
        delete(DocumentLinkRow).where(DocumentLinkRow.document_id == document.id, DocumentLinkRow.state == "proposed")
    )
    for link in propose_links(document.id, text, by_number, own_number=row.number):
        key = number_key(link.number)
        await session.execute(
            insert(DocumentLinkRow)
            .values(
                id=link_id(document.id, key, link.kind, link.clause),
                owner_id=row.owner_id,
                document_id=document.id,
                changes_id=link.changes_id or None,
                number=link.number[:120],
                number_key=key[:160],
                kind=link.kind,
                clause=link.clause[:120],
                quote=link.quote,
            )
            .on_conflict_do_nothing()
        )
    # Documents that arrived earlier may have named this one before it was here.
    if row.number_key and len(by_number[row.number_key]) == 1:
        waiting = (
            select(DocumentLinkRow.id)
            .join(DocumentRow, DocumentRow.id == DocumentLinkRow.document_id)
            .where(
                DocumentLinkRow.owner_id == row.owner_id,
                DocumentLinkRow.changes_id.is_(None),
                DocumentLinkRow.number_key == row.number_key,
                DocumentLinkRow.document_id != document.id,
                *beside,
            )
        )
        await session.execute(
            update(DocumentLinkRow).where(DocumentLinkRow.id.in_(waiting)).values(changes_id=document.id)
        )
