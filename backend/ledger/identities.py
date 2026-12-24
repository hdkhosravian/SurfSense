"""Equations that hold in every set of accounts. They confirm figures that no total row confirms."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable

from ledger.fact import LedgerFact

# The first figure equals the sum of the others. A minus takes the size of the figure, however the page prints a cost.
_EQUATIONS: tuple[tuple[str, tuple[tuple[int, str], ...]], ...] = (
    ("total_assets", ((1, "total_liabilities"), (1, "total_equity"))),
    ("gross_profit", ((1, "revenue"), (-1, "cost_of_revenue"))),
)


def confirmed_by_identity(facts: Iterable[LedgerFact]) -> tuple[set[str], set[str]]:
    """Return the ids that an equation confirms and the ids that one contradicts. Facts must be of one document."""
    groups: dict[tuple, dict[str, LedgerFact]] = defaultdict(dict)
    for fact in facts:
        if not fact.part:
            groups[fact.entity, fact.start, fact.end, fact.basis, fact.currency].setdefault(fact.concept, fact)
    confirmed: set[str] = set()
    contradicted: set[str] = set()
    for group in groups.values():
        for left, right in _EQUATIONS:
            if left not in group or any(name not in group for _, name in right):
                continue
            members = [group[left], *(group[name] for _, name in right)]
            value = sum(f.value if sign > 0 else -abs(f.value) for (sign, _), f in zip(right, members[1:], strict=True))
            allowed = sum(f.step for f in members) / 2
            (confirmed if abs(value - members[0].value) <= allowed else contradicted).update(f.id for f in members)
    return confirmed, contradicted - confirmed
