"""How much a review may have missed, from a random sample of the documents that it set aside."""

from __future__ import annotations

from math import exp, lgamma, log


def _at_most(k: int, n: int, p: float) -> float:
    """The chance of k or fewer hits among n."""
    if p <= 0:
        return 1.0
    if p >= 1:
        return 1.0 if k >= n else 0.0
    return sum(
        exp(lgamma(n + 1) - lgamma(i + 1) - lgamma(n - i + 1) + i * log(p) + (n - i) * log(1 - p)) for i in range(k + 1)
    )


def highest_miss_rate(missed: int, sample: int, *, confidence: float = 0.95) -> float:
    """The one-sided Clopper-Pearson upper bound of the share of relevant documents among those set aside."""
    if sample <= 0 or missed >= sample:
        return 1.0
    low, high = missed / sample, 1.0
    for _ in range(60):
        middle = (low + high) / 2
        if _at_most(missed, sample, middle) > 1 - confidence:
            low = middle
        else:
            high = middle
    return high


def lowest_recall(
    found: int, set_aside: int, missed: int, sample: int, *, unread: int = 0, confidence: float = 0.95
) -> float:
    """The share of all relevant documents that the review found, at worst. An unread document may be relevant."""
    if sample >= set_aside:
        lost: float = missed
    else:
        lost = highest_miss_rate(missed, sample, confidence=confidence) * set_aside
    lost += unread
    return found / (found + lost) if found + lost else 1.0
