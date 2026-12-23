"""Cuts the part of a passage that answers the question, for a reader who sees only a few lines of it."""

from __future__ import annotations

import re

from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm

# A line, or a sentence of a long line. A dot between digits or letters ends nothing.
_UNIT_RE = re.compile(r"[^\n]+?(?:[.!?؟؛](?=\s)|\n|$)\s*")


def relevant_excerpt(text: str, query: str, limit: int) -> str:
    """Return at most `limit` characters around the sentence that shares the rarest words with the question."""
    if len(text) <= limit:
        return text
    units = [(m.start(), m.end()) for m in _UNIT_RE.finditer(text)]
    words = [set(tokenize_zero_norm(text[start:end])) for start, end in units]
    weights = [0.0] * len(units)
    for group in expand_query_variants(query):
        hits = [i for i, unit in enumerate(words) if not unit.isdisjoint(group)]
        for i in hits:
            weights[i] += 1 / len(hits)
    best = max(range(len(units)), key=weights.__getitem__, default=0)
    if not units or weights[best] == 0:
        return text[:limit].rstrip() + "…"

    first = last = best
    while True:
        # The text before a sentence usually says what it is about, so it is added first.
        if first > 0 and units[last][1] - units[first - 1][0] <= limit:
            first -= 1
        elif last + 1 < len(units) and units[last + 1][1] - units[first][0] <= limit:
            last += 1
        else:
            break
    start, end = units[first][0], min(units[last][1], units[first][0] + limit)
    return ("…" if start > 0 else "") + text[start:end].rstrip() + ("…" if end < len(text) else "")
