"""Choose one figure where several documents state the same one, and say so when they disagree."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass, field

from ledger.fact import LedgerFact


@dataclass(frozen=True, slots=True)
class Chosen:
    fact: LedgerFact
    same: tuple[LedgerFact, ...] = ()
    replaced: tuple[LedgerFact, ...] = ()


@dataclass(slots=True)
class Selection:
    chosen: list[Chosen] = field(default_factory=list)
    conflicts: list[tuple[LedgerFact, ...]] = field(default_factory=list)


def agree(a: LedgerFact, b: LedgerFact) -> bool:
    """Two printed figures agree when rounding alone explains the gap."""
    return abs(a.value - b.value) <= (a.step + b.step) / 2


def choose_facts(facts: Iterable[LedgerFact]) -> Selection:
    """Count every figure once. A later document replaces an earlier one; anything else that differs is a conflict."""
    groups: dict[tuple, list[LedgerFact]] = defaultdict(list)
    for fact in facts:
        groups[fact.identity].append(fact)
    result = Selection()
    for group in groups.values():
        # The finest printed step first, so that the exact rial figure stands for its rounded copies.
        newest = max((f.issued_on for f in group if f.issued_on), default=None)
        leaders = [f for f in group if f.issued_on == newest] if newest else list(group)
        if any(f.audited for f in leaders):
            leaders = [f for f in leaders if f.audited]
        leaders.sort(key=lambda f: (f.step, f.id))
        lead = leaders[0]
        if not all(agree(lead, other) for other in leaders):
            result.conflicts.append(tuple(leaders))
            continue
        rest = [f for f in group if f is not lead]
        differing = [f for f in rest if not agree(lead, f)]
        if any(f.issued_on is None for f in differing):
            result.conflicts.append((lead, *differing))
            continue
        finest = min([lead, *(f for f in rest if agree(lead, f))], key=lambda f: (f.step, f is not lead, f.id))
        result.chosen.append(
            Chosen(finest, tuple(f for f in [lead, *rest] if f is not finest and agree(lead, f)), tuple(differing))
        )
    return result
