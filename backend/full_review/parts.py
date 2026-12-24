"""Cut a document into overlapping parts, so that every character is read by the reviewer."""

from __future__ import annotations

import re
from dataclasses import dataclass

# `binary_parser` writes this line where it leaves out the middle rows of a long table.
_LEFT_OUT = re.compile(r"\[توجه: (\d+) ردیف میانی")


@dataclass(frozen=True, slots=True)
class Part:
    start: int
    end: int
    text: str


def split_parts(text: str, *, size: int = 12_000, overlap: int = 1_200) -> list[Part]:
    """Cut at a blank line where one is near. The overlap keeps a clause whole in at least one part."""
    parts: list[Part] = []
    start = 0
    while start < len(text):
        end = min(len(text), start + size)
        if end < len(text):
            cut = text.rfind("\n\n", start + size // 2, end)
            end = cut if cut > 0 else end
        if text[start:end].strip():
            parts.append(Part(start, end, text[start:end]))
        if end == len(text):
            break
        start = max(start + 1, end - overlap)
    return parts


def rows_left_out(text: str) -> int:
    """Rows of long tables that the text of the document does not hold, so nobody read them."""
    return sum(int(n) for n in _LEFT_OUT.findall(text))
