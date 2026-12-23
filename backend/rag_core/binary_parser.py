"""Hybrid native binary parser: layout-aware multi-column PyMuPDF + math/BiDi triage -> selective VLM, smart XLSX/CSV, DOCX."""

from __future__ import annotations

import asyncio
import csv
import html as html_mod
from html.parser import HTMLParser
import io
import logging
import os
import posixpath
import re
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter
from collections.abc import Awaitable, Callable
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from typing import Any

from rag_core.pdf_reading_order import has_rtl_letters, rtl_page_blocks, rtl_table_matrix
from rag_core.persian_triage import DocumentTriageReport, triage_pages
from rag_core.zero_norm import to_ascii_digits

logger = logging.getLogger(__name__)

VlmRepairCallback = Callable[[int, bytes], Awaitable[str]]

_MAX_VLM_PAGES = int(os.environ.get("RAG_MAX_VLM_PAGES", "120"))
_VLM_CONCURRENCY = 4
# An Office file is a zip archive, so a small upload can unpack to any size.
_MAX_UNPACKED_BYTES = 512 * 1024 * 1024
_MAX_ARCHIVE_ENTRIES = 20_000
# PyMuPDF is not thread safe: all PDF work goes through one thread.
_PDF_THREAD = ThreadPoolExecutor(max_workers=1, thread_name_prefix="pdf")
_MD_PREVIEW_HEAD_ROWS = 200
_MD_PREVIEW_TAIL_ROWS = 40
_MD_PREVIEW_MAX_ROWS = 500

# Scale/currency banners commonly placed above IFRS / Iranian accounting tables.
_SCALE_PATTERNS: tuple[tuple[re.Pattern[str], float, str], ...] = (
    (re.compile(r"(?:به\s*)?میلیارد\s*(?:ریال|تومان|دلار|یورو)?|in\s+billions?", re.IGNORECASE), 1_000_000_000.0, "میلیارد"),
    (re.compile(r"(?:به\s*)?میلیون\s*(?:ریال|تومان|دلار|یورو)?|in\s+millions?", re.IGNORECASE), 1_000_000.0, "میلیون"),
    (re.compile(r"(?:به\s*)?هزار\s*(?:ریال|تومان|دلار|یورو)?|in\s+thousands?|000['’]?s", re.IGNORECASE), 1_000.0, "هزار"),
)
_CURRENCY_PATTERNS: tuple[tuple[re.Pattern[str], str], ...] = (
    (re.compile(r"میلیون\s*ریال|میلیارد\s*ریال|هزار\s*ریال|ریال|\bIRR\b", re.IGNORECASE), "IRR"),
    (re.compile(r"تومان|\bIRT\b", re.IGNORECASE), "IRT"),
    (re.compile(r"دلار|\bUSD\b|\$", re.IGNORECASE), "USD"),
    (re.compile(r"یورو|\bEUR\b|€", re.IGNORECASE), "EUR"),
    (re.compile(r"درهم|\bAED\b", re.IGNORECASE), "AED"),
)
_FOOTNOTE_PREFIX_RE = re.compile(r"^(?:\*+|†|‡|یادداشت|توضیح|تبصره|منبع|Note\b|Source\b)", re.IGNORECASE)
_MD_TABLE_SEP_RE = re.compile(r"^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$")
_PERSIAN_CHAR_RE = re.compile(r"[\u0600-\u06FF]")
_LATIN_CHAR_RE = re.compile(r"[A-Za-z]")
_NUMERIC_LIKE_RE = re.compile(r"^[\s\(\)\[\]+\-−–.,٬،0-9۰-۹٠-٩%٪$€£]+$")


@dataclass(frozen=True, slots=True)
class ParsedTable:
    sheet_name: str
    headers: list[str]
    rows: list[dict[str, Any]]
    page_number: int = 1
    scale_factor: float = 1.0
    scale_label: str = ""
    currency_hint: str = ""
    unit_hint: str = ""
    footnotes: tuple[str, ...] = ()
    title: str = ""


@dataclass(frozen=True, slots=True)
class BinaryParseResult:
    raw_text: str
    page_count: int
    triage: DocumentTriageReport
    used_vlm: bool
    vlm_page_numbers: tuple[int, ...]
    tables: tuple[ParsedTable, ...]
    extraction_source: str
    metadata: dict[str, Any] = field(default_factory=dict)


def _sanitize_spreadsheet_cell(value: object) -> str:
    """Prevent CSV/XLSX formula injection while preserving exact Persian/Arabic text and numbers."""
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    text = str(value).strip()
    if text.startswith(("=", "+", "-", "@")) and not _looks_like_signed_number(text):
        return f"'{text}"
    return text


_SIGNED_NUMBER_RE = re.compile(
    r"[+\-]\s*[0-9۰-۹٠-٩][0-9۰-۹٠-٩,٬،٫./]*(?:[eE][+\-]?\d+)?\s*(?:[%٪$€£]|[A-Za-z\u0600-\u06FF\u200c ]*)"
)


def _looks_like_signed_number(text: str) -> bool:
    return bool(_SIGNED_NUMBER_RE.fullmatch(text))


def _deduplicate_headers(raw_headers: list[str]) -> list[str]:
    """Ensure every column header is non-empty and unique (e.g. Amount, Amount_2) so row dicts never collide."""
    counts: dict[str, int] = {}
    unique: list[str] = []
    for idx, raw in enumerate(raw_headers):
        base = re.sub(r"\s+", " ", raw).strip() or f"Column_{idx + 1}"
        seen = counts.get(base, 0) + 1
        counts[base] = seen
        unique.append(base if seen == 1 else f"{base}_{seen}")
    return unique


def _escape_md_cell(value: object) -> str:
    """Escape pipes and collapse newlines so Markdown table cells stay structurally valid."""
    text = str(value if value is not None else "")
    return text.replace("\r\n", " ").replace("\n", " ").replace("\r", " ").replace("|", r"\|").strip()


_EXPLICIT_BANNER_RE = re.compile(
    r"(?:ارقام|مبالغ|اعداد|واحد|مقیاس|به\s*(?:میلیارد|میلیون|هزار)|\(\s*(?:میلیارد|میلیون|هزار)|in\s+(?:billions?|millions?|thousands?)|000['’]?s)",
    re.IGNORECASE,
)
_NUMBER_PRECEDED_SCALE_RE = re.compile(
    r"[0-9۰-۹٠-٩][0-9۰-۹٠-٩,٬٫.]*\s*(?:میلیارد|میلیون|هزار|billions?|millions?|thousands?)",
    re.IGNORECASE,
)


def _match_scale_in_text(text: str) -> tuple[float, str]:
    for pat, factor, label in _SCALE_PATTERNS:
        if pat.search(text):
            return factor, label
    return 1.0, ""


def _match_currency_in_text(text: str) -> str:
    for pat, code in _CURRENCY_PATTERNS:
        if pat.search(text):
            return code
    return ""


def detect_table_scale_and_currency(
    context_lines: list[str],
    *,
    footnote_lines: list[str] | None = None,
) -> tuple[float, str, str, str]:
    """Detect scale multiplier, scale label, currency, and unit hint prioritizing explicit banners over footnotes."""
    primary_lines = [ln.strip() for ln in context_lines if ln and ln.strip()]
    fallback_lines = [ln.strip() for ln in (footnote_lines or []) if ln and ln.strip()]
    if not primary_lines and not fallback_lines:
        return 1.0, "", "", ""

    scale_factor = 1.0
    scale_label = ""
    currency = ""

    # Pass 1: Explicit banner/unit lines in table titles & headers (e.g. "(ارقام به میلیون ریال)").
    for ln in primary_lines:
        cleaned_ln = _NUMBER_PRECEDED_SCALE_RE.sub(" ", ln)
        if _EXPLICIT_BANNER_RE.search(cleaned_ln):
            sf, sl = _match_scale_in_text(cleaned_ln)
            if sf != 1.0:
                scale_factor, scale_label = sf, sl
                if not currency:
                    currency = _match_currency_in_text(cleaned_ln)
                break

    # Pass 2: General scale/currency scan across banner & header lines (excluding numeric amounts like "500 میلیارد").
    if scale_factor == 1.0:
        for ln in primary_lines:
            cleaned_ln = _NUMBER_PRECEDED_SCALE_RE.sub(" ", ln)
            sf, sl = _match_scale_in_text(cleaned_ln)
            if sf != 1.0:
                scale_factor, scale_label = sf, sl
                break
    if not currency:
        for ln in primary_lines:
            c = _match_currency_in_text(ln)
            if c:
                currency = c
                break

    # Pass 3: Fallback to footnotes ONLY if primary banner/headers gave no scale/currency, still skipping prose amounts.
    if scale_factor == 1.0:
        for ln in fallback_lines:
            cleaned_ln = _NUMBER_PRECEDED_SCALE_RE.sub(" ", ln)
            if _EXPLICIT_BANNER_RE.search(cleaned_ln):
                sf, sl = _match_scale_in_text(cleaned_ln)
                if sf != 1.0:
                    scale_factor, scale_label = sf, sl
                    break
    if not currency:
        for ln in fallback_lines:
            cleaned_ln = _NUMBER_PRECEDED_SCALE_RE.sub(" ", ln)
            c = _match_currency_in_text(cleaned_ln)
            if c:
                currency = c
                break

    unit_hint = f"{scale_label} {currency}".strip() if (scale_label or currency) else ""
    return scale_factor, scale_label, currency, unit_hint


_YEAR_HEADER_RE = re.compile(r"(?:سال\s*)?(?:13|14|20)\d{2}(?:[/\-]\d{1,2}){0,2}")


_UNIT_NOTE_RE = re.compile(r"\([^)]*(?:میلیارد|میلیون|هزار|ریال|تومان|دلار|یورو|million|billion|thousand)[^)]*\)", re.IGNORECASE)


def _is_numeric_cell(val: str) -> bool:
    s = val.strip()
    if not s:
        return False
    return bool(_NUMERIC_LIKE_RE.match(s)) and any(ch.isdigit() or "\u06F0" <= ch <= "\u06F9" for ch in s)


def extract_smart_table_from_matrix(
    matrix: list[list[str]],
    *,
    sheet_name: str,
    page_number: int = 1,
    context_lines: list[str] | None = None,
) -> ParsedTable | None:
    """Detect title/scale banner rows, multi-row merged headers, and trailing footnotes from a 2D cell grid."""
    cleaned = [
        [str(c or "").strip() for c in row]
        for row in matrix
        if row and any(str(c or "").strip() for c in row)
    ]
    if len(cleaned) < 2:
        return None

    max_cols = max(len(r) for r in cleaned)
    normalized = [r + [""] * (max_cols - len(r)) for r in cleaned]
    used = [i for i in range(max_cols) if any(r[i] for r in normalized)]
    normalized = [[r[i] for i in used] for r in normalized]
    max_cols = len(used)

    # 1. Identify leading banner/title/unit rows (only 1 non-empty cell or explicit scale/unit banner).
    banner_lines: list[str] = list(context_lines or [])
    header_start = 0
    while header_start < min(4, len(normalized) - 1):
        row = normalized[header_start]
        non_empty = [c for c in row if c]
        if len(non_empty) == 1 and max_cols >= 2:
            banner_lines.append(non_empty[0])
            header_start += 1
            continue
        joined_row = " ".join(non_empty)
        if any(p.search(joined_row) for p, _, _ in _SCALE_PATTERNS) and len(non_empty) <= 2 < max_cols:
            banner_lines.append(joined_row)
            header_start += 1
            continue
        break

    remaining = normalized[header_start:]
    if len(remaining) < 2:
        remaining = normalized

    # 2. Detect 2-row merged financial headers (row 0 has sparse group labels; row 1 has mostly non-numeric sub-headers).
    header_rows_used = 1
    first_row = remaining[0]
    if len(remaining) >= 3:
        second_row = remaining[1]
        r0_non_empty = sum(1 for c in first_row if c)
        r1_non_empty = sum(1 for c in second_row if c)
        r1_numeric = sum(1 for c in second_row if _is_numeric_cell(c))
        r0_has_blanks = r0_non_empty < max_cols and r0_non_empty >= 1
        # A blank header cell alone is not proof: the second row must also look like part of the header.
        r1_continues_header = (
            any(top and (not sub or sub == top) for top, sub in zip(first_row, second_row))
            or r1_non_empty > len({c for c in second_row if c})
            or any(_YEAR_HEADER_RE.fullmatch(to_ascii_digits(c)) for c in second_row)
            or any(_is_numeric_cell(below) and sub and not _is_numeric_cell(sub) for sub, below in zip(second_row, remaining[2]))
        )
        r1_looks_like_subheader = (
            r1_non_empty >= 2
            and r1_numeric / max(1, r1_non_empty) <= 0.45
            and any(not _is_numeric_cell(c) and c for c in second_row)
        )
        # Also detect year sub-headers like 1402 | 1403 or ۱۴۰۲ | ۱۴۰۳ under a parent group header when row 2 has actual data.
        r1_year_subheaders = (
            r0_has_blanks
            and r1_non_empty >= 2
            and all(
                re.fullmatch(
                    r"(?:13\d{2}|14\d{2}|20\d{2}|Q[1-4]|سه‌ماهه.*|دوره.*|سال.*|جمع|تغییر.*|%|شرح|ردیف)",
                    to_ascii_digits(c),
                )
                or not _is_numeric_cell(c)
                for c in second_row
                if c
            )
        )
        if r0_has_blanks and r1_continues_header and (r1_looks_like_subheader or r1_year_subheaders):
            merged: list[str] = []
            carry_parent = ""
            for col_idx in range(max_cols):
                top = first_row[col_idx]
                sub = second_row[col_idx]
                if top:
                    carry_parent = top
                if carry_parent and sub and sub != carry_parent:
                    merged.append(f"{carry_parent} — {sub}")
                else:
                    merged.append(sub or carry_parent or f"Column_{col_idx + 1}")
            raw_headers = merged
            header_rows_used = 2
        else:
            raw_headers = first_row
    else:
        raw_headers = first_row

    headers = _deduplicate_headers(raw_headers)

    # 3. Split data rows vs trailing footnotes.
    footnotes: list[str] = []
    data_matrix = remaining[header_rows_used:]
    while data_matrix:
        tail = data_matrix[-1]
        non_empty = [c for c in tail if c]
        if len(non_empty) == 1 and (_FOOTNOTE_PREFIX_RE.match(non_empty[0]) or len(non_empty[0]) > 80):
            footnotes.insert(0, non_empty[0])
            data_matrix.pop()
            continue
        break

    rows = [
        {headers[i]: row[i] if i < len(row) else "" for i in range(len(headers))}
        for row in data_matrix
        if any(cell for cell in row)
    ]
    if not rows:
        return None

    # The table's own title row, or a short caption right above it; never a sentence of the text before it.
    own_title = banner_lines[len(context_lines or [])] if len(banner_lines) > len(context_lines or []) else ""
    caption = (context_lines or [""])[-1].strip()
    if not own_title and len(caption) <= 80 and not caption.endswith((".", "؟", "?", "!", ":")):
        own_title = caption.lstrip("# ")

    scale_factor, scale_label, currency_hint, unit_hint = detect_table_scale_and_currency(
        banner_lines + headers,
        footnote_lines=footnotes,
    )
    return ParsedTable(
        sheet_name=sheet_name,
        headers=headers,
        rows=rows,
        page_number=page_number,
        scale_factor=scale_factor,
        scale_label=scale_label,
        currency_hint=currency_hint,
        unit_hint=unit_hint,
        footnotes=tuple(footnotes),
        title=_UNIT_NOTE_RE.sub("", own_title).strip(" -–—:")[:200],
    )


def _split_md_table_row(line: str) -> list[str]:
    stripped = line.strip()
    if stripped.startswith("|"):
        stripped = stripped[1:]
    if stripped.endswith("|") and not stripped.endswith(r"\|"):
        stripped = stripped[:-1]
    cells = re.split(r"(?<!\\)\|", stripped)
    return [c.replace(r"\|", "|").strip() for c in cells]


def extract_tables_from_markdown(
    text: str,
    *,
    page_number: int = 1,
    sheet_prefix: str = "MD_Table",
) -> list[ParsedTable]:
    """Parse all GitHub-Flavored Markdown pipe tables (including VLM-repaired PDF tables) into ParsedTable."""
    lines = text.splitlines()
    tables: list[ParsedTable] = []
    idx = 0
    total = len(lines)
    while idx < total - 1:
        line = lines[idx].strip()
        next_line = lines[idx + 1].strip()
        if "|" in line and _MD_TABLE_SEP_RE.match(next_line):
            # Capture up to 2 preceding non-empty lines for title / scale / unit banner detection.
            ctx_lines: list[str] = []
            for back in range(max(0, idx - 3), idx):
                cand = lines[back].strip()
                if cand:
                    ctx_lines.append(cand)
            matrix: list[list[str]] = [_split_md_table_row(line)]
            j = idx + 2
            while j < total and "|" in lines[j] and lines[j].strip():
                if not _MD_TABLE_SEP_RE.match(lines[j]):
                    matrix.append(_split_md_table_row(lines[j]))
                j += 1
            # Capture immediate trailing footnote line if present.
            if j < total and _FOOTNOTE_PREFIX_RE.match(lines[j].strip()):
                ctx_lines.append(lines[j].strip())
            parsed = extract_smart_table_from_matrix(
                matrix,
                sheet_name=f"{sheet_prefix}_{len(tables) + 1}",
                page_number=page_number,
                context_lines=ctx_lines,
            )
            if parsed is not None:
                tables.append(parsed)
            idx = j
            continue
        idx += 1
    return tables


def _table_to_markdown(
    sheet_name: str,
    headers: list[str],
    rows: list[dict[str, Any]],
    *,
    unit_hint: str = "",
    footnotes: tuple[str, ...] = (),
) -> str:
    if not headers:
        return ""
    safe_headers = [_escape_md_cell(h) for h in headers]
    header_line = "| " + " | ".join(safe_headers) + " |"
    sep_line = "| " + " | ".join("---" for _ in safe_headers) + " |"

    if len(rows) <= _MD_PREVIEW_MAX_ROWS:
        preview_rows = rows
        omitted_note = ""
    else:
        preview_rows = rows[:_MD_PREVIEW_HEAD_ROWS] + rows[-_MD_PREVIEW_TAIL_ROWS:]
        omitted = len(rows) - len(preview_rows)
        omitted_note = (
            f"\n> [توجه: {omitted} ردیف میانی از مجموع {len(rows)} ردیف برای خوانایی خلاصه شده است؛ "
            "تمام ردیف‌ها با دقت کامل در جدول ساخت‌یافته پایگاه داده ثبت شده‌اند.]"
        )

    body_lines = [
        "| " + " | ".join(_escape_md_cell(row.get(col, "")) for col in headers) + " |"
        for row in preview_rows
    ]
    banner = f"\n> مقیاس/واحد جدول: {unit_hint}" if unit_hint else ""
    foot_block = ("\n" + "\n".join(f"> {fn}" for fn in footnotes)) if footnotes else ""
    return f"## {sheet_name}{banner}\n{header_line}\n{sep_line}\n" + "\n".join(body_lines) + omitted_note + foot_block


def _extract_ooxml_core_metadata(zf: zipfile.ZipFile) -> dict[str, Any]:
    """Extract standard Office Open XML docProps/core.xml metadata (DOCX/PPTX/XLSX)."""
    if "docProps/core.xml" not in zf.namelist():
        return {}
    meta: dict[str, Any] = {}
    try:
        root = ET.fromstring(zf.read("docProps/core.xml"))
    except ET.ParseError:
        return {}
    tag_map = {
        "title": "title",
        "creator": "author",
        "subject": "subject",
        "description": "description",
        "keywords": "keywords",
        "lastModifiedBy": "lastModifiedBy",
        "created": "createdAt",
        "modified": "modifiedAt",
        "category": "category",
    }
    for el in root.iter():
        local = el.tag.rsplit("}", 1)[-1]
        if local in tag_map and el.text and el.text.strip():
            meta[tag_map[local]] = el.text.strip()[:300]
    return meta


def _extract_html_metadata(raw_html: str) -> dict[str, Any]:
    meta: dict[str, Any] = {}
    title_match = re.search(r"<title[^>]*>(.*?)</title>", raw_html, flags=re.IGNORECASE | re.DOTALL)
    if title_match:
        t = html_mod.unescape(re.sub(r"\s+", " ", title_match.group(1))).strip()
        if t:
            meta["title"] = t[:300]
    for name in ("author", "description", "keywords"):
        m = re.search(
            rf'<meta[^>]+name=["\']{name}["\'][^>]+content=["\']([^"\']+)["\']',
            raw_html,
            flags=re.IGNORECASE,
        )
        if m and m.group(1).strip():
            meta[name] = html_mod.unescape(m.group(1)).strip()[:400]
    return meta


_PLAIN_TEXT_EXTS = frozenset({"txt", "md", "markdown", "json", "yaml", "yml", "xml", "log", "tsv"})
_UNSUPPORTED_BINARY_EXTS = frozenset(
    {"doc", "ppt", "rtf", "zip", "rar", "7z", "tar", "gz", "exe", "dll", "bin", "mp3", "wav", "mp4", "mov"}
)


class _HtmlTableParser(HTMLParser):
    """Stdlib HTML table extractor producing 2D cell matrices without external dependencies."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.tables: list[list[list[str]]] = []
        self._table_depth = 0
        self._cur_table: list[list[str]] = []
        self._cur_row: list[str] | None = None
        self._cur_cell: list[str] | None = None
        self._cur_span = (1, 1)
        self._open_rowspans: dict[int, tuple[int, str]] = {}
        self._skip_depth = 0

    def _fill_open_rowspans(self) -> None:
        """Put a cell that spans several rows into this row too, so later cells stay under their header."""
        if self._cur_row is None:
            return
        while len(self._cur_row) in self._open_rowspans:
            col = len(self._cur_row)
            left, text = self._open_rowspans.pop(col)
            self._cur_row.append(text)
            if left > 1:
                self._next_rowspans[col] = (left - 1, text)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        if t in ("script", "style", "noscript"):
            self._skip_depth += 1
            return
        if self._skip_depth > 0:
            return
        if t == "table":
            self._table_depth += 1
            if self._table_depth == 1:
                self._cur_table = []
                self._open_rowspans = {}
        elif t == "tr" and self._table_depth == 1:
            self._cur_row = []
            self._next_rowspans: dict[int, tuple[int, str]] = {}
        elif t in ("td", "th") and self._table_depth == 1 and self._cur_row is not None:
            self._cur_cell = []
            spans = dict(attrs)
            self._cur_span = tuple(  # type: ignore[assignment]
                min(int(v), 100) if (v := spans.get(name) or "").isdigit() and int(v) > 0 else 1
                for name in ("rowspan", "colspan")
            )
        elif t == "br" and self._cur_cell is not None:
            self._cur_cell.append(" ")

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in ("script", "style", "noscript") and self._skip_depth > 0:
            self._skip_depth -= 1
            return
        if self._skip_depth > 0:
            return
        if t in ("td", "th") and self._table_depth == 1 and self._cur_cell is not None and self._cur_row is not None:
            cell_txt = re.sub(r"\s+", " ", "".join(self._cur_cell)).strip()
            self._fill_open_rowspans()
            rows_down, cols_across = self._cur_span
            for offset in range(cols_across):
                if rows_down > 1:
                    self._next_rowspans[len(self._cur_row)] = (rows_down - 1, cell_txt if offset == 0 else "")
                self._cur_row.append(cell_txt if offset == 0 else "")
            self._cur_cell = None
        elif t == "tr" and self._table_depth == 1 and self._cur_row is not None:
            self._fill_open_rowspans()
            self._open_rowspans = self._next_rowspans
            if any(c for c in self._cur_row):
                self._cur_table.append(self._cur_row)
            self._cur_row = None
        elif t == "table" and self._table_depth > 0:
            if self._table_depth == 1 and self._cur_table:
                self.tables.append(self._cur_table)
                self._cur_table = []
            self._table_depth -= 1

    def handle_data(self, data: str) -> None:
        if self._skip_depth == 0 and self._cur_cell is not None:
            self._cur_cell.append(data)


def _extract_html_tables(raw_html: str, *, first_number: int = 1) -> list[ParsedTable]:
    parser = _HtmlTableParser()
    try:
        parser.feed(raw_html)
        parser.close()
    except Exception:
        return []
    parsed_tables: list[ParsedTable] = []
    for idx, matrix in enumerate(parser.tables, start=first_number):
        tbl = extract_smart_table_from_matrix(matrix, sheet_name=f"HTML_Table_{idx}", page_number=1)
        if tbl is not None:
            parsed_tables.append(tbl)
    return parsed_tables


def _parse_html(data: bytes) -> BinaryParseResult:
    raw_html = _decode_text_smart(data)
    tables: list[ParsedTable] = []
    parts: list[str] = []
    for piece in re.split(r"(<table\b.*?</table\s*>)", raw_html, flags=re.IGNORECASE | re.DOTALL):
        found = _extract_html_tables(piece, first_number=len(tables) + 1) if piece[:6].lower() == "<table" else []
        tables.extend(found)
        parts.extend(
            _table_to_markdown(t.sheet_name, t.headers, t.rows, unit_hint=t.unit_hint, footnotes=t.footnotes) for t in found
        )
        if not found:
            parts.append(_strip_html_tags(piece))
    text = "\n\n".join(p for p in parts if p)
    meta = _extract_html_metadata(raw_html)
    meta["tableCount"] = len(tables)
    return BinaryParseResult(
        raw_text=text,
        page_count=1,
        triage=triage_pages([text]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=tuple(tables),
        extraction_source="html_parser",
        metadata=meta,
    )


def _decode_text_smart(data: bytes) -> str:
    """Decode UTF-16 / UTF-8 / Windows-1256 (Persian) without mojibake. PostgreSQL cannot store NUL characters."""
    return _decode_bytes(data).replace("\x00", "")


def _decode_bytes(data: bytes) -> str:
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        return data.decode("utf-16", errors="replace")
    for enc in ("utf-8-sig", "utf-8"):
        try:
            return data.decode(enc)
        except UnicodeDecodeError:
            continue
    try:
        return data.decode("cp1256")
    except UnicodeDecodeError:
        return data.decode("utf-8-sig", errors="replace")


def _detect_csv_delimiter(sample: str) -> str:
    lines = [ln for ln in sample.splitlines()[:10] if ln.strip()]
    if not lines:
        return ","
    probe = "\n".join(lines)
    try:
        dialect = csv.Sniffer().sniff(probe, delimiters=",;\t|")
        if dialect.delimiter in (",", ";", "\t", "|"):
            return dialect.delimiter
    except csv.Error:
        pass
    counts = {d: sum(ln.count(d) for ln in lines[:5]) for d in (";", "\t", "|", ",")}
    best = max(counts.items(), key=lambda kv: kv[1])
    return best[0] if best[1] > 0 else ","


def _strip_html_tags(raw_html: str) -> str:
    cleaned = re.sub(r"<(script|style|noscript)[^>]*>.*?</\1>", " ", raw_html, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"</?(?:p|div|br|li|tr|h[1-6]|section|article)[^>]*>", "\n", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = html_mod.unescape(cleaned)
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in cleaned.splitlines()]
    return "\n".join(line for line in lines if line)


def _natural_sort_key(path: str) -> list[Any]:
    return [int(tok) if tok.isdigit() else tok.lower() for tok in re.split(r"(\d+)", path)]


def reconstruct_multicolumn_reading_order(
    blocks: list[tuple[float, float, float, float, str]],
    *,
    page_width: float,
) -> str:
    """Sort bounding-box text blocks into true reading order, handling 2-column and 3-column RTL/LTR layouts."""
    valid = [(x0, y0, x1, y1, txt.strip()) for x0, y0, x1, y1, txt in blocks if txt and txt.strip()]
    if not valid:
        return ""
    joined = " ".join(b[4] for b in valid)
    is_rtl = len(_PERSIAN_CHAR_RE.findall(joined)) >= len(_LATIN_CHAR_RE.findall(joined))

    def row_order(b: tuple[float, float, float, float, str]) -> tuple[float, float]:
        return round(b[1], 1), -round(b[2], 1) if is_rtl else round(b[0], 1)

    if page_width <= 0 or len(valid) <= 2:
        valid.sort(key=row_order)
        return "\n".join(b[4] for b in valid)

    # Try 3-column layout detection first (narrow blocks cleanly grouped into left / center / right bands).
    third = page_width / 3.0
    gutter_tol = page_width * 0.04
    c1_blocks = [b for b in valid if b[2] <= third + gutter_tol]
    c2_blocks = [b for b in valid if b[0] >= third - gutter_tol and b[2] <= 2 * third + gutter_tol]
    c3_blocks = [b for b in valid if b[0] >= 2 * third - gutter_tol]
    # Ensure disjoint membership for 3-column bands.
    c1_set, c2_set, c3_set = set(c1_blocks), set(c2_blocks), set(c3_blocks)
    c2_blocks = [b for b in c2_blocks if b not in c1_set and b not in c3_set]
    c1_blocks = [b for b in c1_blocks if b not in c2_set and b not in c3_set]
    c3_blocks = [b for b in c3_blocks if b not in c1_set and b not in c2_set]
    is_three_column = (
        len(c1_blocks) >= 2
        and len(c2_blocks) >= 2
        and len(c3_blocks) >= 2
        and (len(c1_blocks) + len(c2_blocks) + len(c3_blocks)) >= len(valid) * 0.55
    )

    columns: list[list[tuple[float, float, float, float, str]]] = []
    if is_three_column:
        col_member_set = set(c1_blocks) | set(c2_blocks) | set(c3_blocks)
        spanning_blocks = [b for b in valid if b not in col_member_set]
        columns = [c3_blocks, c2_blocks, c1_blocks] if is_rtl else [c1_blocks, c2_blocks, c3_blocks]
    else:
        # Detect whether the page has a genuine two-column split around the horizontal midpoint.
        mid = page_width * 0.5
        left_blocks = [b for b in valid if b[2] <= mid + gutter_tol]
        right_blocks = [b for b in valid if b[0] >= mid - gutter_tol and b not in left_blocks]
        spanning_blocks = [b for b in valid if b not in left_blocks and b not in right_blocks]
        is_two_column = (
            len(left_blocks) >= 2
            and len(right_blocks) >= 2
            and (len(left_blocks) + len(right_blocks)) >= len(valid) * 0.55
        )
        if not is_two_column:
            valid.sort(key=row_order)
            return "\n".join(b[4] for b in valid)
        columns = [right_blocks, left_blocks] if is_rtl else [left_blocks, right_blocks]

    all_col_blocks = [b for col in columns for b in col]
    col_top = min(b[1] for b in all_col_blocks)
    col_bottom = max(b[3] for b in all_col_blocks)
    top_spans = sorted([b for b in spanning_blocks if b[3] <= col_top + 12], key=lambda b: b[1])
    bottom_spans = sorted([b for b in spanning_blocks if b[1] >= col_bottom - 12], key=lambda b: b[1])
    mid_spans = sorted(
        [b for b in spanning_blocks if b not in top_spans and b not in bottom_spans],
        key=lambda b: b[1],
    )

    ordered: list[tuple[float, float, float, float, str]] = list(top_spans)
    for col in columns:
        ordered.extend(sorted(col, key=row_order))
    ordered.extend(mid_spans)
    ordered.extend(bottom_spans)
    return "\n".join(b[4] for b in ordered)


_PAGE_NUM_NORM_RE = re.compile(r"[0-9۰-۹٠-٩]+")
# "ماده 1", "ماده 2", ... at the top of each page look like a running header but are the text itself.
_NUMBERED_CLAUSE_RE = re.compile(r"(?:ماده|بند|تبصره|فصل|بخش|پیوست|Article|Section|Clause|Chapter)\s*#", re.IGNORECASE)


def _normalize_running_line(line: str) -> str:
    return _PAGE_NUM_NORM_RE.sub("#", line.strip())


def strip_repeated_headers_footers(pages: list[str]) -> list[str]:
    """Remove running headers/footers repeated across >= 60% of pages (including varying page numbers)."""
    if len(pages) < 4:
        return pages
    first_lines: Counter[str] = Counter()
    last_lines: Counter[str] = Counter()
    split_pages: list[list[str]] = []
    for p in pages:
        lines = [ln for ln in p.splitlines() if ln.strip()]
        split_pages.append(lines)
        for counter, line in ((first_lines, lines[0]), (last_lines, lines[-1])) if lines else ():
            running = _normalize_running_line(line)
            if not _NUMBERED_CLAUSE_RE.match(running):
                counter[running] += 1

    threshold = max(3, int(len(pages) * 0.6))
    repeated_headers = {
        ln for ln, cnt in first_lines.items() if cnt >= threshold and len(ln) <= 120
    }
    repeated_footers = {
        ln for ln, cnt in last_lines.items() if cnt >= threshold and len(ln) <= 120
    }
    if not repeated_headers and not repeated_footers:
        return pages

    cleaned: list[str] = []
    for lines in split_pages:
        if lines and _normalize_running_line(lines[0]) in repeated_headers:
            lines = lines[1:]
        if lines and _normalize_running_line(lines[-1]) in repeated_footers:
            lines = lines[:-1]
        cleaned.append("\n".join(lines))
    return cleaned


def _extract_pdf_page_layout_text(page: Any) -> str:
    """Extract multi-column-aware reading-order text from a PyMuPDF page using block bounding boxes."""
    try:
        if has_rtl_letters(page.get_text("text")):
            return reconstruct_multicolumn_reading_order(rtl_page_blocks(page), page_width=float(page.rect.width))
        raw_blocks = page.get_text("blocks") or []
    except Exception:
        return page.get_text("text") or ""

    text_blocks: list[tuple[float, float, float, float, str]] = []
    for blk in raw_blocks:
        if len(blk) >= 5 and isinstance(blk[4], str):
            # PyMuPDF block tuple: (x0, y0, x1, y1, text, block_no, block_type); block_type 0 = text.
            if len(blk) >= 7 and blk[6] != 0:
                continue
            text_blocks.append((float(blk[0]), float(blk[1]), float(blk[2]), float(blk[3]), blk[4]))
    if not text_blocks:
        return page.get_text("text") or ""
    rect = getattr(page, "rect", None)
    page_width = float(getattr(rect, "width", 0.0) or 0.0)
    return reconstruct_multicolumn_reading_order(text_blocks, page_width=page_width)


def _check_archive_size(data: bytes) -> None:
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as zf:
            entries = zf.infolist()
    except zipfile.BadZipFile:
        return  # The format's own parser reports a damaged file.
    if len(entries) > _MAX_ARCHIVE_ENTRIES or sum(e.file_size for e in entries) > _MAX_UNPACKED_BYTES:
        raise ValueError("حجم محتوای بازشدهٔ این فایل بیش از حد مجاز است.")


def _parse_pptx(data: bytes) -> BinaryParseResult:
    slides_md: list[str] = []
    tables: list[ParsedTable] = []
    file_meta: dict[str, Any] = {}
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        file_meta = _extract_ooxml_core_metadata(zf)
        namelist = set(zf.namelist())
        slide_names = sorted(
            (n for n in namelist if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)),
            key=lambda n: int(re.search(r"(\d+)", n).group(1)),  # type: ignore[union-attr]
        )
        for idx, name in enumerate(slide_names, start=1):
            slide_num = int(re.search(r"(\d+)", name).group(1))  # type: ignore[union-attr]
            root = ET.fromstring(zf.read(name))
            slide_parts: list[str] = []

            slide_tables: list[str] = []
            for t_i, tbl_el in enumerate(el for el in root.iter() if el.tag.endswith("}tbl")):
                matrix: list[list[str]] = []
                for tr in tbl_el:
                    if not tr.tag.endswith("}tr"):
                        continue
                    row_cells: list[str] = []
                    for tc in tr:
                        if not tc.tag.endswith("}tc"):
                            continue
                        cell_txt = " ".join(
                            t.text.strip() for t in tc.iter() if t.tag.endswith("}t") and t.text and t.text.strip()
                        )
                        row_cells.append(cell_txt)
                    if any(row_cells):
                        matrix.append(row_cells)
                parsed_tbl = extract_smart_table_from_matrix(
                    matrix, sheet_name=f"Slide_{idx}_Table_{t_i + 1}", page_number=idx
                )
                if parsed_tbl is not None:
                    tables.append(parsed_tbl)
                    slide_tables.append(
                        _table_to_markdown(
                            parsed_tbl.sheet_name,
                            parsed_tbl.headers,
                            parsed_tbl.rows,
                            unit_hint=parsed_tbl.unit_hint,
                            footnotes=parsed_tbl.footnotes,
                        )
                    )

            in_tables = {id(p) for t in root.iter() if t.tag.endswith("}tbl") for p in t.iter()} if slide_tables else set()
            paragraphs = (
                "".join(t.text or "" for t in p.iter() if t.tag.endswith("}t")).strip()
                for p in root.iter()
                if p.tag.endswith("}p") and id(p) not in in_tables
            )
            texts = [text for text in paragraphs if text]
            if texts:
                slide_parts.append("\n".join(texts))
            if slide_tables:
                slide_parts.extend(slide_tables)

            notes_path = f"ppt/notesSlides/notesSlide{slide_num}.xml"
            if notes_path in namelist:
                try:
                    n_root = ET.fromstring(zf.read(notes_path))
                    note_texts = [
                        el.text.strip()
                        for el in n_root.iter()
                        if el.tag.endswith("}t") and el.text and el.text.strip()
                    ]
                    cleaned_notes = [nt for nt in note_texts if nt != str(slide_num)]
                    if cleaned_notes:
                        slide_parts.append("> یادداشت ارائه‌دهنده: " + " ".join(cleaned_notes))
                except ET.ParseError:
                    pass

            if slide_parts:
                slides_md.append(f"## اسلاید {idx}\n" + "\n\n".join(slide_parts))

        file_meta["slideCount"] = len(slide_names)
        file_meta["tableCount"] = len(tables)

    raw_text = "\n\n".join(slides_md).strip()
    if not raw_text:
        raise ValueError("هیچ متن قابل استخراجی در فایل پاورپوینت (PPTX) یافت نشد.")
    return BinaryParseResult(
        raw_text=raw_text,
        page_count=max(1, len(slides_md)),
        triage=triage_pages([raw_text]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=tuple(tables),
        extraction_source="pptx_xml",
        metadata=file_meta,
    )


def _parse_epub(data: bytes) -> BinaryParseResult:
    chapters: list[str] = []
    file_meta: dict[str, Any] = {}
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        namelist = set(zf.namelist())
        ordered_paths: list[str] = []

        opf_path: str | None = None
        if "META-INF/container.xml" in namelist:
            try:
                c_root = ET.fromstring(zf.read("META-INF/container.xml"))
                for el in c_root.iter():
                    if el.tag.endswith("}rootfile") and el.attrib.get("full-path"):
                        opf_path = el.attrib["full-path"]
                        break
            except ET.ParseError:
                opf_path = None
        if not opf_path:
            opf_path = next((n for n in namelist if n.lower().endswith(".opf")), None)

        if opf_path and opf_path in namelist:
            try:
                opf_root = ET.fromstring(zf.read(opf_path))
                opf_dir = posixpath.dirname(opf_path)
                dc_map = {
                    "title": "title",
                    "creator": "author",
                    "language": "language",
                    "publisher": "publisher",
                    "date": "publishedAt",
                    "description": "description",
                    "identifier": "identifier",
                }
                for el in opf_root.iter():
                    local = el.tag.rsplit("}", 1)[-1].lower()
                    if local in dc_map and el.text and el.text.strip():
                        file_meta.setdefault(dc_map[local], el.text.strip()[:300])

                manifest: dict[str, str] = {}
                for el in opf_root.iter():
                    if el.tag.endswith("}item") and el.attrib.get("id") and el.attrib.get("href"):
                        href = el.attrib["href"].split("#", 1)[0]
                        resolved = posixpath.normpath(posixpath.join(opf_dir, href)) if opf_dir else href
                        manifest[el.attrib["id"]] = resolved

                for el in opf_root.iter():
                    if el.tag.endswith("}itemref") and el.attrib.get("idref"):
                        target = manifest.get(el.attrib["idref"])
                        if target and target in namelist and target not in ordered_paths:
                            ordered_paths.append(target)
            except ET.ParseError:
                ordered_paths = []

        if not ordered_paths:
            ordered_paths = sorted(
                (
                    n
                    for n in namelist
                    if n.lower().endswith((".xhtml", ".html", ".htm")) and not n.startswith("__MACOSX")
                ),
                key=_natural_sort_key,
            )

        for idx, name in enumerate(ordered_paths, start=1):
            raw_html = _decode_text_smart(zf.read(name))
            extracted = _strip_html_tags(raw_html).strip()
            if extracted:
                chapters.append(f"## فصل {idx}\n{extracted}")
        file_meta["chapterCount"] = len(chapters)

    raw_text = "\n\n".join(chapters).strip()
    if not raw_text:
        raise ValueError("هیچ متن قابل استخراجی در فایل EPUB یافت نشد.")
    return BinaryParseResult(
        raw_text=raw_text,
        page_count=max(1, len(chapters)),
        triage=triage_pages([raw_text]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=(),
        extraction_source="epub_xhtml",
        metadata=file_meta,
    )


async def parse_binary_document(
    *,
    filename: str,
    data: bytes,
    vlm_repair: VlmRepairCallback | None = None,
    max_vlm_pages: int = _MAX_VLM_PAGES,
) -> BinaryParseResult:
    """Parse PDF, XLSX, CSV, DOCX, PPTX, EPUB, HTML, or UTF-8 text using layout-aware parsers + selective VLM."""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "txt"

    if ext == "pdf":
        return await _parse_pdf(data, vlm_repair=vlm_repair, max_vlm_pages=max_vlm_pages)
    office = {
        "xlsx": _parse_xlsx, "xls": _parse_xlsx, "csv": _parse_csv, "docx": _parse_docx,
        "pptx": _parse_pptx, "epub": _parse_epub, "html": _parse_html, "htm": _parse_html,
    }.get(ext)
    if office is not None:
        _check_archive_size(data)
        return await asyncio.to_thread(office, data)
    if ext in _UNSUPPORTED_BINARY_EXTS or (ext not in _PLAIN_TEXT_EXTS and b"\x00" in data[:4096]):
        raise ValueError(
            f"فرمت باینری «.{ext}» برای استخراج مستقیم متن پشتیبانی نمی‌شود؛ لطفاً فایل را به PDF/DOCX/XLSX/PPTX/EPUB تبدیل کنید."
        )

    text = _decode_text_smart(data)
    triage = triage_pages([text])
    md_tables = extract_tables_from_markdown(text, page_number=1, sheet_prefix="Text_Table")
    return BinaryParseResult(
        raw_text=text,
        page_count=1,
        triage=triage,
        used_vlm=False,
        vlm_page_numbers=(),
        tables=tuple(md_tables),
        extraction_source="utf8_text",
        metadata={"charCount": len(text), "lineCount": text.count("\n") + 1, "tableCount": len(md_tables)},
    )


def _read_pdf(
    data: bytes, render_budget: int
) -> tuple[list[str], dict[int, list[ParsedTable]], dict[str, Any], DocumentTriageReport, list[tuple[int, bytes]]]:
    """Read text, tables and metadata, and render the pages that need text recognition (at most render_budget)."""
    import pymupdf

    doc = pymupdf.open(stream=data, filetype="pdf")
    tables_by_page: dict[int, list[ParsedTable]] = {}
    file_meta: dict[str, Any] = {}
    try:
        raw_meta = doc.metadata or {}
        for k in ("title", "author", "subject", "keywords", "creator", "producer", "creationDate", "modDate"):
            val = str(raw_meta.get(k) or "").strip()
            if val:
                file_meta[k] = val[:300]
        try:
            toc = doc.get_toc(simple=True) or []
            if toc:
                file_meta["toc"] = [
                    {"level": int(entry[0]), "title": str(entry[1])[:160], "page": int(entry[2])}
                    for entry in toc[:120]
                    if len(entry) >= 3
                ]
        except Exception:
            pass

        pages: list[str] = []
        visual_stats: list[tuple[int, int]] = []
        for page_idx, page in enumerate(doc, start=1):
            page_text = _extract_pdf_page_layout_text(page)
            pages.append(page_text)
            try:
                img_cnt = len(page.get_images(full=False) or [])
            except Exception:
                img_cnt = 0
            try:
                draw_cnt = len(page.get_drawings() or [])
            except Exception:
                draw_cnt = 0
            visual_stats.append((img_cnt, draw_cnt))

            if hasattr(page, "find_tables"):
                try:
                    found = page.find_tables()
                    page_tables: list[ParsedTable] = []
                    rtl = has_rtl_letters(page_text)
                    band_top = 0.0
                    for t_i, tbl in enumerate(getattr(found, "tables", None) or []):
                        matrix = rtl_table_matrix(page, tbl) if rtl else tbl.extract() or []
                        table_top = float(tbl.bbox[1])
                        above = pymupdf.Rect(0, band_top if band_top < table_top else 0, page.rect.width, table_top)
                        above_text = (
                            "\n".join(b[4] for b in rtl_page_blocks(page, clip=above)) if rtl else page.get_text(clip=above)
                        )
                        ctx_hint = [ln for ln in above_text.splitlines() if ln.strip()][-6:]
                        band_top = float(tbl.bbox[3])
                        parsed_tbl = extract_smart_table_from_matrix(
                            matrix,
                            sheet_name=f"PDF_Page_{page_idx}_Table_{t_i + 1}",
                            page_number=page_idx,
                            context_lines=ctx_hint,
                        )
                        if parsed_tbl is not None:
                            page_tables.append(parsed_tbl)
                    if page_tables:
                        tables_by_page[page_idx] = page_tables
                except Exception:
                    pass

        pages = strip_repeated_headers_footers(pages)
        triage = triage_pages(pages, page_visual_stats=visual_stats)
        rendered_vlm_pages: list[tuple[int, bytes]] = []

        if render_budget > 0 and triage.vlm_page_numbers:
            # Prioritize worst-scoring / BiDi-broken / math-broken pages first instead of blindly stopping at page 30.
            triage_map = {r.page_number: r for r in triage.page_results}
            prioritized = sorted(
                triage.vlm_page_numbers,
                key=lambda pno: (
                    triage_map[pno].score,
                    0 if triage_map[pno].bidi_warning else 1,
                    0 if triage_map[pno].has_math else 1,
                    pno,
                ),
            )
            target_pages = prioritized[:render_budget]
            if len(prioritized) > render_budget:
                file_meta["unrepairedVlmPages"] = sorted(prioritized[render_budget:])
            for page_no in target_pages:
                if 1 <= page_no <= len(doc):
                    page = doc[page_no - 1]
                    pix = page.get_pixmap(dpi=200)
                    rendered_vlm_pages.append((page_no, pix.tobytes("png")))
    finally:
        doc.close()
    return pages, tables_by_page, file_meta, triage, rendered_vlm_pages


async def _parse_pdf(
    data: bytes,
    *,
    vlm_repair: VlmRepairCallback | None,
    max_vlm_pages: int = _MAX_VLM_PAGES,
) -> BinaryParseResult:
    pages, tables_by_page, file_meta, triage, rendered_vlm_pages = await asyncio.get_running_loop().run_in_executor(
        _PDF_THREAD, _read_pdf, data, max_vlm_pages if vlm_repair is not None else 0
    )

    used_vlm = False
    repaired_pages: list[int] = []

    if vlm_repair is not None and rendered_vlm_pages:
        sem = asyncio.Semaphore(_VLM_CONCURRENCY)

        async def _repair_one(page_no: int, png_bytes: bytes) -> tuple[int, str | None]:
            async with sem:
                try:
                    repaired = (await vlm_repair(page_no, png_bytes)).strip()
                    return page_no, (repaired or None)
                except Exception as exc:
                    logger.warning("Text recognition failed (page=%s): %s", page_no, exc)
                    return page_no, None

        results = await asyncio.gather(*(_repair_one(p, b) for p, b in rendered_vlm_pages))
        for page_no, repaired in results:
            if repaired:
                pages[page_no - 1] = repaired
                repaired_pages.append(page_no)
                used_vlm = True
                # Parse Markdown tables emitted by VLM so they flow into ExtractedTableRow & ExtractedFactRow.
                vlm_tables = extract_tables_from_markdown(
                    repaired,
                    page_number=page_no,
                    sheet_prefix=f"PDF_Page_{page_no}_VLM_Table",
                )
                if vlm_tables:
                    tables_by_page[page_no] = vlm_tables

    failed_pages = sorted({p for p, _ in rendered_vlm_pages} - set(repaired_pages))
    if failed_pages:
        file_meta["failedVlmPages"] = failed_pages
    if not any(p.strip() for p in pages):
        raise ValueError("هیچ متنی در این PDF پیدا نشد. برای سند اسکن‌شده، مدل بینایی (OCR) را در تنظیمات فعال کنید.")

    # Also harvest any Markdown tables present in clean pages when PyMuPDF find_tables missed them.
    for page_idx, page_txt in enumerate(pages, start=1):
        if page_idx not in tables_by_page and "|" in page_txt:
            md_tbls = extract_tables_from_markdown(
                page_txt, page_number=page_idx, sheet_prefix=f"PDF_Page_{page_idx}_Table"
            )
            if md_tbls:
                tables_by_page[page_idx] = md_tbls

    all_tables: list[ParsedTable] = []
    for pno in sorted(tables_by_page):
        all_tables.extend(tables_by_page[pno])

    file_meta["pageCount"] = len(pages)
    file_meta["tableCount"] = len(all_tables)
    file_meta["mathPages"] = list(triage.math_page_numbers)
    file_meta["visualPages"] = list(triage.visual_page_numbers)
    marked = "\n\n".join(f"## صفحه {idx + 1}\n{txt}" for idx, txt in enumerate(pages))
    return BinaryParseResult(
        raw_text=marked,
        page_count=len(pages),
        triage=triage,
        used_vlm=used_vlm,
        vlm_page_numbers=tuple(sorted(repaired_pages)),
        tables=tuple(all_tables),
        extraction_source="pymupdf_layout_plus_vlm" if used_vlm else "pymupdf_layout",
        metadata=file_meta,
    )


def _col_letters_to_index(col_ref: str) -> int:
    idx = 0
    for ch in col_ref:
        if "A" <= ch <= "Z":
            idx = idx * 26 + (ord(ch) - ord("A") + 1)
    return max(0, idx - 1)


def _parse_xlsx_stdlib(data: bytes) -> BinaryParseResult:
    """Stdlib OOXML .xlsx parser fallback when fastexcel/polars are unavailable."""
    try:
        zf_ctx = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile as exc:
        raise ValueError("فایل اکسل (XLSX) معتبر نیست یا آسیب دیده است.") from exc

    tables: list[ParsedTable] = []
    markdown_blocks: list[str] = []
    file_meta: dict[str, Any] = {}

    with zf_ctx as zf:
        file_meta = _extract_ooxml_core_metadata(zf)
        namelist = set(zf.namelist())
        shared_strings: list[str] = []
        if "xl/sharedStrings.xml" in namelist:
            try:
                ss_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
                for si in ss_root:
                    if si.tag.endswith("}si"):
                        txt = "".join(t.text or "" for t in si.iter() if t.tag.endswith("}t"))
                        shared_strings.append(txt)
            except ET.ParseError:
                pass

        # Resolve sheet names and target paths from workbook.xml + rels.
        sheet_targets: list[tuple[str, str]] = []
        rels_map: dict[str, str] = {}
        if "xl/_rels/workbook.xml.rels" in namelist:
            try:
                r_root = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
                for rel in r_root.iter():
                    if rel.tag.endswith("}Relationship"):
                        rid = rel.attrib.get("Id")
                        target = rel.attrib.get("Target")
                        if rid and target:
                            resolved = target.lstrip("/")
                            if not resolved.startswith("xl/"):
                                resolved = posixpath.normpath(posixpath.join("xl", resolved))
                            rels_map[rid] = resolved
            except ET.ParseError:
                pass

        if "xl/workbook.xml" in namelist:
            try:
                wb_root = ET.fromstring(zf.read("xl/workbook.xml"))
                for sh in wb_root.iter():
                    if sh.tag.endswith("}sheet"):
                        name = sh.attrib.get("name") or f"Sheet{len(sheet_targets) + 1}"
                        rid = next((v for k, v in sh.attrib.items() if k.endswith("}id") or k == "r:id"), "")
                        target = rels_map.get(rid, "")
                        if target and target in namelist:
                            sheet_targets.append((name, target))
            except ET.ParseError:
                pass

        if not sheet_targets:
            ws_paths = sorted(
                (n for n in namelist if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", n)),
                key=_natural_sort_key,
            )
            sheet_targets = [(f"Sheet{i + 1}", p) for i, p in enumerate(ws_paths)]

        if not sheet_targets:
            raise ValueError("هیچ کاربرگ (Worksheet) معتبری در فایل اکسل یافت نشد.")

        for sheet_name, ws_path in sheet_targets:
            try:
                ws_root = ET.fromstring(zf.read(ws_path))
            except ET.ParseError:
                continue
            raw_matrix: list[list[str]] = []
            for row_el in ws_root.iter():
                if not row_el.tag.endswith("}row"):
                    continue
                row_vals: dict[int, str] = {}
                next_col = 0
                for c_el in row_el:
                    if not c_el.tag.endswith("}c"):
                        continue
                    ref = c_el.attrib.get("r", "")
                    col_match = re.match(r"([A-Z]+)", ref.upper())
                    col_idx = _col_letters_to_index(col_match.group(1)) if col_match else next_col
                    next_col = col_idx + 1
                    cell_type = c_el.attrib.get("t", "")
                    val_str = ""
                    if cell_type == "inlineStr":
                        val_str = "".join(t.text or "" for t in c_el.iter() if t.tag.endswith("}t"))
                    else:
                        v_el = next((ch for ch in c_el if ch.tag.endswith("}v")), None)
                        if v_el is not None and v_el.text is not None:
                            if cell_type == "s":
                                try:
                                    ss_idx = int(v_el.text)
                                    val_str = shared_strings[ss_idx] if 0 <= ss_idx < len(shared_strings) else ""
                                except ValueError:
                                    val_str = v_el.text
                            else:
                                val_str = v_el.text
                    row_vals[col_idx] = _sanitize_spreadsheet_cell(val_str)
                if row_vals:
                    width = max(row_vals.keys()) + 1
                    raw_matrix.append([row_vals.get(i, "") for i in range(width)])

            if not raw_matrix:
                continue
            parsed_tbl = extract_smart_table_from_matrix(
                raw_matrix, sheet_name=sheet_name, page_number=len(tables) + 1
            )
            if parsed_tbl is None:
                headers = _deduplicate_headers(raw_matrix[0])
                rows = [
                    {headers[i]: row[i] if i < len(row) else "" for i in range(len(headers))}
                    for row in raw_matrix[1:]
                    if any(c.strip() for c in row)
                ]
                parsed_tbl = ParsedTable(
                    sheet_name=sheet_name, headers=headers, rows=rows, page_number=len(tables) + 1
                )
            tables.append(parsed_tbl)
            markdown_blocks.append(
                _table_to_markdown(
                    parsed_tbl.sheet_name,
                    parsed_tbl.headers,
                    parsed_tbl.rows,
                    unit_hint=parsed_tbl.unit_hint,
                    footnotes=parsed_tbl.footnotes,
                )
            )

    file_meta["sheetNames"] = [t.sheet_name for t in tables]
    file_meta["totalRows"] = sum(len(t.rows) for t in tables)
    file_meta["tableScales"] = {t.sheet_name: t.scale_factor for t in tables if t.scale_factor != 1.0}
    raw_text = "\n\n".join(b for b in markdown_blocks if b)
    return BinaryParseResult(
        raw_text=raw_text,
        page_count=max(1, len(tables)),
        triage=triage_pages([raw_text]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=tuple(tables),
        extraction_source="xlsx_ooxml_stdlib",
        metadata=file_meta,
    )


def _parse_xlsx(data: bytes) -> BinaryParseResult:
    try:
        import fastexcel
        import polars  # noqa: F401  # fastexcel needs it for to_polars()
    except ImportError:
        return _parse_xlsx_stdlib(data)

    file_meta: dict[str, Any] = {}
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as zf:
            file_meta = _extract_ooxml_core_metadata(zf)
    except zipfile.BadZipFile:
        file_meta = {}

    try:
        reader = fastexcel.read_excel(data)
    except Exception as exc:
        raise ValueError("فایل اکسل (XLSX/XLS) معتبر نیست یا قابل خواندن نیست.") from exc

    tables: list[ParsedTable] = []
    markdown_blocks: list[str] = []

    for sheet_name in reader.sheet_names:
        # Load raw rows without assuming row 0 is the column header so title/scale/multi-row headers work.
        try:
            sheet = reader.load_sheet(sheet_name, header_row=None)
        except TypeError:
            sheet = reader.load_sheet(sheet_name)
        df = sheet.to_polars()
        raw_matrix: list[list[str]] = [
            [_sanitize_spreadsheet_cell(val) for val in row]
            for row in df.iter_rows()
        ]
        # If header_row=None wasn't supported, prepend df.columns.
        if df.columns and not all(str(c).startswith("__UNNAMED__") or str(c).startswith("column_") for c in df.columns):
            raw_matrix.insert(0, [_sanitize_spreadsheet_cell(c) for c in df.columns])

        parsed_tbl = extract_smart_table_from_matrix(raw_matrix, sheet_name=sheet_name, page_number=len(tables) + 1)
        if parsed_tbl is None:
            headers = _deduplicate_headers([_sanitize_spreadsheet_cell(c) for c in df.columns])
            rows = [
                {headers[i]: _sanitize_spreadsheet_cell(val) for i, val in enumerate(row)}
                for row in df.iter_rows()
            ]
            parsed_tbl = ParsedTable(sheet_name=sheet_name, headers=headers, rows=rows, page_number=len(tables) + 1)

        tables.append(parsed_tbl)
        markdown_blocks.append(
            _table_to_markdown(
                parsed_tbl.sheet_name,
                parsed_tbl.headers,
                parsed_tbl.rows,
                unit_hint=parsed_tbl.unit_hint,
                footnotes=parsed_tbl.footnotes,
            )
        )

    file_meta["sheetNames"] = [t.sheet_name for t in tables]
    file_meta["totalRows"] = sum(len(t.rows) for t in tables)
    file_meta["tableScales"] = {t.sheet_name: t.scale_factor for t in tables if t.scale_factor != 1.0}

    raw_text = "\n\n".join(b for b in markdown_blocks if b)
    return BinaryParseResult(
        raw_text=raw_text,
        page_count=max(1, len(tables)),
        triage=triage_pages([raw_text]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=tuple(tables),
        extraction_source="polars_calamine_smart",
        metadata=file_meta,
    )


def _parse_csv(data: bytes) -> BinaryParseResult:
    decoded = _decode_text_smart(data)
    delimiter = _detect_csv_delimiter(decoded)
    raw_rows = list(csv.reader(io.StringIO(decoded), delimiter=delimiter))
    if not raw_rows:
        return BinaryParseResult(
            raw_text=decoded,
            page_count=1,
            triage=triage_pages([decoded]),
            used_vlm=False,
            vlm_page_numbers=(),
            tables=(),
            extraction_source="csv_parser",
            metadata={"rowCount": 0, "delimiter": delimiter},
        )

    sanitized_matrix = [[_sanitize_spreadsheet_cell(cell) for cell in row] for row in raw_rows]
    parsed_tbl = extract_smart_table_from_matrix(sanitized_matrix, sheet_name="CSV", page_number=1)
    if parsed_tbl is None:
        headers = _deduplicate_headers(sanitized_matrix[0])
        rows = [
            {headers[i]: row[i] if i < len(row) else "" for i in range(len(headers))}
            for row in sanitized_matrix[1:]
            if any(cell.strip() for cell in row)
        ]
        parsed_tbl = ParsedTable(sheet_name="CSV", headers=headers, rows=rows)

    md = _table_to_markdown(
        parsed_tbl.sheet_name,
        parsed_tbl.headers,
        parsed_tbl.rows,
        unit_hint=parsed_tbl.unit_hint,
        footnotes=parsed_tbl.footnotes,
    )
    return BinaryParseResult(
        raw_text=md or decoded,
        page_count=1,
        triage=triage_pages([md or decoded]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=(parsed_tbl,) if parsed_tbl.headers else (),
        extraction_source="csv_parser",
        metadata={
            "headers": parsed_tbl.headers,
            "rowCount": len(parsed_tbl.rows),
            "scaleFactor": parsed_tbl.scale_factor,
            "currencyHint": parsed_tbl.currency_hint,
            "delimiter": delimiter,
        },
    )


def _parse_docx(data: bytes) -> BinaryParseResult:
    from docx import Document as DocxDocument
    from docx.table import Table as DocxTable
    from docx.text.paragraph import Paragraph as DocxParagraph

    doc = DocxDocument(io.BytesIO(data))
    file_meta: dict[str, Any] = {}
    cp = getattr(doc, "core_properties", None)
    if cp is not None:
        for attr, key in (
            ("title", "title"),
            ("author", "author"),
            ("subject", "subject"),
            ("keywords", "keywords"),
            ("category", "category"),
            ("last_modified_by", "lastModifiedBy"),
            ("created", "createdAt"),
            ("modified", "modifiedAt"),
        ):
            val = getattr(cp, attr, None)
            if val:
                file_meta[key] = val.isoformat() if hasattr(val, "isoformat") else str(val).strip()[:300]

    headers_footers: list[str] = []
    seen_hf: set[str] = set()
    for sec in getattr(doc, "sections", []):
        for part in (getattr(sec, "header", None), getattr(sec, "footer", None)):
            if part is None:
                continue
            txt = " | ".join(p.text.strip() for p in getattr(part, "paragraphs", []) if p.text.strip())
            if txt and txt not in seen_hf:
                seen_hf.add(txt)
                headers_footers.append(txt[:300])
    if headers_footers:
        file_meta["headersFooters"] = headers_footers[:10]

    parts: list[str] = []
    tables: list[ParsedTable] = []
    body_el = getattr(doc.element, "body", None)
    if body_el is not None:
        for child in body_el.iterchildren():
            tag = child.tag.rsplit("}", 1)[-1]
            if tag == "p":
                para = DocxParagraph(child, doc)
                text = para.text.strip()
                if not text:
                    continue
                style = (para.style.name or "").lower() if para.style else ""
                if "heading 1" in style:
                    parts.append(f"# {text}")
                elif "heading 2" in style:
                    parts.append(f"## {text}")
                elif "heading 3" in style:
                    parts.append(f"### {text}")
                else:
                    parts.append(text)
            elif tag == "tbl":
                tbl = DocxTable(child, doc)
                # python-docx repeats a merged cell once for each column that it spans.
                matrix = [
                    ["" if i and c._tc is row.cells[i - 1]._tc else c.text.strip() for i, c in enumerate(row.cells)]
                    for row in tbl.rows
                ]
                if not matrix:
                    continue
                ctx_hint = parts[-2:] if parts else []
                parsed_tbl = extract_smart_table_from_matrix(
                    matrix,
                    sheet_name=f"Table_{len(tables) + 1}",
                    page_number=1,
                    context_lines=ctx_hint,
                )
                if parsed_tbl is None:
                    headers = _deduplicate_headers(matrix[0])
                    rows = [
                        {headers[i]: row[i] if i < len(row) else "" for i in range(len(headers))}
                        for row in matrix[1:]
                    ]
                    parsed_tbl = ParsedTable(sheet_name=f"Table_{len(tables) + 1}", headers=headers, rows=rows)
                tables.append(parsed_tbl)
                parts.append(
                    _table_to_markdown(
                        parsed_tbl.sheet_name,
                        parsed_tbl.headers,
                        parsed_tbl.rows,
                        unit_hint=parsed_tbl.unit_hint,
                        footnotes=parsed_tbl.footnotes,
                    )
                )
    else:
        for para in doc.paragraphs:
            text = para.text.strip()
            if text:
                parts.append(text)

    file_meta["tableCount"] = len(tables)
    raw_text = "\n\n".join(parts)
    return BinaryParseResult(
        raw_text=raw_text,
        page_count=1,
        triage=triage_pages([raw_text]),
        used_vlm=False,
        vlm_page_numbers=(),
        tables=tuple(tables),
        extraction_source="python_docx",
        metadata=file_meta,
    )
