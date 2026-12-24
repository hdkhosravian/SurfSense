"""Turn the replies about the parts of a document into one verdict that a person can check."""

from __future__ import annotations

import operator
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from decimal import Decimal
from typing import Any, Literal

from rag_core.amounts_in_words import Unit, values_in
from rag_core.quotes import find_quote

State = Literal["pending", "found", "uncertain", "not_found", "failed", "unreadable"]
_COMPARE = {">": operator.gt, ">=": operator.ge, "<": operator.lt, "<=": operator.le}


@dataclass(frozen=True, slots=True)
class Threshold:
    """A condition on a number is decided by code from the quotation, never by the model."""

    compare: Literal[">", ">=", "<", "<="]
    value: Decimal
    unit: Unit


@dataclass(frozen=True, slots=True)
class PartVerdict:
    answer: Literal["yes", "no", "unsure"]
    # Places in the document's own text.
    quotes: tuple[tuple[int, int], ...] = ()
    reason: str = ""


def read_part(
    reply: Mapping[str, Any], part_text: str, *, start: int, threshold: Threshold | None = None
) -> PartVerdict:
    """A "yes" counts only with a quotation that stands in the text word for word."""
    answer = str(reply.get("answer") or "").strip().lower()
    if answer not in {"yes", "no", "unsure"}:
        return PartVerdict("unsure", reason="پاسخ مدل خوانا نبود.")
    if answer == "no":
        return PartVerdict("no")
    raw = reply.get("quotes")
    places = [find_quote(str(q), part_text) for q in (raw if isinstance(raw, list) else [])]
    quotes = tuple(dict.fromkeys((start + p[0], start + p[1]) for p in places if p is not None))
    if answer == "unsure":
        return PartVerdict("unsure", quotes, str(reply.get("reason") or "")[:300])
    if not quotes:
        return PartVerdict("unsure", reason="مدل موردی را نام برد، ولی نقل آن در متن سند پیدا نشد.")
    if threshold is None:
        return PartVerdict("yes", quotes)
    passes = [_passes(part_text[a - start : b - start], threshold) for a, b in quotes]
    kept = tuple(q for q, ok in zip(quotes, passes, strict=True) if ok)
    if kept:
        return PartVerdict("yes", kept)
    if None in passes:
        return PartVerdict("unsure", quotes, "در متن نقل‌شده یک عدد روشن با این یکا پیدا نشد.")
    return PartVerdict("no")


def _passes(quote: str, threshold: Threshold) -> bool | None:
    results = {_COMPARE[threshold.compare](value, threshold.value) for value in values_in(quote, threshold.unit)}
    return results.pop() if len(results) == 1 else None


def combine(parts: Sequence[PartVerdict | None]) -> tuple[State, list[tuple[int, int]], str]:
    """None is a part that nobody could read. One such part is enough to keep a document out of "not found"."""
    quotes = list(dict.fromkeys(q for part in parts if part for q in part.quotes))
    unread = sum(part is None for part in parts)
    note = f"{unread} بخش از {len(parts)} بخش این سند خوانده نشد." if unread else ""
    if any(part and part.answer == "yes" for part in parts):
        return "found", [q for part in parts if part and part.answer == "yes" for q in part.quotes], note
    unsure = [part for part in parts if part and part.answer == "unsure"]
    if unsure:
        return "uncertain", quotes, " ".join(filter(None, [note, unsure[0].reason]))
    return ("failed", [], note) if unread else ("not_found", [], "")
