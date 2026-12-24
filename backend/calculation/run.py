"""Answer a question about figures from the ledger, and keep a record that can be repeated."""

from __future__ import annotations

import asyncio
import uuid
from collections.abc import Sequence
from dataclasses import dataclass, field
from datetime import date
from typing import Any

from sqlalchemy import select

from calculation.compute import CalcResult, compute
from calculation.coverage import find_gaps, note_gaps
from calculation.load_facts import MAX_FACTS, load_facts, load_known
from calculation.name_words import ask_for_names
from calculation.question_periods import periods_in
from calculation.read_question import Reading, may_ask_for_a_figure, read_question
from calculation.record import as_record
from calculation.request import CalcRequest
from calculation.sentence import answer_text, figure_name, understood
from db.rls import tenant_session
from db.schema import CalculationRunRow, DocumentRow, ExtractedFactRow, ExtractedTableRow
from research.scope import ReadScope

_CITED = 30
NOT_CALCULATED = (
    "این پرسش از دفتر ارقام محاسبه نشد، چون رقم آن در جدول‌های سندها شناخته نشد. "
    "پاسخ زیر از قطعه‌های پیداشده است و جمع یا مقایسه‌ی همه‌ی سندها نیست."
)


@dataclass(slots=True)
class CalcAnswer:
    text: str
    reading: Reading
    result: CalcResult
    run_id: str = ""
    record: dict[str, Any] = field(default_factory=dict)
    sources: list[dict[str, Any]] = field(default_factory=list)
    source_doc_ids: list[str] = field(default_factory=list)

    @property
    def settles_the_question(self) -> bool:
        """The question wants a number and nothing else, so no model writes the answer."""
        return not self.reading.asks_for_text and (self.reading.request is not None or self.reading.stops)


async def answer_from_ledger(
    session_factory: Any,
    scope: ReadScope,
    *,
    question: str,
    document_ids: Sequence[str],
    folder_ids: Sequence[str],
    rag_config: dict[str, Any],
    air_gapped: bool,
    today: date,
) -> CalcAnswer | None:
    """Return None when the question is not about a figure of the ledger; passages then answer it."""
    if not may_ask_for_a_figure(question, today=today):
        return None
    filters = scope.filters(document_ids=list(document_ids), folder_ids=list(folder_ids), include_superseded=False)
    async with tenant_session(session_factory, scope.caller_uid) as session:
        known = await load_known(session, scope, filters, question)
    if not known.concepts:
        return None
    reading = read_question(question, known, today=today)
    names_enough = reading.names_an_operation or bool(periods_in(question, today=today)[0])
    if reading.request is None and names_enough and not reading.choices and reading.unread:
        # No session is open here: a model may take a minute.
        meant = await ask_for_names(question, known, reading.unread, rag_config=rag_config, air_gapped=air_gapped)
        if any(meant.values()):
            reading = read_question(question, known, today=today, meant=meant)
    if reading.request is None:
        if reading.asks_for_text or not (reading.stops and reading.asks_for_a_number or reading.names_an_operation):
            return None
        if not reading.stops:
            return _without_run(NOT_CALCULATED, reading, CalcResult("refused", reason=NOT_CALCULATED))
        asked = CalcResult("needs_choice", reason=reading.problem, choices=[figure_name(c) for c in reading.choices])
        return _without_run("\n".join([asked.reason, *(f"- {c}" for c in asked.choices)]), reading, asked)
    if reading.skips_a_condition:
        refused = CalcResult(
            "refused",
            reason="پرسش شرطی دارد که در محاسبه به کار نمی‌رود. رقم بدون آن شرط، پاسخ این پرسش نیست.",
        )
        return _without_run(answer_text(reading.request, refused, reading.unread), reading, refused)

    async with tenant_session(session_factory, scope.caller_uid) as session:
        loaded = await load_facts(session, scope, filters, reading.request)
        if loaded.too_many:
            result = CalcResult(
                "refused",
                reason=f"این پرسش {loaded.too_many:,} رقم را در بر می‌گیرد و سقف محاسبه {MAX_FACTS:,} است. یک شرکت یا دوره‌ی کوتاه‌تر بنویسید.",
            )
        else:
            # 200,000 facts take seconds; other requests must not wait for them.
            result = await asyncio.to_thread(compute, reading.request, loaded.facts)
        note_gaps(result, await find_gaps(session, scope, filters, {f.document_id for f in result.used}))
        return await _keep(session, scope, question, reading, result, sorted({f.document_id for f in loaded.facts}))


def _without_run(text: str, reading: Reading, result: CalcResult) -> CalcAnswer:
    """Nothing was calculated, so there is nothing to repeat."""
    return CalcAnswer(text, reading, result, record=as_record(result))


async def _keep(
    session: Any, scope: ReadScope, question: str, reading: Reading, result: CalcResult, document_ids: list[str]
) -> CalcAnswer:
    if reading.unread and result.status == "verified":
        result.status = "computed"
    record = {**as_record(result), "understood": understood(reading.request), "unread": list(reading.unread)}
    shown = [*result.used, *(f for group in result.conflicts for f in group), *result.replaced]
    fact_ids = list(dict.fromkeys(f.id for f in shown))
    source_doc_ids = sorted({f.document_id for f in shown})
    run = CalculationRunRow(
        id=f"calc_{uuid.uuid4().hex[:16]}",
        owner_id=scope.workspace.owner_id,
        workspace_id=scope.workspace.id,
        source_doc_ids=source_doc_ids,
        asked_by=scope.caller_uid,
        question=question[:4000],
        request=reading.request.model_dump(mode="json", by_alias=True),
        status=result.status,
        result=record,
        document_ids=document_ids,
    )
    session.add(run)
    return CalcAnswer(
        answer_text(reading.request, result, reading.unread),
        reading,
        result,
        run.id,
        record,
        await load_sources(session, fact_ids[:_CITED]),
        source_doc_ids,
    )


async def load_sources(session: Any, fact_ids: Sequence[str]) -> list[dict[str, Any]]:
    """Where each figure stands, in the order of `fact_ids`."""
    rows = await session.execute(
        select(
            ExtractedFactRow,
            DocumentRow.title,
            DocumentRow.format,
            DocumentRow.folder_path,
            DocumentRow.container_type,
            ExtractedTableRow.sheet_name,
            ExtractedTableRow.page_number,
        )
        .join(DocumentRow, DocumentRow.id == ExtractedFactRow.document_id)
        .outerjoin(ExtractedTableRow, ExtractedTableRow.id == ExtractedFactRow.table_id)
        .where(ExtractedFactRow.id.in_(fact_ids))
    )
    order = {fact_id: i for i, fact_id in enumerate(fact_ids)}
    return [
        {
            "factId": fact.id,
            "documentId": fact.document_id,
            "documentTitle": title,
            "format": file_format,
            "folderPath": folder_path or None,
            "sourceOrigin": "global" if container == "global_library" else "workspace",
            "chunkId": fact.chunk_id,
            "sheet": sheet or "",
            "cell": fact.cell,
            "page": page,
            "row": fact.entity or fact.metric,
            "column": fact.column_label,
            "printed": fact.raw_value_text,
            "scale": format(fact.scale_factor.normalize(), "f"),
            "check": fact.check_state,
        }
        for fact, title, file_format, folder_path, container, sheet, page in sorted(
            rows.all(), key=lambda r: order[r[0].id]
        )
    ]


async def repeat(session: Any, scope: ReadScope, run: CalculationRunRow) -> dict[str, Any]:
    """Calculate a saved request again from the ledger as it is now, on the documents of the first run."""
    request = CalcRequest.model_validate(run.request)
    loaded = await load_facts(session, scope, scope.filters(document_ids=list(run.document_ids) or ["-"]), request)
    return as_record(await asyncio.to_thread(compute, request, loaded.facts))
