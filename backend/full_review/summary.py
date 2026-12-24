"""What a review has covered, counted by code from its rows."""

from __future__ import annotations

from collections import Counter
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from typing import Any

from full_review.recall_bound import lowest_recall

# With no miss in 59 documents, at most 5% of the rest are relevant, at 95% confidence.
SAMPLE_SIZE = 59
_TO_DECIDE = frozenset({"found", "uncertain"})


@dataclass(frozen=True, slots=True)
class Item:
    state: str
    # What a person decided: "relevant", "not_relevant" or empty.
    decision: str = ""
    sampled: bool = False


def summarise(counts: Mapping[Item, int]) -> dict[str, Any]:
    """`counts` holds how many documents are in each condition."""

    def count(keep: Callable[[Item], bool]) -> int:
        return sum(n for item, n in counts.items() if keep(item))

    states: Counter[str] = Counter()
    for item, n in counts.items():
        states[item.state] += n
    sample = count(lambda i: i.sampled)
    checked = count(lambda i: i.sampled and bool(i.decision))
    missed = count(lambda i: i.sampled and i.decision == "relevant")
    found = count(lambda i: i.state in _TO_DECIDE and i.decision == "relevant")
    waiting = count(lambda i: i.state in _TO_DECIDE and not i.decision)
    unread = states["pending"] + states["failed"] + states["unreadable"]
    # A bound needs the whole planned sample. Stopping early at a convenient moment would make it false.
    recall = (
        lowest_recall(found, states["not_found"], missed, sample, unread=unread)
        if checked == sample and (sample or not states["not_found"]) and not waiting and not states["pending"]
        else None
    )
    return {
        "total": states.total(),
        "states": {
            name: states[name] for name in ("pending", "found", "uncertain", "not_found", "failed", "unreadable")
        },
        "relevant": found,
        "waiting": waiting,
        "sample": {"size": sample, "checked": checked, "missed": missed},
        # Only then may the interface say that every document was read.
        "everyDocumentRead": bool(counts) and not unread,
        "lowestRecall": None if recall is None else round(recall, 4),
    }
