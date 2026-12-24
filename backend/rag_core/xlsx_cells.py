"""Read a workbook cell by cell: address, stored digits, percent and date formats, formulas without a value, hidden sheets."""

from __future__ import annotations

import io
import posixpath
import re
import zipfile
from collections.abc import Iterator
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from decimal import ROUND_HALF_UP, Context, InvalidOperation
from xml.etree import ElementTree as ET

from rag_core.zero_norm import to_ascii_digits

_PERCENT_FORMATS = {9, 10}
_DATE_FORMATS = {*range(14, 18), 22, *range(27, 37), *range(50, 59)}
_DATE_CODE = re.compile(r"y|(?<![a-z])d|m{3,}", re.IGNORECASE)
_QUOTED = re.compile(r'"[^"]*"|\[[^\]]*\]|\\.')
_ADDRESS = re.compile(r"([A-Z]+)(\d+)")
# Excel shows 15 digits. What the file holds beyond them is noise of binary numbers, such as 0.28000000000000003.
_SHOWN_DIGITS = Context(prec=15, rounding=ROUND_HALF_UP)


@dataclass(frozen=True, slots=True)
class Cell:
    row: int
    column: int
    text: str
    # A formula that was never calculated by the program that saved the file.
    empty_formula: bool = False

    @property
    def address(self) -> str:
        letters, number = "", self.column
        while number:
            number, rest = divmod(number - 1, 26)
            letters = chr(65 + rest) + letters
        return f"{letters}{self.row}"


@dataclass(slots=True)
class Sheet:
    name: str
    hidden: bool
    cells: dict[tuple[int, int], Cell] = field(default_factory=dict)


def _tag(element: ET.Element) -> str:
    return element.tag.rsplit("}", 1)[-1]


def _index(letters: str) -> int:
    number = 0
    for letter in letters:
        number = number * 26 + ord(letter) - 64
    return number


def _styles(book: zipfile.ZipFile) -> dict[int, str]:
    """Which cell styles show a percentage or a date; the file stores 0.25 for 25% and a day count for a date."""
    if "xl/styles.xml" not in book.namelist():
        return {}
    root = ET.fromstring(book.read("xl/styles.xml"))
    kinds = {**dict.fromkeys(_PERCENT_FORMATS, "percent"), **dict.fromkeys(_DATE_FORMATS, "date")}
    for element in root.iter():
        if _tag(element) == "numFmt":
            code = _QUOTED.sub("", element.get("formatCode", ""))
            kind = "percent" if "%" in code else "date" if _DATE_CODE.search(code) else ""
            kinds[int(element.get("numFmtId", 0))] = kind
    formats = next((e for e in root if _tag(e) == "cellXfs"), None)
    return {i: kinds.get(int(x.get("numFmtId", 0)), "") for i, x in enumerate(formats if formats is not None else ())}


def _shown(text: str, kind: str, day_zero: datetime) -> str:
    try:
        if kind == "percent":
            return f"{(_SHOWN_DIGITS.create_decimal(text) * 100).normalize():f}%"
        if kind == "date":
            return (day_zero + timedelta(days=float(text))).date().isoformat()
        number = _SHOWN_DIGITS.create_decimal(text)
        # A program may store 1200 as "1200.0" or "1.2E3".
        return f"{number.normalize():f}" if "." in text or "e" in text.lower() else text
    except (InvalidOperation, OverflowError, ValueError):
        return text


def read_sheets(data: bytes) -> Iterator[Sheet]:
    with zipfile.ZipFile(io.BytesIO(data)) as book:
        names = set(book.namelist())
        shared: list[str] = []
        if "xl/sharedStrings.xml" in names:
            shared = [
                "".join(t.text or "" for t in item.iter() if _tag(t) == "t")
                for item in ET.fromstring(book.read("xl/sharedStrings.xml"))
            ]
        styles = _styles(book)
        targets = {
            r.get("Id"): posixpath.normpath(posixpath.join("xl", r.get("Target", "")))
            if not r.get("Target", "").startswith("/")
            else r.get("Target", "").lstrip("/")
            for r in ET.fromstring(book.read("xl/_rels/workbook.xml.rels"))
        }
        workbook = ET.fromstring(book.read("xl/workbook.xml"))
        from_1904 = any(_tag(e) == "workbookPr" and e.get("date1904") in ("1", "true") for e in workbook)
        day_zero = datetime(1904, 1, 1) if from_1904 else datetime(1899, 12, 30)
        for entry in workbook.iter():
            if _tag(entry) != "sheet":
                continue
            path = targets.get(next((v for k, v in entry.attrib.items() if k.endswith("}id")), ""), "")
            if path not in names or "worksheets" not in path:
                continue
            yield _read_sheet(
                book, path, entry.get("name", ""), entry.get("state", "visible") != "visible", shared, styles, day_zero
            )


def _read_sheet(
    book: zipfile.ZipFile,
    path: str,
    name: str,
    hidden: bool,
    shared: list[str],
    styles: dict[int, str],
    day_zero: datetime,
) -> Sheet:
    sheet = Sheet(name, hidden)
    merged: list[str] = []
    row_number = 0
    with book.open(path) as stream:
        for _, element in ET.iterparse(stream):
            tag = _tag(element)
            if tag == "mergeCell":
                merged.append(element.get("ref", ""))
            if tag != "row":
                continue
            row_number = int(element.get("r") or row_number + 1)
            column = 0
            for item in element:
                address = _ADDRESS.fullmatch(item.get("r", ""))
                column = _index(address[1]) if address else column + 1
                parts = {_tag(part): part for part in item}
                kind, value = item.get("t", "n"), (parts["v"].text or "") if "v" in parts else ""
                if kind == "s" and value:
                    value = shared[int(value)]
                elif kind == "inlineStr":
                    value = "".join(t.text or "" for t in item.iter() if _tag(t) == "t")
                elif kind == "e":
                    value = ""
                elif kind == "n" and value:
                    value = _shown(value, styles.get(int(item.get("s", 0)), ""), day_zero)
                # A calculated empty text has a type and a value. A file that nobody calculated has neither.
                empty_formula = "f" in parts and value == "" and not (kind == "str" and "v" in parts)
                if value.strip() or empty_formula:
                    sheet.cells[row_number, column] = Cell(row_number, column, value.strip(), empty_formula)
            element.clear()
    for span in merged:
        corners = [_ADDRESS.fullmatch(corner) for corner in span.split(":")]
        if len(corners) != 2 or not all(corners):
            continue
        top, left, bottom, right = int(corners[0][2]), _index(corners[0][1]), int(corners[1][2]), _index(corners[1][1])
        source = sheet.cells.get((top, left))
        # A label merged down a column names every row; a title merged across stays one cell, and so does an amount.
        if source and left == right and bottom - top < 1000 and not _is_amount(source.text):
            for row in range(top + 1, bottom + 1):
                sheet.cells.setdefault((row, left), Cell(row, left, source.text))
    return sheet


def blocks(sheet: Sheet) -> Iterator[list[list[Cell | None]]]:
    """Split a sheet into its tables. A blank row ends a table only when a new header follows it."""
    rows: dict[int, dict[int, Cell]] = {}
    for (row, column), cell in sheet.cells.items():
        rows.setdefault(row, {})[column] = cell
    groups: list[list[int]] = []
    for row in sorted(rows):
        if groups and row == groups[-1][-1] + 1:
            groups[-1].append(row)
        else:
            groups.append([row])
    tables: list[list[int]] = []
    for group in groups:
        # Statements leave a blank row between their own sections, whose rows need the header above.
        if tables and _holds_amounts(rows, tables[-1]) and not _has_header(rows, group):
            tables[-1].extend(group)
        else:
            tables.append(group)
    for group in tables:
        columns = [c for r in group for c in rows[r]]
        yield [[rows[r].get(c) for c in range(min(columns), max(columns) + 1)] for r in group]


def _is_amount(text: str) -> bool:
    plain = to_ascii_digits(text)
    return bool(re.fullmatch(r"\(?[-−]?\d[\d,٬.٫]*%?\)?", plain)) and not re.fullmatch(r"(?:1[34]|20)\d{2}", plain)


def _holds_amounts(rows: dict[int, dict[int, Cell]], group: list[int]) -> bool:
    return any(_is_amount(cell.text) for r in group for cell in rows[r].values())


def _has_header(rows: dict[int, dict[int, Cell]], group: list[int]) -> bool:
    """Whether a row of labels stands above the first row of amounts."""
    for r in group:
        if any(_is_amount(cell.text) for cell in rows[r].values()):
            return False
        if len(rows[r]) >= 2:
            return True
    return True
