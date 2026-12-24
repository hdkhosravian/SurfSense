"""Exact arithmetic on chosen figures. No model takes part in it."""

from __future__ import annotations

from collections.abc import Sequence
from decimal import ROUND_HALF_UP, Context, Decimal
from fractions import Fraction

from ledger.fact import LedgerFact

_EXACT = Context(prec=60)


class NotAllowed(ValueError):
    """The operation has no correct meaning for these figures."""


def total(facts: Sequence[LedgerFact]) -> Decimal:
    result = Decimal(0)
    for fact in facts:
        result = _EXACT.add(result, fact.value)
    return result


def growth(before: Decimal, after: Decimal) -> Decimal:
    """Percent change. It has no meaning when the first figure is zero or negative."""
    if before <= 0:
        raise NotAllowed("رشد از مبنای صفر یا منفی معنا ندارد. تفاوت دو رقم را ببینید.")
    return _EXACT.multiply(_EXACT.divide(_EXACT.subtract(after, before), before), Decimal(100))


def ratio(above: Decimal, below: Decimal) -> Decimal:
    if below == 0:
        raise NotAllowed("مخرج این نسبت صفر است.")
    return _EXACT.divide(above, below)


def rounded(value: Decimal, places: int) -> Decimal:
    """Round for display only, half away from zero, as accountants do."""
    return value.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP, context=_EXACT)


def recomputed_total(facts: Sequence[LedgerFact]) -> Fraction:
    """The same total from the printed figures and in another number type, so that one fault cannot hide in both."""
    return sum((Fraction(f.printed) * Fraction(f.scale) for f in facts), Fraction(0))


def confirms(result: Decimal, second: Fraction) -> bool:
    return abs(Fraction(result) - second) <= Fraction(1, 10**20) * max(1, abs(second))
