"""Fill the register of a contract or a law. A model points at the words; code finds them and reads the value from them."""

from __future__ import annotations

import re
from collections.abc import Mapping
from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal
from typing import Any

from ledger.periods import MONTHS, parse_period
from rag_core.amounts_in_words import moneys_in
from rag_core.quotes import find_quote
from rag_core.zero_norm import to_ascii_digits

KINDS = ("contract", "amendment", "law", "regulation", "ruling", "letter", "report", "other")
_DATE = re.compile(
    r"(?<!\d)(?:(?P<y>(?:1[34]|20)\d{2})\s*[/\-.]\s*(?P<m>\d{1,2})\s*[/\-.]\s*(?P<d>\d{1,2})"
    r"|(?P<d2>\d{1,2})\s*[/\-.]\s*(?P<m2>\d{1,2})\s*[/\-.]\s*(?P<y2>(?:1[34]|20)\d{2})"
    rf"|(?P<d3>\d{{1,2}})\s*(?P<name>{'|'.join(MONTHS)})(?:\s*ماه)?\s*(?P<y3>(?:1[34]|20)\d{{2}}))(?!\d)"
)


@dataclass(slots=True)
class Fields:
    kind: str = ""
    number: str = ""
    parties: list[str] = field(default_factory=list)
    signed_on: date | None = None
    starts_on: date | None = None
    ends_on: date | None = None
    amount: Decimal | None = None
    currency: str = ""
    # Field name to the document's own words.
    evidence: dict[str, str] = field(default_factory=dict)
    # Fields that the model named and whose words are not in the document, or do not hold one clear value.
    refused: list[str] = field(default_factory=list)


def day_in(text: str) -> date | None:
    """The one date in these words; None when there is none or more than one."""
    days = set()
    for m in _DATE.finditer(to_ascii_digits(text)):
        month = MONTHS.index(m["name"]) + 1 if m["name"] else m["m"] or m["m2"]
        period = parse_period(f"{m['y'] or m['y2'] or m['y3']}/{month}/{m['d'] or m['d2'] or m['d3']}")
        if period is None:
            return None
        days.add(period.end)
    return next(iter(days)) if len(days) == 1 else None


def money_in(text: str) -> tuple[Decimal, str] | None:
    """The one amount in these words, in full units, with its currency."""
    found = moneys_in(text)
    return found[0] if len(found) == 1 else None


def fields_from_quotes(reply: Mapping[str, Any], text: str) -> Fields:
    """`reply` maps a field to {"quote": ..., "value": ...}. A value counts only where the words of the quote hold it."""
    result = Fields(kind=str(reply.get("kind") or "") if reply.get("kind") in KINDS else "")

    def words(name: str, item: Any) -> str:
        quote = str(item.get("quote") or "") if isinstance(item, Mapping) else ""
        place = find_quote(quote, text) if quote else None
        if place is None:
            if quote:
                result.refused.append(name)
            return ""
        return text[place[0] : place[1]]

    def keep(name: str, value: Any, quote: str) -> None:
        if quote and value:
            setattr(result, name, value)
            result.evidence[name] = quote[:400]
        elif quote:
            result.refused.append(name)

    for name in ("signed_on", "starts_on", "ends_on"):
        quote = words(name, reply.get(name))
        keep(name, day_in(quote), quote)
    quote = words("amount", reply.get("amount"))
    money = money_in(quote)
    keep("amount", money and money[0], quote)
    result.currency = money[1] if money and result.amount is not None else ""
    quote = words("number", reply.get("number"))
    value = str((reply.get("number") or {}).get("value") or "") if isinstance(reply.get("number"), Mapping) else ""
    keep("number", value[:120] if value and to_ascii_digits(value) in to_ascii_digits(quote) else "", quote)
    parties = reply.get("parties")
    for item in parties if isinstance(parties, list) else []:
        quote = words("parties", item)
        name = str(item.get("value") or "").strip() if isinstance(item, Mapping) else ""
        if quote and name and name in quote:
            result.parties.append(name[:240])
            result.evidence.setdefault("parties", quote[:400])
    return result
