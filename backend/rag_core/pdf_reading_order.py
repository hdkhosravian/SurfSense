"""Rebuild the reading order of right-to-left PDF lines from glyph positions.

A PDF stores where glyphs are painted, not the order they are read in, so extracted Persian lines arrive with
numbers and words swapped. This undoes painting only; the author's spelling is never changed.
"""

from __future__ import annotations

import re
import unicodedata
from typing import Any, NamedTuple

_RTL_LETTER_RE = re.compile(r"[\u0620-\u064A\u066E-\u06D3\u06D5\u06FA-\u06FF\u0750-\u077F\uFB50-\uFDFB\uFE70-\uFEFC]")
_LATIN_LETTER_RE = re.compile(r"[A-Za-z\u00C0-\u024F]")
# Whole-word signs such as U+FDFC (rial) are typed by the author, so the range stops before them.
_FONT_SHAPE_RE = re.compile(r"[\uFB50-\uFDEF\uFE70-\uFEFC]")
_NUMBER_SEPARATORS = frozenset("./,:٫٬،")
_HYPHENS = frozenset("-\u2212\u00ad")
_PERCENT = frozenset("%٪")


class Glyph(NamedTuple):
    char: str
    x0: float
    y0: float
    x1: float
    y1: float


def has_rtl_letters(text: str) -> bool:
    return bool(_RTL_LETTER_RE.search(text))


def decode_font_shapes(text: str) -> str:
    """Turn positional glyph codes (initial, medial, final forms) back into the letters they draw."""
    return _FONT_SHAPE_RE.sub(lambda m: unicodedata.normalize("NFKC", m.group(0)), text)


def _clusters(glyphs: list[Glyph]) -> list[tuple[float, str]]:
    """Keep half-spaces, marks and split ligatures attached to the letter they follow."""
    out: list[tuple[float, str]] = []
    for g in glyphs:
        attached = (unicodedata.category(g.char) in {"Mn", "Cf"} and g.char != "\u00ad") or (g.x1 - g.x0 < 0.01 and not g.char.isspace())
        if attached and out:
            out[-1] = (out[-1][0], out[-1][1] + g.char)
        else:
            out.append(((g.x0 + g.x1) / 2, g.char))
    return out


def _left_to_right_end(cells: list[str], start: int, separators: frozenset[str]) -> int:
    """Return the end of the number or Latin phrase that begins at start, reading left to right."""
    end = start + 1
    latin = bool(_LATIN_LETTER_RE.match(cells[start]))
    while end < len(cells):
        head = cells[end][0]
        if head.isdigit() or _LATIN_LETTER_RE.match(head):
            latin = latin or not head.isdigit()
            end += 1
        elif latin:
            following = next((i for i in range(end, len(cells)) if cells[i][0].isalnum()), None)
            if following is None or _RTL_LETTER_RE.match(cells[following]):
                break
            end = following
        elif head in separators and end + 1 < len(cells) and cells[end + 1][0].isdigit():
            end += 1
        else:
            break
    return end


def line_text(glyphs: list[Glyph]) -> str:
    """Return one painted line in reading order."""
    stored = "".join(g.char for g in glyphs)
    rtl = len(_RTL_LETTER_RE.findall(stored))
    if len(_LATIN_LETTER_RE.findall(stored)) > rtl:
        return stored
    cells = [text for _, text in sorted(_clusters(glyphs), key=lambda c: c[0])]
    runs: list[str] = []
    pos = 0
    while pos < len(cells):
        head = cells[pos][0]
        if head.isdigit() or _LATIN_LETTER_RE.match(head):
            # After a Persian word, Unicode paints "1-2" as two numbers from the right, but "1/2" as one number.
            after_persian = any(_RTL_LETTER_RE.match(c) for c in cells[pos:])
            end = _left_to_right_end(cells, pos, _NUMBER_SEPARATORS if after_persian else _NUMBER_SEPARATORS | _HYPHENS)
            runs.append("".join(cells[pos:end]))
            pos = end
        else:
            runs.append(cells[pos])
            pos += 1
    if rtl:
        for i in range(len(runs) - 1):
            # Printers disagree on the side of the percent sign; a reader puts it after the number.
            if runs[i + 1] in _PERCENT and runs[i][-1].isdigit():
                runs[i], runs[i + 1] = runs[i + 1], runs[i]
        runs.reverse()
    return decode_font_shapes("".join(runs))


def page_lines(pieces: list[list[Glyph]]) -> list[str]:
    """Join pieces that share a baseline, then return the lines from top to bottom."""
    rows: list[list[list[Glyph]]] = []
    for piece in sorted((p for p in pieces if p), key=lambda p: min(g.y0 for g in p)):
        top, bottom = min(g.y0 for g in piece), max(g.y1 for g in piece)
        row_top = min(g.y0 for g in rows[-1][0]) if rows else 0.0
        row_bottom = max(g.y1 for g in rows[-1][0]) if rows else 0.0
        if rows and min(bottom, row_bottom) - max(top, row_top) > 0.6 * min(bottom - top, row_bottom - row_top):
            rows[-1].append(piece)
        else:
            rows.append([piece])

    lines: list[str] = []
    for row in rows:
        row.sort(key=lambda p: -max(g.x1 for g in p))
        joined = list(row[0])
        for piece in row[1:]:
            height = piece[0].y1 - piece[0].y0
            left_edge, right_edge = min(g.x0 for g in joined), max(g.x1 for g in piece)
            if left_edge - right_edge > height:
                lines.append(line_text(joined))
                joined = list(piece)
                continue
            if left_edge - right_edge > 0.15 * height:
                joined.append(Glyph(" ", right_edge, piece[0].y0, left_edge, piece[0].y1))
            joined.extend(piece)
        lines.append(line_text(joined))
    return [line for line in lines if line.strip()]


def _pieces(block: dict[str, Any]) -> list[list[Glyph]]:
    return [
        [Glyph(c["c"], *c["bbox"]) for span in line["spans"] for c in span["chars"]] for line in block.get("lines", [])
    ]


def rtl_page_blocks(page: Any, clip: Any = None) -> list[tuple[float, float, float, float, str]]:
    """Return the text blocks of a PyMuPDF page with every line in reading order."""
    return [
        (*block["bbox"], "\n".join(page_lines(_pieces(block))))
        for block in page.get_text("rawdict", clip=clip)["blocks"]
        if block.get("type") == 0
    ]


def rtl_table_matrix(page: Any, table: Any) -> list[list[str]]:
    """Read table cells by position; the library's own cell text spells Persian words backwards."""
    pieces = [p for b in page.get_text("rawdict", clip=table.bbox)["blocks"] for p in _pieces(b)]
    matrix: list[list[str]] = []
    for row in table.rows:
        cells: list[str] = []
        for box in reversed(row.cells):
            inside = [
                [g for g in p if box[0] <= (g.x0 + g.x1) / 2 < box[2] and box[1] <= (g.y0 + g.y1) / 2 < box[3]]
                for p in pieces
            ] if box else []
            cells.append(" ".join(line.strip() for line in page_lines(inside)))
        matrix.append(cells)
    return matrix
