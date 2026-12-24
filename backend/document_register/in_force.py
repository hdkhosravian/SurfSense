"""Which version of a document, or of one clause, was in force on a given day."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date
from typing import Literal

Force = Literal["in_force", "not_yet", "ended", "replaced", "unknown"]


@dataclass(frozen=True, slots=True)
class Dated:
    document_id: str
    starts: date | None
    ends: date | None = None


@dataclass(frozen=True, slots=True)
class Change:
    """`document_id` changes `changes_id`: all of it, or the clause named by `clause`."""

    document_id: str
    changes_id: str
    kind: Literal["amends", "replaces", "repeals"]
    clause: str = ""


def state_on(document: Dated, day: date, changes: Iterable[Change], register: dict[str, Dated]) -> Force:
    """A missing start date gives `unknown`, never a guess."""
    if document.starts is None:
        return "unknown"
    if document.starts > day:
        return "not_yet"
    if document.ends is not None and document.ends < day:
        return "ended"
    for change in changes:
        if change.changes_id != document.document_id or change.kind == "amends" or change.clause:
            continue
        newer = register.get(change.document_id)
        if newer is None or newer.starts is None:
            return "unknown"
        if newer.starts <= day:
            return "replaced"
    return "in_force"


def changes_of_clause(
    document_id: str, clause: str, day: date, changes: Iterable[Change], register: dict[str, Dated]
) -> tuple[list[Change], list[Change]]:
    """The changes to one clause in force on that day, oldest first, and those whose date is not known."""
    dated: list[tuple[date, Change]] = []
    undated: list[Change] = []
    for change in changes:
        if change.changes_id != document_id or (change.clause and change.clause != clause):
            continue
        source = register.get(change.document_id)
        if source is None or source.starts is None:
            undated.append(change)
        elif source.starts <= day:
            dated.append((source.starts, change))
    return [change for _, change in sorted(dated, key=lambda item: (item[0], item[1].document_id))], undated
