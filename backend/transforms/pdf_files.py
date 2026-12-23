"""PDF operations on bytes. They hold the processor, so callers run them in a thread."""

from __future__ import annotations

import html
import io
import re
import unicodedata

import pymupdf

PERSIAN_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
_MARGIN = 42
# MuPDF aligns "left" to the start of the line, which is the right edge for right-to-left text.
_PAGE_CSS = """
body { font-family: sans-serif; font-size: 10.5pt; line-height: 1.6; }
h1 { font-size: 16pt; } h2 { font-size: 14pt; } h3 { font-size: 12pt; }
p, h1, h2, h3 { margin: 0 0 6pt 0; }
"""
_TABLE_RULE_RE = re.compile(r"^\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?$")
_PERSIAN_RE = re.compile(r"[\u0600-\u06FF]")


class TransformError(ValueError):
    """A reason, in Persian, why the file cannot be produced."""


def _open(data: bytes, title: str) -> pymupdf.Document:
    if not data.lstrip()[:5].startswith(b"%PDF-"):
        raise TransformError(f"سند «{title}» یک فایل PDF معتبر نیست.")
    try:
        document = pymupdf.open(stream=data, filetype="pdf")
    except Exception as exc:
        raise TransformError(f"باز کردن فایل PDF «{title}» ناموفق بود.") from exc
    if document.needs_pass:
        document.close()
        raise TransformError(f"فایل PDF «{title}» رمز عبور دارد.")
    return document


def merge(files: list[tuple[str, bytes]]) -> bytes:
    with pymupdf.open() as merged:
        for title, data in files:
            with _open(data, title) as source:
                merged.insert_pdf(source)
        return merged.tobytes(deflate=True)


def split(title: str, data: bytes, first: int, last: int) -> bytes:
    with _open(data, title) as source, pymupdf.open() as part:
        if not 1 <= first <= last <= len(source):
            raise TransformError(f"بازه صفحه باید بین ۱ و {str(len(source)).translate(PERSIAN_DIGITS)} باشد.")
        part.insert_pdf(source, from_page=first - 1, to_page=last - 1)
        return part.tobytes(deflate=True)


def _write(page: pymupdf.Page, area: pymupdf.Rect, text: str, css: str, opacity: float = 1) -> None:
    # A rotated page would show the text sideways.
    if page.rotation:
        page.remove_rotation()
    direction = "rtl" if _PERSIAN_RE.search(text) else "ltr"
    spare, _ = page.insert_htmlbox(
        area, f'<div dir="{direction}">{html.escape(text)}</div>', css=f"div {{ {css} }}", scale_low=0, opacity=opacity
    )
    if spare < 0:
        raise TransformError("متن در صفحه جا نشد.")


def watermark(title: str, data: bytes, text: str) -> bytes:
    with _open(data, title) as document:
        for page in document:
            page.remove_rotation()
            middle = page.rect.height / 2
            area = pymupdf.Rect(_MARGIN, middle - 60, page.rect.width - _MARGIN, middle + 60)
            _write(page, area, text, "font-family: sans-serif; font-size: 34pt; text-align: center; color: #666", 0.35)
        return document.tobytes(deflate=True)


def number_pages(title: str, data: bytes) -> bytes:
    with _open(data, title) as document:
        for number, page in enumerate(document, start=1):
            page.remove_rotation()
            area = pymupdf.Rect(_MARGIN, page.rect.height - 34, page.rect.width - _MARGIN, page.rect.height - 12)
            label = f"صفحه {number} از {len(document)}".translate(PERSIAN_DIGITS)
            _write(page, area, label, "font-family: sans-serif; font-size: 9pt; text-align: center; color: #555")
        return document.tobytes(deflate=True)


def _direction(text: str) -> str:
    return "rtl" if _PERSIAN_RE.search(text) else "ltr"


def _table_html(lines: list[str]) -> str:
    """Draw rows as "header: value" lines when the table is too wide for a page."""
    rows = [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in lines if not _TABLE_RULE_RE.match(line)]
    if not rows:
        return ""
    direction = _direction(" ".join(lines))
    if max(len(row) for row in rows) > 6:
        header, *body = rows
        return "".join(
            f'<p dir="{direction}">'
            + "؛ ".join(
                html.escape(f"{header[i]}: {cell}" if i < len(header) else cell) for i, cell in enumerate(row) if cell
            )
            + "</p>"
            for row in (body or [header])
        )
    # MuPDF lays table columns from left to right, so a right-to-left table is written in reverse.
    cells = [
        "".join(
            f'<td style="border: 0.5pt solid #999; padding: 3pt" dir="{_direction(cell)}">{html.escape(cell)}</td>'
            for cell in (reversed(row) if direction == "rtl" else row)
        )
        for row in rows
    ]
    return '<table style="border-collapse: collapse; width: 100%">' + "".join(f"<tr>{row}</tr>" for row in cells) + "</table>"


def _to_html(text: str) -> str:
    parts: list[str] = []
    table: list[str] = []
    for line in [*text.splitlines(), ""]:
        if line.lstrip().startswith("|"):
            table.append(line)
            continue
        if table:
            parts.append(_table_html(table))
            table = []
        stripped = line.strip()
        if not stripped:
            continue
        heading = re.match(r"^(#{1,6})\s+(.*)$", stripped)
        tag = f"h{min(3, len(heading.group(1)))}" if heading else "p"
        parts.append(
            f'<{tag} dir="{_direction(stripped)}">{html.escape(heading.group(2) if heading else stripped)}</{tag}>'
        )
    return "".join(parts)


def _letters(text: str) -> int:
    return len(_PERSIAN_RE.findall(unicodedata.normalize("NFKC", text)))


def render_text(text: str) -> bytes:
    """Draw text on as many A4 pages as it needs, with Persian joined and right to left."""
    if not text.strip():
        raise TransformError("این سند متنی برای تبدیل ندارد.")
    buffer = io.BytesIO()
    writer = pymupdf.DocumentWriter(buffer)
    story = pymupdf.Story(_to_html(text), user_css=_PAGE_CSS)
    page_box = pymupdf.paper_rect("a4")
    more = True
    while more:
        device = writer.begin_page(page_box)
        more, _ = story.place(page_box + (_MARGIN, _MARGIN, -_MARGIN, -_MARGIN))
        story.draw(device)
        writer.end_page()
    writer.close()
    data = buffer.getvalue()
    # PyMuPDF carries a Persian font. A build without it draws nothing, and an empty page must not pass as a result.
    with pymupdf.open(stream=data, filetype="pdf") as drawn:
        if _letters(text) and _letters("".join(page.get_text() for page in drawn)) < _letters(text) * 0.8:
            raise TransformError("قلم فارسی روی کارساز در دسترس نیست؛ خروجی PDF ساخته نشد.")
    return data
