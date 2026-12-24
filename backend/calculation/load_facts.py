"""Read the ledger for one question: every figure that may count, from every document that the person may open."""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from dataclasses import dataclass, field
from decimal import Decimal
from typing import Any

from sqlalchemy import func, select

from calculation.read_question import Known, known_names
from calculation.request import CalcRequest
from db.schema import DocumentRegisterRow, DocumentRow, ExtractedFactRow
from ledger.concepts import FOLDED, UNWRITTEN, WRITTEN, name_key
from ledger.fact import LedgerFact
from research.scope import ReadScope

# Above this the question must name a company or a shorter period. Cutting the list would give a wrong total.
MAX_FACTS = 200_000

_fact, _register = ExtractedFactRow, DocumentRegisterRow
# Prose is not read reliably enough to be added up, and a subtotal repeats rows that count already.
_USABLE = (
    _fact.table_id.is_not(None),
    _fact.period_end.is_not(None),
    _fact.concept != "",
    _fact.row_role != "subtotal",
)


@dataclass(slots=True)
class Loaded:
    facts: list[LedgerFact] = field(default_factory=list)
    # Set when there are more than MAX_FACTS; `facts` is then empty.
    too_many: int = 0


def _plain(column: Any) -> Any:
    """`name_key` in SQL: a name that is folded in another way would not be found in the question."""
    # `translate` drops the letters at the end that have no partner.
    letters = f"{WRITTEN}۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩{UNWRITTEN}", f"{FOLDED}{'0123456789' * 2}"
    return func.btrim(func.regexp_replace(func.lower(func.translate(column, *letters)), r"[^[:alnum:]_]+", " ", "g"))


async def _hidden(session: Any, scope: ReadScope, filters: Sequence[Any]) -> set[str]:
    """Documents that the SQL condition allows and the nearest folder rule of this member does not."""
    if scope.role == "owner":
        return set()
    rows = await session.execute(
        select(DocumentRow.id, DocumentRow.container_type, DocumentRow.folder_id).where(*filters)
    )
    return {doc_id for doc_id, container, folder in rows if not scope.readable(doc_id, container, folder)}


async def load_known(session: Any, scope: ReadScope, filters: Sequence[Any], question: str) -> Known:
    """The figures and companies in the documents of this question, and the parts that the question names."""
    hidden = await _hidden(session, scope, filters)

    async def pairs(*columns: Any, where: Sequence[Any] = ()) -> Iterable[tuple[str, ...]]:
        stmt = (
            select(*columns)
            .join(DocumentRow, DocumentRow.id == _fact.document_id)
            .where(*filters, *_USABLE, *where)
            .distinct()
        )
        return (await session.execute(stmt.where(_fact.document_id.not_in(hidden)) if hidden else stmt)).all()

    registers = await session.execute(
        select(_register.document_id, _register.company, _register.year_end_month)
        .join(DocumentRow, DocumentRow.id == _register.document_id)
        .where(*filters, _register.company != "")
    )
    companies = [(name_key(company), company, month) for doc_id, company, month in registers if doc_id not in hidden]
    return Known(
        known_names(await pairs(_fact.concept, _fact.metric)),
        {key: company for key, company, _ in companies},
        # There may be a million customers; the database keeps only the few whose name stands in the question.
        {
            name_key(part): part
            for (part,) in await pairs(
                _fact.part, where=[_fact.part != "", func.strpos(name_key(question), _plain(_fact.part)) > 0]
            )
        },
        # A letter or a report of six months gives no year of its own, and its register then says 12.
        {key: month for key, _, month in sorted(companies, key=lambda c: c[2] != 12)},
    )


async def load_facts(session: Any, scope: ReadScope, filters: Sequence[Any], request: CalcRequest) -> Loaded:
    wanted = [c for c in (request.concept, request.second_concept) if c]
    first = min(p.start or p.end for p in request.periods)
    last = max(p.end for p in request.periods)
    where = [*filters, *_USABLE, _fact.concept.in_(wanted), _fact.period_end >= first, _fact.period_end <= last]
    count = (
        await session.execute(
            select(func.count()).select_from(_fact).join(DocumentRow, DocumentRow.id == _fact.document_id).where(*where)
        )
    ).scalar_one()
    if count > MAX_FACTS:
        return Loaded(too_many=count)
    hidden = await _hidden(session, scope, filters)
    rows = await session.execute(
        select(
            _fact.id,
            _fact.document_id,
            _fact.concept,
            _fact.period_start,
            _fact.period_end,
            _fact.numeric_value,
            _fact.scale_factor,
            _fact.print_step,
            _fact.unit,
            _fact.currency,
            _fact.basis,
            _fact.part,
            _fact.check_state,
            _fact.table_id,
            _fact.column_label,
            _register.company,
            _register.basis.label("report_basis"),
            _register.issued_on,
            _register.audited,
        )
        .join(DocumentRow, DocumentRow.id == _fact.document_id)
        .outerjoin(_register, _register.document_id == _fact.document_id)
        .where(*where)
        .order_by(_fact.id)
    )
    return Loaded([_ledger_fact(row) for row in rows if row.document_id not in hidden])


def _ledger_fact(row: Any) -> LedgerFact:
    return LedgerFact(
        id=row.id,
        document_id=row.document_id,
        concept=row.concept,
        entity=row.company or "",
        start=row.period_start,
        end=row.period_end,
        # Multiplied again here, so that a fault in the stored product cannot reach an answer.
        value=row.numeric_value * row.scale_factor,
        printed=row.numeric_value,
        scale=row.scale_factor,
        step=row.print_step if row.print_step is not None else Decimal(1),
        unit="%" if row.unit == "%" else "",
        currency=row.currency,
        basis=row.basis or row.report_basis or "",
        part=row.part,
        issued_on=row.issued_on,
        audited=bool(row.audited),
        check=row.check_state,
        table_id=row.table_id or "",
        column=row.column_label,
    )
