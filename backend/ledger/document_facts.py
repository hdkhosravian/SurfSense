"""All ledger facts of one document, checked against its own totals and accounting equations."""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

from document_register.read_header import Header
from ingestion.table_facts import TableFact, read_table
from ledger.fact import LedgerFact
from ledger.from_table import ledger_columns
from ledger.identities import confirmed_by_identity
from rag_core.binary_parser import ParsedTable


@dataclass(frozen=True, slots=True)
class DocumentFact:
    table_index: int
    fact: TableFact
    # The ledger columns of `ExtractedFactRow`.
    columns: dict[str, Any]


@dataclass(frozen=True, slots=True)
class DocumentFacts:
    facts: list[DocumentFact]
    # Addresses of cells that look like amounts and could not be read, such as "ترازنامه!C14".
    unread: list[str]


def place_of(table: ParsedTable) -> str:
    return " ".join([table.sheet_name, table.title, *table.notes])


def facts_of_document(
    tables: Sequence[ParsedTable],
    header: Header,
    *,
    fallback_period: str,
    year_end_month: int,
    aliases: Mapping[str, str],
) -> DocumentFacts:
    facts: list[DocumentFact] = []
    unread: list[str] = []
    for index, table in enumerate(tables):
        reading = read_table(table, fallback_period=fallback_period)
        place = place_of(table)
        unread.extend(f"{table.sheet_name}!{cell}" for cell in reading.unread)
        facts.extend(
            DocumentFact(
                index, f, ledger_columns(f, header, place=place, year_end_month=year_end_month, aliases=aliases)
            )
            for f in reading.facts
        )
    confirmed, contradicted = confirmed_by_identity(
        LedgerFact(
            id=str(i),
            document_id="",
            concept=c["concept"],
            entity=header.company,
            start=c["period_start"],
            end=c["period_end"],
            value=d.fact.normalized,
            printed=d.fact.value,
            scale=d.fact.scale,
            step=c["print_step"],
            currency=d.fact.currency,
            basis=c["basis"] or header.basis,
            part=c["part"],
        )
        for i, d in enumerate(facts)
        if (c := d.columns)["period_end"] is not None and c["row_role"] != "subtotal"
    )
    for i, item in enumerate(facts):
        if str(i) in contradicted:
            item.columns["check_state"] = "mismatch"
        elif str(i) in confirmed and item.columns["check_state"] == "unchecked":
            item.columns["check_state"] = "confirmed"
    return DocumentFacts(facts, unread)
