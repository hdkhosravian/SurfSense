"""Read and correct what the system knows about a document, and give the owner's own wordings a meaning."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import delete, func, or_, select
from sqlalchemy.orm import aliased

from access_control.workspace_guard import assert_document_access, require_workspace_write_context
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import ConceptAliasRow, DocumentLinkRow, DocumentRegisterRow, DocumentRow
from document_register.propose_links import number_key
from document_register.save_contract import link_id
from ingestion.router import prepare_reindex_all, start_jobs
from ledger.aliases import load_aliases
from ledger.concepts import CONCEPTS, figure_key
from ledger.rekey import rekey_document
from rag_core.knowledge_graph import normalize_ref_key
from security_guard.schemas import ApiModel, to_camel
from security_guard.validators import validate_safe_id

router = APIRouter(prefix="/register", tags=["register"])


class RegisterBody(ApiModel):
    """Only the fields that are sent change."""

    company: str | None = Field(default=None, max_length=240)
    basis: Literal["", "consolidated", "separate"] | None = None
    audited: bool | None = None
    issued_on: date | None = None
    period_start: date | None = None
    period_end: date | None = None
    kind: Literal["", "contract", "amendment", "law", "regulation", "ruling", "letter", "report", "other"] | None = None
    number: str | None = Field(default=None, max_length=120)
    parties: list[Annotated[str, Field(max_length=240)]] | None = Field(default=None, max_length=20)
    signed_on: date | None = None
    starts_on: date | None = None
    ends_on: date | None = None
    amount: Decimal | None = Field(default=None, max_digits=28, decimal_places=2)
    currency: Literal["", "IRR", "IRT", "IRN", "USD", "EUR"] | None = None
    year_end_month: int | None = Field(default=None, ge=1, le=12)


class LinkBody(ApiModel):
    state: Literal["proposed", "confirmed", "rejected"]
    # The changed document, when the system did not find it.
    changes_id: str | None = None


class NewLinkBody(ApiModel):
    document_id: str
    changes_id: str
    kind: Literal["amends", "replaces", "repeals"]
    # Such as «ماده ۵». Empty when the whole document changes.
    clause: str = Field(default="", max_length=120)


class AliasBody(ApiModel):
    wording: str = Field(min_length=1, max_length=240)
    # Empty removes the meaning.
    concept: str = Field(default="", max_length=200)


def _session_factory(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool.session_factory


def _serialize(row: DocumentRegisterRow) -> dict[str, Any]:
    return {
        "documentId": row.document_id,
        "company": row.company,
        "basis": row.basis,
        "audited": row.audited,
        "issuedOn": row.issued_on and row.issued_on.isoformat(),
        "periodStart": row.period_start and row.period_start.isoformat(),
        "periodEnd": row.period_end and row.period_end.isoformat(),
        "yearEndMonth": row.year_end_month,
        "evidence": row.evidence,
        "setByPerson": [to_camel(name) for name in row.set_by_person],
        "unreadCount": row.unread_count,
        "unreadCells": row.unread_cells,
        "kind": row.kind,
        "number": row.number,
        "parties": row.parties,
        "signedOn": row.signed_on and row.signed_on.isoformat(),
        "startsOn": row.starts_on and row.starts_on.isoformat(),
        "endsOn": row.ends_on and row.ends_on.isoformat(),
        "amount": None if row.amount is None else format(row.amount, "f"),
        "currency": row.currency,
        "refusedFields": [to_camel(name) for name in row.refused_fields],
    }


async def _links(session: Any, document_id: str) -> list[dict[str, Any]]:
    """The links from and to one document. Row-level security leaves out a link to a document that is closed to the caller."""
    changing, changed = aliased(DocumentRow), aliased(DocumentRow)
    rows = await session.execute(
        select(DocumentLinkRow, changing.title, changed.title)
        .join(changing, changing.id == DocumentLinkRow.document_id)
        .outerjoin(changed, changed.id == DocumentLinkRow.changes_id)
        .where(or_(DocumentLinkRow.document_id == document_id, DocumentLinkRow.changes_id == document_id))
        .order_by(DocumentLinkRow.id)
    )
    return [
        {
            "id": link.id,
            "documentId": link.document_id,
            "documentTitle": title,
            "changesId": link.changes_id,
            "changesTitle": changed_title or "",
            "number": link.number,
            "kind": link.kind,
            "clause": link.clause,
            "quote": link.quote,
            "state": link.state,
        }
        for link, title, changed_title in rows
    ]


async def _changed_document(session: Any, document_id: str, doc: DocumentRow) -> DocumentRow:
    target = await session.get(DocumentRow, validate_safe_id(document_id, "changes_id"))
    if target is None or target.id == doc.id or target.container_id != doc.container_id:
        raise HTTPException(status_code=422, detail="سند تغییرکرده باید سند دیگری در همین فضای کاری باشد.")
    return target


async def _may_write(session: Any, doc: DocumentRow, uid: str) -> None:
    if doc.container_type == "workspace":
        ws, role, gate = await require_workspace_write_context(session, doc.container_id, uid)
        assert_document_access(
            role, gate, document_id=doc.id, folder_id=doc.folder_id, folders=list(ws.folders or []), write=True
        )
    elif doc.owner_id != uid:
        raise HTTPException(status_code=403, detail="فقط مالک سند می‌تواند شناسنامه‌ی آن را تغییر دهد.")


@router.get("/documents/{document_id}")
async def open_register(
    document_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        row = await session.get(DocumentRegisterRow, validate_safe_id(document_id, "document_id"))
        if row is None:
            raise HTTPException(
                status_code=404, detail="برای این سند شناسنامه‌ای ثبت نشده است. سند را دوباره نمایه کنید."
            )
        return {"register": _serialize(row), "links": await _links(session, row.document_id)}


@router.patch("/documents/{document_id}")
async def correct_register(
    document_id: str, body: RegisterBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        doc = await session.get(DocumentRow, validate_safe_id(document_id, "document_id"))
        row = await session.get(DocumentRegisterRow, doc.id) if doc is not None else None
        if doc is None or row is None:
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
        await _may_write(session, doc, user.uid)
        sent = {name: getattr(body, name) for name in body.model_fields_set}
        for name in ("company", "basis", "year_end_month", "kind", "number", "parties", "currency"):
            if sent.get(name, "") is None:
                raise HTTPException(status_code=422, detail="این فیلد نمی‌تواند null باشد.")
        for name, value in sent.items():
            setattr(row, name, value)
        if "number" in sent:
            row.number_key = number_key(row.number)[:160]
        row.set_by_person = sorted({*row.set_by_person, *sent})
        await session.flush()
        # Only the owner can read the owner's wordings. For a member the facts keep the meaning that they have.
        aliases = await load_aliases(session, user.uid) if row.owner_id == user.uid else None
        changed = await rekey_document(session, row, aliases)
        return {"register": _serialize(row), "changedFacts": changed}


@router.patch("/links/{link_id}")
async def decide_link(
    link_id: str, body: LinkBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """Confirm or reject that one document changes another."""
    async with tenant_session(_session_factory(request), user.uid) as session:
        link = await session.get(DocumentLinkRow, validate_safe_id(link_id, "link_id"))
        doc = await session.get(DocumentRow, link.document_id) if link is not None else None
        if link is None or doc is None:
            raise HTTPException(status_code=404, detail="این پیوند پیدا نشد.")
        await _may_write(session, doc, user.uid)
        if body.changes_id is not None:
            link.changes_id = (await _changed_document(session, body.changes_id, doc)).id
        if body.state == "confirmed" and link.changes_id is None:
            raise HTTPException(status_code=422, detail="ابتدا سندی را که تغییر کرده است انتخاب کنید.")
        link.state = body.state
        await session.flush()
        return {"links": await _links(session, doc.id)}


@router.post("/links", status_code=201)
async def add_link(
    body: NewLinkBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """State a change that the documents do not name by number, as laws often do."""
    async with tenant_session(_session_factory(request), user.uid) as session:
        doc = await session.get(DocumentRow, validate_safe_id(body.document_id, "document_id"))
        if doc is None:
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
        await _may_write(session, doc, user.uid)
        target = await _changed_document(session, body.changes_id, doc)
        clause = normalize_ref_key(body.clause) if body.clause.strip() else ""
        key = link_id(doc.id, target.id, body.kind, clause)
        link = await session.get(DocumentLinkRow, key)
        if link is None:
            link = DocumentLinkRow(
                id=key,
                owner_id=doc.owner_id,
                document_id=doc.id,
                changes_id=target.id,
                kind=body.kind,
                clause=clause[:120],
            )
            session.add(link)
        link.state = "confirmed"
        await session.flush()
        return {"links": await _links(session, doc.id)}


def _without_register(uid: str) -> list[Any]:
    """Documents stored before the ledger existed, and legal texts that no model has read. One in the queue waits already."""
    return [
        DocumentRow.owner_id == uid,
        DocumentRow.is_deleted.is_(False),
        DocumentRow.vector_indexing_state != "queued",
        DocumentRow.id.not_in(select(DocumentRegisterRow.document_id).where(DocumentRegisterRow.kind != "")),
    ]


@router.get("/missing")
async def count_missing(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, int]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        stmt = select(func.count()).select_from(DocumentRow).where(*_without_register(user.uid))
        return {"count": (await session.execute(stmt)).scalar_one()}


@router.post("/missing", status_code=202)
async def read_missing(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, int]:
    """Index every document of this owner that has no register, so that its figures can be calculated."""
    state = request.app.state
    async with tenant_session(_session_factory(request), user.uid) as session:
        jobs = await prepare_reindex_all(state, session, user.uid, where=_without_register(user.uid))
    await start_jobs(state, jobs)
    return {"queued": len(jobs)}


@router.get("/concepts")
async def list_concepts(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        aliases = await load_aliases(session, user.uid)
    return {
        "concepts": [{"key": c.key, "label": c.label, "kind": c.kind} for c in CONCEPTS],
        "aliases": [{"name": name, "concept": concept} for name, concept in sorted(aliases.items())],
    }


@router.put("/aliases")
async def set_alias(
    body: AliasBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """Give one wording a meaning in all documents of this owner."""
    if body.concept and body.concept not in {c.key for c in CONCEPTS}:
        raise HTTPException(status_code=422, detail="این رقم در فهرست رقم‌های شناخته‌شده نیست.")
    name = figure_key(body.wording)
    async with tenant_session(_session_factory(request), user.uid) as session:
        await session.execute(
            delete(ConceptAliasRow).where(ConceptAliasRow.owner_id == user.uid, ConceptAliasRow.name == name)
        )
        if body.concept:
            session.add(ConceptAliasRow(owner_id=user.uid, name=name, concept=body.concept))
        await session.flush()
        aliases = await load_aliases(session, user.uid)
        rows = await session.execute(select(DocumentRegisterRow).where(DocumentRegisterRow.owner_id == user.uid))
        changed = sum([await rekey_document(session, row, aliases) for row in rows.scalars().all()])
    return {"changedFacts": changed}
