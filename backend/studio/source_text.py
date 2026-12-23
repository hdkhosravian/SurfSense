"""The part of a document that an atelier output is written from."""

from __future__ import annotations

_GAP = "\n[…]\n"


def _whole_lines(text: str, *, from_start: bool) -> str:
    """Drop the line that the cut went through."""
    if "\n" not in text:
        return text
    whole = text.rsplit("\n", 1)[0] if from_start else text.split("\n", 1)[1]
    # A piece of one line and a bit would otherwise come back empty.
    return whole if whole.strip() else text


def source_text(raw_text: str, *, summary: str, budget: int) -> str:
    """Return the text itself. A long document gives its start, middle and end, so the output is not about page one only."""
    text = (raw_text or "").strip() or (summary or "").strip()
    if len(text) <= budget:
        return text
    room = budget - 2 * len(_GAP)
    head, part = room // 2, room // 4
    # The middle piece lies between the other two. For a text only a little over the budget the centre of
    # the text is still inside the first piece, which would send that part twice.
    tail = len(text) - part
    middle = head + max(0, (tail - head - part) // 2)
    return _GAP.join(
        [
            _whole_lines(text[:head], from_start=True),
            _whole_lines(_whole_lines(text[middle : min(middle + part, tail)], from_start=False), from_start=True),
            _whole_lines(text[-part:], from_start=False),
        ]
    )
