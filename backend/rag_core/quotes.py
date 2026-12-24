"""Find a quotation in the document's own text, and return the document's words for it."""

from __future__ import annotations

import re

from rag_core.zero_norm import to_ascii_digits

_LETTERS = str.maketrans({"ي": "ی", "ك": "ک", "ة": "ه", "\u200c": " ", "\u00a0": " "})


def _folded(text: str) -> tuple[str, list[int]]:
    """Text with one form of each letter and single spaces, and the place of each kept character in the original."""
    letters: list[str] = []
    places: list[int] = []
    for place, char in enumerate(to_ascii_digits(text).translate(_LETTERS)):
        char = " " if char.isspace() else char.lower()
        if char == " " and (not letters or letters[-1] == " "):
            continue
        if len(char) != 1 or re.match(r"[\u064b-\u0652\u0640\u200e\u200f]", char):
            continue
        letters.append(char)
        places.append(place)
    return "".join(letters), places


def find_quote(quote: str, text: str) -> tuple[int, int] | None:
    """Return where `quote` stands in `text`, or None. Only spacing and letter forms may differ, never a word or a digit."""
    wanted = _folded(quote)[0].strip()
    if len(wanted) < 12:
        return None
    folded, places = _folded(text)
    at = folded.find(wanted)
    if at < 0:
        return None
    return places[at], places[at + len(wanted) - 1] + 1
