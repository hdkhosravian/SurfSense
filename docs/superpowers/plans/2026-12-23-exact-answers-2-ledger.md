# Exact answers 2: Ledger and document register — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Read [00-read-first.md](00-read-first.md) before the first task.

**Goal:** Every figure of every table is stored with its full identity (which figure, whose, for which dates, on which basis, in which cell), checked against the document's own totals.

**Architecture:** Excel is read cell by cell without a float. Each table becomes facts with a role (detail, subtotal, total), and code checks every printed total and two accounting equations. A register holds what a document is: company, period, basis, audited. A person can correct it, and corrections give stored facts a new identity without a new upload.

**Tech Stack:** Python 3.12+, FastAPI, SQLAlchemy, PostgreSQL 19 with row-level security, Qdrant, pytest; Next.js 16, React 19, TypeScript. No new dependency.

**Spec:** [2026-12-23-exact-answers-design.md](../specs/2026-12-23-exact-answers-design.md). This plan answers the stories F6, F7, F8, F9, F10, S2, S4.

**Before this plan:** plan 1 is complete.

## Global Constraints

- One folder per feature, one responsibility per file. No folder or file named `utils`, `helpers`, `common`, `controllers` or `services`.
- Comments and docstrings say why, in a line or two. New behaviour starts with a failing test. Existing code is not reorganised unless the task says so.
- Interface text is Persian. Use logical CSS properties (`ms-`, `pe-`, `text-start`), never left and right.
- Open the database only through `tenant_session` or `worker_session`. A new table needs row-level security.
- Wrap document text with `wrap_untrusted_block` before it goes into a prompt. Check every outbound address with `validate_safe_http_url`.
- Never normalise stored document text. Never pass an amount through `float`.
- No model adds, compares, rounds or prints a number. No generated code or SQL runs.
- What was not read, not found or not sure is said in the answer. Silence is a defect.
- Never commit `.env`, secrets or real documents. Never call a paid model in a test.
- Commit messages follow Conventional Commits. Never push.

## Review Focus

Five ways in which this could hurt a person who relies on it. A test holds each one.

| What happens | What a person may expect | Task | Test |
|---|---|---|---|
| A total row, counted together with the rows that it adds up | Stored with a role, compared with its rows, never added again | 6 | `test_every_total_of_a_balance_sheet_is_checked` |
| A cell such as `1.250.000` that cannot be read | Reported with its sheet and address, never dropped in silence | 6 | `test_an_unread_cell_is_reported_and_a_dash_is_not` |
| An amount in the new rial beside one in the old rial | Two currencies. They are never added | 8 | `test_the_new_rial_is_another_currency` |
| A column whose header is "سال مالی منتهی به ۲۹ اسفند ۱۴۰۲" or only "1402/12/29" | The figure keeps its name and gets the whole year, never a month or a day | 8 | `test_a_column_that_shows_only_its_last_day` |
| Documents that were indexed before this plan | Counted, shown to the owner and read again on request | 15 | `test_a_document_from_before_the_ledger_is_found_and_read` |

## Tasks

### Task 1: Read Excel without losing a digit

**Why.** `float` turns 12345678901234567.89 into 1.2345678901234568e+16. A hidden sheet, a second table under the first, a formula without a stored value and a percent format are lost today without a word.

**Files**
- Create (test): `backend/rag_core/tests/test_xlsx_cells.py`
- Create: `backend/rag_core/xlsx_cells.py`
- Create (test): `backend/tests/workbook.py`

**Interfaces**
- Uses `rag_core.zero_norm`: `def to_ascii_digits(text: str) -> str`
- Makes `rag_core.xlsx_cells`: `class Cell: row: int; column: int; text: str; empty_formula: bool`
- Makes `rag_core.xlsx_cells`: `class Sheet: name: str; hidden: bool; cells: dict[tuple[int, int], Cell]`
- Makes `rag_core.xlsx_cells`: `def read_sheets(data: bytes) -> Iterator[Sheet]`
- Makes `rag_core.xlsx_cells`: `def blocks(sheet: Sheet) -> Iterator[list[list[Cell | None]]]` — Split a sheet into its tables. A blank row ends a table only when a new header follows it.

**Easy to get wrong**
- Read the digits from the XML text. Never pass an amount through `float`.
- 25% is stored as 0.25 and a date as a day count. Only the cell style tells.
- A blank row ends a table only when a new header follows it. Statements leave blank rows between their own sections.
- `openpyxl` is not a dependency. The tests build their files with `tests/workbook.py`.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 1 1
```

**New file** `backend/rag_core/tests/test_xlsx_cells.py`

```python
import io
import zipfile

from rag_core.xlsx_cells import blocks, read_sheets
from tests.workbook import workbook

_MAIN = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"


def styled_book() -> bytes:
    """Number formats, a formula without a value, a merged label and a hidden sheet."""
    text = '<c r="{}" t="inlineStr"><is><t>{}</t></is></c>'.format
    first = (
        f"<worksheet {_MAIN}><sheetData>"
        f'<row r="1">{text("A1", "شعبه")}{text("B1", "مبلغ (ریال)")}{text("C1", "درصد")}{text("D1", "تاریخ")}</row>'
        f'<row r="2">{text("A2", "تهران")}<c r="B2"><v>900719925474099</v></c><c r="C2" s="1"><v>0.25</v></c><c r="D2" s="3"><v>45370</v></c></row>'
        f'<row r="3">{text("A3", "شیراز")}<c r="B3"><f>B2*2</f></c><c r="C3" s="2"><v>1.05</v></c><c r="D3" s="4"><v>1200.5</v></c></row>'
        "</sheetData></worksheet>"
    )
    merged = (
        f"<worksheet {_MAIN}><sheetData>"
        f'<row r="1">{text("A1", "گروه")}{text("B1", "شرح")}</row>'
        f'<row r="2">{text("A2", "دارایی")}{text("B2", "نقد")}</row><row r="3">{text("B3", "مطالبات")}</row>'
        '</sheetData><mergeCells count="1"><mergeCell ref="A2:A3"/></mergeCells></worksheet>'
    )
    styles = (
        f'<styleSheet {_MAIN}><numFmts count="2"><numFmt numFmtId="170" formatCode="yyyy/mm/dd"/>'
        '<numFmt numFmtId="171" formatCode="#,##0 &quot;ریال day&quot;"/></numFmts>'
        '<cellXfs count="5"><xf numFmtId="0"/><xf numFmtId="9"/><xf numFmtId="10"/><xf numFmtId="170"/><xf numFmtId="171"/></cellXfs></styleSheet>'
    )
    book = (
        f'<workbook {_MAIN} xmlns:r="{_REL}"><sheets><sheet name="گزارش" sheetId="1" r:id="rId1"/>'
        '<sheet name="ادغام" sheetId="2" state="hidden" r:id="rId2"/></sheets></workbook>'
    )
    relations = (
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{_REL}/worksheet" Target="worksheets/sheet1.xml"/>'
        f'<Relationship Id="rId2" Type="{_REL}/worksheet" Target="worksheets/sheet2.xml"/></Relationships>'
    )
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as file:
        for name, content in {
            "xl/workbook.xml": book,
            "xl/_rels/workbook.xml.rels": relations,
            "xl/styles.xml": styles,
            "xl/worksheets/sheet1.xml": first,
            "xl/worksheets/sheet2.xml": merged,
        }.items():
            file.writestr(name, content)
    return out.getvalue()


def test_cells_keep_their_digits_their_format_and_their_address():
    report, merged = read_sheets(styled_book())
    assert (report.cells[2, 2].text, report.cells[2, 2].address) == ("900719925474099", "B2")
    assert (report.cells[2, 3].text, report.cells[3, 3].text) == ("25%", "105%")
    assert (report.cells[2, 4].text, report.cells[3, 4].text) == ("2024-03-19", "1200.5")
    assert report.cells[3, 2].empty_formula
    assert merged.hidden and not report.hidden
    assert merged.cells[3, 1].text == "دارایی"


def test_two_tables_on_one_sheet_stay_apart():
    [sheet] = read_sheets(workbook({"دو جدول": [["شعبه", "فروش"], ["الف", "10"], [], ["انبار", "موجودی"], ["ب", "7"]]}))
    first, second = blocks(sheet)
    assert [cell.text for cell in second[0]] == ["انبار", "موجودی"]
    assert len(first) == 2


def test_a_blank_row_inside_a_statement_does_not_cut_it():
    [sheet] = read_sheets(workbook({"ترازنامه": [["شرح", "1402"], ["نقد", "10"], [], ["مطالبات", "7"]]}))
    assert [len(block) for block in blocks(sheet)] == [3]
```

**New file** `backend/tests/workbook.py`

```python
"""Build small Excel files for tests, without a library that would change the cells."""

from __future__ import annotations

import io
import zipfile


def workbook(sheets: dict[str, list[list[str]]]) -> bytes:
    """The smallest xlsx with text cells. Numbers stay text here; number cells have tests of their own."""
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as z:
        names = "".join(f'<sheet name="{n}" sheetId="{i}" r:id="rId{i}"/>' for i, n in enumerate(sheets, 1))
        z.writestr(
            "xl/workbook.xml",
            f'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>{names}</sheets></workbook>',
        )
        rels = "".join(
            f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>'
            for i in range(1, len(sheets) + 1)
        )
        z.writestr(
            "xl/_rels/workbook.xml.rels",
            f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{rels}</Relationships>',
        )
        z.writestr(
            "[Content_Types].xml",
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>',
        )
        for i, rows in enumerate(sheets.values(), 1):
            cells = "".join(
                f'<row r="{r}">'
                + "".join(
                    f'<c r="{chr(65 + c)}{r}" t="inlineStr"><is><t>{v}</t></is></c>' for c, v in enumerate(row) if v
                )
                + "</row>"
                for r, row in enumerate(rows, 1)
            )
            z.writestr(
                f"xl/worksheets/sheet{i}.xml",
                f'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>{cells}</sheetData></worksheet>',
            )
    return out.getvalue()
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core/tests/test_xlsx_cells.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'rag_core.xlsx_cells'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 1 3
```

**New file** `backend/rag_core/xlsx_cells.py`

```python
"""Read a workbook cell by cell: address, stored digits, percent and date formats, formulas without a value, hidden sheets."""

from __future__ import annotations

import io
import posixpath
import re
import zipfile
from collections.abc import Iterator
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from decimal import Decimal, InvalidOperation
from xml.etree import ElementTree as ET

from rag_core.zero_norm import to_ascii_digits

_PERCENT_FORMATS = {9, 10}
_DATE_FORMATS = {*range(14, 18), 22, *range(27, 37), *range(50, 59)}
_DATE_CODE = re.compile(r"y|(?<![a-z])d|m{3,}", re.IGNORECASE)
_QUOTED = re.compile(r'"[^"]*"|\[[^\]]*\]|\\.')
_ADDRESS = re.compile(r"([A-Z]+)(\d+)")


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
            return f"{(Decimal(text) * 100).normalize():f}%"
        if kind == "date":
            return (day_zero + timedelta(days=float(text))).date().isoformat()
        number = Decimal(text)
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
                empty_formula = "f" in parts and value == ""
                if value.strip() or empty_formula:
                    sheet.cells[row_number, column] = Cell(row_number, column, value.strip(), empty_formula)
            element.clear()
    for span in merged:
        corners = [_ADDRESS.fullmatch(corner) for corner in span.split(":")]
        if len(corners) != 2 or not all(corners):
            continue
        top, left, bottom, right = int(corners[0][2]), _index(corners[0][1]), int(corners[1][2]), _index(corners[1][1])
        source = sheet.cells.get((top, left))
        # A label merged down a column names every row; a title merged across stays one cell.
        if source and left == right and bottom - top < 1000:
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
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core/tests/test_xlsx_cells.py -q)
```

Expected: PASS, `3 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 1
python3 docs/superpowers/plans/plan_step.py commit 2 1
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(rag): read Excel cells with their digits, formats and addresses`

### Task 2: Keep the lines above a table apart from its header

**Why.** "مبالغ به میلیون ریال" above a table sets its scale. Taken for a header, it destroys the columns; ignored, every amount is wrong by a million.

**Files**
- Change: `backend/rag_core/binary_parser.py`
- Change: `backend/rag_core/fact_math.py`
- Create (test): `backend/rag_core/tests/test_xlsx_lines_above.py`

**Interfaces**
- Uses `rag_core.xlsx_cells`: `class Cell: row: int; column: int; text: str; empty_formula: bool`
- Uses `rag_core.xlsx_cells`: `def read_sheets(data: bytes) -> Iterator[Sheet]`
- Makes `rag_core.binary_parser`: `class CellText(str): address: str; empty_formula: bool` — The text of a cell that remembers where it stands in the workbook.
- Changes `rag_core.binary_parser`: `class ParsedTable: sheet_name: str; headers: list[str]; rows: list[dict[str, Any]]; page_number: int; scale_factor: float; scale_label: str; currency_hint: str; unit_hint: str; footnotes: tuple[str, ...]; title: str; hidden: bool; notes: tuple[str, ...]`

**Easy to get wrong**
- `CellText` is a `str` that remembers its address, so existing code keeps working.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 2 1
```

**New file** `backend/rag_core/tests/test_xlsx_lines_above.py`

```python
import asyncio

from rag_core.binary_parser import parse_binary_document
from tests.workbook import workbook

ROWS = [
    ["شرکت آلفا (سهامی عام)"],
    ["صورت سود و زیان جداگانه"],
    ["سال مالی منتهی به 29 اسفند 1402"],
    ["مبالغ به میلیون ریال"],
    ["شرح", "1402", "1401"],
    ["درآمدهای عملیاتی", "1,000", "800"],
]


def test_lines_directly_above_a_table_are_not_its_header():
    data = workbook({"سود و زیان": ROWS})
    result = asyncio.run(parse_binary_document(filename="a.xlsx", data=data))
    [table] = result.tables
    assert table.headers == ["شرح", "1402", "1401"]
    assert (table.title, table.scale_factor) == ("صورت سود و زیان جداگانه", 1_000_000)
    assert table.notes == tuple(row[0] for row in ROWS[:4])
    assert result.raw_text.startswith("شرکت آلفا (سهامی عام)")
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core/tests/test_xlsx_lines_above.py -q)
```

Expected: FAIL, `1 failed`. The first reason is `ValueError: فایل اکسل (XLSX/XLS) معتبر نیست یا قابل خواندن نیست.`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 2 3
```

**Change** `backend/rag_core/binary_parser.py`

```diff
diff --git a/backend/rag_core/binary_parser.py b/backend/rag_core/binary_parser.py
index 0f41207e6..7df1309c1 100644
--- a/backend/rag_core/binary_parser.py
+++ b/backend/rag_core/binary_parser.py
@@ -16,11 +16,12 @@ import zipfile
 from collections import Counter
 from collections.abc import Awaitable, Callable
 from concurrent.futures import ThreadPoolExecutor
-from dataclasses import dataclass, field
+from dataclasses import dataclass, field, replace
 from typing import Any
 
 from rag_core.pdf_reading_order import has_rtl_letters, rtl_page_blocks, rtl_table_matrix
 from rag_core.persian_triage import DocumentTriageReport, triage_pages
+from rag_core.xlsx_cells import Cell, blocks, read_sheets
 from rag_core.zero_norm import to_ascii_digits
 
 logger = logging.getLogger(__name__)
@@ -45,6 +46,7 @@ _SCALE_PATTERNS: tuple[tuple[re.Pattern[str], float, str], ...] = (
     (re.compile(r"(?:به\s*)?هزار\s*(?:ریال|تومان|دلار|یورو)?|in\s+thousands?|000['’]?s", re.IGNORECASE), 1_000.0, "هزار"),
 )
 _CURRENCY_PATTERNS: tuple[tuple[re.Pattern[str], str], ...] = (
+    (re.compile(r"ریال\s+جدید"), "IRN"),
     (re.compile(r"میلیون\s*ریال|میلیارد\s*ریال|هزار\s*ریال|ریال|\bIRR\b", re.IGNORECASE), "IRR"),
     (re.compile(r"تومان|\bIRT\b", re.IGNORECASE), "IRT"),
     (re.compile(r"دلار|\bUSD\b|\$", re.IGNORECASE), "USD"),
@@ -58,6 +60,20 @@ _LATIN_CHAR_RE = re.compile(r"[A-Za-z]")
 _NUMERIC_LIKE_RE = re.compile(r"^[\s\(\)\[\]+\-−–.,٬،0-9۰-۹٠-٩%٪$€£]+$")
 
 
+class CellText(str):
+    """The text of a cell that remembers where it stands in the workbook."""
+
+    address: str = ""
+    empty_formula: bool = False
+
+    @classmethod
+    def of(cls, cell: Cell | None) -> CellText:
+        text = cls(_sanitize_spreadsheet_cell(cell.text) if cell else "")
+        if cell:
+            text.address, text.empty_formula = cell.address, cell.empty_formula
+        return text
+
+
 @dataclass(frozen=True, slots=True)
 class ParsedTable:
     sheet_name: str
@@ -70,6 +86,9 @@ class ParsedTable:
     unit_hint: str = ""
     footnotes: tuple[str, ...] = ()
     title: str = ""
+    hidden: bool = False
+    # The lines above the table: whose report it is, for which year, in which unit.
+    notes: tuple[str, ...] = ()
 
 
 @dataclass(frozen=True, slots=True)
@@ -222,6 +241,11 @@ def _is_numeric_cell(val: str) -> bool:
     return bool(_NUMERIC_LIKE_RE.match(s)) and any(ch.isdigit() or "\u06F0" <= ch <= "\u06F9" for ch in s)
 
 
+def _cell_text(value: object) -> str:
+    # A CellText also carries its address, which strip() would drop.
+    return value if isinstance(value, CellText) else str(value or "").strip()
+
+
 def extract_smart_table_from_matrix(
     matrix: list[list[str]],
     *,
@@ -230,11 +254,7 @@ def extract_smart_table_from_matrix(
     context_lines: list[str] | None = None,
 ) -> ParsedTable | None:
     """Detect title/scale banner rows, multi-row merged headers, and trailing footnotes from a 2D cell grid."""
-    cleaned = [
-        [str(c or "").strip() for c in row]
-        for row in matrix
-        if row and any(str(c or "").strip() for c in row)
-    ]
+    cleaned = [cells for row in matrix if row and any(cells := [_cell_text(c) for c in row])]
     if len(cleaned) < 2:
         return None
 
@@ -1223,148 +1243,56 @@ async def _parse_pdf(
     )
 
 
-def _col_letters_to_index(col_ref: str) -> int:
-    idx = 0
-    for ch in col_ref:
-        if "A" <= ch <= "Z":
-            idx = idx * 26 + (ord(ch) - ord("A") + 1)
-    return max(0, idx - 1)
-
-
-def _parse_xlsx_stdlib(data: bytes) -> BinaryParseResult:
-    """Stdlib OOXML .xlsx parser fallback when fastexcel/polars are unavailable."""
-    try:
-        zf_ctx = zipfile.ZipFile(io.BytesIO(data))
-    except zipfile.BadZipFile as exc:
-        raise ValueError("فایل اکسل (XLSX) معتبر نیست یا آسیب دیده است.") from exc
-
-    tables: list[ParsedTable] = []
-    markdown_blocks: list[str] = []
-    file_meta: dict[str, Any] = {}
-
-    with zf_ctx as zf:
-        file_meta = _extract_ooxml_core_metadata(zf)
-        namelist = set(zf.namelist())
-        shared_strings: list[str] = []
-        if "xl/sharedStrings.xml" in namelist:
-            try:
-                ss_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
-                for si in ss_root:
-                    if si.tag.endswith("}si"):
-                        txt = "".join(t.text or "" for t in si.iter() if t.tag.endswith("}t"))
-                        shared_strings.append(txt)
-            except ET.ParseError:
-                pass
+_NOT_A_TITLE = re.compile(r"ارقام|مبالغ|واحد|منتهی به|تاریخ|\(سهامی|^\W*شرکت\s")
 
-        # Resolve sheet names and target paths from workbook.xml + rels.
-        sheet_targets: list[tuple[str, str]] = []
-        rels_map: dict[str, str] = {}
-        if "xl/_rels/workbook.xml.rels" in namelist:
-            try:
-                r_root = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
-                for rel in r_root.iter():
-                    if rel.tag.endswith("}Relationship"):
-                        rid = rel.attrib.get("Id")
-                        target = rel.attrib.get("Target")
-                        if rid and target:
-                            resolved = target.lstrip("/")
-                            if not resolved.startswith("xl/"):
-                                resolved = posixpath.normpath(posixpath.join("xl", resolved))
-                            rels_map[rid] = resolved
-            except ET.ParseError:
-                pass
 
-        if "xl/workbook.xml" in namelist:
-            try:
-                wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
-                for sh in wb_root.iter():
-                    if sh.tag.endswith("}sheet"):
-                        name = sh.attrib.get("name") or f"Sheet{len(sheet_targets) + 1}"
-                        rid = next((v for k, v in sh.attrib.items() if k.endswith("}id") or k == "r:id"), "")
-                        target = rels_map.get(rid, "")
-                        if target and target in namelist:
-                            sheet_targets.append((name, target))
-            except ET.ParseError:
-                pass
+def _title_last(lines: list[str]) -> list[str]:
+    """The reader of tables takes the last line above a table as its title; units, dates and owners are not one."""
+    title = next((line for line in reversed(lines) if not _NOT_A_TITLE.search(line)), None)
+    return lines if title is None else [*(line for line in lines if line is not title), title]
 
-        if not sheet_targets:
-            ws_paths = sorted(
-                (n for n in namelist if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", n)),
-                key=_natural_sort_key,
-            )
-            sheet_targets = [(f"Sheet{i + 1}", p) for i, p in enumerate(ws_paths)]
 
-        if not sheet_targets:
-            raise ValueError("هیچ کاربرگ (Worksheet) معتبری در فایل اکسل یافت نشد.")
+def _parse_xlsx(data: bytes) -> BinaryParseResult:
+    if not zipfile.is_zipfile(io.BytesIO(data)):
+        return _parse_old_excel(data)
+    with zipfile.ZipFile(io.BytesIO(data)) as book:
+        file_meta = _extract_ooxml_core_metadata(book)
+    try:
+        sheets = list(read_sheets(data))
+    except (KeyError, IndexError, ET.ParseError, zipfile.BadZipFile) as exc:
+        raise ValueError("فایل اکسل (XLSX/XLS) معتبر نیست یا قابل خواندن نیست.") from exc
 
-        for sheet_name, ws_path in sheet_targets:
-            try:
-                ws_root = ET.fromstring(zf.read(ws_path))
-            except ET.ParseError:
-                continue
-            raw_matrix: list[list[str]] = []
-            for row_el in ws_root.iter():
-                if not row_el.tag.endswith("}row"):
-                    continue
-                row_vals: dict[int, str] = {}
-                next_col = 0
-                for c_el in row_el:
-                    if not c_el.tag.endswith("}c"):
-                        continue
-                    ref = c_el.attrib.get("r", "")
-                    col_match = re.match(r"([A-Z]+)", ref.upper())
-                    col_idx = _col_letters_to_index(col_match.group(1)) if col_match else next_col
-                    next_col = col_idx + 1
-                    cell_type = c_el.attrib.get("t", "")
-                    val_str = ""
-                    if cell_type == "inlineStr":
-                        val_str = "".join(t.text or "" for t in c_el.iter() if t.tag.endswith("}t"))
-                    else:
-                        v_el = next((ch for ch in c_el if ch.tag.endswith("}v")), None)
-                        if v_el is not None and v_el.text is not None:
-                            if cell_type == "s":
-                                try:
-                                    ss_idx = int(v_el.text)
-                                    val_str = shared_strings[ss_idx] if 0 <= ss_idx < len(shared_strings) else ""
-                                except ValueError:
-                                    val_str = v_el.text
-                            else:
-                                val_str = v_el.text
-                    row_vals[col_idx] = _sanitize_spreadsheet_cell(val_str)
-                if row_vals:
-                    width = max(row_vals.keys()) + 1
-                    raw_matrix.append([row_vals.get(i, "") for i in range(width)])
-
-            if not raw_matrix:
+    tables: list[ParsedTable] = []
+    # Titles, notes and tables in the order of the workbook.
+    pieces: list[str] = []
+    for sheet in sheets:
+        above: list[str] = []
+        for block in blocks(sheet):
+            matrix = [[CellText.of(cell) for cell in row] for row in block]
+            # Lines of one cell are the title or the unit note of the table below them.
+            first = next((i for i, row in enumerate(matrix) if sum(map(bool, row)) > 1), len(matrix))
+            lines = [" ".join(filter(None, row)) for row in matrix[:first]]
+            pieces.extend(lines)
+            above = [*above, *lines][-8:]
+            if first == len(matrix):
                 continue
-            parsed_tbl = extract_smart_table_from_matrix(
-                raw_matrix, sheet_name=sheet_name, page_number=len(tables) + 1
-            )
-            if parsed_tbl is None:
-                headers = _deduplicate_headers(raw_matrix[0])
-                rows = [
-                    {headers[i]: row[i] if i < len(row) else "" for i in range(len(headers))}
-                    for row in raw_matrix[1:]
-                    if any(c.strip() for c in row)
-                ]
-                parsed_tbl = ParsedTable(
-                    sheet_name=sheet_name, headers=headers, rows=rows, page_number=len(tables) + 1
-                )
-            tables.append(parsed_tbl)
-            markdown_blocks.append(
-                _table_to_markdown(
-                    parsed_tbl.sheet_name,
-                    parsed_tbl.headers,
-                    parsed_tbl.rows,
-                    unit_hint=parsed_tbl.unit_hint,
-                    footnotes=parsed_tbl.footnotes,
-                )
+            table = extract_smart_table_from_matrix(
+                matrix[first:], sheet_name=sheet.name, page_number=len(tables) + 1, context_lines=_title_last(above)
             )
-
-    file_meta["sheetNames"] = [t.sheet_name for t in tables]
+            if table is None:
+                pieces.extend(" ".join(filter(None, row)) for row in matrix[first:])
+                continue
+            table = replace(table, hidden=sheet.hidden, notes=tuple(above))
+            above = []
+            tables.append(table)
+            pieces.append(_table_to_markdown(table.sheet_name, table.headers, table.rows, unit_hint=table.unit_hint, footnotes=table.footnotes))
+    if not pieces:
+        raise ValueError("هیچ داده‌ای در این فایل اکسل پیدا نشد.")
+
+    file_meta["sheetNames"] = [sheet.name for sheet in sheets]
     file_meta["totalRows"] = sum(len(t.rows) for t in tables)
     file_meta["tableScales"] = {t.sheet_name: t.scale_factor for t in tables if t.scale_factor != 1.0}
-    raw_text = "\n\n".join(b for b in markdown_blocks if b)
+    raw_text = "\n\n".join(pieces)
     return BinaryParseResult(
         raw_text=raw_text,
         page_count=max(1, len(tables)),
@@ -1372,24 +1300,17 @@ def _parse_xlsx_stdlib(data: bytes) -> BinaryParseResult:
         used_vlm=False,
         vlm_page_numbers=(),
         tables=tuple(tables),
-        extraction_source="xlsx_ooxml_stdlib",
+        extraction_source="xlsx_cells",
         metadata=file_meta,
     )
 
 
-def _parse_xlsx(data: bytes) -> BinaryParseResult:
-    try:
-        import fastexcel
-        import polars  # noqa: F401  # fastexcel needs it for to_polars()
-    except ImportError:
-        return _parse_xlsx_stdlib(data)
+def _parse_old_excel(data: bytes) -> BinaryParseResult:
+    """The .xls format of Excel 97. It gives values without addresses."""
+    import fastexcel
+    import polars  # noqa: F401  # fastexcel needs it for to_polars()
 
     file_meta: dict[str, Any] = {}
-    try:
-        with zipfile.ZipFile(io.BytesIO(data)) as zf:
-            file_meta = _extract_ooxml_core_metadata(zf)
-    except zipfile.BadZipFile:
-        file_meta = {}
 
     try:
         reader = fastexcel.read_excel(data)
```

**Change** `backend/rag_core/fact_math.py`

```diff
diff --git a/backend/rag_core/fact_math.py b/backend/rag_core/fact_math.py
index 790e57986..07cfe9f74 100644
--- a/backend/rag_core/fact_math.py
+++ b/backend/rag_core/fact_math.py
@@ -43,6 +43,7 @@ _INLINE_SCALE_RE: tuple[tuple[re.Pattern[str], Decimal], ...] = (
     (re.compile(r"(?:هزار|thousand|\bK\b)", re.IGNORECASE), Decimal("1000")),
 )
 _INLINE_CURRENCY_RE: tuple[tuple[re.Pattern[str], str], ...] = (
+    (re.compile(r"ریال\s+جدید"), "IRN"),
     (re.compile(r"ریال|\bIRR\b", re.IGNORECASE), "IRR"),
     (re.compile(r"تومان|\bIRT\b", re.IGNORECASE), "IRT"),
     (re.compile(r"دلار|\bUSD\b|\$", re.IGNORECASE), "USD"),
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core/tests/test_xlsx_lines_above.py -q)
```

Expected: PASS, `1 passed`

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core ingestion -q)
```

Expected: PASS, `204 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 2
python3 docs/superpowers/plans/plan_step.py commit 2 2
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(rag): keep each table of a workbook apart from the lines above it`

### Task 3: Periods as real dates

**Why.** "۹ ماهه ۱۴۰۲", "سال مالی منتهی به ۳۱ شهریور ۱۴۰۳" and "۱۴۰۲/۱۲/۲۹" must become first and last days. Comparing text mixes a quarter with a year.

**Files**
- Create: `backend/ledger/__init__.py`
- Create: `backend/ledger/periods.py`
- Create (test): `backend/ledger/tests/test_periods.py`
- Change: `backend/pyproject.toml`
- Change: `backend/rag_core/zero_norm.py`

**Interfaces**
- Makes `ledger.periods`: `MONTHS = ('فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفن…`
- Makes `ledger.periods`: `COUNTS = {'یک': 1, 'دو': 2, 'سه': 3, 'چهار': 4, 'پنج': 5, 'شش': 6, 'هفت': 7, 'هشت': 8, 'نه': 9, 'ده': 10, 'یا…`
- Makes `ledger.periods`: `ORDINALS = {'اول': 1, 'نخست': 1, 'دوم': 2, 'سوم': 3, 'چهارم': 4}`
- Makes `ledger.periods`: `SEASONS = {'بهار': 1, 'تابستان': 2, 'پاییز': 3, 'پائیز': 3, 'زمستان': 4}`
- Makes `ledger.periods`: `YEAR = '(?:1[34]|20)\\d{2}'`
- Makes `ledger.periods`: `SAID = '(?:سال|دوره)(?: مالی)? '`
- Makes `ledger.periods`: `PART_OF_YEAR = f"(?:(?:\\d{{1,2}}|{'|'.join(COUNTS)}) ?ماهه(?: (?:{_ORDINAL}))?|(?:فصل|سه ماهه|نیمه|نیم سال) …`
- Makes `ledger.periods`: `BEFORE_YEAR = f'(?:{SAID})?(?:{PART_OF_YEAR} )?(?:{SAID})?(?:{YEAR} (?=منتهی به ))?(?:منتهی به )?(?:(?:\\d{{1…`
- Makes `ledger.periods`: `class FiscalPeriod: kind: Literal['duration', 'instant']; start: date | None; end: date; months: int` — `start` is None for a balance on one day. `months` is 0 for it.
- Makes `ledger.periods`: `def dates_as_digits(text: str) -> str` — Write "۲۹ اسفند ۱۴۰۲", and 29/12/1402 that a PDF printed from right to left, as 1402/12/29.
- Makes `ledger.periods`: `def parse_period(text: str, *, year_end_month: int=12) -> FiscalPeriod | None` — Return the dates that a period label names, or None when the label does not settle them.
- Makes `rag_core.zero_norm`: `def to_jalali(day: date) -> tuple[int, int, int]` — Convert a Gregorian date to Jalali year, month and day.

**Easy to get wrong**
- An unclear label gives `None`. Never guess a period.
- `year_end_month` matters: many companies close their year in Shahrivar.
- "بودجه ۱۴۰۳" is not the year 1403. A word that is not understood makes the label unclear.
- "سال مالی منتهی به ۲۹ اسفند ۱۴۰۲" is a year, not the month Esfand. It is the most common header of Iranian statements, and the easiest to misread.
- "دوره منتهی به ۲۹ اسفند ۱۴۰۲" does not say how long the period is. Give only its last day.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 3 1
```

**New file** `backend/ledger/tests/test_periods.py`

```python
from datetime import date

import pytest

from ledger.periods import parse_period
from rag_core.zero_norm import jalali_to_iso_date


def jalali(year, month, day):
    return date.fromisoformat(jalali_to_iso_date(year, month, day))


@pytest.mark.parametrize(
    "label,start,end,months",
    [
        ("۱۴۰۲", (1402, 1, 1), (1402, 12, 29), 12),
        ("سال مالی ۱۴۰۳", (1403, 1, 1), (1403, 12, 30), 12),
        ("شش ماهه 1402", (1402, 1, 1), (1402, 6, 31), 6),
        ("۹ ماهه ۱۴۰۲", (1402, 1, 1), (1402, 9, 30), 9),
        ("سه‌ماهه دوم ۱۴۰۲", (1402, 4, 1), (1402, 6, 31), 3),
        ("Q4 1402", (1402, 10, 1), (1402, 12, 29), 3),
        ("نیمه دوم 1402", (1402, 7, 1), (1402, 12, 29), 6),
        ("مهر ۱۴۰۲", (1402, 7, 1), (1402, 7, 30), 1),
        ("زمستان ۱۴۰۲", (1402, 10, 1), (1402, 12, 29), 3),
        ("شش ماهه منتهی به ۱۴۰۲/۰۶/۳۱", (1402, 1, 1), (1402, 6, 31), 6),
        ("سال مالی منتهی به 1402/12/29", (1402, 1, 1), (1402, 12, 29), 12),
        ("سه ماهه اول 1402", (1402, 1, 1), (1402, 3, 31), 3),
        ("سال مالی منتهی به ۲۹ اسفند ۱۴۰۲", (1402, 1, 1), (1402, 12, 29), 12),
        ("سال مالی منتهی به ۲۹ اسفند ۱۴۰۳", (1403, 1, 1), (1403, 12, 30), 12),
        ("سال مالی ۱۴۰۲ منتهی به ۲۹/۱۲/۱۴۰۲", (1402, 1, 1), (1402, 12, 29), 12),
        ("سال مالي منتهي به شهريورماه ۱۴۰۳", (1402, 7, 1), (1403, 6, 31), 12),
        ("دوره مالی شش‌ماهه منتهی به ۳۱ شهریور ۱۴۰۳", (1403, 1, 1), (1403, 6, 31), 6),
        ("۶ ماهه منتهی به اسفند ۱۴۰۲", (1402, 7, 1), (1402, 12, 29), 6),
        ("1402/06", (1402, 6, 1), (1402, 6, 31), 1),
    ],
)
def test_a_span_of_time(label, start, end, months):
    p = parse_period(label)
    assert (p.kind, p.start, p.end, p.months) == ("duration", jalali(*start), jalali(*end), months)


def test_one_day_and_other_financial_years():
    p = parse_period("۱۴۰۲/۱۲/۲۹")
    assert (p.kind, p.start, p.end) == ("instant", None, jalali(1402, 12, 29))
    assert parse_period("در ۲۹ اسفند ۱۴۰۲") == p
    p = parse_period("1402", year_end_month=6)
    assert (p.start, p.end) == (jalali(1401, 7, 1), jalali(1402, 6, 31))
    p = parse_period("سه ماهه سوم 1402", year_end_month=6)
    assert (p.start, p.end) == (jalali(1402, 1, 1), jalali(1402, 3, 31))
    p = parse_period("2023")
    assert (p.start, p.end) == (date(2023, 1, 1), date(2023, 12, 31))
    p = parse_period("Q1 2024")
    assert (p.start, p.end) == (date(2024, 1, 1), date(2024, 3, 31))


@pytest.mark.parametrize(
    "label",
    [
        "",
        "تا کنون",
        "بودجه 1402",
        "1401 و 1402",
        "1402/12/30",
        "1402/13/01",
        "سه ماهه",
        "۱۴۰۲ تجدید ارائه شده",
        "1402/22",
        "۳۲ مهر ۱۴۰۲",
        "منتهی به اسفند ۱۴۰۲",
    ],
)
def test_an_unclear_label_gives_nothing(label):
    assert parse_period(label) is None
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_periods.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'ledger.periods'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 3 3
```

**New file** `backend/ledger/__init__.py`

```python
```

**New file** `backend/ledger/periods.py`

```python
"""Read the period of a figure as real dates, so that a quarter is never added to a year."""

from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Literal

from rag_core.zero_norm import is_jalali_leap_year, is_valid_jalali_date, jalali_to_iso_date, to_ascii_digits

MONTHS = ("فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند")
COUNTS = {
    "یک": 1,
    "دو": 2,
    "سه": 3,
    "چهار": 4,
    "پنج": 5,
    "شش": 6,
    "هفت": 7,
    "هشت": 8,
    "نه": 9,
    "ده": 10,
    "یازده": 11,
    "دوازده": 12,
}
ORDINALS = {"اول": 1, "نخست": 1, "دوم": 2, "سوم": 3, "چهارم": 4}
SEASONS = {"بهار": 1, "تابستان": 2, "پاییز": 3, "پائیز": 3, "زمستان": 4}
_DATE = re.compile(r"(?<!\d)((?:1[34]|20)\d{2})[/\-.](\d{1,2})[/\-.](\d{1,2})(?!\d)")
_YEAR = re.compile(r"(?<!\d)((?:1[34]|20)\d{2})(?!\d)")
_SPAN = re.compile(rf"(?<!\w)(\d{{1,2}}|{'|'.join(COUNTS)}) ?ماهه(?: (اول|نخست|دوم|سوم|چهارم))?(?!\w)")
_QUARTER = re.compile(r"(?<!\w)(?:q([1-4])|(?:فصل|سه ماهه) (اول|نخست|دوم|سوم|چهارم|[1-4]))(?!\w)")
_ORDINAL = "|".join(ORDINALS)
YEAR = r"(?:1[34]|20)\d{2}"
SAID = r"(?:سال|دوره)(?: مالی)? "
_MONTH = rf"(?:{'|'.join(MONTHS)})(?: ?ماه)?"
# A part of a year in words: "شش ماهه اول", "بهار", "مهر ماه".
PART_OF_YEAR = (
    rf"(?:(?:\d{{1,2}}|{'|'.join(COUNTS)}) ?ماهه(?: (?:{_ORDINAL}))?|(?:فصل|سه ماهه|نیمه|نیم سال) (?:{_ORDINAL})"
    rf"|{'|'.join(SEASONS)}|{_MONTH}|q[1-4])"
)
# Everything that may stand before the year in the name of a period.
BEFORE_YEAR = (
    rf"(?:{SAID})?(?:{PART_OF_YEAR} )?(?:{SAID})?(?:{YEAR} (?=منتهی به ))?(?:منتهی به )?(?:(?:\d{{1,2}} )?{_MONTH} )?"
)
_NAMED_DAY = re.compile(
    rf"(?<!\d)(\d{{1,2}})[\s\u200c]*({'|'.join(MONTHS)})(?:[\s\u200c]*ماه)?[\s\u200c]*({YEAR})(?!\d)"
)
_DAY_FIRST = re.compile(rf"(?<!\d)(\d{{1,2}})\s*[/\-.]\s*(\d{{1,2}})\s*[/\-.]\s*({YEAR})(?!\d)")
_YEAR_MONTH = re.compile(rf"({YEAR})[/\-.](\d{{1,2}})")
_HALF = re.compile(r"(?<!\w)(?:نیمه|نیم سال|نیمسال) (اول|نخست|دوم)(?!\w)")


@dataclass(frozen=True, slots=True)
class FiscalPeriod:
    """`start` is None for a balance on one day. `months` is 0 for it."""

    kind: Literal["duration", "instant"]
    start: date | None
    end: date
    months: int


def _plain(text: str) -> str:
    cleaned = to_ascii_digits(text or "").lower().replace("ي", "ی").replace("ك", "ک")
    return re.sub(r"[\s\u200c_،()]+", " ", cleaned).strip()


def _month_end(year: int, month: int) -> date:
    if year >= 1900:
        following = date(year + month // 12, month % 12 + 1, 1)
        return following - timedelta(days=1)
    day = 31 if month <= 6 else 30 if month <= 11 else 30 if is_jalali_leap_year(year) else 29
    return date.fromisoformat(jalali_to_iso_date(year, month, day))


def _month_start(year: int, month: int) -> date:
    return date(year, month, 1) if year >= 1900 else date.fromisoformat(jalali_to_iso_date(year, month, 1))


def _back(year: int, month: int, months: int) -> tuple[int, int]:
    """The first month of a span of `months` that ends with this month."""
    index = year * 12 + (month - 1) - (months - 1)
    return index // 12, index % 12 + 1


def _span(end_year: int, end_month: int, months: int) -> FiscalPeriod:
    return FiscalPeriod(
        "duration", _month_start(*_back(end_year, end_month, months)), _month_end(end_year, end_month), months
    )


def dates_as_digits(text: str) -> str:
    """Write "۲۹ اسفند ۱۴۰۲", and 29/12/1402 that a PDF printed from right to left, as 1402/12/29."""
    text = to_ascii_digits(text).replace("ي", "ی").replace("ك", "ک")
    text = _NAMED_DAY.sub(lambda m: f"{m[3]}/{MONTHS.index(m[2]) + 1}/{m[1]}", text)
    return _DAY_FIRST.sub(r"\3/\2/\1", text)


def parse_period(text: str, *, year_end_month: int = 12) -> FiscalPeriod | None:
    """Return the dates that a period label names, or None when the label does not settle them.

    `year_end_month` is the last month of the company's financial year: 12 for Esfand, 6 for Shahrivar.
    """
    plain = dates_as_digits(_plain(text))
    years = set(_YEAR.findall(plain))
    if len(years) != 1:
        return None
    year = int(next(iter(years)))

    span = _SPAN.search(plain)
    months = int(span[1]) if span and span[1].isdigit() else COUNTS[span[1]] if span else 0
    if months > 12:
        return None

    full_date = _DATE.search(plain)
    if full_date:
        month, day = int(full_date[2]), int(full_date[3])
        if year < 1900 and not is_valid_jalali_date(year, month, day):
            return None
        try:
            end = date(year, month, day) if year >= 1900 else date.fromisoformat(jalali_to_iso_date(year, month, day))
        except ValueError:
            return None
        if not months and re.search(r"سال.*منتهی به|year ended", plain):
            months = 12
        if months and year < 1900 and (month, day) == (12, 29):
            # In a leap year Esfand has one day more, and many reports still write 29.
            end = _month_end(year, 12)
        if not months:
            return FiscalPeriod("instant", None, end, 0)
        return FiscalPeriod("duration", _month_start(*_back(year, month, months)), end, months)

    words = plain.replace("ماه ", " ").split()
    month = next((i for i, name in enumerate(MONTHS, start=1) if name in words), 0)
    if "منتهی به" in plain and month:
        months = months or (12 if "سال" in words else 0)
        return _span(year, month, months) if months else None
    year_month = _YEAR_MONTH.fullmatch(plain)
    if year_month:
        return _span(year, int(year_month[2]), 1) if 1 <= int(year_month[2]) <= 12 else None

    def after_year_start(first: int, length: int) -> FiscalPeriod:
        index = year * 12 + (year_end_month - 1) - 12 + first + length - 1
        return _span(index // 12, index % 12 + 1, length)

    quarter = _QUARTER.search(plain)
    if quarter:
        word = quarter[1] or quarter[2]
        return after_year_start((int(word) if word.isdigit() else ORDINALS[word]) * 3 - 2, 3)
    half = _HALF.search(plain)
    if half:
        return after_year_start(ORDINALS[half[1]] * 6 - 5, 6)
    if span:
        first = (ORDINALS[span[2]] - 1) * months + 1 if span[2] else 1
        return after_year_start(first, months) if first + months <= 13 else None
    season = next((n for name, n in SEASONS.items() if name in words), 0)
    if season:
        return _span(year, season * 3, 3)
    if month:
        return _span(year, month, 1)
    rest = re.sub(r"سال|مالی|دوره|منتهی به|fy|year|\d{4}|[\s:/\-–—]", "", plain)
    # Anything else in the label, such as "بودجه" or "تا کنون", means that it is not simply the year.
    return after_year_start(1, 12) if not rest else None
```

**Change** `backend/pyproject.toml`

```diff
diff --git a/backend/pyproject.toml b/backend/pyproject.toml
index 76a5123f3..436913dfb 100644
--- a/backend/pyproject.toml
+++ b/backend/pyproject.toml
@@ -64,6 +64,8 @@ testpaths = [
     "job_packs",
     "persian_writing",
     "worker",
+    "ledger",
+    "document_register",
     "tests",
 ]
 addopts = "-v --tb=short -ra --strict-markers --import-mode=importlib"
```

**Change** `backend/rag_core/zero_norm.py`

```diff
diff --git a/backend/rag_core/zero_norm.py b/backend/rag_core/zero_norm.py
index 60cfb313e..75a6ea6be 100644
--- a/backend/rag_core/zero_norm.py
+++ b/backend/rag_core/zero_norm.py
@@ -7,6 +7,7 @@ Persian/Arabic/ASCII digit equivalences, and LaTeX/Unicode math aliases are gene
 from __future__ import annotations
 
 import re
+from datetime import date
 
 _PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
 _ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"
@@ -174,8 +175,6 @@ def _jalali_to_iso_unchecked(jy: int, jm: int = 1, jd: int = 1) -> str:
 
 def is_jalali_leap_year(jy: int) -> bool:
     """Determine whether a Jalali year has 366 days (Esfand has 30 days) using the Borkowski epoch."""
-    from datetime import date
-
     d0 = date.fromisoformat(_jalali_to_iso_unchecked(jy, 1, 1))
     d1 = date.fromisoformat(_jalali_to_iso_unchecked(jy + 1, 1, 1))
     return (d1 - d0).days == 366
@@ -199,6 +198,18 @@ def jalali_to_iso_date(jy: int, jm: int = 1, jd: int = 1) -> str:
     return _jalali_to_iso_unchecked(jy, jm, jd)
 
 
+def to_jalali(day: date) -> tuple[int, int, int]:
+    """Convert a Gregorian date to Jalali year, month and day."""
+    year = day.year - 621
+    start = date.fromisoformat(jalali_to_iso_date(year))
+    if start > day:
+        year -= 1
+        start = date.fromisoformat(jalali_to_iso_date(year))
+    passed = (day - start).days
+    month = passed // 31 + 1 if passed < 186 else (passed - 186) // 30 + 7
+    return year, month, passed - (month - 1) * 31 + 1 if passed < 186 else (passed - 186) % 30 + 1
+
+
 def tokenize_zero_norm(text: str, *, include_math: bool = True) -> list[str]:
     """Tokenize verbatim text preserving Persian/Arabic script, ZWNJ, digits, and optional LaTeX/math symbols."""
     if not text:
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_periods.py -q)
```

Expected: PASS, `31 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 3
python3 docs/superpowers/plans/plan_step.py commit 2 3
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ledger): turn a period in words into its first and last day`

### Task 4: One key for the wordings of one figure

**Why.** «درآمد عملیاتی», «درآمدهای عملیاتی» and «درآمد حاصل از فروش» are one figure. Today only the first is counted. Published tests show that models link wordings to a taxonomy poorly, so the list is written by hand and an unknown wording stays alone under `own:<wording>`.

**Files**
- Create: `backend/ledger/concepts.py`
- Create (test): `backend/ledger/tests/test_concepts.py`

**Interfaces**
- Uses `rag_core.zero_norm`: `def to_ascii_digits(text: str) -> str`
- Makes `ledger.concepts`: `class Concept: key: str; label: str; kind: Literal['flow', 'balance']; names: tuple[str, ...]`
- Makes `ledger.concepts`: `CONCEPTS: tuple[Concept, ...] = (Concept('revenue', 'درآمد عملیاتی', 'flow', ('درآمد عملیاتی', 'درآمدهای عملی…`
- Makes `ledger.concepts`: `def name_key(text: str) -> str` — The form in which two wordings are compared. It is never stored in place of the document's own words.
- Makes `ledger.concepts`: `BY_KEY = {concept.key: concept for concept in CONCEPTS}`
- Makes `ledger.concepts`: `def concept_key(metric: str, aliases: dict[str, str] | None=None) -> str` — Return the concept of a wording, or `own:<wording>`, which is only ever equal to the same wording.

**Easy to get wrong**
- «سود عملیاتی» and «سود خالص» are different figures. Never match on a shared word.
- `name_key` is for comparing. The document's own words are stored unchanged.
- «گزارش فروش ۱۴۰۱» and «گزارش فروش ۱۴۰۲» name one figure. With two keys nobody could calculate its growth.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 4 1
```

**New file** `backend/ledger/tests/test_concepts.py`

```python
from ledger.concepts import _BY_NAME, CONCEPTS, concept_key


def test_operating_profit_is_not_net_profit():
    assert concept_key("سود (زیان) عملیاتی") == "operating_profit" != concept_key("سود خالص")


def test_two_wordings_of_one_figure_meet():
    assert concept_key("درآمدهای عملیاتی") == concept_key("درآمد حاصل از فروش") == "revenue"
    assert concept_key("درآمد مالی") == "financial_income"
    assert concept_key("سود (زیان) خالص") == "net_profit"
    assert concept_key("جمع دارائی‌ها") == "total_assets"
    assert concept_key("فروش صادراتی") == "own:فروش صادراتی"
    # The titles of two yearly reports name one figure, or no growth could be calculated.
    assert concept_key("گزارش فروش سال ۱۴۰۲") == concept_key("گزارش فروش ۱۴۰۱") == concept_key("فروش") == "own:فروش"
    assert concept_key("گزارش فروش", {"فروش": "revenue"}) == "revenue"
    assert len(_BY_NAME) == sum(len(c.names) for c in CONCEPTS)
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_concepts.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'ledger.concepts'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 4 3
```

**New file** `backend/ledger/concepts.py`

```python
"""The names of financial figures: which wordings mean the same thing, and how such a figure may be added."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal

from rag_core.zero_norm import to_ascii_digits


@dataclass(frozen=True, slots=True)
class Concept:
    key: str
    label: str
    kind: Literal["flow", "balance"]
    names: tuple[str, ...]


CONCEPTS: tuple[Concept, ...] = (
    Concept(
        "revenue",
        "درآمد عملیاتی",
        "flow",
        (
            "درآمد عملیاتی",
            "درآمدهای عملیاتی",
            "درآمد حاصل از فروش",
            "فروش خالص",
            "درآمد عملیاتی خالص",
            "operating revenue",
            "net sales",
        ),
    ),
    Concept(
        "cost_of_revenue",
        "بهای تمام‌شده درآمد",
        "flow",
        (
            "بهای تمام شده درآمد",
            "بهای تمام شده درآمد عملیاتی",
            "بهای تمام شده درآمدهای عملیاتی",
            "بهای تمام شده کالای فروش رفته",
            "بهای تمام شده فروش",
            "cost of sales",
        ),
    ),
    Concept("gross_profit", "سود ناخالص", "flow", ("سود ناخالص", "سود زیان ناخالص", "gross profit")),
    Concept(
        "operating_profit",
        "سود عملیاتی",
        "flow",
        ("سود عملیاتی", "سود زیان عملیاتی", "operating profit", "operating income"),
    ),
    Concept("financial_income", "درآمد مالی", "flow", ("درآمد مالی", "درآمدهای مالی", "سود سپرده بانکی")),
    Concept(
        "net_profit", "سود خالص", "flow", ("سود خالص", "سود زیان خالص", "سود خالص دوره", "net profit", "net income")
    ),
    Concept(
        "current_assets",
        "دارایی‌های جاری",
        "balance",
        ("جمع دارایی های جاری", "دارایی های جاری", "دارایی جاری", "total current assets"),
    ),
    Concept(
        "total_assets", "جمع دارایی‌ها", "balance", ("جمع دارایی ها", "جمع کل دارایی ها", "کل دارایی ها", "total assets")
    ),
    Concept(
        "current_liabilities",
        "بدهی‌های جاری",
        "balance",
        ("جمع بدهی های جاری", "بدهی های جاری", "بدهی جاری", "total current liabilities"),
    ),
    Concept(
        "total_liabilities",
        "جمع بدهی‌ها",
        "balance",
        ("جمع بدهی ها", "جمع کل بدهی ها", "کل بدهی ها", "total liabilities"),
    ),
    Concept(
        "total_equity",
        "جمع حقوق مالکانه",
        "balance",
        ("جمع حقوق مالکانه", "حقوق مالکانه", "جمع حقوق صاحبان سهام", "حقوق صاحبان سهام", "total equity"),
    ),
)


def name_key(text: str) -> str:
    """The form in which two wordings are compared. It is never stored in place of the document's own words."""
    plain = to_ascii_digits(text or "").lower().replace("ي", "ی").replace("ك", "ک").replace("ة", "ه").replace("أ", "ا")
    plain = re.sub(r"[\u064b-\u0652\u0640]", "", plain).replace("ئ", "ی")
    return re.sub(r"[^\w]+", " ", plain.replace("\u200c", " ")).strip()


_BY_NAME = {name_key(name): concept for concept in CONCEPTS for name in concept.names}
BY_KEY = {concept.key: concept for concept in CONCEPTS}
_TITLE_WORD = re.compile(r"^(?:گزارش|جدول|آمار|خلاصه) (?!\d)")
_TITLE_YEAR = re.compile(r"(?: (?:سال|دوره)(?: مالی)?)? (?:1[34]|20)\d{2}$")


def concept_key(metric: str, aliases: dict[str, str] | None = None) -> str:
    """Return the concept of a wording, or `own:<wording>`, which is only ever equal to the same wording."""
    name = name_key(metric)
    # The title of a report often serves as the name of its figure: "گزارش فروش سال ۱۴۰۲".
    name = _TITLE_YEAR.sub("", _TITLE_WORD.sub("", name)) or name
    if aliases and name in aliases:
        return aliases[name]
    found = _BY_NAME.get(name)
    return found.key if found else f"own:{name}"[:200]
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_concepts.py -q)
```

Expected: PASS, `2 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 4
python3 docs/superpowers/plans/plan_step.py commit 2 4
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ledger): give the wordings of one figure one key`

### Task 5: Check every printed total

**Why.** A table tells whether it was read correctly: its rows must add up to its total. This check needs no model.

**Files**
- Create (test): `backend/ledger/tests/test_tie_out.py`
- Create: `backend/ledger/tie_out.py`

**Interfaces**
- Makes `ledger.tie_out`: `State = Literal['tied', 'mismatch', 'unchecked']`
- Makes `ledger.tie_out`: `def tie_out(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> list[State]` — Return one state for each row of a column, in the units that the table prints.
- Makes `ledger.tie_out`: `def closing_total(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> int | None` — The row whose figure stands for the whole column: the only total, or the one that adds up every detail row.

**Easy to get wrong**
- Keep running sums. Adding all rows again at each total took minutes on a long list.
- Allow only the rounding that the number of rows explains.
- A total right below another total may add up anything. Without a match it is `unchecked`, not `mismatch`.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 5 1
```

**New file** `backend/ledger/tests/test_tie_out.py`

```python
from decimal import Decimal

from ledger.tie_out import tie_out


def test_a_total_confirms_or_contradicts_its_rows():
    v = [Decimal(100), Decimal(200), Decimal(300), Decimal(700), Decimal(1000)]
    assert tie_out(v, [0, 0, 1, 0, 1]) == ["tied"] * 5
    assert tie_out([Decimal(100), Decimal(200), Decimal(310)], [0, 0, 1]) == ["mismatch"] * 3
    assert tie_out([Decimal("33.3"), Decimal("33.3"), Decimal("33.3"), Decimal("100.0")], [0, 0, 0, 1]) == ["tied"] * 4
    assert tie_out([Decimal(1), Decimal(2)], [0, 0]) == ["unchecked"] * 2
    assert tie_out([Decimal(600), Decimal(-250), Decimal(350)], [0, 0, 1]) == ["tied"] * 3
    assert tie_out([Decimal(1), None, Decimal(2), Decimal(3)], [0, 0, 0, 1]) == ["tied", "unchecked", "tied", "tied"]


def test_the_last_total_of_a_balance_sheet():
    # current assets, their total, other assets, their total, all assets | debt, its total | capital, its total | both
    figures = [60, 40, 100, 50, 50, 150, 70, 20, 90, 60, 60, 150]
    totals = [0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1]
    assert tie_out([Decimal(f) for f in figures], totals) == ["tied"] * 12
    figures[-1] = 160
    # A total below another total may add up anything, so it is left open and contradicts nobody.
    assert tie_out([Decimal(f) for f in figures], totals) == ["tied"] * 11 + ["unchecked"]
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_tie_out.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'ledger.tie_out'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 5 3
```

**New file** `backend/ledger/tie_out.py`

```python
"""Check the total rows of a table against the rows above them."""

from __future__ import annotations

from collections.abc import Sequence
from decimal import Decimal
from typing import Literal

State = Literal["tied", "mismatch", "unchecked"]

# How many earlier totals one total may add up. A grand total of more groups is found through its detail rows.
_NEAR = 40


def tie_out(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> list[State]:
    """Return one state for each row of a column, in the units that the table prints.

    A total may close the rows since the last total, the nearest totals before it, or all detail rows. Each printed
    figure may be rounded by half a unit, so the allowed gap grows with the number of rows.
    """
    states: list[State] = ["unchecked"] * len(values)
    block: list[int] = []
    # Totals that no later total has added up yet.
    open_totals: list[int] = []
    details: list[int] = []
    # Kept as a running sum, because adding every detail row again at each total takes minutes in a long list.
    whole, whole_places = Decimal(0), 0
    for row, value in enumerate(values):
        if value is None:
            continue
        if not is_total[row]:
            block.append(row)
            details.append(row)
            whole, whole_places = whole + value, max(whole_places, _places(value))
            continue
        added = _rows_near(values, value, block, open_totals)
        if not added and details and abs(whole - value) <= _slack(len(details), whole_places, value):
            added = details
        if added:
            for r in (*added, row):
                states[r] = "tied"
            consumed = set(added)
            while open_totals and (added is details or open_totals[-1] in consumed):
                open_totals.pop()
        elif block:
            for r in (*block, row):
                states[r] = "mismatch" if states[r] == "unchecked" else states[r]
        # A total right below another total may add up anything, so without a match it proves nothing.
        open_totals.append(row)
        block = []
    return states


def _rows_near(values: Sequence[Decimal | None], total: Decimal, block: list[int], open_totals: list[int]) -> list[int]:
    """The rows since the last total, with as many of the open totals before them as the total needs."""
    whole = sum((values[r] for r in block), Decimal(0))
    places = max((_places(values[r]) for r in block), default=0)
    for taken in range(min(len(open_totals), _NEAR) + 1):
        if taken:
            row = open_totals[-taken]
            whole, places = whole + values[row], max(places, _places(values[row]))
        count = taken + len(block)
        if count >= (1 if block else 2) and abs(whole - total) <= _slack(count, places, total):
            return [*open_totals[len(open_totals) - taken :], *block]
    return []


def closing_total(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> int | None:
    """The row whose figure stands for the whole column: the only total, or the one that adds up every detail row."""
    totals = [r for r, value in enumerate(values) if is_total[r] and value is not None]
    details = [value for r, value in enumerate(values) if not is_total[r] and value is not None]
    if len(totals) == 1:
        return totals[0]
    whole = sum(details, Decimal(0))
    places = max(map(_places, details), default=0)
    return next(
        (r for r in reversed(totals) if abs(whole - values[r]) <= _slack(len(details), places, values[r])), None
    )


def _places(value: Decimal) -> int:
    return -value.as_tuple().exponent


def _slack(count: int, places: int, total: Decimal) -> Decimal:
    return Decimal(count + 1) / 2 * Decimal(1).scaleb(-max(0, places, _places(total)))
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_tie_out.py -q)
```

Expected: PASS, `2 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 5
python3 docs/superpowers/plans/plan_step.py commit 2 5
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ledger): check a printed total against its rows`

### Task 6: Read total rows, and report unread cells

**Why.** Total rows were thrown away, so nothing could be compared. Cells such as `1.250.000` or `۱۲/۵` disappeared without a word.

**Files**
- Change: `backend/ingestion/table_facts.py`
- Create (test): `backend/ingestion/tests/test_read_table.py`
- Change (test): `backend/ingestion/tests/test_table_facts.py`
- Change: `backend/rag_core/binary_parser.py`

**Interfaces**
- Uses `ledger.periods`: `BEFORE_YEAR = f'(?:{SAID})?(?:{PART_OF_YEAR} )?(?:{SAID})?(?:{YEAR} (?=منتهی به ))?(?:منتهی به )?(?:(?:\\d{{1…`
- Uses `ledger.periods`: `PART_OF_YEAR = f"(?:(?:\\d{{1,2}}|{'|'.join(COUNTS)}) ?ماهه(?: (?:{_ORDINAL}))?|(?:فصل|سه ماهه|نیمه|نیم سال) …`
- Uses `ledger.periods`: `YEAR = '(?:1[34]|20)\\d{2}'`
- Uses `ledger.tie_out`: `State = Literal['tied', 'mismatch', 'unchecked']`
- Uses `ledger.tie_out`: `def closing_total(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> int | None`
- Uses `ledger.tie_out`: `def tie_out(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> list[State]`
- Uses `rag_core.fact_math`: `def is_identifier_column(header: str) -> bool`
- Uses `rag_core.fact_math`: `def is_reference_range_column(header: str) -> bool`
- Uses `rag_core.fact_math`: `def is_summary_row_label(label: str) -> bool`
- Uses `rag_core.fact_math`: `def is_unit_column(header: str) -> bool`
- Uses `rag_core.fact_math`: `def parse_financial_cell(raw: object, *, table_scale: Decimal=Decimal('1'), default_currency: str='') -> tuple[Decimal | None, Decimal, str, str]`
- Changes `ingestion.table_facts`: `class TableFact: column: str; metric: str; entity: str; period: str; stated_period: str; value: Decimal; scale: Decimal; unit: str; currency: str; raw_value: str; row: int; role: Literal['detail', 'subtotal', 'total']; cell: str; tie: State`
- Makes `ingestion.table_facts`: `class TableReading: facts: list[TableFact]; unread: list[str]`
- Makes `ingestion.table_facts`: `def read_table(table: ParsedTable, *, fallback_period: str) -> TableReading` — Read every row, the totals too, and check each total against the rows above it.

**Easy to get wrong**
- A dash means "no amount". It is not an unread cell.
- The money scale of a table never applies to percentages and counts.
- `stated_period` holds all the words that name the period ("6 ماهه منتهی به 31 شهریور 1403"). With the year alone, six months would count as a year, and the words left over would become the name of the figure.
- "برندی ۱۴۰۲" ends with the letters of the month «دی». A month counts only as a whole word.
- One column named «بهمن» may be a product. Two month names in one header are months.
- Review focus: a total row, counted together with the rows that it adds up. The test `test_every_total_of_a_balance_sheet_is_checked` holds it.
- Review focus: a cell such as `1.250.000` that cannot be read. The test `test_an_unread_cell_is_reported_and_a_dash_is_not` holds it.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 6 1
```

**New file** `backend/ingestion/tests/test_read_table.py`

```python
from decimal import Decimal

from ingestion.table_facts import read_table
from rag_core.binary_parser import _parse_xlsx
from rag_core.binary_parser import extract_smart_table_from_matrix as table_of
from tests.workbook import workbook


def sheet(*rows):
    return _parse_xlsx(workbook({"ترازنامه": list(rows)})).tables


def test_every_total_of_a_balance_sheet_is_checked():
    [t] = sheet(
        ["شرکت آلفا"],
        ["(ارقام به میلیون ریال)"],
        [],
        ["شرح", "1402", "1401"],
        ["نقد", "100", "80"],
        ["جمع دارایی‌ها", "100", "80"],
        [],
        ["بدهی‌ها"],
        ["وام", "60", "50"],
        ["بدهی دیگر", "10", "؟"],
        ["جمع بدهی‌ها", "70", "50"],
    )
    assert t.scale_factor == 1e6 and t.currency_hint == "IRR"
    r = read_table(t, fallback_period="")
    got = {(f.metric, f.period): (f.value, f.tie, f.cell, f.role) for f in r.facts}
    assert got["جمع بدهی‌ها", "1402"] == (70, "tied", "B11", "total") and got["وام", "1402"][1] == "tied"
    assert got["نقد", "1401"][2] == "C5"
    assert r.unread == ["C10"]


def test_a_total_is_kept_and_named_as_one():
    t = table_of([["شعبه", "فروش"], ["تهران", "10"], ["شیراز", "20"], ["جمع", "30"]], sheet_name="s")
    f = read_table(t, fallback_period="1402").facts
    assert [(x.metric, x.entity, x.value, x.role, x.tie) for x in f] == [
        ("فروش", "تهران", 10, "detail", "tied"),
        ("فروش", "شیراز", 20, "detail", "tied"),
        ("فروش", "", 30, "total", "tied"),
    ]


def test_a_list_of_years_and_amounts():
    t = table_of([["سال", "فروش (میلیون ریال)"], ["1401", "400"], ["1402", "500"]], sheet_name="فروش")
    f = read_table(t, fallback_period="").facts
    assert [(x.metric, x.entity, x.period, x.normalized) for x in f] == [
        ("فروش (میلیون ریال)", "", "1401", Decimal(400000000)),
        ("فروش (میلیون ریال)", "", "1402", Decimal(500000000)),
    ]


def test_the_end_of_a_year_is_a_period_and_not_a_figure():
    t = table_of([["شرح", "پایان ۱۴۰۲", "ابتدای ۱۴۰۲"], ["موجودی کالا", "5", "3"]], sheet_name="ترازنامه")
    assert [(x.metric, x.entity, x.period) for x in read_table(t, fallback_period="").facts] == [
        ("موجودی کالا", "موجودی کالا", "1402"),
        # The start of 1402 is the end of 1401, so this column keeps a name of its own.
        ("ابتدای", "موجودی کالا", "1402"),
    ]


def test_an_unread_cell_is_reported_and_a_dash_is_not():
    t = table_of([["شرح", "1402"], ["الف", "-"], ["ب", "5"], ["پ", "۱۲/۵"]], sheet_name="s")
    assert read_table(t, fallback_period="").unread == ["1402 / 3"]


def test_subtotals_of_a_list():
    t = table_of(
        [
            ["شعبه", "فروش"],
            ["الف", "10"],
            ["ب", "20"],
            ["جمع", "30"],
            ["پ", "5"],
            ["ت", "5"],
            ["جمع", "10"],
            ["جمع کل", "40"],
        ],
        sheet_name="s",
    )
    assert [(x.role, x.tie) for x in read_table(t, fallback_period="1402").facts if x.role != "detail"] == [
        ("subtotal", "tied"),
        ("subtotal", "tied"),
        ("total", "tied"),
    ]
```

**Change** `backend/ingestion/tests/test_table_facts.py`

```diff
diff --git a/backend/ingestion/tests/test_table_facts.py b/backend/ingestion/tests/test_table_facts.py
index 2f39fe86b..ef0d3d883 100644
--- a/backend/ingestion/tests/test_table_facts.py
+++ b/backend/ingestion/tests/test_table_facts.py
@@ -6,14 +6,14 @@ from decimal import Decimal
 
 import pytest
 
-from ingestion.table_facts import table_row_facts
+from ingestion.table_facts import read_table
 from rag_core.binary_parser import extract_smart_table_from_matrix
 from rag_core.fact_math import extract_prose_facts
 
 
 def _facts(matrix: list[list[str]], *context: str, fallback: str = ""):
     table = extract_smart_table_from_matrix(matrix, sheet_name="t", context_lines=list(context))
-    return [f for row in table.rows for f in table_row_facts(table, row, fallback_period=fallback)]
+    return [f for f in read_table(table, fallback_period=fallback).facts if f.role == "detail"]
 
 
 @pytest.mark.parametrize("years", [("سال ۱۴۰۲", "سال ۱۴۰۳"), ("۱۴۰۲", "۱۴۰۳"), ("1402", "1403")])
@@ -34,6 +34,55 @@ def test_balance_sheet_date_columns():
     assert [f.period for f in facts] == ["1402/12/29", "1403/12/30"]
 
 
+@pytest.mark.parametrize(
+    "header,stated",
+    [
+        ("سال مالی منتهی به ۲۹ اسفند ۱۴۰۲", "سال مالی منتهی به 29 اسفند 1402"),
+        ("سال مالي منتهي به 1402/12/29", "سال مالی منتهی به 1402/12/29"),
+        ("۶ ماهه منتهی به ۳۱ شهریور ۱۴۰۲ (حسابرسی نشده)", "6 ماهه منتهی به 31 شهریور 1402"),
+        ("شش‌ماهه اول ۱۴۰۲", "شش ماهه اول 1402"),
+        ("تلفیقی - سه ماهه دوم ۱۴۰۲", "سه ماهه دوم 1402"),
+        ("۲۹ اسفند ۱۴۰۲", "29 اسفند 1402"),
+        ("29/12/1402", "29/12/1402"),
+        ("فروردین ۱۴۰۲", "فروردین 1402"),
+        ("1402/06", "1402/06"),
+    ],
+)
+def test_words_that_say_the_period_are_not_the_figure(header, stated):
+    [fact] = _facts([["شرح", header], ["درآمد عملیاتی", "10"]])
+    assert (fact.metric, fact.stated_period) == ("درآمد عملیاتی", stated)
+
+
+def test_a_header_with_two_years_settles_no_period():
+    [fact] = _facts([["شرح", "سال مالی ۱۴۰۲-۱۴۰۳"], ["درآمد عملیاتی", "10"]])
+    assert (fact.metric, fact.stated_period) == ("درآمد عملیاتی", "سال مالی 1402-1403")
+
+
+def test_the_end_of_a_word_is_not_a_month():
+    [fact] = _facts([["شعبه", "فروش نقدی ۱۴۰۲"], ["تهران", "10"]])
+    assert (fact.metric, fact.stated_period) == ("فروش نقدی", "1402")
+
+
+def test_month_columns_without_a_year():
+    facts = _facts([["فروش شعب"], ["شعبه", "فروردین", "اردیبهشت"], ["تهران", "10", "12"]], fallback="1402")
+    assert [(f.metric, f.stated_period, f.period) for f in facts] == [
+        ("فروش شعب", "فروردین", "فروردین 1402"),
+        ("فروش شعب", "اردیبهشت", "اردیبهشت 1402"),
+    ]
+    # One such column alone may be a name.
+    [fact] = _facts([["قطعه", "بهمن"], ["درب", "10"]])
+    assert fact.metric == "بهمن" and fact.stated_period == ""
+
+
+@pytest.mark.parametrize("second", ["سال مالی منتهی به", ""])
+def test_a_header_whose_second_row_holds_the_dates(second):
+    rows = [["شرح", "سال مالی منتهی به", second], ["", "1402/12/29", "1401/12/29"], ["فروش", "10", "12"]]
+    assert [(f.metric, f.stated_period) for f in _facts(rows)] == [
+        ("فروش", "سال مالی منتهی به 1402/12/29"),
+        ("فروش", "سال مالی منتهی به 1401/12/29"),
+    ]
+
+
 def test_grouped_year_columns_keep_the_group_as_metric():
     facts = _facts([["شعبه", "فروش", ""], ["", "۱۴۰۲", "۱۴۰۳"], ["تهران", "10", "12"]])
     assert [(f.metric, f.entity, f.period) for f in facts] == [("فروش", "تهران", "1402"), ("فروش", "تهران", "1403")]
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion/tests/test_read_table.py ingestion/tests/test_table_facts.py -q)
```

Expected: FAIL, `2 errors`. The first reason is `ImportError: cannot import name 'read_table' from 'ingestion.table_facts'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 6 3
```

**Change** `backend/ingestion/table_facts.py`

```diff
diff --git a/backend/ingestion/table_facts.py b/backend/ingestion/table_facts.py
index 05f98cdcd..bd6b69b23 100644
--- a/backend/ingestion/table_facts.py
+++ b/backend/ingestion/table_facts.py
@@ -3,10 +3,13 @@
 from __future__ import annotations
 
 import re
-from dataclasses import dataclass
+from collections import defaultdict
+from dataclasses import dataclass, replace
 from decimal import Decimal
-from typing import Any
+from typing import Any, Literal
 
+from ledger.periods import BEFORE_YEAR, PART_OF_YEAR, YEAR
+from ledger.tie_out import State, closing_total, tie_out
 from rag_core.binary_parser import ParsedTable
 from rag_core.fact_math import (
     is_identifier_column,
@@ -23,10 +26,14 @@ _PERIOD_HEADER_RE = re.compile(
     r"(?:^|[\s_\-/])(period|year|date|month|quarter|fy|سال|دوره|تاریخ|ماه|فصل|سررسید)(?:$|[\s_\-/])",
     re.IGNORECASE,
 )
+# Between the words of a header stand spaces, dashes and the joins of two header rows.
+_GAP = r"(?:[\s\u200c:_\-–—]*)"
 _HEADER_YEAR_RE = re.compile(
-    r"(?:(?:سال|دوره)(?:\s+مالی)?|منتهی\s+به|year|fy)?\s*(?<!\d)((?:1[34]\d{2}|20\d{2})(?:[/\-]\d{1,2}){0,2})(?!\d)",
+    rf"(?:(?<!\w)(?:year|fy|{BEFORE_YEAR.replace(' ', _GAP)}){_GAP})?(?:(?<!\d)\d{{1,2}}[/.\-]\d{{1,2}}[/.\-])?"
+    rf"(?<!\d)({YEAR}(?:[/.\-]\d{{1,2}}){{0,2}})(?!\d)",
     re.IGNORECASE,
 )
+_HEADER_PART_RE = re.compile(PART_OF_YEAR.replace(" ", _GAP), re.IGNORECASE)
 _YEAR_RE = re.compile(r"(?<!\d)(?:1[34]\d{2}|20\d{2})(?!\d)")
 _COUNT_OR_RATIO_RE = re.compile(
     r"%|٪|(?<![\w\u200c])(?:درصد|نرخ|نسبت|تعداد|نفر|عدد|روز|ساعت|امتیاز|رتبه|"
@@ -35,9 +42,18 @@ _COUNT_OR_RATIO_RE = re.compile(
 )
 # Under these headers each row is a measure ("فروش"); under any other header it is a thing measured ("شعبه تهران").
 _MEASURE_COLUMN_RE = re.compile(r"^(?:شرح|عنوان|قلم|اقلام|موضوع|پارامتر|آزمایش|شاخص|item|description|account|metric|test)\b", re.IGNORECASE)
+# Words beside a year that say how the figure was made, not which figure it is. "بودجه" is not one of them.
+_QUALIFIER_RE = re.compile(
+    r"تلفیقی|جداگانه|شرکت اصلی|گروه|واقعی|عملکرد|تجدید ارائه شده|حسابرسی (?:شده|نشده)|"
+    r"ارقام|مبالغ|مبلغ|پایان|در|به|هزار|میلیون|میلیارد|ریال|تومان|جدید|دلار|یورو|[\s\u200c()\[\]\-–—_/،:]"
+)
 _GENERATED_SHEET_NAME_RE = re.compile(r"^(?:PDF_Page|Table_|Slide_|HTML_|MD_|Text_|MarkdownTable|CSV|Sheet\s*\d)", re.IGNORECASE)
+# How a table writes that there is no amount.
+_BLANK_MARK = re.compile(r"[\s\-–—ـ.*]*|n/?a", re.IGNORECASE)
 _COUNT_UNITS = ("نفر", "عدد", "روز", "ساعت", "mg/dL", "mg", "mmol/L")
 _MONEY_UNITS: tuple[tuple[re.Pattern[str], str, str], ...] = (
+    # 10,000 current rials make one new rial, and both circulate during the change, so they are two currencies.
+    (re.compile(r"ریال\s+جدید"), "ریال جدید", "IRN"),
     (re.compile(r"ریال|\bIRR\b", re.IGNORECASE), "ریال", "IRR"),
     (re.compile(r"تومان|\bIRT\b", re.IGNORECASE), "تومان", "IRT"),
     (re.compile(r"دلار|\bUSD\b|\$", re.IGNORECASE), "دلار", "USD"),
@@ -51,11 +67,19 @@ class TableFact:
     metric: str
     entity: str
     period: str
+    # The period that the table itself gives; empty when `period` was borrowed from the document.
+    stated_period: str
     value: Decimal
     scale: Decimal
     unit: str
     currency: str
     raw_value: str
+    row: int = 0
+    # A subtotal of a list repeats rows that are counted already.
+    role: Literal["detail", "subtotal", "total"] = "detail"
+    # The address of the cell in the workbook, such as C14.
+    cell: str = ""
+    tie: State = "unchecked"
 
     @property
     def normalized(self) -> Decimal:
@@ -75,32 +99,101 @@ def _unit_and_currency(header: str, raw_value: object) -> tuple[str, str]:
     return "", ""
 
 
-def _split_header_year(header: str) -> tuple[str, str]:
+@dataclass(frozen=True, slots=True)
+class _Header:
+    metric: str
+    # The year or the date, and all the words that name the period: "شش ماهه منتهی به 1402/06/31".
+    year: str = ""
+    stated: str = ""
+
+
+def _read_header(header: str) -> _Header:
     """Split "فروش — ۱۴۰۲" into the metric and the period; the period is empty when the header names no year."""
-    ascii_header = to_ascii_digits(header)
-    match = _HEADER_YEAR_RE.search(ascii_header)
+    ascii_header = to_ascii_digits(header).replace("ي", "ی").replace("ك", "ک")
+    # A longer cell is a sentence, not a header.
+    match = _HEADER_YEAR_RE.search(ascii_header[:200])
     if match is None:
-        return header, ""
-    # Digits map one to one, so positions in the converted text are valid in the original.
+        return _Header(header)
+    # Digits and letters map one to one, so positions in the converted text are valid in the original.
     rest = (header[: match.start()] + " " + header[match.end() :]).strip(" —–-_/()،:")
-    return rest, match.group(1)
+    stated = " ".join(re.sub(r"[\u200c:_–—]|(?<!\d)-|-(?!\d)", " ", match.group(0)).split())
+    if two_years := re.match(rf"\s*[/\-–—]\s*{YEAR}(?!\d)", ascii_header[match.end() :]):
+        # Both years stay in the words, so that nothing later takes the figure for one of them.
+        return _Header("", match.group(1), stated + two_years[0].strip())
+    return _Header(rest if _QUALIFIER_RE.sub("", rest.replace("\u200c", " ")) else "", match.group(1), stated)
+
+
+def _read_headers(headers: list[str]) -> dict[str, _Header]:
+    read = {col: _read_header(col) for col in headers}
+    months = [col for col in headers if _HEADER_PART_RE.fullmatch(to_ascii_digits(col).strip())]
+    # One column named "بهمن" may be a name; two are the months of a year.
+    return read | {col: _Header("", stated=" ".join(col.split())) for col in months if len(months) > 1}
+
+
+@dataclass(frozen=True, slots=True)
+class TableReading:
+    facts: list[TableFact]
+    # Cells that hold something in a column of amounts and could not be read as a number.
+    unread: list[str]
+
+
+def _is_total_row(table: ParsedTable, row: dict[str, Any]) -> bool:
+    return any(is_summary_row_label(str(row.get(col) or "").strip()) for col in table.headers[:3])
+
+
+def read_table(table: ParsedTable, *, fallback_period: str) -> TableReading:
+    """Read every row, the totals too, and check each total against the rows above it."""
+    totals = [_is_total_row(table, row) for row in table.rows]
+    facts = [
+        replace(f, row=i, cell=getattr(row.get(f.column), "address", ""))
+        for i, row in enumerate(table.rows)
+        for f in _row_facts(table, row, fallback_period=fallback_period)
+    ]
+    by_column: dict[str, dict[int, Decimal]] = defaultdict(dict)
+    for fact in facts:
+        by_column[fact.column][fact.row] = fact.value
+    ties: dict[str, list[State]] = {}
+    closing: dict[str, int | None] = {}
+    for column, values in by_column.items():
+        in_order = [values.get(i) for i in range(len(table.rows))]
+        ties[column], closing[column] = tie_out(in_order, totals), closing_total(in_order, totals)
+
+    def role(fact: TableFact) -> Literal["detail", "subtotal", "total"]:
+        if not totals[fact.row]:
+            return "detail"
+        # In a statement every total has a name of its own, such as the total of current assets.
+        return "total" if fact.metric == fact.entity or closing[fact.column] == fact.row else "subtotal"
+
+    unread = [
+        getattr(cell, "address", "") or f"{column} / {i + 1}"
+        for column, values in by_column.items()
+        for i, row in enumerate(table.rows)
+        if i not in values and ((cell := row.get(column)) and not _BLANK_MARK.fullmatch(cell) or getattr(cell, "empty_formula", False))
+    ]
+    return TableReading(
+        [replace(f, tie=ties[f.column][f.row], role=role(f), entity="" if totals[f.row] else f.entity) for f in facts], unread
+    )
 
 
 def table_row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
-    """Return the numeric facts of one row; total rows give none, so sums never count twice."""
+    """The facts of one row without totals. The pipeline uses it until it writes the ledger."""
+    return [] if _is_total_row(table, row) else _row_facts(table, row, fallback_period=fallback_period)
+
+
+def _row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
     headers = table.headers
-    if any(is_summary_row_label(str(row.get(col) or "").strip()) for col in headers[:3]):
-        return []
 
-    header_years = {col: _split_header_year(col) for col in headers}
-    period_cols = {col for col in headers if _PERIOD_HEADER_RE.search(col) and not header_years[col][1]}
+    header_years = _read_headers(headers)
+    period_cols = {col for col in headers if _PERIOD_HEADER_RE.search(col) and not header_years[col].stated}
     row_period = " ".join(to_ascii_digits(v) for col in headers if col in period_cols and (v := str(row.get(col) or "").strip()))[:120]
 
     def is_label(col: str) -> bool:
         return not (is_identifier_column(col) or is_unit_column(col) or is_reference_range_column(col))
 
     candidates = [col for col in headers if col not in period_cols]
-    entity_col = next((col for col in candidates if is_label(col)), candidates[0] if candidates else "")
+    # A list of years and amounts names nothing in its rows, so its amounts belong to the company itself.
+    entity_col = next((col for col in candidates if is_label(col) and parse_financial_cell(row.get(col))[0] is None), "")
+    entity_col = entity_col or next((col for col in candidates if not is_label(col)), "")
     entity = str(row.get(entity_col) or "").strip()
 
     subject = table.title or ("" if _GENERATED_SHEET_NAME_RE.match(table.sheet_name) else table.sheet_name)
@@ -126,15 +219,22 @@ def table_row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period:
             unit = "" if unit == (table.unit_hint or table.scale_label) else unit
         if abs(value * scale) >= _LARGEST_STORED_VALUE:
             continue
-        metric, year = header_years[col]
-        if year and row_period and not _YEAR_RE.search(row_period):
-            period = f"{row_period} {year}"
+        header = header_years[col]
+        if header.year and row_period and not _YEAR_RE.search(row_period):
+            period = stated = f"{row_period} {header.year}"
+        elif header.stated and not header.year:
+            # "مهر" beside a column of years is the month of that year.
+            stated = f"{header.stated} {row_period}".strip()
+            period = stated if row_period else f"{stated} {fallback_period}".strip()
         else:
             # A column without a year beside year columns belongs to no known year.
-            period = year or row_period or ("" if any(y for _, y in header_years.values()) else fallback_period)
+            period, stated = header.year or row_period, header.stated or row_period
+        if not period and not any(h.year for h in header_years.values()):
+            period = fallback_period
         facts.append(
             TableFact(
-                column=col, metric=metric or unnamed_metric or col, entity=entity, period=period, value=value, scale=scale,
+                column=col, metric=header.metric or unnamed_metric or col, entity=entity, period=period,
+                stated_period=stated, value=value, scale=scale,
                 unit=unit, currency=currency, raw_value=str(raw),
             )
         )
```

**Change** `backend/rag_core/binary_parser.py`

```diff
diff --git a/backend/rag_core/binary_parser.py b/backend/rag_core/binary_parser.py
index 7df1309c1..0737ec49f 100644
--- a/backend/rag_core/binary_parser.py
+++ b/backend/rag_core/binary_parser.py
@@ -293,7 +293,11 @@ def extract_smart_table_from_matrix(
         r0_non_empty = sum(1 for c in first_row if c)
         r1_non_empty = sum(1 for c in second_row if c)
         r1_numeric = sum(1 for c in second_row if _is_numeric_cell(c))
-        r0_has_blanks = r0_non_empty < max_cols and r0_non_empty >= 1
+        # A merged cell that a file repeats in every column is as good as a blank, when dates stand below it.
+        r0_repeats = len({c for c in first_row if c}) < r0_non_empty and any(
+            _YEAR_HEADER_RE.fullmatch(to_ascii_digits(c)) for c in second_row
+        )
+        r0_has_blanks = r0_repeats or 1 <= r0_non_empty < max_cols
         # A blank header cell alone is not proof: the second row must also look like part of the header.
         r1_continues_header = (
             any(top and (not sub or sub == top) for top, sub in zip(first_row, second_row))
@@ -315,6 +319,7 @@ def extract_smart_table_from_matrix(
                     r"(?:13\d{2}|14\d{2}|20\d{2}|Q[1-4]|سه‌ماهه.*|دوره.*|سال.*|جمع|تغییر.*|%|شرح|ردیف)",
                     to_ascii_digits(c),
                 )
+                or _YEAR_HEADER_RE.fullmatch(to_ascii_digits(c))
                 or not _is_numeric_cell(c)
                 for c in second_row
                 if c
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion/tests/test_read_table.py ingestion/tests/test_table_facts.py -q)
```

Expected: PASS, `42 passed`

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion rag_core -q)
```

Expected: PASS, `224 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 6
python3 docs/superpowers/plans/plan_step.py commit 2 6
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ingestion): read total rows too, and report the cells that could not be read`

### Task 7: Whose report, for which period, on which basis

**Why.** Company, period and basis stand on the first page and not in the table. Published tests name confusion of group and parent company, and of periods, among the most frequent errors.

**Files**
- Create: `backend/document_register/__init__.py`
- Create: `backend/document_register/read_header.py`
- Create (test): `backend/document_register/tests/test_read_header.py`
- Change: `backend/ledger/periods.py`
- Change (test): `backend/ledger/tests/test_periods.py`

**Interfaces**
- Uses `ledger.concepts`: `def name_key(text: str) -> str`
- Uses `rag_core.zero_norm`: `def to_ascii_digits(text: str) -> str`
- Makes `document_register.read_header`: `class Header: company: str; basis: str; audited: bool | None; issued_on: date | None; period: FiscalPeriod | None; evidence: dict[str, str]`
- Makes `document_register.read_header`: `def basis_in(text: str) -> str` — `consolidated` or `separate` when the text names exactly one of them.
- Makes `document_register.read_header`: `def read_header(title: str, text: str) -> Header` — Only what the page says in fixed words is read. Everything else stays empty for a person to fill in.
- Makes `ledger.periods`: `LABEL = re.compile(f'(?<!\\w){BEFORE_YEAR}{YEAR}(?: \\d{{1,2}} \\d{{1,2}})?(?!\\w)')`
- Makes `ledger.periods`: `def plain_dates(text: str) -> str` — The text as `LABEL` expects it.
- Makes `ledger.periods`: `def parse_label(label: str, *, year_end_month: int=12) -> FiscalPeriod | None` — Read a match of `LABEL`.
- Makes `ledger.periods`: `def only_period_in(text: str) -> FiscalPeriod | None` — The period of a name such as «گزارش فروش خرداد ۱۴۰۳». Two periods in one name settle nothing.

**Easy to get wrong**
- When both «تلفیقی» and «جداگانه» stand on the page, the basis stays empty.
- Two periods in one file name settle nothing.
- Only fixed words are read. What is not certain stays empty for a person.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 7 1
```

**New file** `backend/document_register/tests/test_read_header.py`

```python
from datetime import date

from document_register.read_header import basis_in, read_header

PAGE = """شرکت سیمان آلفا (سهامی عام)
صورت‌های مالی تلفیقی
برای سال مالی منتهی به ۲۹ اسفند ۱۴۰۲
(حسابرسی شده)
تاریخ تأیید: ۱۴۰۳/۰۴/۱۰
"""


def test_the_first_page_of_a_report():
    header = read_header("گزارش", PAGE)
    assert (header.company, header.basis, header.audited) == ("سیمان آلفا", "consolidated", True)
    assert header.issued_on == date(2024, 6, 30)
    assert (header.period.start, header.period.end) == (date(2023, 3, 21), date(2024, 3, 19))
    assert header.evidence["period"] == "سال مالی منتهی به 29 اسفند 1402"


def test_a_half_year_report_and_a_date_from_right_to_left():
    header = read_header("", "ترازنامه\nدوره مالی شش ماهه منتهی به 31/06/1403\nحسابرسی نشده")
    assert header.period.months == 6 and header.audited is False and header.company == ""


def test_a_contract_has_no_report_header():
    assert read_header("قرارداد", "شرکت آلفا (سهامی خاص) و شرکت بتا (سهامی خاص)") == read_header("", "")


def test_both_bases_on_one_page_settle_nothing():
    assert basis_in("صورت‌های مالی تلفیقی و جداگانه") == ""


def test_a_sales_report_takes_its_period_from_its_name():
    header = read_header("فروش.md", "# گزارش فروش ماهانه شعب - خرداد ۱۴۰۳\n\nفروش پنج شعبه")
    assert (header.period.start, header.period.end) == (date(2024, 5, 21), date(2024, 6, 20))
    assert header.evidence == {"period": "گزارش فروش ماهانه شعب - خرداد ۱۴۰۳"} and header.company == ""
    assert read_header("گزارش فروش 1402.xlsx", "شعبه | فروش").period.end == date(2024, 3, 19)


def test_a_name_with_two_periods_or_one_day_settles_nothing():
    for name in ("گزارش مقایسه 1401 و 1402", "گزارش مورخ 1402/06/31", "قرارداد 1402"):
        assert read_header(name, "").period is None, name
```

**Change** `backend/ledger/tests/test_periods.py`

```diff
diff --git a/backend/ledger/tests/test_periods.py b/backend/ledger/tests/test_periods.py
index 126f5ae87..751bc3f16 100644
--- a/backend/ledger/tests/test_periods.py
+++ b/backend/ledger/tests/test_periods.py
@@ -2,7 +2,7 @@ from datetime import date
 
 import pytest
 
-from ledger.periods import parse_period
+from ledger.periods import only_period_in, parse_period
 from rag_core.zero_norm import jalali_to_iso_date
 
 
@@ -71,3 +71,10 @@ def test_one_day_and_other_financial_years():
 )
 def test_an_unclear_label_gives_nothing(label):
     assert parse_period(label) is None
+
+
+def test_a_period_inside_a_name():
+    assert only_period_in("گزارش فروش سه ماهه اول ۱۴۰۲ شعب").end == jalali(1402, 3, 31)
+    assert only_period_in("مانده در ۱۴۰۲/۰۶/۳۱").end == jalali(1402, 6, 31)
+    assert only_period_in("سود و زیان سال مالی منتهی به ۳۱ شهریور ۱۴۰۳ شرکت").start == jalali(1402, 7, 1)
+    assert only_period_in("مقایسه ۱۴۰۱ و ۱۴۰۲") is None and only_period_in("گزارش فروش") is None
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest document_register/tests/test_read_header.py ledger/tests/test_periods.py -q)
```

Expected: FAIL, `2 errors`. The first reason is `ModuleNotFoundError: No module named 'document_register.read_header'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 7 3
```

**New file** `backend/document_register/__init__.py`

```python
```

**New file** `backend/document_register/read_header.py`

```python
"""Read who a financial report belongs to, for which year, and on which basis, from the words on its first page."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import date

from ledger.periods import MONTHS, FiscalPeriod, only_period_in, parse_period
from rag_core.zero_norm import to_ascii_digits

_FIRST_PAGE = 4_000
_REPORT = re.compile(r"صورت\s*های\s*مالی|صورت\s+سود|ترازنامه|صورت\s+وضعیت\s+مالی|گزارش\s+(?:مالی|حسابرس)")
_ANY_REPORT = re.compile(r"گزارش|صورت|عملکرد|آمار|کارکرد|report|statement", re.IGNORECASE)
_COMPANY = re.compile(r"شرکت\s+([^\n()،:|]{2,80}?)\s*\((?:سهامی|با مسئولیت|تعاونی)[^)]*\)")
_CONSOLIDATED = re.compile(r"تلفیقی|consolidated", re.IGNORECASE)
_SEPARATE = re.compile(r"جداگانه|شرکت اصلی|separate", re.IGNORECASE)
_AUDITED = re.compile(r"حسابرسی\s+(شده|نشده)")
_DAY = r"\d{1,4}\s*(?:[/\-.]\s*\d{1,2}\s*[/\-.]\s*\d{1,4}|(?:" + "|".join(MONTHS) + r")(?:\s*ماه)?\s*\d{4})"
_YEAR_END = re.compile(rf"((?:سال مالی|دوره(?: مالی)?|(?:سه|شش|نه|\d{{1,2}}) ماهه)[^\n\d]{{0,25}}منتهی به\s*{_DAY})")
_ISSUED = re.compile(rf"(?:تاریخ\s+(?:انتشار|تایید|تأیید|تهیه|گزارش)|مورخ)\s*[:：]?\s*({_DAY})")


@dataclass(frozen=True, slots=True)
class Header:
    company: str = ""
    basis: str = ""
    audited: bool | None = None
    issued_on: date | None = None
    period: FiscalPeriod | None = None
    # The words that each field was read from.
    evidence: dict[str, str] = field(default_factory=dict)


def basis_in(text: str) -> str:
    """`consolidated` or `separate` when the text names exactly one of them."""
    both = bool(_CONSOLIDATED.search(text)), bool(_SEPARATE.search(text))
    return {(True, False): "consolidated", (False, True): "separate"}.get(both, "")


def read_header(title: str, text: str) -> Header:
    """Only what the page says in fixed words is read. Everything else stays empty for a person to fill in."""
    page = f"{title}\n{text[:_FIRST_PAGE]}".replace("\u200c", " ").replace("ي", "ی").replace("ك", "ک")
    named, name = _named_period(title, text)
    if not _REPORT.search(page):
        # A sales or stock report. Its name gives the period; whose it is and on which basis stay open.
        return Header(period=named, evidence={"period": name} if named else {})
    plain = to_ascii_digits(page)
    evidence: dict[str, str] = {}

    def first(name: str, pattern: re.Pattern[str]) -> re.Match[str] | None:
        if match := pattern.search(plain):
            evidence[name] = match[0].strip()
        return match

    company = first("company", _COMPANY)
    audited = first("audited", _AUDITED)
    ends = first("period", _YEAR_END)
    issued = first("issued_on", _ISSUED)
    period = parse_period(ends[1]) if ends else named
    if named and not ends:
        evidence["period"] = name
    day = parse_period(issued[1]) if issued else None
    basis = basis_in(plain)
    if basis:
        first("basis", _CONSOLIDATED if basis == "consolidated" else _SEPARATE)
    return Header(
        company=" ".join(company[1].split()) if company else "",
        basis=basis,
        audited=audited[1] == "شده" if audited else None,
        issued_on=day.end if day else None,
        period=period,
        evidence=evidence,
    )


def _named_period(title: str, text: str) -> tuple[FiscalPeriod | None, str]:
    """The period in the first line of a report or in its file name, such as «گزارش فروش خرداد ۱۴۰۳»."""
    first_line = next((line.strip("# \t") for line in text.splitlines() if line.strip("# \t")), "")
    for name in (first_line[:200], title):
        period = only_period_in(name) if _ANY_REPORT.search(name) else None
        # A single day in a name is mostly the day of writing.
        if period is not None and period.start is not None:
            return period, name
    return None, ""
```

**Change** `backend/ledger/periods.py`

```diff
diff --git a/backend/ledger/periods.py b/backend/ledger/periods.py
index 3120a9068..006bddf14 100644
--- a/backend/ledger/periods.py
+++ b/backend/ledger/periods.py
@@ -7,6 +7,7 @@ from dataclasses import dataclass
 from datetime import date, timedelta
 from typing import Literal
 
+from ledger.concepts import name_key
 from rag_core.zero_norm import is_jalali_leap_year, is_valid_jalali_date, jalali_to_iso_date, to_ascii_digits
 
 MONTHS = ("فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند")
@@ -43,6 +44,8 @@ PART_OF_YEAR = (
 BEFORE_YEAR = (
     rf"(?:{SAID})?(?:{PART_OF_YEAR} )?(?:{SAID})?(?:{YEAR} (?=منتهی به ))?(?:منتهی به )?(?:(?:\d{{1,2}} )?{_MONTH} )?"
 )
+# A period inside a longer text that `plain_dates` has made plain, where 1402/06/31 reads "1402 06 31".
+LABEL = re.compile(rf"(?<!\w){BEFORE_YEAR}{YEAR}(?: \d{{1,2}} \d{{1,2}})?(?!\w)")
 _NAMED_DAY = re.compile(
     rf"(?<!\d)(\d{{1,2}})[\s\u200c]*({'|'.join(MONTHS)})(?:[\s\u200c]*ماه)?[\s\u200c]*({YEAR})(?!\d)"
 )
@@ -97,6 +100,11 @@ def dates_as_digits(text: str) -> str:
     return _DAY_FIRST.sub(r"\3/\2/\1", text)
 
 
+def plain_dates(text: str) -> str:
+    """The text as `LABEL` expects it."""
+    return name_key(dates_as_digits(text))
+
+
 def parse_period(text: str, *, year_end_month: int = 12) -> FiscalPeriod | None:
     """Return the dates that a period label names, or None when the label does not settle them.
 
@@ -162,3 +170,14 @@ def parse_period(text: str, *, year_end_month: int = 12) -> FiscalPeriod | None:
     rest = re.sub(r"سال|مالی|دوره|منتهی به|fy|year|\d{4}|[\s:/\-–—]", "", plain)
     # Anything else in the label, such as "بودجه" or "تا کنون", means that it is not simply the year.
     return after_year_start(1, 12) if not rest else None
+
+
+def parse_label(label: str, *, year_end_month: int = 12) -> FiscalPeriod | None:
+    """Read a match of `LABEL`."""
+    return parse_period(re.sub(rf"({YEAR}) (\d{{1,2}}) (\d{{1,2}})", r"\1/\2/\3", label), year_end_month=year_end_month)
+
+
+def only_period_in(text: str) -> FiscalPeriod | None:
+    """The period of a name such as «گزارش فروش خرداد ۱۴۰۳». Two periods in one name settle nothing."""
+    labels = LABEL.findall(plain_dates(text))
+    return parse_label(labels[0]) if len(labels) == 1 else None
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest document_register/tests/test_read_header.py ledger/tests/test_periods.py -q)
```

Expected: PASS, `38 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 7
python3 docs/superpowers/plans/plan_step.py commit 2 7
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(register): read whose report a document is, for which period and on which basis`

### Task 8: The full identity of a cell

**Why.** Here a table cell becomes a ledger row: figure, company, part, dates, basis, currency, scale, smallest printed step.

**Files**
- Create: `backend/ledger/fact.py`
- Create: `backend/ledger/from_table.py`
- Create: `backend/ledger/identities.py`
- Change: `backend/ledger/periods.py`
- Create (test): `backend/ledger/tests/test_from_table.py`
- Create (test): `backend/ledger/tests/test_identities.py`

**Interfaces**
- Uses `document_register.read_header`: `class Header: company: str; basis: str; audited: bool | None; issued_on: date | None; period: FiscalPeriod | None; evidence: dict[str, str]`
- Uses `document_register.read_header`: `def basis_in(text: str) -> str`
- Uses `ingestion.table_facts`: `class TableFact: column: str; metric: str; entity: str; period: str; stated_period: str; value: Decimal; scale: Decimal; unit: str; currency: str; raw_value: str; row: int; role: Literal['detail', 'subtotal', 'total']; cell: str; tie: State`
- Uses `ledger.concepts`: `BY_KEY = {concept.key: concept for concept in CONCEPTS}`
- Uses `ledger.concepts`: `def concept_key(metric: str, aliases: dict[str, str] | None=None) -> str`
- Uses `ledger.concepts`: `def name_key(text: str) -> str`
- Uses `rag_core.zero_norm`: `def to_ascii_digits(text: str) -> str`
- Uses `rag_core.zero_norm`: `def to_jalali(day: date) -> tuple[int, int, int]`
- Makes `ledger.fact`: `CheckState = Literal['unchecked', 'tied', 'mismatch', 'confirmed']`
- Makes `ledger.fact`: `class LedgerFact: id: str; document_id: str; concept: str; entity: str; start: date | None; end: date; value: Decimal; printed: Decimal; scale: Decimal; step: Decimal; unit: str; currency: str; basis: str; part: str; issued_on: date | None; audited: bool; check: CheckState; table_id: str; joined: tuple[str, ...]`
- Makes `ledger.from_table`: `def is_balance(concept: str, metric: str, place: str) -> bool` — A balance belongs to one day and is never added across days.
- Makes `ledger.from_table`: `def period_dates(stated: str, report: FiscalPeriod | None, *, column: str, balance: bool, year_end_month: int) -> tuple[date | None, date | None]` — The first and last day of a figure. The first is None for a balance; both are None when nothing settles them.
- Makes `ledger.from_table`: `def ledger_columns(fact: TableFact, header: Header, *, place: str, year_end_month: int=12, aliases: Mapping[str, str] | None=None) -> dict[str, Any]` — The ledger columns of one stored fact. `place` is the sheet name and the title of the table.
- Makes `ledger.identities`: `def confirmed_by_identity(facts: Iterable[LedgerFact]) -> tuple[set[str], set[str]]` — Return the ids that an equation confirms and the ids that one contradicts. Facts must be of one document.
- Makes `ledger.periods`: `def within(label: str, report: FiscalPeriod, *, year_end_month: int=12) -> FiscalPeriod | None` — The dates of a label without a year, such as "مهر", in the year of the report that shows it.
- Makes `ledger.periods`: `def as_long_as(report: FiscalPeriod, day: date) -> FiscalPeriod | None` — The span that ends on `day` and is as long as the report's, when both end on the same day of the year.

**Easy to get wrong**
- A balance belongs to one day (`start` is `None`). It is never added across days.
- A period that was borrowed from the document, and not printed at the figure, gives no dates.
- An amount beside a day of its own, such as an invoice, is an entry of that day.
- "1402/12/29" as the header of a column is not such an entry. The figure below it is as long as the report, if both end on the same day of the year. If not, its dates stay empty: adding "1402/06/31" and "1402/12/29" would count half a year twice.
- The columns «گروه» and «شرکت» are the consolidated and the separate figures.
- Review focus: an amount in the new rial beside one in the old rial. The test `test_the_new_rial_is_another_currency` holds it.
- Review focus: a column whose header is "سال مالی منتهی به ۲۹ اسفند ۱۴۰۲" or only "1402/12/29". The test `test_a_column_that_shows_only_its_last_day` holds it.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 8 1
```

**New file** `backend/ledger/tests/test_from_table.py`

```python
from datetime import date
from decimal import Decimal

from document_register.read_header import Header, read_header
from ingestion.table_facts import read_table
from ledger.from_table import ledger_columns
from rag_core.binary_parser import extract_smart_table_from_matrix

HEADER = Header(company="آلفا", basis="separate")


def columns(rows, header=HEADER, place="", **k):
    table = extract_smart_table_from_matrix(rows, sheet_name=place or "s")
    return [ledger_columns(f, header, place=place, **k) for f in read_table(table, fallback_period="1399/01/05").facts]


def test_a_statement_line():
    [now, before] = columns([["شرح", "تلفیقی 1402", "تلفیقی 1401"], ["درآمدهای عملیاتی", "1,250.5", "900"]])
    assert (now["concept"], now["part"], now["basis"]) == ("revenue", "", "consolidated")
    assert (now["period_start"], now["period_end"]) == (date(2023, 3, 21), date(2024, 3, 19))
    assert now["print_step"] == Decimal("0.1") and before["print_step"] == Decimal(1)


def test_group_and_company_columns_are_two_bases():
    rows = [["شرح", "گروه", "", "شرکت", ""], ["", "1402", "1401", "1402", "1401"], ["سود خالص", "9", "8", "7", "6"]]
    assert [c["basis"] for c in columns(rows)] == ["consolidated", "consolidated", "separate", "separate"]
    [row] = columns([["شعبه", "گروه کالا 1402"], ["تهران", "5"]])
    assert row["basis"] == ""


def test_a_balance_has_no_first_day():
    [row] = columns([["شرح", "1402"], ["جمع دارایی‌ها", "5"]])
    assert (row["period_start"], row["period_end"]) == (None, date(2024, 3, 19))
    [row] = columns([["شرح", "1402"], ["پیش‌پرداخت", "5"]], place="ترازنامه")
    assert row["period_start"] is None


def test_an_entry_keeps_its_day_and_a_branch_is_a_part():
    [row] = columns([["تاریخ", "شعبه", "فروش"], ["1402/05/10", "تهران", "7"]])
    assert row["period_start"] == row["period_end"] == date(2023, 8, 1) and row["part"] == "تهران"


def test_a_borrowed_period_never_enters_the_ledger():
    [row] = columns([["شعبه", "فروش"], ["تهران", "7"]])
    assert row["period_end"] is None
    report = read_header("", "صورت سود و زیان\nسال مالی منتهی به 1402/06/31")
    [row] = columns([["شعبه", "فروش"], ["تهران", "7"]], report)
    assert (row["period_start"], row["period_end"]) == (date(2022, 9, 23), date(2023, 9, 22))


def test_a_column_that_shows_only_its_last_day():
    year = read_header("", "صورت سود و زیان\nسال مالی منتهی به 1402/12/29")
    rows = [["شرح", "1402/12/29", "دوره منتهی به ۲۹ اسفند ۱۴۰۱", "1402/06/31"], ["درآمد عملیاتی", "9", "8", "4"]]
    spans = [(c["period_start"], c["period_end"]) for c in columns(rows, year)]
    # The third column may be six months or twelve, and nothing on the page says which.
    assert spans == [(date(2023, 3, 21), date(2024, 3, 19)), (date(2022, 3, 21), date(2023, 3, 20)), (None, None)]
    assert columns(rows[:1] + [["درآمد عملیاتی", "9", "8", ""]])[0]["period_end"] is None
    # An entry keeps its own day in every report.
    [row] = columns([["تاریخ", "پرداخت"], ["۲۹ اسفند ۱۴۰۲", "7"]], year)
    assert row["period_start"] == row["period_end"] == date(2024, 3, 19)


def test_a_month_without_a_year_belongs_to_the_year_of_the_report():
    rows = [["فروش شعب"], ["شعبه", "مهر", "خرداد"], ["تهران", "7", "8"]]
    report = read_header("", "صورت سود و زیان\nسال مالی منتهی به 1402/06/31")
    ends = [c["period_end"] for c in columns(rows, report, year_end_month=6)]
    assert ends == [date(2022, 10, 22), date(2023, 6, 21)]
    assert [c["period_end"] for c in columns(rows)] == [None, None]


def test_the_owners_own_wording():
    [row] = columns([["شرح", "1402"], ["فروش داخلی", "5"]], aliases={"فروش داخلی": "revenue"})
    assert row["concept"] == "revenue"


def test_the_new_rial_is_another_currency():
    table = extract_smart_table_from_matrix([["شرح", "1405 (ریال جدید)"], ["درآمد عملیاتی", "5"]], sheet_name="s")
    assert [f.currency for f in read_table(table, fallback_period="").facts] == ["IRN"]
```

**New file** `backend/ledger/tests/test_identities.py`

```python
from datetime import date
from decimal import Decimal

from ledger.fact import LedgerFact
from ledger.identities import confirmed_by_identity


def figure(name, concept, value):
    return LedgerFact(
        name,
        "d",
        concept,
        "الف",
        None,
        date(2024, 3, 19),
        Decimal(value),
        Decimal(value),
        Decimal(1),
        Decimal(1),
        currency="IRR",
    )


def test_assets_equal_liabilities_and_equity_and_gross_profit_follows():
    a = [figure("a", "total_assets", 1000), figure("b", "total_liabilities", 700), figure("c", "total_equity", 300)]
    assert confirmed_by_identity(a) == ({"a", "b", "c"}, set())
    assert confirmed_by_identity([a[0], a[1], figure("c", "total_equity", 290)]) == (set(), {"a", "b", "c"})
    assert confirmed_by_identity(a[:2]) == (set(), set())
    for cost in (600, -600):
        assert confirmed_by_identity(
            [figure("r", "revenue", 1000), figure("k", "cost_of_revenue", cost), figure("g", "gross_profit", 400)]
        )[0] == {"r", "k", "g"}
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_from_table.py ledger/tests/test_identities.py -q)
```

Expected: FAIL, `2 errors`. The first reason is `ModuleNotFoundError: No module named 'ledger.from_table'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 8 3
```

**New file** `backend/ledger/fact.py`

```python
"""One figure of a document with everything that says which figure it is."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Literal

# tied: the total of its own table confirms it. confirmed: an accounting equation or a person does.
CheckState = Literal["unchecked", "tied", "mismatch", "confirmed"]


@dataclass(frozen=True, slots=True)
class LedgerFact:
    id: str
    document_id: str
    concept: str
    # The company that the figure belongs to; empty when the document does not say.
    entity: str
    # None for a balance on one day.
    start: date | None
    end: date
    # The full amount: `printed` times `scale`.
    value: Decimal
    printed: Decimal
    scale: Decimal
    # The smallest step that the document prints: 1,000,000 for a table in million rials.
    step: Decimal
    unit: str = ""
    currency: str = ""
    # "consolidated", "separate" or empty when the document does not say.
    basis: str = ""
    # A branch, product, customer or project; empty for the company as a whole.
    part: str = ""
    issued_on: date | None = None
    audited: bool = False
    check: CheckState = "unchecked"
    table_id: str = ""
    # The other rows of the same table that this figure adds up.
    joined: tuple[str, ...] = ()

    @property
    def identity(self) -> tuple:
        return (self.entity, self.part, self.concept, self.start, self.end, self.basis, self.currency, self.unit)

    @property
    def sure(self) -> bool:
        return self.check in ("tied", "confirmed")
```

**New file** `backend/ledger/from_table.py`

```python
"""Give a table cell its identity: which figure, of which company, for which dates, on which basis."""

from __future__ import annotations

import re
from collections.abc import Mapping
from datetime import date
from typing import Any

from document_register.read_header import Header, basis_in
from ingestion.table_facts import TableFact
from ledger.concepts import BY_KEY, concept_key, name_key
from ledger.periods import YEAR, FiscalPeriod, as_long_as, parse_period, within
from rag_core.zero_norm import to_ascii_digits

_BALANCE = re.compile(r"مانده|موجودی|دارایی|بدهی|سرمایه|اندوخته|حقوق مالکانه|مطالبات|ذخیره|balance", re.IGNORECASE)
_BALANCE_SHEET = re.compile(r"ترازنامه|وضعیت مالی|balance sheet|financial position", re.IGNORECASE)
_GROUP_COLUMN = re.compile(r"\s*(گروه|شرکت)\s*(?:$|[—–\-\d]|سال|دوره)")


def is_balance(concept: str, metric: str, place: str) -> bool:
    """A balance belongs to one day and is never added across days."""
    if concept in BY_KEY:
        return BY_KEY[concept].kind == "balance"
    return bool(_BALANCE.search(metric.replace("\u200c", " ")) or _BALANCE_SHEET.search(place.replace("\u200c", " ")))


def period_dates(
    stated: str, report: FiscalPeriod | None, *, column: str, balance: bool, year_end_month: int
) -> tuple[date | None, date | None]:
    """The first and last day of a figure. The first is None for a balance; both are None when nothing settles them."""
    period = parse_period(stated, year_end_month=year_end_month) if stated else report
    if period is None and stated and report:
        period = within(stated, report, year_end_month=year_end_month)
    if period is None:
        return None, None
    if balance:
        return None, period.end
    if period.start is None:
        if stated and not re.search(YEAR, to_ascii_digits(column)):
            # An amount beside a day of its own is an entry of that day, such as a payment.
            return period.end, period.end
        # A column that shows only its last day may hold a year or a quarter; only the report can tell.
        period = as_long_as(report, period.end) if report else None
    return (period.start, period.end) if period else (None, None)


def _basis_of_group(column: str) -> str:
    """Statements print the consolidated figures under "گروه" and those of the parent under "شرکت"."""
    group = _GROUP_COLUMN.match(column)
    return "" if group is None else "consolidated" if group[1] == "گروه" else "separate"


def ledger_columns(
    fact: TableFact, header: Header, *, place: str, year_end_month: int = 12, aliases: Mapping[str, str] | None = None
) -> dict[str, Any]:
    """The ledger columns of one stored fact. `place` is the sheet name and the title of the table.

    Dates stay empty when neither the table nor the report names a period: such a fact is found by
    search but is never part of a calculation.
    """
    metric = fact.metric
    concept = concept_key(metric, dict(aliases or {}))
    start, end = period_dates(
        fact.stated_period,
        header.period,
        column=fact.column,
        balance=is_balance(concept, metric, place),
        year_end_month=year_end_month,
    )
    part = "" if name_key(fact.entity) in ("", name_key(metric), name_key(header.company)) else fact.entity
    return {
        "concept": concept,
        "part": part[:240],
        "stated_period": fact.stated_period[:120],
        "period_start": start,
        "period_end": end,
        "basis": basis_in(fact.column) or _basis_of_group(fact.column) or basis_in(place),
        "print_step": fact.scale.scaleb(min(0, fact.value.as_tuple().exponent)),
        "row_role": fact.role,
        "column_label": fact.column[:240],
        "cell": fact.cell[:16],
        "check_state": fact.tie,
    }
```

**New file** `backend/ledger/identities.py`

```python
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
```

**Change** `backend/ledger/periods.py`

```diff
diff --git a/backend/ledger/periods.py b/backend/ledger/periods.py
index 006bddf14..6e41bb912 100644
--- a/backend/ledger/periods.py
+++ b/backend/ledger/periods.py
@@ -8,7 +8,7 @@ from datetime import date, timedelta
 from typing import Literal
 
 from ledger.concepts import name_key
-from rag_core.zero_norm import is_jalali_leap_year, is_valid_jalali_date, jalali_to_iso_date, to_ascii_digits
+from rag_core.zero_norm import is_jalali_leap_year, is_valid_jalali_date, jalali_to_iso_date, to_ascii_digits, to_jalali
 
 MONTHS = ("فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند")
 COUNTS = {
@@ -181,3 +181,26 @@ def only_period_in(text: str) -> FiscalPeriod | None:
     """The period of a name such as «گزارش فروش خرداد ۱۴۰۳». Two periods in one name settle nothing."""
     labels = LABEL.findall(plain_dates(text))
     return parse_label(labels[0]) if len(labels) == 1 else None
+
+
+def within(label: str, report: FiscalPeriod, *, year_end_month: int = 12) -> FiscalPeriod | None:
+    """The dates of a label without a year, such as "مهر", in the year of the report that shows it."""
+    if report.start is None or re.search(YEAR, to_ascii_digits(label)):
+        return None
+    for year in sorted({to_jalali(report.start)[0], to_jalali(report.end)[0]}):
+        period = parse_period(f"{label} {year}", year_end_month=year_end_month)
+        if period and period.start and report.start <= period.start and period.end <= report.end:
+            return period
+    return None
+
+
+def as_long_as(report: FiscalPeriod, day: date) -> FiscalPeriod | None:
+    """The span that ends on `day` and is as long as the report's, when both end on the same day of the year."""
+    if report.start is None:
+        return None
+    (year, month, last), (other, other_month, other_last) = to_jalali(report.end), to_jalali(day)
+    first_year, first_month, first_day = to_jalali(report.start)
+    # The last day of Esfand is the 29th or the 30th.
+    if month != other_month or first_day != 1 or (last != other_last and min(last, other_last) < 29):
+        return None
+    return FiscalPeriod("duration", _month_start(first_year + other - year, first_month), day, report.months)
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_from_table.py ledger/tests/test_identities.py -q)
```

Expected: PASS, `10 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 8
python3 docs/superpowers/plans/plan_step.py commit 2 8
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ledger): say which figure a table cell is`

### Task 9: Accounting equations

**Why.** Assets equal liabilities plus equity, and gross profit equals revenue minus its cost. These two equations confirm figures that no total covers. In a published test, fixed rules raised no false alarm, and most of the tested models flagged correct statements.

**Files**
- Create: `backend/ledger/document_facts.py`
- Create (test): `backend/ledger/tests/test_document_facts.py`

**Interfaces**
- Uses `document_register.read_header`: `class Header: company: str; basis: str; audited: bool | None; issued_on: date | None; period: FiscalPeriod | None; evidence: dict[str, str]`
- Uses `ingestion.table_facts`: `class TableFact: column: str; metric: str; entity: str; period: str; stated_period: str; value: Decimal; scale: Decimal; unit: str; currency: str; raw_value: str; row: int; role: Literal['detail', 'subtotal', 'total']; cell: str; tie: State`
- Uses `ingestion.table_facts`: `def read_table(table: ParsedTable, *, fallback_period: str) -> TableReading`
- Uses `ledger.fact`: `class LedgerFact: id: str; document_id: str; concept: str; entity: str; start: date | None; end: date; value: Decimal; printed: Decimal; scale: Decimal; step: Decimal; unit: str; currency: str; basis: str; part: str; issued_on: date | None; audited: bool; check: CheckState; table_id: str; joined: tuple[str, ...]`
- Uses `ledger.from_table`: `def ledger_columns(fact: TableFact, header: Header, *, place: str, year_end_month: int=12, aliases: Mapping[str, str] | None=None) -> dict[str, Any]`
- Uses `ledger.identities`: `def confirmed_by_identity(facts: Iterable[LedgerFact]) -> tuple[set[str], set[str]]`
- Uses `rag_core.binary_parser`: `class ParsedTable: sheet_name: str; headers: list[str]; rows: list[dict[str, Any]]; page_number: int; scale_factor: float; scale_label: str; currency_hint: str; unit_hint: str; footnotes: tuple[str, ...]; title: str; hidden: bool; notes: tuple[str, ...]`
- Makes `ledger.document_facts`: `class DocumentFact: table_index: int; fact: TableFact; columns: dict[str, Any]`
- Makes `ledger.document_facts`: `class DocumentFacts: facts: list[DocumentFact]; unread: list[str]`
- Makes `ledger.document_facts`: `def facts_of_document(tables: Sequence[ParsedTable], header: Header, *, fallback_period: str, year_end_month: int, aliases: Mapping[str, str]) -> DocumentFacts`

**Easy to get wrong**
- A broken equation marks every figure in it, because nobody knows which one is wrong.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 9 1
```

**New file** `backend/ledger/tests/test_document_facts.py`

```python
from document_register.read_header import Header
from ledger.document_facts import facts_of_document
from rag_core.binary_parser import _parse_xlsx
from tests.workbook import workbook


def states(equity: str) -> dict[str, str]:
    rows = [
        ["شرح", "1402"],
        ["جمع دارایی‌ها", "1,000"],
        ["جمع بدهی‌ها", "700"],
        ["جمع حقوق مالکانه", equity],
        ["سایر", "؟"],
    ]
    tables = _parse_xlsx(workbook({"ترازنامه": rows})).tables
    header = Header(company="آلفا", basis="separate")
    read = facts_of_document(tables, header, fallback_period="", year_end_month=12, aliases={})
    assert read.unread == ["ترازنامه!B5"]
    return {item.fact.metric: item.columns["check_state"] for item in read.facts}


def test_an_equation_confirms_figures_that_no_total_covers():
    assert set(states("300").values()) == {"confirmed"}


def test_a_broken_equation_marks_every_figure_in_it():
    assert set(states("290").values()) == {"mismatch"}
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_document_facts.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'ledger.document_facts'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 9 3
```

**New file** `backend/ledger/document_facts.py`

```python
"""All ledger facts of one document, checked against its own totals and accounting equations."""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

from document_register.read_header import Header
from ingestion.table_facts import TableFact, read_table
from ledger.fact import LedgerFact
from ledger.from_table import ledger_columns
from ledger.identities import confirmed_by_identity
from rag_core.binary_parser import ParsedTable


@dataclass(frozen=True, slots=True)
class DocumentFact:
    table_index: int
    fact: TableFact
    # The ledger columns of `ExtractedFactRow`.
    columns: dict[str, Any]


@dataclass(frozen=True, slots=True)
class DocumentFacts:
    facts: list[DocumentFact]
    # Addresses of cells that look like amounts and could not be read, such as "ترازنامه!C14".
    unread: list[str]


def facts_of_document(
    tables: Sequence[ParsedTable],
    header: Header,
    *,
    fallback_period: str,
    year_end_month: int,
    aliases: Mapping[str, str],
) -> DocumentFacts:
    facts: list[DocumentFact] = []
    unread: list[str] = []
    for index, table in enumerate(tables):
        reading = read_table(table, fallback_period=fallback_period)
        place = " ".join([table.sheet_name, table.title, *table.notes])
        unread.extend(f"{table.sheet_name}!{cell}" for cell in reading.unread)
        facts.extend(
            DocumentFact(
                index, f, ledger_columns(f, header, place=place, year_end_month=year_end_month, aliases=aliases)
            )
            for f in reading.facts
        )
    confirmed, contradicted = confirmed_by_identity(
        LedgerFact(
            id=str(i),
            document_id="",
            concept=c["concept"],
            entity=header.company,
            start=c["period_start"],
            end=c["period_end"],
            value=d.fact.normalized,
            printed=d.fact.value,
            scale=d.fact.scale,
            step=c["print_step"],
            currency=d.fact.currency,
            basis=c["basis"] or header.basis,
            part=c["part"],
        )
        for i, d in enumerate(facts)
        if (c := d.columns)["period_end"] is not None and c["row_role"] != "subtotal"
    )
    for i, item in enumerate(facts):
        if str(i) in contradicted:
            item.columns["check_state"] = "mismatch"
        elif str(i) in confirmed and item.columns["check_state"] == "unchecked":
            item.columns["check_state"] = "confirmed"
    return DocumentFacts(facts, unread)
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ledger/tests/test_document_facts.py -q)
```

Expected: PASS, `2 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 9
python3 docs/superpowers/plans/plan_step.py commit 2 9
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ledger): check the figures of one document against each other`

### Task 10: Store the ledger and the register

**Why.** The columns, two new tables and their access rules. The ingestion pipeline writes them in the transaction that already stores the document.

**Files**
- Create: `backend/db/migrations/versions/0021_ledger.py`
- Change: `backend/db/schema.py`
- Create: `backend/document_register/save.py`
- Change: `backend/ingestion/__init__.py`
- Change: `backend/ingestion/pipeline.py`
- Change: `backend/ingestion/table_facts.py`
- Create: `backend/ledger/aliases.py`

**Interfaces**
- Uses `document_register.read_header`: `class Header: company: str; basis: str; audited: bool | None; issued_on: date | None; period: FiscalPeriod | None; evidence: dict[str, str]`
- Uses `document_register.read_header`: `def read_header(title: str, text: str) -> Header`
- Uses `ingestion.embedding_texts`: `def chunk_content_text(*, folder_path: str, heading_path: str, llm_context: str, text: str) -> str`
- Uses `ingestion.embedding_texts`: `def chunk_context_text(*, heading_path: str, llm_context: str, meta_text: str, text: str) -> str`
- Uses `ingestion.embedding_texts`: `def chunk_meta_text(domains: Iterable[str], entity_names: Iterable[str], formula_symbols: Iterable[str]) -> str`
- Uses `ingestion.embedding_texts`: `def section_summary_text(heading_path: str, summary: str) -> str`
- Uses `ingestion.embedding_texts`: `def table_card_text(*, sheet_name: str, purpose: str, scale: str, currency: str, headers: Iterable[str]) -> str`
- Uses `ledger.document_facts`: `class DocumentFact: table_index: int; fact: TableFact; columns: dict[str, Any]`
- Uses `ledger.document_facts`: `def facts_of_document(tables: Sequence[ParsedTable], header: Header, *, fallback_period: str, year_end_month: int, aliases: Mapping[str, str]) -> DocumentFacts`
- Uses `ledger.periods`: `class FiscalPeriod: kind: Literal['duration', 'instant']; start: date | None; end: date; months: int`
- Uses `rag_core.fact_math`: `def is_identifier_column(header: str) -> bool`
- Uses `rag_core.fact_math`: `def is_reference_range_column(header: str) -> bool`
- Uses `rag_core.fact_math`: `def is_summary_row_label(label: str) -> bool`
- Uses `rag_core.fact_math`: `def is_unit_column(header: str) -> bool`
- Uses `rag_core.fact_math`: `def parse_financial_cell(raw: object, *, table_scale: Decimal=Decimal('1'), default_currency: str='') -> tuple[Decimal | None, Decimal, str, str]`
- Uses `rag_core.zero_norm`: `def to_jalali(day: date) -> tuple[int, int, int]`
- Changes `db.schema`: `class ExtractedFactRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; table_id: Mapped[str | None]; row_index: Mapped[int | None]; metric: Mapped[str]; entity: Mapped[str]; period: Mapped[str]; numeric_value: Mapped[Decimal]; scale_factor: Mapped[Decimal]; normalized_value: Mapped[Decimal | None]; raw_value_text: Mapped[str]; iso_date: Mapped[str | None]; chunk_id: Mapped[str | None]; unit: Mapped[str]; currency: Mapped[str]; source_quote: Mapped[str]; metadata_json: Mapped[dict[str, Any]]; concept: Mapped[str]; part: Mapped[str]; stated_period: Mapped[str]; period_start: Mapped[date | None]; period_end: Mapped[date | None]; basis: Mapped[str]; print_step: Mapped[Decimal | None]; row_role: Mapped[str]; column_label: Mapped[str]; cell: Mapped[str]; check_state: Mapped[str]`
- Makes `db.schema`: `class DocumentRegisterRow(Base): document_id: Mapped[str]; owner_id: Mapped[str]; company: Mapped[str]; basis: Mapped[str]; audited: Mapped[bool | None]; issued_on: Mapped[date | None]; period_start: Mapped[date | None]; period_end: Mapped[date | None]; year_end_month: Mapped[int]; evidence: Mapped[dict[str, str]]; set_by_person: Mapped[list[str]]; unread_count: Mapped[int]; unread_cells: Mapped[list[str]]; updated_at: Mapped[datetime]` — What a document is: whose it is, for which period and on which basis. A person can correct every field.
- Makes `db.schema`: `class ConceptAliasRow(Base): owner_id: Mapped[str]; name: Mapped[str]; concept: Mapped[str]` — A wording that the owner of the documents gave a meaning, such as "فروش داخلی" for operating revenue.
- Makes `document_register.save`: `async def save_register(session: Any, *, document_id: str, owner_id: str, read: Header) -> DocumentRegisterRow`
- Makes `document_register.save`: `def note_unread(row: DocumentRegisterRow, unread: list[str]) -> None`
- Makes `document_register.save`: `def header_of(row: DocumentRegisterRow) -> Header` — The register as a header, with the corrections of a person in place.
- Makes `ledger.aliases`: `async def load_aliases(session: Any, owner_id: str) -> dict[str, str]`

**Easy to get wrong**
- The first migration builds its tables from the current `schema.py`. So this migration must do no harm on an empty database: use `IF NOT EXISTS`.
- Every new table needs row-level security for reading and for writing, for the owner, members and the worker.
- A correction by a person survives a new index.

- [ ] **Step 1: Write the files**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 10 1
```

**New file** `backend/db/migrations/versions/0021_ledger.py`

```python
"""Say which figure each stored fact is, and keep a register of what each document is."""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0021_ledger"
down_revision = "0020_unknown_sources_closed"
branch_labels = None
depends_on = None

# A member who may edit the workspace and can open the document. The rules on documents apply inside the subquery.
_EDITOR = """
    EXISTS (
        SELECT 1 FROM documents d
        JOIN compiled_member_gates g ON g.workspace_id = d.container_id
        WHERE d.id = {table}.document_id AND d.container_type = 'workspace'
          AND g.member_uid = current_setting('app.current_uid', true)
          AND g.role IN ('editor', 'admin')
          AND (g.expires_at IS NULL OR g.expires_at > now())
    )
"""


def _worker_role_name() -> str:
    raw = os.getenv("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_]{0,62}", raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


def upgrade() -> None:
    worker = _worker_role_name()
    op.execute(
        """
        ALTER TABLE extracted_facts
            ADD COLUMN IF NOT EXISTS concept VARCHAR(200) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS part VARCHAR(240) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS stated_period VARCHAR(120) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS period_start DATE,
            ADD COLUMN IF NOT EXISTS period_end DATE,
            ADD COLUMN IF NOT EXISTS basis VARCHAR(16) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS print_step NUMERIC(28, 8),
            ADD COLUMN IF NOT EXISTS row_role VARCHAR(12) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS column_label VARCHAR(240) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS cell VARCHAR(16) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS check_state VARCHAR(12) NOT NULL DEFAULT 'unchecked';
        CREATE INDEX IF NOT EXISTS idx_facts_ledger
            ON extracted_facts (concept, period_end) WHERE period_end IS NOT NULL;

        CREATE TABLE IF NOT EXISTS document_register (
            document_id VARCHAR(128) PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
            owner_id VARCHAR(128) NOT NULL,
            company VARCHAR(240) NOT NULL DEFAULT '',
            basis VARCHAR(16) NOT NULL DEFAULT '',
            audited BOOLEAN,
            issued_on DATE,
            period_start DATE,
            period_end DATE,
            year_end_month INTEGER NOT NULL DEFAULT 12,
            evidence JSONB NOT NULL DEFAULT '{}',
            set_by_person VARCHAR(40)[] NOT NULL DEFAULT '{}',
            unread_count INTEGER NOT NULL DEFAULT 0,
            unread_cells JSONB NOT NULL DEFAULT '[]',
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_document_register_owner_id ON document_register (owner_id);
        ALTER TABLE document_register DROP CONSTRAINT IF EXISTS ck_register_values;
        ALTER TABLE document_register ADD CONSTRAINT ck_register_values
            CHECK (basis IN ('', 'consolidated', 'separate') AND year_end_month BETWEEN 1 AND 12);

        CREATE TABLE IF NOT EXISTS concept_aliases (
            owner_id VARCHAR(128) NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
            name VARCHAR(240) NOT NULL,
            concept VARCHAR(200) NOT NULL,
            PRIMARY KEY (owner_id, name)
        );
        ALTER TABLE concept_aliases ENABLE ROW LEVEL SECURITY;
        ALTER TABLE concept_aliases FORCE ROW LEVEL SECURITY;
        ALTER TABLE document_register ENABLE ROW LEVEL SECURITY;
        ALTER TABLE document_register FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS concept_aliases_rls ON concept_aliases;
        DROP POLICY IF EXISTS document_register_rls ON document_register;
        DROP POLICY IF EXISTS document_register_editor_rls ON document_register;
        DROP POLICY IF EXISTS extracted_facts_editor_rls ON extracted_facts;
        """
    )
    op.execute(
        f"""
        CREATE POLICY concept_aliases_rls ON concept_aliases
            USING (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}')
            WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}');
        CREATE POLICY document_register_rls ON document_register
            USING (
                owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}'
                OR EXISTS (SELECT 1 FROM documents d WHERE d.id = document_register.document_id)
            )
            WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}');
        CREATE POLICY document_register_editor_rls ON document_register FOR UPDATE
            USING ({_EDITOR.format(table="document_register")})
            WITH CHECK ({_EDITOR.format(table="document_register")});
        CREATE POLICY extracted_facts_editor_rls ON extracted_facts FOR UPDATE
            USING ({_EDITOR.format(table="extracted_facts")})
            WITH CHECK ({_EDITOR.format(table="extracted_facts")});
        """
    )


def downgrade() -> None:
    op.execute(
        """
        DROP POLICY IF EXISTS extracted_facts_editor_rls ON extracted_facts;
        DROP TABLE IF EXISTS concept_aliases;
        DROP TABLE IF EXISTS document_register;
        DROP INDEX IF EXISTS idx_facts_ledger;
        ALTER TABLE extracted_facts
            DROP COLUMN IF EXISTS concept, DROP COLUMN IF EXISTS part, DROP COLUMN IF EXISTS stated_period,
            DROP COLUMN IF EXISTS period_start, DROP COLUMN IF EXISTS period_end, DROP COLUMN IF EXISTS basis,
            DROP COLUMN IF EXISTS print_step, DROP COLUMN IF EXISTS row_role, DROP COLUMN IF EXISTS column_label,
            DROP COLUMN IF EXISTS cell, DROP COLUMN IF EXISTS check_state;
        """
    )
```

**Change** `backend/db/schema.py`

```diff
diff --git a/backend/db/schema.py b/backend/db/schema.py
index f88a2611c..5a809ee8b 100644
--- a/backend/db/schema.py
+++ b/backend/db/schema.py
@@ -2,7 +2,7 @@
 
 from __future__ import annotations
 
-from datetime import datetime
+from datetime import date, datetime
 from decimal import Decimal
 from typing import Any
 
@@ -10,6 +10,7 @@ from sqlalchemy import (
     BigInteger,
     Boolean,
     CheckConstraint,
+    Date,
     DateTime,
     ForeignKey,
     Identity,
@@ -317,6 +318,62 @@ class ExtractedFactRow(Base):
     currency: Mapped[str] = mapped_column(String(32), nullable=False, default="")
     source_quote: Mapped[str] = mapped_column(Text, nullable=False, default="")
     metadata_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
+    # The ledger: which figure this is. Without `concept` and `period_end` a fact is found by search only.
+    concept: Mapped[str] = mapped_column(String(200), nullable=False, default="", server_default="")
+    # A branch, product, customer or project; empty for the company as a whole.
+    part: Mapped[str] = mapped_column(String(240), nullable=False, default="", server_default="")
+    # The period in the table's own words; empty when the table names none.
+    stated_period: Mapped[str] = mapped_column(String(120), nullable=False, default="", server_default="")
+    # None for a balance on one day.
+    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
+    period_end: Mapped[date | None] = mapped_column(Date, nullable=True)
+    # Empty follows the register of the document.
+    basis: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
+    print_step: Mapped[Decimal | None] = mapped_column(Numeric(28, 8), nullable=True)
+    row_role: Mapped[str] = mapped_column(String(12), nullable=False, default="", server_default="")
+    column_label: Mapped[str] = mapped_column(String(240), nullable=False, default="", server_default="")
+    cell: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
+    check_state: Mapped[str] = mapped_column(String(12), nullable=False, default="unchecked", server_default="unchecked")
+
+
+class DocumentRegisterRow(Base):
+    """What a document is: whose it is, for which period and on which basis. A person can correct every field."""
+
+    __tablename__ = "document_register"
+
+    document_id: Mapped[str] = mapped_column(
+        String(128), ForeignKey("documents.id", ondelete="CASCADE"), primary_key=True
+    )
+    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
+    company: Mapped[str] = mapped_column(String(240), nullable=False, default="", server_default="")
+    # "consolidated", "separate" or empty when the document does not say.
+    basis: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
+    audited: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
+    issued_on: Mapped[date | None] = mapped_column(Date, nullable=True)
+    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
+    period_end: Mapped[date | None] = mapped_column(Date, nullable=True)
+    # The last month of the financial year: 12 for Esfand, 6 for Shahrivar.
+    year_end_month: Mapped[int] = mapped_column(Integer, nullable=False, default=12, server_default="12")
+    # Field name to the words of the document that it was read from.
+    evidence: Mapped[dict[str, str]] = mapped_column(JSONB, nullable=False, default=dict, server_default="{}")
+    # Fields that a person set. Reading the document again does not change them.
+    set_by_person: Mapped[list[str]] = mapped_column(ARRAY(String(40)), nullable=False, default=list, server_default="{}")
+    unread_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
+    unread_cells: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
+    updated_at: Mapped[datetime] = mapped_column(
+        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
+    )
+
+
+class ConceptAliasRow(Base):
+    """A wording that the owner of the documents gave a meaning, such as "فروش داخلی" for operating revenue."""
+
+    __tablename__ = "concept_aliases"
+
+    owner_id: Mapped[str] = mapped_column(String(128), ForeignKey("users.uid", ondelete="CASCADE"), primary_key=True)
+    # In the form of `ledger.concepts.name_key`.
+    name: Mapped[str] = mapped_column(String(240), primary_key=True)
+    concept: Mapped[str] = mapped_column(String(200), nullable=False)
 
 
 # --- 4b. PostgreSQL Dual-Node Knowledge Graph (HippoRAG 2 + Cross-Reference Graph) ---
```

**New file** `backend/document_register/save.py`

```python
"""Store what a document says about itself, and leave alone what a person has corrected."""

from __future__ import annotations

from dataclasses import replace
from typing import Any

from db.schema import DocumentRegisterRow
from document_register.read_header import Header
from ledger.periods import FiscalPeriod
from rag_core.zero_norm import to_jalali

_LISTED = 200


async def save_register(session: Any, *, document_id: str, owner_id: str, read: Header) -> DocumentRegisterRow:
    row = await session.get(DocumentRegisterRow, document_id)
    if row is None:
        row = DocumentRegisterRow(document_id=document_id, owner_id=owner_id, year_end_month=12, set_by_person=[])
        session.add(row)
    fields: dict[str, Any] = {
        "company": read.company[:240],
        "basis": read.basis,
        "audited": read.audited,
        "issued_on": read.issued_on,
        "period_start": read.period.start if read.period else None,
        "period_end": read.period.end if read.period else None,
        "year_end_month": _year_end_month(read.period),
    }
    for name, value in fields.items():
        if name not in row.set_by_person:
            setattr(row, name, value)
    row.evidence = read.evidence
    await session.flush()
    return row


def _year_end_month(period: FiscalPeriod | None) -> int:
    """A report for a whole year shows in which month the company closes its year."""
    if period is None or period.months != 12:
        return 12
    return to_jalali(period.end)[1]


def note_unread(row: DocumentRegisterRow, unread: list[str]) -> None:
    row.unread_count, row.unread_cells = len(unread), unread[:_LISTED]


def header_of(row: DocumentRegisterRow) -> Header:
    """The register as a header, with the corrections of a person in place."""
    period = (
        FiscalPeriod("duration" if row.period_start else "instant", row.period_start, row.period_end, 0)
        if row.period_end
        else None
    )
    return replace(
        Header(), company=row.company, basis=row.basis, audited=row.audited, issued_on=row.issued_on, period=period
    )
```

**Change** `backend/ingestion/__init__.py`

```diff
diff --git a/backend/ingestion/__init__.py b/backend/ingestion/__init__.py
index 8b0e5b907..65085ecc5 100644
--- a/backend/ingestion/__init__.py
+++ b/backend/ingestion/__init__.py
@@ -1,6 +1 @@
-"""7-stage checkpointed document ingestion, re-indexing, retry, and embedding probe slice."""
-
-from ingestion.pipeline import run_seven_stage_ingestion
-from ingestion.router import router
-
-__all__ = ["router", "run_seven_stage_ingestion"]
+"""From an uploaded file to searchable passages and ledger rows. Import from the modules: `ledger` reads one of them."""
```

**Change** `backend/ingestion/pipeline.py`

```diff
diff --git a/backend/ingestion/pipeline.py b/backend/ingestion/pipeline.py
index daea5fc53..4b6904547 100644
--- a/backend/ingestion/pipeline.py
+++ b/backend/ingestion/pipeline.py
@@ -6,6 +6,7 @@ import asyncio
 import logging
 import os
 import re
+from collections import defaultdict
 from typing import Any
 
 from sqlalchemy import delete, select
@@ -24,6 +25,8 @@ from db.schema import (
     IngestionJobRow,
     WorkspaceRow,
 )
+from document_register.read_header import read_header
+from document_register.save import header_of, note_unread, save_register
 from domain_profiles.prompt_resolver import resolve_stage_prompt
 from domain_profiles.router import load_workspace_prompt_context
 from ingestion.embedding_texts import (
@@ -35,7 +38,8 @@ from ingestion.embedding_texts import (
 )
 from ingestion.failed_jobs import TIMED_OUT, IngestionFailure, failure_message, record_job_failure
 from ingestion.parse_in_thread import parse_in_thread
-from ingestion.table_facts import table_row_facts
+from ledger.aliases import load_aliases
+from ledger.document_facts import DocumentFact, facts_of_document
 from qdrant_store.client import QdrantVectorStore
 from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
 from qdrant_store.document_points import reserve_document_write, write_reserved_points
@@ -53,7 +57,6 @@ from rag_core.unified_chunker import build_unified_hierarchy, collect_semantic_b
 from rag_core.zero_norm import extract_temporal_markers
 from workspaces.policy import folder_ancestors
 
-_MAX_FACT_ROWS_PER_TABLE = 50_000
 JOB_TIMEOUT_SECONDS = int(os.environ.get("ARQ_JOB_TIMEOUT_SECONDS", "600"))
 _PAGE_MARK_RE = re.compile(r"^## صفحه \d+$", re.MULTILINE)
 
@@ -796,6 +799,22 @@ async def _ingest_document(
 
             # Insert extracted tables + numeric facts (NUMERIC(28,8)) with scale banners & financial/clinical column guards.
             fact_count = 0
+            register = await save_register(
+                session, document_id=document_id, owner_id=owner_id, read=read_header(filename, parse_result.raw_text)
+            )
+            # A large workbook takes seconds; other requests must not wait for it.
+            ledger = await asyncio.to_thread(
+                facts_of_document,
+                parse_result.tables,
+                header_of(register),
+                fallback_period=fallback_period,
+                year_end_month=register.year_end_month,
+                aliases=await load_aliases(session, owner_id),
+            )
+            note_unread(register, ledger.unread)
+            facts_by_table: dict[int, list[DocumentFact]] = defaultdict(list)
+            for item in ledger.facts:
+                facts_by_table[item.table_index].append(item)
             for t_idx, (tbl, t_schema) in enumerate(zip(parse_result.tables, table_schemas)):
                 tbl_id = f"{document_id}__tbl_{t_idx}"
                 merged_footnotes = list(
@@ -838,34 +857,35 @@ async def _ingest_document(
 
                 table_years: set[int] = set(jalali_years)
                 table_fact_metrics: set[str] = set()
-                for r_idx, row_dict in enumerate(tbl.rows[:_MAX_FACT_ROWS_PER_TABLE]):
-                    for fact in table_row_facts(tbl, row_dict, fallback_period=fallback_period):
-                        fact_temporal = extract_temporal_markers(f"سال {fact.period}") if fact.period else {}
-                        table_years.update(int(yr) for yr in fact_temporal.get("jalali_years") or [])
-                        table_fact_metrics.add(fact.metric[:120])
-                        session.add(
-                            ExtractedFactRow(
-                                id=f"{tbl_id}__f_{r_idx}_{fact_count}",
-                                owner_id=owner_id,
-                                document_id=document_id,
-                                table_id=tbl_id,
-                                chunk_id=table_chunk_id,
-                                row_index=r_idx,
-                                metric=fact.metric[:240],
-                                entity=fact.entity[:240],
-                                period=fact.period,
-                                iso_date=str(fact_temporal.get("iso_date") or temporal.get("iso_date") or "") or None,
-                                numeric_value=fact.value,
-                                scale_factor=fact.scale,
-                                normalized_value=fact.normalized,
-                                raw_value_text=fact.raw_value[:120],
-                                unit=fact.unit[:64],
-                                currency=fact.currency[:32],
-                                source_quote=f"{tbl.sheet_name} | {fact.entity} | {fact.column}={fact.raw_value}"[:400],
-                                metadata_json={"is_summary_row": False, "scale_label": tbl.scale_label},
-                            )
+                for item in facts_by_table[t_idx]:
+                    fact = item.fact
+                    fact_temporal = extract_temporal_markers(f"سال {fact.period}") if fact.period else {}
+                    table_years.update(int(yr) for yr in fact_temporal.get("jalali_years") or [])
+                    table_fact_metrics.add(fact.metric[:120])
+                    session.add(
+                        ExtractedFactRow(
+                            id=f"{tbl_id}__f_{fact.row}_{fact_count}",
+                            owner_id=owner_id,
+                            document_id=document_id,
+                            table_id=tbl_id,
+                            chunk_id=table_chunk_id,
+                            row_index=fact.row,
+                            metric=fact.metric[:240],
+                            entity=fact.entity[:240],
+                            period=fact.period,
+                            iso_date=str(fact_temporal.get("iso_date") or temporal.get("iso_date") or "") or None,
+                            numeric_value=fact.value,
+                            scale_factor=fact.scale,
+                            normalized_value=fact.normalized,
+                            raw_value_text=fact.raw_value[:120],
+                            unit=fact.unit[:64],
+                            currency=fact.currency[:32],
+                            source_quote=f"{tbl.sheet_name} | {fact.entity} | {fact.column}={fact.raw_value}"[:400],
+                            metadata_json={"is_summary_row": fact.role != "detail", "scale_label": tbl.scale_label},
+                            **item.columns,
                         )
-                        fact_count += 1
+                    )
+                    fact_count += 1
 
                 tbl_vec_map: dict[str, Any] = {
                     "sparse_schema": encode_six_field_sparse(
```

**Change** `backend/ingestion/table_facts.py`

```diff
diff --git a/backend/ingestion/table_facts.py b/backend/ingestion/table_facts.py
index bd6b69b23..92fcdb460 100644
--- a/backend/ingestion/table_facts.py
+++ b/backend/ingestion/table_facts.py
@@ -175,11 +175,6 @@ def read_table(table: ParsedTable, *, fallback_period: str) -> TableReading:
     )
 
 
-def table_row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
-    """The facts of one row without totals. The pipeline uses it until it writes the ledger."""
-    return [] if _is_total_row(table, row) else _row_facts(table, row, fallback_period=fallback_period)
-
-
 def _row_facts(table: ParsedTable, row: dict[str, Any], *, fallback_period: str) -> list[TableFact]:
     headers = table.headers
 
```

**New file** `backend/ledger/aliases.py`

```python
"""The wordings that an owner gave a meaning."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select

from db.schema import ConceptAliasRow


async def load_aliases(session: Any, owner_id: str) -> dict[str, str]:
    rows = await session.execute(
        select(ConceptAliasRow.name, ConceptAliasRow.concept).where(ConceptAliasRow.owner_id == owner_id)
    )
    return {name: concept for name, concept in rows}
```


- [ ] **Step 2: Check**

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion document_register ledger -q)
```

Expected: PASS, `112 passed`

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_end_to_end.py
```

Expected: PASS, `5 passed`

- [ ] **Step 3: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 10
python3 docs/superpowers/plans/plan_step.py commit 2 10
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(ledger): store which figure every fact is, and a register of every document`

### Task 11: A figure opens at its own row

**Why.** The source of a figure pointed to the best matching passage of the table, which may not hold the figure. A person who clicks must see the number.

**Files**
- Change: `backend/ingestion/pipeline.py`
- Create: `backend/ingestion/row_passages.py`
- Create (test): `backend/ingestion/tests/test_row_passages.py`

**Interfaces**
- Uses `db.schema`: `class DocumentChunkRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; parent_section_id: Mapped[str | None]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; is_table: Mapped[bool]; text: Mapped[str]; llm_context: Mapped[str]; metadata_json: Mapped[dict[str, Any]]`
- Uses `db.schema`: `class DocumentRow(Base): id: Mapped[str]; owner_id: Mapped[str]; container_type: Mapped[str]; container_id: Mapped[str]; folder_id: Mapped[str | None]; folder_path: Mapped[str | None]; title: Mapped[str]; format: Mapped[str]; size_bytes: Mapped[int]; storage_driver: Mapped[str | None]; storage_key: Mapped[str | None]; content_sha256: Mapped[str | None]; raw_text: Mapped[str]; summary: Mapped[str]; domain_key: Mapped[str]; subject_ref: Mapped[str]; custom_tags: Mapped[list[str]]; metadata_json: Mapped[dict[str, Any]]; triage_report: Mapped[dict[str, Any] | None]; is_deleted: Mapped[bool]; deleted_at: Mapped[datetime | None]; original_folder_id: Mapped[str | None]; original_folder_path: Mapped[str | None]; prevent_delete: Mapped[bool]; source_url: Mapped[str | None]; default_shared_to_workspaces: Mapped[bool]; is_superseded: Mapped[bool]; supersedes_doc_id: Mapped[str | None]; superseded_by_doc_id: Mapped[str | None]; vector_indexing_state: Mapped[str]; is_redacted_for_server: Mapped[bool]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class DocumentSectionRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; token_estimate: Mapped[int]; text: Mapped[str]; schema_json: Mapped[dict[str, Any]]; extraction_status: Mapped[str]`
- Uses `db.schema`: `class ExtractedFactRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; table_id: Mapped[str | None]; row_index: Mapped[int | None]; metric: Mapped[str]; entity: Mapped[str]; period: Mapped[str]; numeric_value: Mapped[Decimal]; scale_factor: Mapped[Decimal]; normalized_value: Mapped[Decimal | None]; raw_value_text: Mapped[str]; iso_date: Mapped[str | None]; chunk_id: Mapped[str | None]; unit: Mapped[str]; currency: Mapped[str]; source_quote: Mapped[str]; metadata_json: Mapped[dict[str, Any]]; concept: Mapped[str]; part: Mapped[str]; stated_period: Mapped[str]; period_start: Mapped[date | None]; period_end: Mapped[date | None]; basis: Mapped[str]; print_step: Mapped[Decimal | None]; row_role: Mapped[str]; column_label: Mapped[str]; cell: Mapped[str]; check_state: Mapped[str]`
- Uses `db.schema`: `class ExtractedTableRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; sheet_name: Mapped[str]; table_purpose: Mapped[str]; headers: Mapped[list[str]]; column_semantics: Mapped[list[dict[str, Any]]]; rows: Mapped[list[dict[str, Any]]]; footnotes: Mapped[list[str]]; key_takeaways: Mapped[list[str]]; page_number: Mapped[int]; scale_factor: Mapped[Decimal]; unit_hint: Mapped[str]; currency_hint: Mapped[str]; row_count: Mapped[int]`
- Uses `db.schema`: `class GlobalLibraryRow(Base): owner_id: Mapped[str]; quota_limit_bytes: Mapped[int]; folders: Mapped[list[dict[str, Any]]]; folders_version: Mapped[int]; trashed_folders: Mapped[list[dict[str, Any]]]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class IngestionJobRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; stage: Mapped[str]; progress_pct: Mapped[int]; status: Mapped[str]; failed_section_ids: Mapped[list[str]]; checkpoint_json: Mapped[dict[str, Any]]; error_message: Mapped[str | None]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class WorkspaceRow(Base): id: Mapped[str]; owner_id: Mapped[str]; name: Mapped[str]; description: Mapped[str]; domain_key: Mapped[str]; domain_profile: Mapped[dict[str, Any]]; prompt_config: Mapped[dict[str, Any]]; air_gapped: Mapped[bool]; vault_enabled: Mapped[bool]; vault_server_indexing_opt_in: Mapped[bool]; folders: Mapped[list[dict[str, Any]]]; folders_version: Mapped[int]; scope: Mapped[dict[str, Any]]; global_library_policy: Mapped[dict[str, Any]]; rag_config: Mapped[dict[str, Any]]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `ingestion.embedding_texts`: `def chunk_content_text(*, folder_path: str, heading_path: str, llm_context: str, text: str) -> str`
- Uses `ingestion.embedding_texts`: `def chunk_context_text(*, heading_path: str, llm_context: str, meta_text: str, text: str) -> str`
- Uses `ingestion.embedding_texts`: `def chunk_meta_text(domains: Iterable[str], entity_names: Iterable[str], formula_symbols: Iterable[str]) -> str`
- Uses `ingestion.embedding_texts`: `def section_summary_text(heading_path: str, summary: str) -> str`
- Uses `ingestion.embedding_texts`: `def table_card_text(*, sheet_name: str, purpose: str, scale: str, currency: str, headers: Iterable[str]) -> str`
- Uses `rag_core.binary_parser`: `class ParsedTable: sheet_name: str; headers: list[str]; rows: list[dict[str, Any]]; page_number: int; scale_factor: float; scale_label: str; currency_hint: str; unit_hint: str; footnotes: tuple[str, ...]; title: str; hidden: bool; notes: tuple[str, ...]`
- Uses `rag_core.unified_chunker`: `class ChildChunk: chunk_id: str; parent_section_id: str; position: int; heading_path: str; page_start: int; page_end: int; start_line: int; end_line: int; is_table: bool; token_estimate: int; text: str; block_type: str; has_math: bool; formula_symbols: tuple[str, ...]`
- Makes `ingestion.row_passages`: `def passages_of_rows(tables: Sequence[ParsedTable], chunks: Sequence[ChildChunk]) -> list[list[str | None]]` — For every table the passage of each row, or None: the text of a long sheet leaves its middle rows out.

**Easy to get wrong**
- A row that no passage prints has no passage. Do not point to a neighbour.
- Go through the passages once. Searching all passages for each row takes minutes on a long sheet.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 11 1
```

**New file** `backend/ingestion/tests/test_row_passages.py`

```python
import time
from types import SimpleNamespace

from ingestion.row_passages import passages_of_rows
from rag_core.binary_parser import ParsedTable


def table(*rows, name="s"):
    return ParsedTable(name, ["شرح", "1402"], [{"شرح": a, "1402": b} for a, b in rows])


def passage(chunk_id, *rows):
    lines = [f"| {a} | {b} |" for a, b in rows]
    return SimpleNamespace(chunk_id=chunk_id, text="\n".join(["| شرح | 1402 |", "|---|---|", *lines]))


def test_every_row_has_the_passage_that_prints_it():
    income, balance = [("فروش", "10"), ("سود", 0)], [("نقد", "5"), ("سود", 0)]
    chunks = [passage("a", income[0]), passage("b", income[1]), passage("c", *balance)]
    # Both tables print the row «سود», and each one keeps its own passage.
    assert passages_of_rows([table(*income), table(*balance)], chunks) == [["a", "b"], ["c", "c"]]


def test_a_row_that_no_passage_prints_has_none():
    chunks = [passage("a", ("الف", "1")), passage("b", ("پ", "3"))]
    assert passages_of_rows([table(("الف", "1"), ("ب", "2"), ("پ", "3"), (None, None))], chunks) == [
        ["a", None, "b", None]
    ]
    assert passages_of_rows([table(("ت", "4"))], chunks) == [[None]]
    assert passages_of_rows([table(("الف", "1"))], []) == [[None]]


def test_a_long_sheet_takes_one_pass():
    rows = [(f"ردیف {i}", str(i)) for i in range(60_000)]
    chunks = [passage(str(i), *rows[i : i + 20]) for i in range(0, len(rows), 20)]
    started = time.perf_counter()
    found = passages_of_rows([table(*rows)], chunks)[0]
    assert found[59_999] == "59980" and None not in found
    assert time.perf_counter() - started < 5
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion/tests/test_row_passages.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'ingestion.row_passages'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 11 3
```

**Change** `backend/ingestion/pipeline.py`

```diff
diff --git a/backend/ingestion/pipeline.py b/backend/ingestion/pipeline.py
index 4b6904547..5f8195c64 100644
--- a/backend/ingestion/pipeline.py
+++ b/backend/ingestion/pipeline.py
@@ -38,6 +38,7 @@ from ingestion.embedding_texts import (
 )
 from ingestion.failed_jobs import TIMED_OUT, IngestionFailure, failure_message, record_job_failure
 from ingestion.parse_in_thread import parse_in_thread
+from ingestion.row_passages import passages_of_rows
 from ledger.aliases import load_aliases
 from ledger.document_facts import DocumentFact, facts_of_document
 from qdrant_store.client import QdrantVectorStore
@@ -812,6 +813,7 @@ async def _ingest_document(
                 aliases=await load_aliases(session, owner_id),
             )
             note_unread(register, ledger.unread)
+            row_passages = passages_of_rows(parse_result.tables, hierarchy.chunks)
             facts_by_table: dict[int, list[DocumentFact]] = defaultdict(list)
             for item in ledger.facts:
                 facts_by_table[item.table_index].append(item)
@@ -840,21 +842,6 @@ async def _ingest_document(
                     )
                 )
                 await session.flush()
-                # Locate the best matching ChildChunk for this table so ExtractedFactRow.chunk_id is populated.
-                table_chunk_id: str | None = None
-                for chk in hierarchy.chunks:
-                    if chk.is_table and chk.page_start <= tbl.page_number <= chk.page_end:
-                        if tbl.sheet_name in chk.heading_path or tbl.sheet_name in chk.text:
-                            table_chunk_id = chk.chunk_id
-                            break
-                        if table_chunk_id is None:
-                            table_chunk_id = chk.chunk_id
-                if table_chunk_id is None:
-                    table_chunk_id = next(
-                        (chk.chunk_id for chk in hierarchy.chunks if chk.page_start <= tbl.page_number <= chk.page_end),
-                        hierarchy.chunks[0].chunk_id if hierarchy.chunks else None,
-                    )
-
                 table_years: set[int] = set(jalali_years)
                 table_fact_metrics: set[str] = set()
                 for item in facts_by_table[t_idx]:
@@ -868,7 +855,7 @@ async def _ingest_document(
                             owner_id=owner_id,
                             document_id=document_id,
                             table_id=tbl_id,
-                            chunk_id=table_chunk_id,
+                            chunk_id=row_passages[t_idx][fact.row],
                             row_index=fact.row,
                             metric=fact.metric[:240],
                             entity=fact.entity[:240],
```

**New file** `backend/ingestion/row_passages.py`

```python
"""Find the passage that prints each row of a table, so that a figure opens at its own line."""

from __future__ import annotations

import re
from collections.abc import Sequence

from rag_core.binary_parser import ParsedTable
from rag_core.unified_chunker import ChildChunk

_LAYOUT = re.compile(r"[\s|\\]+")
_NEAR = 3


def passages_of_rows(tables: Sequence[ParsedTable], chunks: Sequence[ChildChunk]) -> list[list[str | None]]:
    """For every table the passage of each row, or None: the text of a long sheet leaves its middle rows out.

    Tables, rows and passages keep the order of the document. So the search goes on where the last row
    was found, and a long sheet needs one pass.
    """
    texts = [_LAYOUT.sub("", chunk.text) for chunk in chunks]

    def find(line: str, places: range) -> int | None:
        return next((i for i in places if line in texts[i]), None)

    passages: list[list[str | None]] = []
    place = 0
    for table in tables:
        cells = ([row.get(h) for h in table.headers] for row in table.rows)
        # An empty line would be found in every passage.
        lines = [_LAYOUT.sub("", "".join(str(c) for c in row if c is not None)) or "\0" for row in cells]
        # The same row may stand in two tables, so the passages after the last table come first.
        start = next(
            (
                found
                for line in lines[:_NEAR]
                for places in (range(place, len(texts)), range(place))
                if (found := find(line, places)) is not None
            ),
            None,
        )
        if start is None:
            passages.append([None] * len(lines))
            continue
        place = start
        rows: list[str | None] = []
        for line in lines:
            found = find(line, range(place, min(place + _NEAR, len(texts))))
            rows.append(None if found is None else chunks[found].chunk_id)
            place = place if found is None else found
        passages.append(rows)
    return passages
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion/tests/test_row_passages.py -q)
```

Expected: PASS, `3 passed`

Run, from the repository root:

```bash
(cd backend && uv run pytest ingestion -q)
```

Expected: PASS, `61 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 11
python3 docs/superpowers/plans/plan_step.py commit 2 11
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `fix(ingestion): open every figure at the passage that prints its row`

### Task 12: Routes of the register

**Why.** A person must be able to correct what was read, and to give a wording of their own a meaning. Stored facts then get a new identity. Their values never change.

**Files**
- Create: `backend/document_register/router.py`
- Create: `backend/ledger/rekey.py`
- Change: `backend/server/v2_api.py`
- Create (test): `backend/tests/test_register_end_to_end.py`
- Change: `lib/api-fields.json`

**Interfaces**
- Uses `access_control.workspace_guard`: `def assert_document_access(role: str, gate: Any, *, document_id: str, folder_id: str | None, folders: list[dict[str, Any]], write: bool=False, purge: bool=False) -> None`
- Uses `access_control.workspace_guard`: `async def require_workspace_write_context(session: Any, workspace_id: str, caller_uid: str, *, require_vault_indexable: bool=False) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]`
- Uses `auth.dependency`: `async def require_user(request: Request) -> AuthenticatedUser`
- Uses `auth.protocol`: `class AuthenticatedUser: uid: str; email: str | None; email_verified: bool; auth_time: int; display_name: str | None; session_id: str | None; system_role: str`
- Uses `db.rls`: `async def tenant_session(session_factory: Any, uid: str) -> AsyncIterator[Any]`
- Uses `db.schema`: `class ConceptAliasRow(Base): owner_id: Mapped[str]; name: Mapped[str]; concept: Mapped[str]`
- Uses `db.schema`: `class DocumentRegisterRow(Base): document_id: Mapped[str]; owner_id: Mapped[str]; company: Mapped[str]; basis: Mapped[str]; audited: Mapped[bool | None]; issued_on: Mapped[date | None]; period_start: Mapped[date | None]; period_end: Mapped[date | None]; year_end_month: Mapped[int]; evidence: Mapped[dict[str, str]]; set_by_person: Mapped[list[str]]; unread_count: Mapped[int]; unread_cells: Mapped[list[str]]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class DocumentRow(Base): id: Mapped[str]; owner_id: Mapped[str]; container_type: Mapped[str]; container_id: Mapped[str]; folder_id: Mapped[str | None]; folder_path: Mapped[str | None]; title: Mapped[str]; format: Mapped[str]; size_bytes: Mapped[int]; storage_driver: Mapped[str | None]; storage_key: Mapped[str | None]; content_sha256: Mapped[str | None]; raw_text: Mapped[str]; summary: Mapped[str]; domain_key: Mapped[str]; subject_ref: Mapped[str]; custom_tags: Mapped[list[str]]; metadata_json: Mapped[dict[str, Any]]; triage_report: Mapped[dict[str, Any] | None]; is_deleted: Mapped[bool]; deleted_at: Mapped[datetime | None]; original_folder_id: Mapped[str | None]; original_folder_path: Mapped[str | None]; prevent_delete: Mapped[bool]; source_url: Mapped[str | None]; default_shared_to_workspaces: Mapped[bool]; is_superseded: Mapped[bool]; supersedes_doc_id: Mapped[str | None]; superseded_by_doc_id: Mapped[str | None]; vector_indexing_state: Mapped[str]; is_redacted_for_server: Mapped[bool]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class ExtractedFactRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; table_id: Mapped[str | None]; row_index: Mapped[int | None]; metric: Mapped[str]; entity: Mapped[str]; period: Mapped[str]; numeric_value: Mapped[Decimal]; scale_factor: Mapped[Decimal]; normalized_value: Mapped[Decimal | None]; raw_value_text: Mapped[str]; iso_date: Mapped[str | None]; chunk_id: Mapped[str | None]; unit: Mapped[str]; currency: Mapped[str]; source_quote: Mapped[str]; metadata_json: Mapped[dict[str, Any]]; concept: Mapped[str]; part: Mapped[str]; stated_period: Mapped[str]; period_start: Mapped[date | None]; period_end: Mapped[date | None]; basis: Mapped[str]; print_step: Mapped[Decimal | None]; row_role: Mapped[str]; column_label: Mapped[str]; cell: Mapped[str]; check_state: Mapped[str]`
- Uses `db.schema`: `class ExtractedTableRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; sheet_name: Mapped[str]; table_purpose: Mapped[str]; headers: Mapped[list[str]]; column_semantics: Mapped[list[dict[str, Any]]]; rows: Mapped[list[dict[str, Any]]]; footnotes: Mapped[list[str]]; key_takeaways: Mapped[list[str]]; page_number: Mapped[int]; scale_factor: Mapped[Decimal]; unit_hint: Mapped[str]; currency_hint: Mapped[str]; row_count: Mapped[int]`
- Uses `document_register.save`: `def header_of(row: DocumentRegisterRow) -> Header`
- Uses `ledger.aliases`: `async def load_aliases(session: Any, owner_id: str) -> dict[str, str]`
- Uses `ledger.concepts`: `CONCEPTS: tuple[Concept, ...] = (Concept('revenue', 'درآمد عملیاتی', 'flow', ('درآمد عملیاتی', 'درآمدهای عملی…`
- Uses `ledger.concepts`: `def concept_key(metric: str, aliases: dict[str, str] | None=None) -> str`
- Uses `ledger.concepts`: `def name_key(text: str) -> str`
- Uses `ledger.from_table`: `def is_balance(concept: str, metric: str, place: str) -> bool`
- Uses `ledger.from_table`: `def period_dates(stated: str, report: FiscalPeriod | None, *, column: str, balance: bool, year_end_month: int) -> tuple[date | None, date | None]`
- Uses `security_guard.schemas`: `class ApiModel(BaseModel)`
- Uses `security_guard.validators`: `def validate_safe_id(value: str, field_name: str='id') -> str`
- Makes `document_register.router`: `class RegisterBody(ApiModel): company: str | None; basis: Literal['', 'consolidated', 'separate'] | None; audited: bool | None; issued_on: date | None; period_start: date | None; period_end: date | None; year_end_month: int | None` — Only the fields that are sent change.
- Makes `document_register.router`: `class AliasBody(ApiModel): wording: str; concept: str`
- Makes `document_register.router`: `async def open_register(document_id: str, request: Request, user: AuthenticatedUser=Depends(require_user)) -> dict[str, Any]`
- Makes `document_register.router`: `async def correct_register(document_id: str, body: RegisterBody, request: Request, user: AuthenticatedUser=Depends(require_user)) -> dict[str, Any]`
- Makes `document_register.router`: `async def list_concepts(request: Request, user: AuthenticatedUser=Depends(require_user)) -> dict[str, Any]`
- Makes `document_register.router`: `async def set_alias(body: AliasBody, request: Request, user: AuthenticatedUser=Depends(require_user)) -> dict[str, Any]` — Give one wording a meaning in all documents of this owner.
- Makes `ledger.rekey`: `async def rekey_document(session: Any, register: DocumentRegisterRow, aliases: dict[str, str] | None) -> int` — Return how many facts changed. Without `aliases` every fact keeps the meaning that it has.

**Easy to get wrong**
- Only fields that are sent change (`exclude_unset`).
- A member corrects a document without knowing the owner's private wordings.
- A new request body changes `lib/api-fields.json`. The change is part of this step.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 12 1
```

**New file** `backend/tests/test_register_end_to_end.py`

```python
"""From an Excel report to its register and back, on real Postgres and Qdrant. Runs with LENZ_E2E=1."""

from __future__ import annotations

import time

import pytest

from tests.test_end_to_end import _person, client, model_url, pytestmark  # noqa: F401
from tests.workbook import workbook

REPORT = workbook(
    {
        "سود و زیان": [
            ["شرکت آلفا (سهامی عام)"],
            ["صورت سود و زیان جداگانه"],
            ["سال مالی منتهی به 29 اسفند 1402"],
            ["تاریخ تایید: 1403/04/10"],
            ["مبالغ به میلیون ریال"],
            ["شرح", "1402", "1401"],
            ["عواید اصلی", "1,000", "800"],
            ["سایر درآمدها", "؟", "5"],
        ]
    }
)


@pytest.fixture
def report(client, model_url):  # noqa: F811
    _, token = _person(client, "مدیر مالی")
    client.headers["Authorization"] = f"Bearer {token}"
    workspace_id = client.post("/api/v2/workspaces", json={"name": "مالی"}).json()["workspace"]["id"]
    config = {
        "llmBaseUrl": model_url,
        "llmModelId": "stand-in",
        "embeddingBaseUrl": model_url,
        "embeddingModelId": "stand-in",
        "embeddingDimensions": 768,
    }
    assert client.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200
    sent = client.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id},
        files={"file": ("گزارش 1402.xlsx", REPORT, "application/octet-stream")},
    ).json()
    for _ in range(120):
        job = client.get(f"/api/v2/ingestion/jobs/{sent['jobId']}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.25)
    assert job["status"] == "ready", job
    return client, sent["documentId"]


def test_the_register_says_what_the_report_is(report):
    api, document_id = report
    register = api.get(f"/api/v2/register/documents/{document_id}").json()["register"]
    assert (register["company"], register["basis"]) == ("آلفا", "separate")
    assert (register["periodStart"], register["periodEnd"]) == ("2023-03-21", "2024-03-19")
    assert register["issuedOn"] == "2024-06-30"
    assert register["unreadCells"] == ["سود و زیان!B8"], register


def test_a_correction_and_a_wording_give_stored_facts_a_new_meaning(report):
    api, document_id = report
    corrected = api.patch(f"/api/v2/register/documents/{document_id}", json={"company": "بتا"}).json()["register"]
    assert (corrected["company"], corrected["setByPerson"]) == ("بتا", ["company"])
    assert api.patch(f"/api/v2/register/documents/{document_id}", json={"company": None}).status_code == 422

    named = api.put("/api/v2/register/aliases", json={"wording": "عواید اصلی", "concept": "revenue"})
    assert named.json() == {"changedFacts": 2}, named.text
    assert api.put("/api/v2/register/aliases", json={"wording": "الف", "concept": "nothing"}).status_code == 422


def test_a_stranger_cannot_open_the_register(report):
    api, document_id = report
    _, stranger = _person(api, "غریبه")
    reply = api.get(f"/api/v2/register/documents/{document_id}", headers={"Authorization": f"Bearer {stranger}"})
    assert reply.status_code == 404
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_register_end_to_end.py
```

Expected: FAIL, `2 failed, 1 passed`. The first reason is `KeyError: 'register'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 12 3
```

**New file** `backend/document_register/router.py`

```python
"""Read and correct what the system knows about a document, and give the owner's own wordings a meaning."""

from __future__ import annotations

from datetime import date
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import delete, select

from access_control.workspace_guard import assert_document_access, require_workspace_write_context
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import ConceptAliasRow, DocumentRegisterRow, DocumentRow
from ledger.aliases import load_aliases
from ledger.concepts import CONCEPTS, name_key
from ledger.rekey import rekey_document
from security_guard.schemas import ApiModel, to_camel
from security_guard.validators import validate_safe_id

router = APIRouter(prefix="/register", tags=["register"])


class RegisterBody(ApiModel):
    """Only the fields that are sent change."""

    company: str | None = Field(default=None, max_length=240)
    basis: Literal["", "consolidated", "separate"] | None = None
    audited: bool | None = None
    issued_on: date | None = None
    period_start: date | None = None
    period_end: date | None = None
    year_end_month: int | None = Field(default=None, ge=1, le=12)


class AliasBody(ApiModel):
    wording: str = Field(min_length=1, max_length=240)
    # Empty removes the meaning.
    concept: str = Field(default="", max_length=200)


def _session_factory(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool.session_factory


def _serialize(row: DocumentRegisterRow) -> dict[str, Any]:
    return {
        "documentId": row.document_id,
        "company": row.company,
        "basis": row.basis,
        "audited": row.audited,
        "issuedOn": row.issued_on and row.issued_on.isoformat(),
        "periodStart": row.period_start and row.period_start.isoformat(),
        "periodEnd": row.period_end and row.period_end.isoformat(),
        "yearEndMonth": row.year_end_month,
        "evidence": row.evidence,
        "setByPerson": [to_camel(name) for name in row.set_by_person],
        "unreadCount": row.unread_count,
        "unreadCells": row.unread_cells,
    }


async def _may_write(session: Any, doc: DocumentRow, uid: str) -> None:
    if doc.container_type == "workspace":
        ws, role, gate = await require_workspace_write_context(session, doc.container_id, uid)
        assert_document_access(
            role, gate, document_id=doc.id, folder_id=doc.folder_id, folders=list(ws.folders or []), write=True
        )
    elif doc.owner_id != uid:
        raise HTTPException(status_code=403, detail="فقط مالک سند می‌تواند شناسنامه‌ی آن را تغییر دهد.")


@router.get("/documents/{document_id}")
async def open_register(
    document_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        row = await session.get(DocumentRegisterRow, validate_safe_id(document_id, "document_id"))
        if row is None:
            raise HTTPException(
                status_code=404, detail="برای این سند شناسنامه‌ای ثبت نشده است. سند را دوباره نمایه کنید."
            )
        return {"register": _serialize(row)}


@router.patch("/documents/{document_id}")
async def correct_register(
    document_id: str, body: RegisterBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        doc = await session.get(DocumentRow, validate_safe_id(document_id, "document_id"))
        row = await session.get(DocumentRegisterRow, doc.id) if doc is not None else None
        if doc is None or row is None:
            raise HTTPException(status_code=404, detail="سند پیدا نشد.")
        await _may_write(session, doc, user.uid)
        sent = {name: getattr(body, name) for name in body.model_fields_set}
        for name in ("company", "basis", "year_end_month"):
            if sent.get(name, "") is None:
                raise HTTPException(status_code=422, detail="این فیلد نمی‌تواند null باشد.")
        for name, value in sent.items():
            setattr(row, name, value)
        row.set_by_person = sorted({*row.set_by_person, *sent})
        await session.flush()
        # Only the owner can read the owner's wordings. For a member the facts keep the meaning that they have.
        aliases = await load_aliases(session, user.uid) if row.owner_id == user.uid else None
        changed = await rekey_document(session, row, aliases)
        return {"register": _serialize(row), "changedFacts": changed}


@router.get("/concepts")
async def list_concepts(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, Any]:
    async with tenant_session(_session_factory(request), user.uid) as session:
        aliases = await load_aliases(session, user.uid)
    return {
        "concepts": [{"key": c.key, "label": c.label, "kind": c.kind} for c in CONCEPTS],
        "aliases": [{"name": name, "concept": concept} for name, concept in sorted(aliases.items())],
    }


@router.put("/aliases")
async def set_alias(
    body: AliasBody, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    """Give one wording a meaning in all documents of this owner."""
    if body.concept and body.concept not in {c.key for c in CONCEPTS}:
        raise HTTPException(status_code=422, detail="این رقم در فهرست رقم‌های شناخته‌شده نیست.")
    name = name_key(body.wording)
    async with tenant_session(_session_factory(request), user.uid) as session:
        await session.execute(
            delete(ConceptAliasRow).where(ConceptAliasRow.owner_id == user.uid, ConceptAliasRow.name == name)
        )
        if body.concept:
            session.add(ConceptAliasRow(owner_id=user.uid, name=name, concept=body.concept))
        await session.flush()
        aliases = await load_aliases(session, user.uid)
        rows = await session.execute(select(DocumentRegisterRow).where(DocumentRegisterRow.owner_id == user.uid))
        changed = sum([await rekey_document(session, row, aliases) for row in rows.scalars().all()])
    return {"changedFacts": changed}
```

**New file** `backend/ledger/rekey.py`

```python
"""Give stored facts a new identity after a person corrects the register or names a wording. Values never change."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select, update

from db.schema import DocumentRegisterRow, ExtractedFactRow, ExtractedTableRow
from document_register.save import header_of
from ledger.concepts import concept_key
from ledger.from_table import is_balance, period_dates


async def rekey_document(session: Any, register: DocumentRegisterRow, aliases: dict[str, str] | None) -> int:
    """Return how many facts changed. Without `aliases` every fact keeps the meaning that it has."""
    fact = ExtractedFactRow
    groups = await session.execute(
        select(
            fact.metric,
            fact.stated_period,
            fact.column_label,
            fact.concept,
            fact.period_start,
            fact.period_end,
            fact.table_id,
            ExtractedTableRow.sheet_name,
        )
        .join(ExtractedTableRow, ExtractedTableRow.id == fact.table_id)
        .where(fact.document_id == register.document_id)
        .distinct()
    )
    report = header_of(register).period
    changed = 0
    for metric, stated, column, concept, start, end, table_id, sheet in groups.all():
        key = concept if aliases is None else concept_key(metric, aliases)
        balance = is_balance(key, metric, sheet) or (end is not None and start is None and key.startswith("own:"))
        dates = period_dates(stated, report, column=column, balance=balance, year_end_month=register.year_end_month)
        if (key, *dates) == (concept, start, end):
            continue
        result = await session.execute(
            update(fact)
            .where(
                fact.document_id == register.document_id,
                fact.table_id == table_id,
                fact.metric == metric,
                fact.stated_period == stated,
                fact.column_label == column,
                fact.period_start.is_not_distinct_from(start),
                fact.period_end.is_not_distinct_from(end),
            )
            .values(concept=key, period_start=dates[0], period_end=dates[1])
        )
        changed += result.rowcount
    return changed
```

**Change** `backend/server/v2_api.py`

```diff
diff --git a/backend/server/v2_api.py b/backend/server/v2_api.py
index 6286000e9..2246c338c 100644
--- a/backend/server/v2_api.py
+++ b/backend/server/v2_api.py
@@ -24,6 +24,7 @@ from connections.router import router as connections_router
 from db.engine import create_database_pool
 from db.rls import tenant_session
 from db.settings import DatabaseSettings
+from document_register.router import router as document_register_router
 from domain_profiles.router import router as domain_profiles_router
 from eval.router import router as eval_router
 from global_library.router import router as global_library_router
@@ -132,6 +133,7 @@ def v2_api() -> APIRouter:
     router.include_router(access_router)
     router.include_router(vault_router)
     router.include_router(eval_router)
+    router.include_router(document_register_router)
     router.include_router(connections_router)
     router.include_router(settings_router)
     router.include_router(domain_profiles_router)
```

**Change** `lib/api-fields.json`

```diff
diff --git a/lib/api-fields.json b/lib/api-fields.json
index 502529ac0..82614c26d 100644
--- a/lib/api-fields.json
+++ b/lib/api-fields.json
@@ -66,6 +66,15 @@
     "riskLevel",
     "status"
   ],
+  "PATCH /register/documents/{document_id}": [
+    "audited",
+    "basis",
+    "company",
+    "issuedOn",
+    "periodEnd",
+    "periodStart",
+    "yearEndMonth"
+  ],
   "PATCH /settings/egress-hosts/{rule_id}": [
     "allowed",
     "category",
@@ -379,6 +388,10 @@
     "userTemplate",
     "workspaceId"
   ],
+  "PUT /register/aliases": [
+    "concept",
+    "wording"
+  ],
   "PUT /research/threads": [
     "id",
     "includeGlobalLibrary",
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_register_end_to_end.py
```

Expected: PASS, `3 passed`

Run, from the repository root:

```bash
(cd backend && uv run pytest tests/test_interface_fields.py -q)
```

Expected: PASS, `1 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 12
python3 docs/superpowers/plans/plan_step.py commit 2 12
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(register): open and correct what the system knows about a document`

### Task 13: Jalali dates in the interface

**Why.** People type ۱۴۰۲/۱۲/۲۹ and the API takes ISO dates.

**Files**
- Create (test): `lib/jalali-date.test.ts`
- Create: `lib/jalali-date.ts`

**Easy to get wrong**
- Esfand 30 exists only in leap years. A day that does not exist gives `null`.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 13 1
```

**New file** `lib/jalali-date.test.ts`

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { fromJalali, toJalali } from "./jalali-date";

test("a date keeps its day in both directions", () => {
  assert.equal(toJalali("2024-03-19"), "1402/12/29");
  assert.equal(fromJalali("۱۴۰۲/۱۲/۲۹"), "2024-03-19");
  assert.equal(fromJalali("1403/1/1"), "2024-03-20");
  assert.equal(fromJalali("1403/12/30"), "2025-03-20");
  for (let day = 0; day < 1500; day += 1) {
    const iso = new Date(Date.UTC(2021, 0, 1) + day * 86_400_000).toISOString().slice(0, 10);
    assert.equal(fromJalali(toJalali(iso)), iso);
  }
});

test("a day that does not exist gives nothing", () => {
  for (const text of ["1402/12/30", "1402/13/01", "1402/7/31", "2024-03-19", "", "دیروز"]) {
    assert.equal(fromJalali(text), null, text);
  }
  assert.equal(toJalali(null), "");
});
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
npx tsx --test lib/jalali-date.test.ts
```

Expected: FAIL, 1 failed. The first reason is `Cannot find module './jalali-date'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 13 3
```

**New file** `lib/jalali-date.ts`

```ts
const formatter = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const DAY = 86_400_000;

/** "2024-03-19" becomes "1402/12/29". Anything that is not a date gives an empty text. */
export function toJalali(iso: string | null | undefined): string {
  const time = Date.parse(`${iso ?? ""}T00:00:00Z`);
  if (Number.isNaN(time)) return "";
  const parts = Object.fromEntries(formatter.formatToParts(time).map((p) => [p.type, p.value]));
  return `${parts.year}/${parts.month}/${parts.day}`;
}

/** "۱۴۰۲/۱۲/۲۹" becomes "2024-03-19". A day that does not exist, such as 1402/12/30, gives null. */
export function fromJalali(text: string): string | null {
  const ascii = text.trim().replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const match = /^(1[2-5]\d{2})[/-](\d{1,2})[/-](\d{1,2})$/.exec(ascii);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const wanted = `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
  // Nowruz moves by a day or two between years, so the days around the estimate are compared.
  const estimate = Date.UTC(year + 621, 2, 21) + ((month - 1) * 31 - Math.max(0, month - 7) + day - 1) * DAY;
  for (let shift = -3; shift <= 3; shift += 1) {
    const iso = new Date(estimate + shift * DAY).toISOString().slice(0, 10);
    if (toJalali(iso) === wanted) return iso;
  }
  return null;
}
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
npx tsx --test lib/jalali-date.test.ts
```

Expected: PASS, 2 tests

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 13
python3 docs/superpowers/plans/plan_step.py commit 2 13
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(interface): convert between Jalali and ISO dates`

### Task 14: The register panel

**Why.** The tab «شناسنامه» shows every field with the words that it was read from.

**Files**
- Create: `components/workspace/document-register/figure-wordings.tsx`
- Create: `components/workspace/document-register/register-fields.ts`
- Create: `components/workspace/document-register/register-panel.tsx`
- Change: `components/workspace/document-structure-inspector.tsx`
- Change: `lib/types.ts`
- Change: `lib/v2-client.ts`
- Create: `lib/v2-preview-runtime/document-register.ts`
- Change: `lib/v2-preview-runtime/router.ts`
- Change: `lib/v2-preview-runtime/workspaces-and-docs.ts`

**Easy to get wrong**
- ESLint forbids setting state directly in an effect. Use `key` to reset a component.
- The preview runtime must answer the new routes, or the preview breaks.

- [ ] **Step 1: Write the files**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 14 1
```

**New file** `components/workspace/document-register/figure-wordings.tsx`

```tsx
"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toPersianDigits } from "@/lib/research-engine";
import type { FigureConcept, FigureWording } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

/** Tell the system that a wording of your own reports, such as «عواید اصلی», is a figure that it knows. */
export function FigureWordings() {
  const [concepts, setConcepts] = useState<FigureConcept[]>([]);
  const [wordings, setWordings] = useState<FigureWording[]>([]);
  const [wording, setWording] = useState("");
  const [concept, setConcept] = useState("");

  const load = () =>
    v2Client
      .listConcepts()
      .then((reply) => {
        setConcepts(reply.concepts);
        setWordings(reply.aliases);
      })
      .catch(() => undefined);
  useEffect(() => {
    void load();
  }, []);

  const set = async (name: string, key: string) => {
    try {
      const reply = await v2Client.setFigureWording({ wording: name, concept: key });
      toast.success(`معنای ${toPersianDigits(reply.changedFacts)} رقم به‌روز شد.`);
      setWording("");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (concepts.length === 0) return null;
  return (
    <section className="space-y-2 border-t border-border/60 pt-3">
      <h4 className="font-semibold text-foreground">عبارت‌های خاص گزارش‌های شما</h4>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        اگر جدول‌های شما رقمی را با نام دیگری می‌نویسند، اینجا بگویید آن عبارت کدام رقم است. این معنی در همه‌ی سندهای شما
        به کار می‌رود.
      </p>
      {wordings.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-2">
          <span>
            «{item.name}» یعنی {concepts.find((c) => c.key === item.concept)?.label ?? item.concept}
          </span>
          <Button type="button" size="sm" variant="ghost" onClick={() => set(item.name, "")}>
            حذف
          </Button>
        </div>
      ))}
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (wording.trim() && concept) void set(wording.trim(), concept);
        }}
      >
        <Input
          aria-label="عبارت جدول"
          placeholder="عبارت جدول"
          className="w-40 flex-1"
          value={wording}
          onChange={(e) => setWording(e.target.value)}
        />
        <select
          aria-label="رقم"
          className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
        >
          <option value="">کدام رقم؟</option>
          {concepts.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
        <Button type="submit" size="sm" variant="outline" disabled={!wording.trim() || !concept}>
          ثبت
        </Button>
      </form>
    </section>
  );
}
```

**New file** `components/workspace/document-register/register-fields.ts`

```ts
import { fromJalali, toJalali } from "@/lib/jalali-date";
import type { DocumentRegister } from "@/lib/types";

export interface RegisterField {
  name: keyof DocumentRegister;
  label: string;
  kind: "text" | "date" | "month" | "yesNo";
  options?: Record<string, string>;
  /** The key of `evidence`, when it is not the name of the field. */
  evidence?: string;
}

export const REGISTER_FIELDS: RegisterField[] = [
  { name: "company", label: "شرکت", kind: "text" },
  {
    name: "basis",
    label: "مبنای صورت‌ها",
    kind: "text",
    options: { "": "نامشخص", consolidated: "تلفیقی", separate: "جداگانه" },
  },
  { name: "audited", label: "حسابرسی", kind: "yesNo", options: { "": "نامشخص", yes: "شده", no: "نشده" } },
  { name: "issuedOn", label: "تاریخ تأیید", kind: "date", evidence: "issued_on" },
  { name: "periodStart", label: "آغاز دوره", kind: "date", evidence: "period" },
  { name: "periodEnd", label: "پایان دوره", kind: "date", evidence: "period" },
  { name: "yearEndMonth", label: "ماه پایان سال مالی", kind: "month" },
];

/** The value as the person sees and types it. */
export function showField(field: RegisterField, register: DocumentRegister): string {
  const value = register[field.name];
  if (field.kind === "date") return toJalali(value as string | null);
  if (field.kind === "yesNo") return value === null ? "" : value ? "yes" : "no";
  return String(value ?? "");
}

/** What the person typed, as the API wants it. `undefined`: it cannot be read. */
export function readField(field: RegisterField, text: string): string | number | boolean | null | undefined {
  const typed = text.trim();
  if (field.kind === "date") return typed ? (fromJalali(typed) ?? undefined) : null;
  if (field.kind === "yesNo") return typed === "" ? null : typed === "yes";
  if (field.kind === "month") {
    const month = Number(typed.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))));
    return Number.isInteger(month) && month >= 1 && month <= 12 ? month : undefined;
  }
  return typed;
}
```

**New file** `components/workspace/document-register/register-panel.tsx`

```tsx
"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FigureWordings } from "@/components/workspace/document-register/figure-wordings";
import { REGISTER_FIELDS, readField, showField } from "@/components/workspace/document-register/register-fields";
import { toPersianDigits } from "@/lib/research-engine";
import type { DocumentRegister } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

const CONTROL =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** What the system read about this document. Every calculation rests on it, so a person can correct each field. */
export function RegisterPanel({ documentId }: { documentId: string }) {
  const [register, setRegister] = useState<DocumentRegister | null>(null);
  const [problem, setProblem] = useState("");
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let shown = true;
    v2Client
      .getDocumentRegister(documentId)
      .then((reply) => shown && setRegister(reply.register))
      .catch((error: Error) => shown && setProblem(error.message));
    return () => {
      shown = false;
    };
  }, [documentId]);

  if (problem) return <p className="text-xs text-muted-foreground leading-relaxed">{problem}</p>;
  if (!register) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="در حال خواندن" />;

  const save = async () => {
    const changes: Record<string, unknown> = {};
    for (const field of REGISTER_FIELDS) {
      const text = draft?.[field.name];
      if (text === undefined || text === showField(field, register)) continue;
      const read = readField(field, text);
      if (read === undefined) {
        toast.error(`مقدار «${field.label}» درست نیست.`);
        return;
      }
      changes[field.name] = read;
    }
    setSaving(true);
    try {
      const reply = await v2Client.updateDocumentRegister(documentId, changes);
      setRegister(reply.register);
      setDraft(null);
      toast.success(`شناسنامه ذخیره شد و معنای ${toPersianDigits(reply.changedFacts)} رقم به‌روز شد.`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <dl className="space-y-2.5">
        {REGISTER_FIELDS.map((field) => {
          const value = showField(field, register);
          const id = `register-${field.name}`;
          return (
            <div key={field.name} className="grid grid-cols-[8rem_1fr] items-start gap-2">
              <dt className="pt-1 text-muted-foreground">
                <label htmlFor={draft ? id : undefined}>{field.label}</label>
              </dt>
              <dd className="space-y-0.5 text-foreground">
                {draft === null ? (
                  <span className="block pt-1">{field.options?.[value] ?? (toPersianDigits(value) || "—")}</span>
                ) : field.options ? (
                  <select
                    id={id}
                    className={CONTROL}
                    value={draft[field.name] ?? value}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                  >
                    {Object.entries(field.options).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={id}
                    className={CONTROL}
                    placeholder={field.kind === "date" ? "۱۴۰۲/۱۲/۲۹" : undefined}
                    value={draft[field.name] ?? value}
                    onChange={(e) => setDraft({ ...draft, [field.name]: e.target.value })}
                  />
                )}
                {draft === null && register.setByPerson.includes(field.name) ? (
                  <span className="block text-[11px] text-primary">اصلاح‌شده به دست کاربر</span>
                ) : (
                  register.evidence[field.evidence ?? field.name] && (
                    <span className="block text-[11px] text-muted-foreground">
                      از متن سند: «{register.evidence[field.evidence ?? field.name]}»
                    </span>
                  )
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="flex gap-2">
        {draft === null ? (
          <Button type="button" size="sm" variant="outline" onClick={() => setDraft({})}>
            اصلاح شناسنامه
          </Button>
        ) : (
          <>
            <Button type="button" size="sm" onClick={save} disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              ذخیره
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)} disabled={saving}>
              انصراف
            </Button>
          </>
        )}
      </div>

      {register.unreadCount > 0 && (
        <div className="space-y-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2">
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            {toPersianDigits(register.unreadCount)} خانه‌ی جدول خوانده نشد و در محاسبه‌ها نیست
          </p>
          <ul className="list-inside list-disc text-[11px] text-muted-foreground">
            {register.unreadCells.slice(0, 20).map((cell) => (
              <li key={cell}>
                <bdi>{cell}</bdi>
              </li>
            ))}
          </ul>
        </div>
      )}

      <FigureWordings />
    </div>
  );
}
```

**Change** `components/workspace/document-structure-inspector.tsx`

```diff
diff --git a/components/workspace/document-structure-inspector.tsx b/components/workspace/document-structure-inspector.tsx
index 70f887a98..86ea2a334 100644
--- a/components/workspace/document-structure-inspector.tsx
+++ b/components/workspace/document-structure-inspector.tsx
@@ -21,6 +21,7 @@ import { AnimatePresence, motion } from "motion/react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
+import { RegisterPanel } from "@/components/workspace/document-register/register-panel";
 import { toPersianDigits } from "@/lib/research-engine";
 import type {
   DefinedTermEntry,
@@ -395,7 +396,7 @@ export function DocumentStructureInspector({
 
       {/* Inspector Tabs */}
       <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-3">
-        <TabsList className="grid w-full grid-cols-4 h-9">
+        <TabsList className="grid w-full grid-cols-5 h-9">
           <TabsTrigger value="sections" className="text-[11px] px-1.5">
             بخش‌ها ({toPersianDigits(sections.length)})
           </TabsTrigger>
@@ -408,8 +409,15 @@ export function DocumentStructureInspector({
           <TabsTrigger value="chunks" className="text-[11px] px-1.5">
             قطعات ({toPersianDigits(doc.chunkCount ?? doc.chunks.length)})
           </TabsTrigger>
+          <TabsTrigger value="register" className="text-[11px] px-1.5">
+            شناسنامه
+          </TabsTrigger>
         </TabsList>
 
+        <TabsContent value="register" className="mt-0">
+          <RegisterPanel key={doc.id} documentId={doc.id} />
+        </TabsContent>
+
         {/* Tab 1: Parent Sections */}
         <TabsContent value="sections" className="space-y-2.5 mt-0">
           {sections.length === 0 ? (
```

**Change** `lib/types.ts`

```diff
diff --git a/lib/types.ts b/lib/types.ts
index e243fc7fa..5b2c08fc3 100644
--- a/lib/types.ts
+++ b/lib/types.ts
@@ -496,6 +496,35 @@ export interface NumericAuditReport {
   groundedCount: number;
   ungroundedIssues: NumericAuditIssue[];
 }
+
+/** What a document is. Dates are ISO days; null means that the document does not say. */
+export interface DocumentRegister {
+  documentId: string;
+  company: string;
+  basis: "" | "consolidated" | "separate";
+  audited: boolean | null;
+  issuedOn: string | null;
+  periodStart: string | null;
+  periodEnd: string | null;
+  yearEndMonth: number;
+  /** Field name to the words of the document that it was read from. */
+  evidence: Record<string, string>;
+  setByPerson: string[];
+  unreadCount: number;
+  unreadCells: string[];
+}
+
+export interface FigureConcept {
+  key: string;
+  label: string;
+  kind: string;
+}
+
+export interface FigureWording {
+  name: string;
+  concept: string;
+}
+
 export interface ResearchMessage {
   id: string;
   role: "user" | "assistant";
```

**Change** `lib/v2-client.ts`

```diff
diff --git a/lib/v2-client.ts b/lib/v2-client.ts
index c5b9396a1..db683ba28 100644
--- a/lib/v2-client.ts
+++ b/lib/v2-client.ts
@@ -1,12 +1,15 @@
 import type {
   ApiConnection,
   ArtifactKind,
+  DocumentRegister,
   DomainProfileConfig,
   EffectiveModel,
   EgressCategory,
   EgressHost,
   EmbeddingIndex,
   EmbeddingRunnerKind,
+  FigureConcept,
+  FigureWording,
   GlobalLibraryState,
   JobPack,
   PromptStage,
@@ -638,6 +641,26 @@ export const v2Client = {
   deleteArtifact: (artifactId: string) =>
     v2Fetch<{ deleted: boolean }>(`/studio/${encodeURIComponent(artifactId)}`, { method: "DELETE" }),
 
+  // Document register and the wordings of figures
+  getDocumentRegister: (docId: string) =>
+    v2Fetch<{ register: DocumentRegister }>(`/register/documents/${encodeURIComponent(docId)}`),
+  updateDocumentRegister: (
+    docId: string,
+    body: Partial<
+      Pick<
+        DocumentRegister,
+        "company" | "basis" | "audited" | "issuedOn" | "periodStart" | "periodEnd" | "yearEndMonth"
+      >
+    >
+  ) =>
+    v2Fetch<{ register: DocumentRegister; changedFacts: number }>(
+      `/register/documents/${encodeURIComponent(docId)}`,
+      { method: "PATCH", body }
+    ),
+  listConcepts: () => v2Fetch<{ concepts: FigureConcept[]; aliases: FigureWording[] }>("/register/concepts"),
+  setFigureWording: (body: { wording: string; concept: string }) =>
+    v2Fetch<{ changedFacts: number }>("/register/aliases", { method: "PUT", body }),
+
   // Redline & Questionnaires
   listRedlines: (workspaceId: string) =>
     v2Fetch<{ clauses: RedlineClause[] }>(`/redline/workspaces/${encodeURIComponent(workspaceId)}`),
```

**New file** `lib/v2-preview-runtime/document-register.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import { findOpenDocument } from "@/lib/v2-preview-runtime/workspaces-and-docs";
import type { DocumentRegister } from "@/lib/types";

// The preview reads no tables, so a register starts empty and lives until the process ends.
const registers = new Map<string, DocumentRegister>();

function registerOf(documentId: string): DocumentRegister {
  return (
    registers.get(documentId) ?? {
      documentId,
      company: "",
      basis: "",
      audited: null,
      issuedOn: null,
      periodStart: null,
      periodEnd: null,
      yearEndMonth: 12,
      evidence: {},
      setByPerson: [],
      unreadCount: 0,
      unreadCells: [],
    }
  );
}

export async function handlePreviewRegisterRoute(request: NextRequest, subPath: string): Promise<Response | null> {
  if (!subPath.startsWith("/register/")) return null;
  const method = request.method.toUpperCase();
  const auth = requirePreviewUser(request);
  if ("error" in auth) return auth.error;
  if (subPath === "/register/concepts" && method === "GET") {
    return NextResponse.json({ concepts: [], aliases: [] });
  }
  const match = subPath.match(/^\/register\/documents\/([^/]+)$/);
  if (!match || (method !== "GET" && method !== "PATCH")) return null;
  const documentId = decodeURIComponent(match[1]);
  if (!findOpenDocument(auth.user, documentId, { write: method === "PATCH" })) {
    return NextResponse.json({ detail: "سند پیدا نشد." }, { status: 404 });
  }
  let register = registerOf(documentId);
  if (method === "PATCH") {
    const body = (await request.json().catch(() => ({}))) as Partial<DocumentRegister>;
    const setByPerson = [...new Set([...register.setByPerson, ...Object.keys(body)])].sort();
    register = { ...register, ...body, documentId, setByPerson };
    registers.set(documentId, register);
    return NextResponse.json({ register, changedFacts: 0 });
  }
  return NextResponse.json({ register });
}
```

**Change** `lib/v2-preview-runtime/router.ts`

```diff
diff --git a/lib/v2-preview-runtime/router.ts b/lib/v2-preview-runtime/router.ts
index 44cddddfc..a6f195af5 100644
--- a/lib/v2-preview-runtime/router.ts
+++ b/lib/v2-preview-runtime/router.ts
@@ -4,6 +4,7 @@ import { handlePreviewWorkspacesAndDocsRoute } from "@/lib/v2-preview-runtime/wo
 import { handlePreviewResearchAndStudioRoute } from "@/lib/v2-preview-runtime/research-and-studio";
 import { handlePreviewSettingsAccessVaultRoute } from "@/lib/v2-preview-runtime/settings-access-vault";
 import { handlePreviewDomainProfilesRoute } from "@/lib/v2-preview-runtime/domain-profiles";
+import { handlePreviewRegisterRoute } from "@/lib/v2-preview-runtime/document-register";
 
 /**
  * Embedded V2 Preview Runtime dispatcher.
@@ -38,6 +39,7 @@ export async function handlePreviewV2Request(
   const handlers = [
     handlePreviewAuthRoute,
     handlePreviewDomainProfilesRoute,
+    handlePreviewRegisterRoute,
     handlePreviewWorkspacesAndDocsRoute,
     handlePreviewResearchAndStudioRoute,
     handlePreviewSettingsAccessVaultRoute,
```

**Change** `lib/v2-preview-runtime/workspaces-and-docs.ts`

```diff
diff --git a/lib/v2-preview-runtime/workspaces-and-docs.ts b/lib/v2-preview-runtime/workspaces-and-docs.ts
index a721d9d01..bd5361c80 100644
--- a/lib/v2-preview-runtime/workspaces-and-docs.ts
+++ b/lib/v2-preview-runtime/workspaces-and-docs.ts
@@ -233,6 +233,22 @@ function fromTrash(doc: SourceDocument, folders: FolderItem[]): SourceDocument {
   return { ...rest, folderId, folderPath: buildFolderPath(folders, folderId) };
 }
 
+/** The document, when this person may open it, or change it with `write`. */
+export function findOpenDocument(
+  user: { uid: string; email: string },
+  docId: string,
+  { write = false }: { write?: boolean } = {}
+): SourceDocument | undefined {
+  const state = getPreviewState();
+  const inWorkspaces = Object.values(state.workspaces).flatMap((ws) => {
+    const gate = resolveWorkspaceGate(ws.id, user.uid, user.email);
+    return gate && !(write && gate.role === "viewer")
+      ? ws.documents.filter((d) => isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders))
+      : [];
+  });
+  return [...inWorkspaces, ...(state.globalLibraries[user.uid]?.documents ?? [])].find((d) => d.id === docId);
+}
+
 export async function handlePreviewWorkspacesAndDocsRoute(
   request: NextRequest,
   subPath: string
@@ -1082,15 +1098,7 @@ export async function handlePreviewWorkspacesAndDocsRoute(
     const auth = requirePreviewUser(request);
     if ("error" in auth) return auth.error;
     const docId = decodeURIComponent(docDownloadMatch[1]);
-    const inWorkspaces = Object.values(state.workspaces).flatMap((ws) => {
-      const gate = resolveWorkspaceGate(ws.id, auth.user.uid, auth.user.email);
-      return gate
-        ? ws.documents.filter((d) => isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders))
-        : [];
-    });
-    const doc = [...inWorkspaces, ...(state.globalLibraries[auth.user.uid]?.documents ?? [])].find(
-      (d) => d.id === docId
-    );
+    const doc = findOpenDocument(auth.user, docId);
     if (!doc) return NextResponse.json({ detail: "سند یافت نشد." }, { status: 404 });
     return new Response(documentText(doc), {
       headers: {
```


- [ ] **Step 2: Check**

Run, from the repository root:

```bash
npx tsc --noEmit
```

Expected: PASS, no output

Run, from the repository root:

```bash
npx eslint components/workspace/document-register components/workspace/document-structure-inspector.tsx lib
```

Expected: PASS, no output

- [ ] **Step 3: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 14
python3 docs/superpowers/plans/plan_step.py commit 2 14
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(interface): show and correct the register of a document`

### Task 15: Documents from before the ledger

**Why.** Old documents have no register, so calculations would miss them. The owner sees how many there are and has them read again with one button.

**Files**
- Change: `backend/document_register/router.py`
- Change: `backend/ingestion/router.py`
- Change (test): `backend/tests/test_register_end_to_end.py`
- Create: `components/workspace/document-register/missing-registers.tsx`
- Change: `components/workspace/document-register/register-panel.tsx`
- Change: `lib/v2-client.ts`
- Change: `lib/v2-preview-runtime/document-register.ts`

**Interfaces**
- Uses `access_control.workspace_guard`: `def assert_document_access(role: str, gate: Any, *, document_id: str, folder_id: str | None, folders: list[dict[str, Any]], write: bool=False, purge: bool=False) -> None`
- Uses `access_control.workspace_guard`: `def assert_folder_access(role: str, gate: Any, folders: list[dict[str, Any]], folder_id: str | None, *, write: bool=False) -> None`
- Uses `access_control.workspace_guard`: `async def require_workspace_read_access(session: Any, workspace_id: str, caller_uid: str) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]`
- Uses `access_control.workspace_guard`: `async def resolve_workspace_role(session: Any, ws: WorkspaceRow, caller_uid: str) -> tuple[str | None, CompiledMemberGateRow | None]`
- Uses `db.schema`: `class DocumentRow(Base): id: Mapped[str]; owner_id: Mapped[str]; container_type: Mapped[str]; container_id: Mapped[str]; folder_id: Mapped[str | None]; folder_path: Mapped[str | None]; title: Mapped[str]; format: Mapped[str]; size_bytes: Mapped[int]; storage_driver: Mapped[str | None]; storage_key: Mapped[str | None]; content_sha256: Mapped[str | None]; raw_text: Mapped[str]; summary: Mapped[str]; domain_key: Mapped[str]; subject_ref: Mapped[str]; custom_tags: Mapped[list[str]]; metadata_json: Mapped[dict[str, Any]]; triage_report: Mapped[dict[str, Any] | None]; is_deleted: Mapped[bool]; deleted_at: Mapped[datetime | None]; original_folder_id: Mapped[str | None]; original_folder_path: Mapped[str | None]; prevent_delete: Mapped[bool]; source_url: Mapped[str | None]; default_shared_to_workspaces: Mapped[bool]; is_superseded: Mapped[bool]; supersedes_doc_id: Mapped[str | None]; superseded_by_doc_id: Mapped[str | None]; vector_indexing_state: Mapped[str]; is_redacted_for_server: Mapped[bool]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class DocumentSectionRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; token_estimate: Mapped[int]; text: Mapped[str]; schema_json: Mapped[dict[str, Any]]; extraction_status: Mapped[str]`
- Uses `db.schema`: `class GlobalLibraryRow(Base): owner_id: Mapped[str]; quota_limit_bytes: Mapped[int]; folders: Mapped[list[dict[str, Any]]]; folders_version: Mapped[int]; trashed_folders: Mapped[list[dict[str, Any]]]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class IngestionJobRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; stage: Mapped[str]; progress_pct: Mapped[int]; status: Mapped[str]; failed_section_ids: Mapped[list[str]]; checkpoint_json: Mapped[dict[str, Any]]; error_message: Mapped[str | None]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class WorkspaceRow(Base): id: Mapped[str]; owner_id: Mapped[str]; name: Mapped[str]; description: Mapped[str]; domain_key: Mapped[str]; domain_profile: Mapped[dict[str, Any]]; prompt_config: Mapped[dict[str, Any]]; air_gapped: Mapped[bool]; vault_enabled: Mapped[bool]; vault_server_indexing_opt_in: Mapped[bool]; folders: Mapped[list[dict[str, Any]]]; folders_version: Mapped[int]; scope: Mapped[dict[str, Any]]; global_library_policy: Mapped[dict[str, Any]]; rag_config: Mapped[dict[str, Any]]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `workspaces.policy`: `def evaluate_folder_mutation_policy(*, folders: list[dict[str, Any]], folder_id: str | None, action: str) -> FolderMutationDecision`
- Uses `workspaces.policy`: `def evaluate_upload_policy(*, folders: list[dict[str, Any]], folder_id: str | None, file_name: str, fmt: str, size_bytes: int, quota_limit_bytes: int | None=None, used_bytes: int=0, existing_docs: list[tuple[str | None, int]] | None=None) -> UploadPolicyDecision`
- Uses `workspaces.policy`: `def folder_ancestors(folders: list[dict[str, Any]], folder_id: str | None) -> tuple[list[str], str | None]`
- Uses `workspaces.policy`: `def resolve_effective_folder_policy(folders: list[dict[str, Any]], folder_id: str | None) -> EffectiveFolderPolicy`
- Makes `document_register.router`: `async def count_missing(request: Request, user: AuthenticatedUser=Depends(require_user)) -> dict[str, int]`
- Makes `document_register.router`: `async def read_missing(request: Request, user: AuthenticatedUser=Depends(require_user)) -> dict[str, int]` — Index every document of this owner that has no register, so that its figures can be calculated.
- Changes `ingestion.router`: `async def prepare_reindex_all(st: Any, session: Any, owner_id: str, *, workspace_id: str | None=None, where: Sequence[Any]=()) -> list[dict[str, Any]]` — Record a job for every live document of an owner, of one of their workspaces, or that `where` selects.

**Easy to get wrong**
- Count a document that already waits in the queue only once.
- Reading again calls the model for every document and can cost money. Only a person starts it.
- Review focus: documents that were indexed before this plan. The test `test_a_document_from_before_the_ledger_is_found_and_read` holds it.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 15 1
```

**Change** `backend/tests/test_register_end_to_end.py`

```diff
diff --git a/backend/tests/test_register_end_to_end.py b/backend/tests/test_register_end_to_end.py
index 2e776b43d..314f0c372 100644
--- a/backend/tests/test_register_end_to_end.py
+++ b/backend/tests/test_register_end_to_end.py
@@ -6,6 +6,8 @@ import time
 
 import pytest
 
+from db.rls import tenant_session
+from db.schema import DocumentRegisterRow
 from tests.test_end_to_end import _person, client, model_url, pytestmark  # noqa: F401
 from tests.workbook import workbook
 
@@ -72,6 +74,25 @@ def test_a_correction_and_a_wording_give_stored_facts_a_new_meaning(report):
     assert api.put("/api/v2/register/aliases", json={"wording": "الف", "concept": "nothing"}).status_code == 422
 
 
+def test_a_document_from_before_the_ledger_is_found_and_read(report):
+    api, document_id = report
+    owner = api.get("/api/v2/auth/me").json()["user"]["uid"]
+
+    async def forget() -> None:
+        async with tenant_session(api.app.state.db_pool.session_factory, owner) as session:
+            await session.delete(await session.get(DocumentRegisterRow, document_id))
+
+    api.portal.call(forget)
+    assert api.get("/api/v2/register/missing").json() == {"count": 1}
+    assert api.post("/api/v2/register/missing").json() == {"queued": 1}
+    for _ in range(120):
+        if api.get(f"/api/v2/register/documents/{document_id}").status_code == 200:
+            break
+        time.sleep(0.25)
+    assert api.get(f"/api/v2/register/documents/{document_id}").json()["register"]["company"] == "آلفا"
+    assert api.get("/api/v2/register/missing").json() == {"count": 0}
+
+
 def test_a_stranger_cannot_open_the_register(report):
     api, document_id = report
     _, stranger = _person(api, "غریبه")
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_register_end_to_end.py
```

Expected: FAIL, `1 failed, 3 passed`. The first reason is `AssertionError: assert`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 15 3
```

**Change** `backend/document_register/router.py`

```diff
diff --git a/backend/document_register/router.py b/backend/document_register/router.py
index ce6c3d3df..d9de45d56 100644
--- a/backend/document_register/router.py
+++ b/backend/document_register/router.py
@@ -7,13 +7,14 @@ from typing import Any, Literal
 
 from fastapi import APIRouter, Depends, HTTPException, Request
 from pydantic import Field
-from sqlalchemy import delete, select
+from sqlalchemy import delete, func, select
 
 from access_control.workspace_guard import assert_document_access, require_workspace_write_context
 from auth.dependency import require_user
 from auth.protocol import AuthenticatedUser
 from db.rls import tenant_session
 from db.schema import ConceptAliasRow, DocumentRegisterRow, DocumentRow
+from ingestion.router import prepare_reindex_all, start_jobs
 from ledger.aliases import load_aliases
 from ledger.concepts import CONCEPTS, name_key
 from ledger.rekey import rekey_document
@@ -112,6 +113,33 @@ async def correct_register(
         return {"register": _serialize(row), "changedFacts": changed}
 
 
+def _without_register(uid: str) -> list[Any]:
+    """Documents stored before the ledger existed. One that waits in the queue is not counted twice."""
+    return [
+        DocumentRow.owner_id == uid,
+        DocumentRow.is_deleted.is_(False),
+        DocumentRow.vector_indexing_state != "queued",
+        DocumentRow.id.not_in(select(DocumentRegisterRow.document_id)),
+    ]
+
+
+@router.get("/missing")
+async def count_missing(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, int]:
+    async with tenant_session(_session_factory(request), user.uid) as session:
+        stmt = select(func.count()).select_from(DocumentRow).where(*_without_register(user.uid))
+        return {"count": (await session.execute(stmt)).scalar_one()}
+
+
+@router.post("/missing", status_code=202)
+async def read_missing(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, int]:
+    """Index every document of this owner that has no register, so that its figures can be calculated."""
+    state = request.app.state
+    async with tenant_session(_session_factory(request), user.uid) as session:
+        jobs = await prepare_reindex_all(state, session, user.uid, where=_without_register(user.uid))
+    await start_jobs(state, jobs)
+    return {"queued": len(jobs)}
+
+
 @router.get("/concepts")
 async def list_concepts(request: Request, user: AuthenticatedUser = Depends(require_user)) -> dict[str, Any]:
     async with tenant_session(_session_factory(request), user.uid) as session:
```

**Change** `backend/ingestion/router.py`

```diff
diff --git a/backend/ingestion/router.py b/backend/ingestion/router.py
index 4e63a8113..27410e1d3 100644
--- a/backend/ingestion/router.py
+++ b/backend/ingestion/router.py
@@ -6,6 +6,7 @@ import asyncio
 import json
 import logging
 import uuid
+from collections.abc import Sequence
 from typing import Any
 from urllib.parse import quote
 
@@ -818,13 +819,14 @@ async def prepare_reindex(st: Any, session: Any, doc: DocumentRow, caller_uid: s
 
 
 async def prepare_reindex_all(
-    st: Any, session: Any, owner_id: str, *, workspace_id: str | None = None
+    st: Any, session: Any, owner_id: str, *, workspace_id: str | None = None, where: Sequence[Any] = ()
 ) -> list[dict[str, Any]]:
-    """Record a job for every live document of an owner, or of one of their workspaces."""
+    """Record a job for every live document of an owner, of one of their workspaces, or that `where` selects."""
     stmt = select(DocumentRow).where(
         DocumentRow.owner_id == owner_id,
         DocumentRow.is_deleted.is_(False),
         or_(DocumentRow.storage_key.is_not(None), DocumentRow.raw_text != ""),
+        *where,
     )
     if workspace_id is not None:
         stmt = stmt.where(DocumentRow.container_type == "workspace", DocumentRow.container_id == workspace_id)
```

**New file** `components/workspace/document-register/missing-registers.tsx`

```tsx
"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/research-engine";
import { v2Client } from "@/lib/v2-client";

/** Documents stored before the ledger existed take no part in calculations until they are read again. */
export function MissingRegisters() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    v2Client
      .countMissingRegisters()
      .then((reply) => setCount(reply.count))
      .catch(() => undefined);
  }, []);

  const readAll = async () => {
    try {
      const reply = await v2Client.readMissingRegisters();
      setCount(0);
      toast.success(`${toPersianDigits(reply.queued)} سند در صف خواندن قرار گرفت.`);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (count === 0) return null;
  return (
    <div className="space-y-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs">
      <p className="leading-relaxed">
        {toPersianDigits(count)} سند شما شناسنامه ندارد و رقم‌هایش در محاسبه‌ها نیست. خواندن دوباره برای هر سند یک بار
        مدل زبانی را به کار می‌گیرد.
      </p>
      <Button type="button" size="sm" variant="outline" onClick={readAll}>
        خواندن همه
      </Button>
    </div>
  );
}
```

**Change** `components/workspace/document-register/register-panel.tsx`

```diff
diff --git a/components/workspace/document-register/register-panel.tsx b/components/workspace/document-register/register-panel.tsx
index e06954981..1a2d43203 100644
--- a/components/workspace/document-register/register-panel.tsx
+++ b/components/workspace/document-register/register-panel.tsx
@@ -5,6 +5,7 @@ import { AlertTriangle, Loader2 } from "lucide-react";
 import { toast } from "sonner";
 import { Button } from "@/components/ui/button";
 import { FigureWordings } from "@/components/workspace/document-register/figure-wordings";
+import { MissingRegisters } from "@/components/workspace/document-register/missing-registers";
 import { REGISTER_FIELDS, readField, showField } from "@/components/workspace/document-register/register-fields";
 import { toPersianDigits } from "@/lib/research-engine";
 import type { DocumentRegister } from "@/lib/types";
@@ -31,7 +32,13 @@ export function RegisterPanel({ documentId }: { documentId: string }) {
     };
   }, [documentId]);
 
-  if (problem) return <p className="text-xs text-muted-foreground leading-relaxed">{problem}</p>;
+  if (problem)
+    return (
+      <div className="space-y-3">
+        <p className="text-xs text-muted-foreground leading-relaxed">{problem}</p>
+        <MissingRegisters />
+      </div>
+    );
   if (!register) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="در حال خواندن" />;
 
   const save = async () => {
@@ -144,6 +151,7 @@ export function RegisterPanel({ documentId }: { documentId: string }) {
         </div>
       )}
 
+      <MissingRegisters />
       <FigureWordings />
     </div>
   );
```

**Change** `lib/v2-client.ts`

```diff
diff --git a/lib/v2-client.ts b/lib/v2-client.ts
index db683ba28..6b9782336 100644
--- a/lib/v2-client.ts
+++ b/lib/v2-client.ts
@@ -657,6 +657,8 @@ export const v2Client = {
       `/register/documents/${encodeURIComponent(docId)}`,
       { method: "PATCH", body }
     ),
+  countMissingRegisters: () => v2Fetch<{ count: number }>("/register/missing"),
+  readMissingRegisters: () => v2Fetch<{ queued: number }>("/register/missing", { method: "POST" }),
   listConcepts: () => v2Fetch<{ concepts: FigureConcept[]; aliases: FigureWording[] }>("/register/concepts"),
   setFigureWording: (body: { wording: string; concept: string }) =>
     v2Fetch<{ changedFacts: number }>("/register/aliases", { method: "PUT", body }),
```

**Change** `lib/v2-preview-runtime/document-register.ts`

```diff
diff --git a/lib/v2-preview-runtime/document-register.ts b/lib/v2-preview-runtime/document-register.ts
index 8baa35eda..f04eac86d 100644
--- a/lib/v2-preview-runtime/document-register.ts
+++ b/lib/v2-preview-runtime/document-register.ts
@@ -33,6 +33,7 @@ export async function handlePreviewRegisterRoute(request: NextRequest, subPath:
   if (subPath === "/register/concepts" && method === "GET") {
     return NextResponse.json({ concepts: [], aliases: [] });
   }
+  if (subPath === "/register/missing") return NextResponse.json({ count: 0, queued: 0 });
   const match = subPath.match(/^\/register\/documents\/([^/]+)$/);
   if (!match || (method !== "GET" && method !== "PATCH")) return null;
   const documentId = decodeURIComponent(match[1]);
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_register_end_to_end.py
```

Expected: PASS, `4 passed`

Run, from the repository root:

```bash
npx tsc --noEmit
```

Expected: PASS, no output

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 15
python3 docs/superpowers/plans/plan_step.py commit 2 15
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(register): read the documents that were stored before the ledger`

### Task 16: Documentation

**Why.** The new page `docs/architecture/ledger.md` and every page that the change touches.

**Files**
- Change: `.github/workflows/tests.yml`
- Change: `docs/README.md`
- Change: `docs/architecture/backend.md`
- Change: `docs/architecture/data-model.md`
- Change: `docs/architecture/ingestion.md`
- Create: `docs/architecture/ledger.md`
- Change: `docs/guides/development.md`
- Change: `docs/limitations.md`
- Change: `docs/product.md`
- Change: `docs/reference/api.md`

- [ ] **Step 1: Write the files**

```bash
python3 docs/superpowers/plans/plan_step.py write 2 16 1
```

**Change** `.github/workflows/tests.yml`

```diff
diff --git a/.github/workflows/tests.yml b/.github/workflows/tests.yml
index 7a31badf7..1c5024668 100644
--- a/.github/workflows/tests.yml
+++ b/.github/workflows/tests.yml
@@ -74,7 +74,7 @@ jobs:
           LENZ_E2E: "1"
         run: |
           uv run alembic -c db/alembic.ini upgrade head
-          uv run pytest -q -s tests/test_end_to_end.py tests/test_answer_numbers_end_to_end.py tests/test_retrieval_quality.py
+          uv run pytest -q -s tests/test_end_to_end.py tests/test_answer_numbers_end_to_end.py tests/test_register_end_to_end.py tests/test_retrieval_quality.py
 
   interface:
     name: Interface
```

**Change** `docs/README.md`

```diff
diff --git a/docs/README.md b/docs/README.md
index e53f50788..8d8f8e38e 100644
--- a/docs/README.md
+++ b/docs/README.md
@@ -18,6 +18,7 @@ These pages describe what the code does now. When you change behaviour that a pa
 | [Frontend](architecture/frontend.md) | Work on the Next.js app and the preview mode |
 | [Data model](architecture/data-model.md) | Understand the tables, row-level security and migrations |
 | [Ingestion](architecture/ingestion.md) | Follow a file from upload to searchable |
+| [Ledger and register](architecture/ledger.md) | See how a figure gets its company, period and check |
 | [Retrieval](architecture/retrieval.md) | Follow a question to a checked answer |
 | [Security](architecture/security.md) | Understand sign-in, access control, the vault and outbound rules |
 
```

**Change** `docs/architecture/backend.md`

```diff
diff --git a/docs/architecture/backend.md b/docs/architecture/backend.md
index 06fcbe605..83d0066a5 100644
--- a/docs/architecture/backend.md
+++ b/docs/architecture/backend.md
@@ -15,6 +15,8 @@ Related pages: [overview](overview.md), [data model](data-model.md), [ingestion]
 | `workspaces` | Workspaces, folder tree, documents, recycle bin | [router.py](../../backend/workspaces/router.py) |
 | `global_library` | A person's shared library: documents, folders, storage limit | [router.py](../../backend/global_library/router.py) |
 | `ingestion` | Upload, the 7-stage indexing pipeline, embedding index builds | [router.py](../../backend/ingestion/router.py), [pipeline.py](../../backend/ingestion/pipeline.py) |
+| `document_register` | What a document is: company, period, basis; corrections by a person | [router.py](../../backend/document_register/router.py), [read_header.py](../../backend/document_register/read_header.py) |
+| `ledger` | Which figure each table cell is, and whether the document's own totals confirm it | [document_facts.py](../../backend/ledger/document_facts.py) |
 | `rag_core` | Parsing, chunking, embedding, scoring, knowledge graph, numeric checks, model client | [\_\_init\_\_.py](../../backend/rag_core/__init__.py) |
 | `research` | Retrieval and answer building, streaming, saved threads | [router.py](../../backend/research/router.py), [orchestrator.py](../../backend/research/orchestrator.py) |
 | `studio` | Generated outputs made from workspace documents | [router.py](../../backend/studio/router.py) |
```

**Change** `docs/architecture/data-model.md`

```diff
diff --git a/docs/architecture/data-model.md b/docs/architecture/data-model.md
index 17cf82ff9..9d50e728c 100644
--- a/docs/architecture/data-model.md
+++ b/docs/architecture/data-model.md
@@ -17,7 +17,9 @@ Related pages: [backend](backend.md), [ingestion](ingestion.md), [retrieval](ret
 | Files | `storage_blobs` | Ledger of stored files, by content hash |
 | Documents | `documents` | Text and metadata, in a workspace or the global library |
 | | `document_sections`, `document_chunks` | The parts used for search |
-| | `extracted_tables`, `extracted_facts` | Tables and numeric facts |
+| | `extracted_tables`, `extracted_facts` | Tables, and the ledger: one row for each figure of a table |
+| | `document_register` | What a document is: company, basis, period, dates, cells that could not be read |
+| | `concept_aliases` | A person's own wordings of figures, such as «عواید اصلی» for revenue |
 | Knowledge graph | `kg_entities`, `kg_edges`, `kg_entity_chunks`, `kg_cross_refs` | Names, relations, mentions, references |
 | Work | `research_threads` | Conversations, messages in JSONB |
 | | `studio_artifacts` | Generated outputs |
@@ -51,6 +53,7 @@ erDiagram
     documents ||--o{ extracted_tables : "contains"
     documents ||--o{ extracted_facts : "contains"
     extracted_tables |o--o{ extracted_facts : "source of"
+    documents ||--o| document_register : "described by"
     documents ||--o{ ingestion_jobs : "indexed by"
     documents ||--o{ kg_edges : "evidence for"
     kg_entities ||--o{ kg_edges : "source or target"
@@ -136,5 +139,6 @@ Alembic runs them with `DATABASE_MIGRATION_URL`. The first revision creates the
 | `0018_saved_content_sources` | Apply the source check on saved content to every member |
 | `0019_drop_unused_blob_flag` | Drop a column that nothing used |
 | `0020_unknown_sources_closed` | Hide saved content with unknown sources from members |
+| `0021_ledger` | Ledger columns of facts, document register, own wordings |
 
 Upgrade steps for a running system are in [operations](../guides/operations.md).
```

**Change** `docs/architecture/ingestion.md`

```diff
diff --git a/docs/architecture/ingestion.md b/docs/architecture/ingestion.md
index 41fb35728..21edbaf72 100644
--- a/docs/architecture/ingestion.md
+++ b/docs/architecture/ingestion.md
@@ -52,7 +52,7 @@ The percentages are progress markers, not restart points. A job that runs again
 | Type | How it is read |
 |---|---|
 | PDF | PyMuPDF layout and table detection. Damaged pages can go to a vision model. |
-| XLSX, XLS, CSV | Sheets as tables. Cells are cleaned against formula injection. |
+| XLSX, XLS, CSV | Each table of a sheet on its own, with the lines above it, the printed digits and the cell addresses. Hidden sheets are marked. Cells are cleaned against formula injection. |
 | DOCX, PPTX, EPUB, HTML | Text and structure extraction. |
 | TXT, MD, JSON, YAML, XML, LOG, TSV | Plain text. |
 | DOC, PPT, RTF, archives, executables, audio, video, other binary files | Rejected. Image files fall here. |
@@ -80,7 +80,7 @@ If the embedding model fails, the job still finishes. The document is marked `le
 
 ## Storage
 
-Stage 6 is one Postgres transaction. It writes the raw text, sections, chunks, tables, numeric facts, the knowledge graph and the outbox rows. It stops if a newer job for the document exists, or if the vault closed while the job ran.
+Stage 6 is one Postgres transaction. It writes the raw text, sections, chunks, tables, the [ledger](ledger.md) and the document register, the knowledge graph and the outbox rows. It stops if a newer job for the document exists, or if the vault closed while the job ran.
 
 ## Qdrant collections
 
```

**New file** `docs/architecture/ledger.md`

```markdown
# Ledger and document register

Two stores tell the system what a number means. The **ledger** holds one row for each figure of a table (`extracted_facts`). The **register** holds one row for each document: whose report it is, for which period and on which basis (`document_register`). Both are written while a document is indexed, by code and not by a language model.

Related pages: [ingestion](ingestion.md), [data model](data-model.md).

## What a ledger row knows

| Field | Example | Read from |
| --- | --- | --- |
| `concept` | `revenue`, or `own:هزینه تبلیغات` for a wording that the system does not know | The row or column name, through [concepts.py](../../backend/ledger/concepts.py) |
| `period_start`, `period_end` | 2023-03-21 to 2024-03-19 | The column, else the table, else the register. A balance has only an end |
| `numeric_value`, `scale_factor`, `print_step` | 1,250 × 1,000,000, printed to one million | The cell and the unit line above the table |
| `currency`, `basis` | `IRR`, `consolidated` | The column, the table, the register |
| `part` | A customer, a branch, a product line | The row name when it is not a figure name |
| `row_role` | `detail`, `subtotal`, `total` | The words of the row and its place |
| `check_state` | `tied`, `confirmed`, `mismatch`, `unchecked` | The checks below |
| `cell` | `C14` | The workbook |

Two wordings count as one figure only when [concepts.py](../../backend/ledger/concepts.py) lists both or a person says so. A period that the document does not state stays empty. A row without a period is found by search, but no calculation uses it.

[periods.py](../../backend/ledger/periods.py) turns the words of a column into dates. "سال مالی منتهی به ۲۹ اسفند ۱۴۰۲" is a year, "۶ ماهه منتهی به ۳۱ شهریور ۱۴۰۳" is six months, and "مهر" is the month of the year that the report covers. A column of an income statement that shows only its last day, such as "1402/12/29", is as long as the report itself when both end on the same day of the year. Otherwise its length is unknown and the period stays empty.

Amounts are decimal numbers, never floating point. New rials (10,000 old rials) are stored as `IRN` and never mixed with `IRR`.

## Checks

1. **Totals.** [tie_out.py](../../backend/ledger/tie_out.py) adds the rows above each printed total. A gap larger than rounding marks the total and its rows `mismatch`.
2. **Accounting equations.** [identities.py](../../backend/ledger/identities.py) checks that assets equal liabilities plus equity, and that revenue minus cost equals gross profit.
3. **Cells that cannot be read.** A cell that looks like an amount and cannot be read is counted in the register with its address. It is never dropped silently.

## Register

[read_header.py](../../backend/document_register/read_header.py) reads the first 4,000 characters of a document that calls itself a financial report. It reads only fixed wordings, and keeps the words that each field came from. Everything else stays empty.

A person can correct each field in the library, tab «شناسنامه». A correction is kept when the document is indexed again, and changes the meaning of the stored figures at once ([rekey.py](../../backend/ledger/rekey.py)). In the same tab the owner can say that one of their own wordings is a known figure.

## Documents from before the ledger

`GET /api/v2/register/missing` counts the owner's documents without a register and `POST` indexes them again. Indexing calls the language model as for a new document. The tab «شناسنامه» shows the same count and a button.
```

**Change** `docs/guides/development.md`

```diff
diff --git a/docs/guides/development.md b/docs/guides/development.md
index 67f82c6fe..21f97a016 100644
--- a/docs/guides/development.md
+++ b/docs/guides/development.md
@@ -48,7 +48,7 @@ Tests of a feature live in its own `tests/` folder. `uv run pytest` with no argu
 |---|---|
 | Server, sign-in, safety | `server`, `auth`, `security_guard`, `access_control` |
 | Storage | `blob_store`, `qdrant_store` |
-| Documents | `workspaces`, `ingestion`, `web_import`, `transforms`, `rag_core`, `worker` |
+| Documents | `workspaces`, `ingestion`, `document_register`, `ledger`, `web_import`, `transforms`, `rag_core`, `worker` |
 | AI features | `research`, `studio`, `redline`, `questionnaires`, `job_packs`, `mcp_hub`, `persian_writing`, `settings_store` |
 | Cross-feature | `tests` |
 
```

**Change** `docs/limitations.md`

```diff
diff --git a/docs/limitations.md b/docs/limitations.md
index 4e0e4f9ed..029e9565c 100644
--- a/docs/limitations.md
+++ b/docs/limitations.md
@@ -17,6 +17,9 @@ What the application does not do yet, or does in a way that may surprise you. De
 - While an index is rebuilt into collections that are in use, a document can be missing from search for a moment.
 - Keywords do not match words written with vowel marks or a stretched letter. Search by meaning still finds them.
 
+- The register reads the company, the basis and the dates only from fixed wordings on the first page. Other documents need a person to fill them in.
+- Figures in running text, outside tables, take no part in calculations.
+
 ## Answers
 
 - The number check proves that a figure stands in the cited passage. It does not prove that the sentence describes the figure correctly.
```

**Change** `docs/product.md`

```diff
diff --git a/docs/product.md b/docs/product.md
index 0ac64ae96..ad7383c31 100644
--- a/docs/product.md
+++ b/docs/product.md
@@ -61,6 +61,7 @@ Scanned or broken PDF pages are read by a vision model when one is available. Im
 - Deleted documents go to the trash first.
 - Copy a document to your global library.
 - Folders can carry rules such as upload lock or read-only.
+- The tab «شناسنامه» shows whose report a document is, for which period and on which basis, and which table cells could not be read. Correct a field there when the document words it in an unusual way.
 
 ### File transforms
 
```

**Change** `docs/reference/api.md`

```diff
diff --git a/docs/reference/api.md b/docs/reference/api.md
index be128ee57..b5b362bfc 100644
--- a/docs/reference/api.md
+++ b/docs/reference/api.md
@@ -132,6 +132,17 @@ Ingestion runs in the background. Poll `GET /api/v2/ingestion/jobs/{job_id}` for
 
 A workspace with the vault on and server indexing off refuses new documents with `403`.
 
+## Document register
+
+| Route | Purpose |
+|---|---|
+| `GET /api/v2/register/documents/{document_id}` | Company, basis, period and dates of a document, the words they came from, and the cells that could not be read |
+| `PATCH /api/v2/register/documents/{document_id}` | Correct fields. Only the fields that are sent change |
+| `GET /api/v2/register/missing` | Count the caller's documents that have no register |
+| `POST /api/v2/register/missing` | Index those documents again. Returns `202` with `queued` |
+| `GET /api/v2/register/concepts` | The figures that the system knows, and the caller's own wordings |
+| `PUT /api/v2/register/aliases` | Give a wording a meaning in all of the caller's documents. An empty `concept` removes it |
+
 ## Research
 
 | Route | Purpose |
```


- [ ] **Step 2: Check**

Run, from the repository root:

```bash
python3 scripts/check_docs.py
```

Expected: PASS, `0 problems` at the end of the last line

- [ ] **Step 3: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 2 16
python3 docs/superpowers/plans/plan_step.py commit 2 16
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `docs: describe the ledger and the document register`

## When all tasks are done

Run every check once, from the repository root:

```bash
(cd backend && uv run pytest -q && uv run ruff check --select F .)
npx tsx --test $(git ls-files 'lib/*.test.ts') && npx tsc --noEmit && npm run lint
python3 scripts/check_docs.py
sh docs/superpowers/plans/e2e.sh tests/test_answer_numbers_end_to_end.py tests/test_end_to_end.py tests/test_register_end_to_end.py tests/test_retrieval_quality.py
```

Expected: `581 passed, 12 skipped` from pytest, `All checks passed!` from ruff, `82` passing interface tests, nothing from `tsc`, no error from the linter (39 warnings are known), `0 problems` from the documentation check and `12 passed` from the end-to-end tests. The skipped tests are the end-to-end tests, which the last command runs. The numbers are higher when others have added tests.

This plan adds migration `0021`. On a server with data, make a backup first, as [Operations](../../guides/operations.md) says. `docker compose up -d --build` runs the migration.
