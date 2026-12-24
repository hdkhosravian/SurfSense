"""Read and correct what the system knows about a document, and give the owner's own wordings a meaning."""

from __future__ import annotations

from datetime import date
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import delete, func, select

from access_control.workspace_guard import assert_document_access, require_workspace_write_context
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import ConceptAliasRow, DocumentRegisterRow, DocumentRow
from ingestion.router import prepare_reindex_all, start_jobs
from ledger.aliases import load_aliases
from ledger.concepts import CONCEPTS, name_key
from ledger.rekey import rekey_document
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
    year_end_month: int | None = Field(default=None, ge=1, le=12)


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
    }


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
        return {"register": _serialize(row)}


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
        for name in ("company", "basis", "year_end_month"):
            if sent.get(name, "") is None:
                raise HTTPException(status_code=422, detail="این فیلد نمی‌تواند null باشد.")
        for name, value in sent.items():
            setattr(row, name, value)
        row.set_by_person = sorted({*row.set_by_person, *sent})
        await session.flush()
        # Only the owner can read the owner's wordings. For a member the facts keep the meaning that they have.
        aliases = await load_aliases(session, user.uid) if row.owner_id == user.uid else None
        changed = await rekey_document(session, row, aliases)
        return {"register": _serialize(row), "changedFacts": changed}


def _without_register(uid: str) -> list[Any]:
    """Documents stored before the ledger existed. One that waits in the queue is not counted twice."""
    return [
        DocumentRow.owner_id == uid,
        DocumentRow.is_deleted.is_(False),
        DocumentRow.vector_indexing_state != "queued",
        DocumentRow.id.not_in(select(DocumentRegisterRow.document_id)),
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
    name = name_key(body.wording)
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
