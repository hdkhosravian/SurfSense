"""Real files of each accepted format must keep their text, headers and numbers."""

from __future__ import annotations

import asyncio
import io
import zipfile

import pytest

from rag_core import binary_parser
from rag_core.binary_parser import extract_smart_table_from_matrix, parse_binary_document, strip_repeated_headers_footers
from rag_core.fact_math import parse_financial_cell


def _parse(name: str, data: bytes):
    return asyncio.run(parse_binary_document(filename=name, data=data))


def _xlsx(rows: list[list[object]]) -> bytes:
    def cell(value: object) -> str:
        if isinstance(value, str):
            return f'<c t="inlineStr"><is><t>{value}</t></is></c>'
        return f"<c><v>{value}</v></c>"

    ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    pkg = "http://schemas.openxmlformats.org/package/2006"
    main = "application/vnd.openxmlformats-officedocument.spreadsheetml"
    parts = {
        "[Content_Types].xml": f'<Types xmlns="{pkg}/content-types"><Default Extension="rels" ContentType='
        '"application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
        f'<Override PartName="/xl/workbook.xml" ContentType="{main}.sheet.main+xml"/>'
        f'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="{main}.worksheet+xml"/></Types>',
        "_rels/.rels": f'<Relationships xmlns="{pkg}/relationships"><Relationship Id="r1" Type="{rel}/officeDocument" '
        'Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": f'<workbook {ns} xmlns:r="{rel}"><sheets><sheet name="فروش" sheetId="1" r:id="r1"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels": f'<Relationships xmlns="{pkg}/relationships"><Relationship Id="r1" '
        f'Type="{rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        "xl/worksheets/sheet1.xml": f"<worksheet {ns}><sheetData>"
        + "".join("<row>" + "".join(cell(v) for v in row) + "</row>" for row in rows)
        + "</sheetData></worksheet>",
    }
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as zf:
        for name, body in parts.items():
            zf.writestr(name, '<?xml version="1.0" encoding="UTF-8"?>' + body)
    return out.getvalue()


def test_spreadsheet_upload_is_read():
    table = _parse("a.xlsx", _xlsx([["شعبه", "فروش"], ["تهران", 1200], ["شیراز", 12.5]])).tables[0]
    assert table.sheet_name == "فروش"
    assert table.rows == [{"شعبه": "تهران", "فروش": "1200"}, {"شعبه": "شیراز", "فروش": "12.5"}]


@pytest.mark.parametrize("encoding", ["utf-8", "utf-8-sig", "cp1256", "utf-16"])
def test_text_file_encodings(encoding):
    text = "حقوق مالک و مسئول"
    # Windows-1256 has no Persian yeh, so the sample uses letters that every encoding holds.
    assert _parse("a.txt", text.encode(encoding)).raw_text == text


def test_nul_bytes_never_reach_the_database():
    assert _parse("a.txt", "الف\x00ب".encode()).raw_text == "الفب"


def test_two_column_table_keeps_its_header():
    table = extract_smart_table_from_matrix([["شرح", "مبلغ (میلیون ریال)"], ["فروش", "1200"], ["هزینه", "800"]], sheet_name="t")
    assert table.headers == ["شرح", "مبلغ (میلیون ریال)"]
    assert len(table.rows) == 2 and table.scale_factor == 1_000_000


def test_blank_header_cell_does_not_swallow_the_first_row():
    table = extract_smart_table_from_matrix(
        [["واحد", "مسئول", ""], ["مالی", "رضایی", "تهران"], ["فنی", "احمدی", "شیراز"]], sheet_name="t"
    )
    assert table.headers == ["واحد", "مسئول", "Column_3"] and len(table.rows) == 2


@pytest.mark.parametrize(
    ("first", "second"),
    [
        (["شرح", "سال ۱۴۰۲", "", "سال ۱۴۰۳", ""], ["", "بودجه", "عملکرد", "بودجه", "عملکرد"]),
        (["", "درآمد", "", "هزینه", ""], ["شرح", "بودجه", "عملکرد", "بودجه", "عملکرد"]),
        (["شرح", "مبلغ", ""], ["شرح", "۱۴۰۲", "۱۴۰۳"]),
    ],
)
def test_real_two_row_headers_are_still_merged(first, second):
    table = extract_smart_table_from_matrix([first, second, ["فروش", *["10"] * (len(first) - 1)]], sheet_name="t")
    assert len(table.rows) == 1
    assert table.headers[0] == "شرح" and all(" — " in h for h in table.headers[1:])


def test_word_table_with_merged_title_row():
    import docx

    doc = docx.Document()
    grid = doc.add_table(rows=3, cols=3)
    grid.cell(0, 0).merge(grid.cell(0, 2)).text = "صورت فروش (میلیون ریال)"
    for row, values in enumerate((("شعبه", "بودجه", "عملکرد"), ("تهران", "10", "12")), start=1):
        for col, value in enumerate(values):
            grid.cell(row, col).text = value
    out = io.BytesIO()
    doc.save(out)
    table = _parse("a.docx", out.getvalue()).tables[0]
    assert table.headers == ["شعبه", "بودجه", "عملکرد"] and table.scale_factor == 1_000_000


def test_html_table_with_merged_cells_stays_aligned_and_is_written_once():
    html = (
        "<p>پیش از جدول</p><table><tr><th rowspan=2>شرح</th><th colspan=2>مبلغ</th></tr><tr><th>۱۴۰۲</th><th>۱۴۰۳</th></tr>"
        "<tr><td>فروش</td><td>10</td><td>12</td></tr></table><p>پس از جدول</p>"
    )
    result = _parse("a.html", html.encode())
    assert result.tables[0].rows == [{"شرح": "فروش", "مبلغ — ۱۴۰۲": "10", "مبلغ — ۱۴۰۳": "12"}]
    assert result.raw_text.count("فروش") == 1
    assert result.raw_text.index("پیش از جدول") < result.raw_text.index("فروش") < result.raw_text.index("پس از جدول")


def test_slide_paragraph_stays_on_one_line_and_table_text_is_written_once():
    a, p = "http://schemas.openxmlformats.org/drawingml/2006/main", "http://schemas.openxmlformats.org/presentationml/2006/main"

    def cell(text: str) -> str:
        return f"<a:tc><a:txBody><a:p><a:r><a:t>{text}</a:t></a:r></a:p></a:txBody></a:tc>"

    slide = (
        f'<p:sld xmlns:p="{p}" xmlns:a="{a}"><a:p><a:r><a:t>سقف </a:t></a:r><a:r><a:t>مسئولیت</a:t></a:r></a:p>'
        f"<a:tbl><a:tr>{cell('شرح')}{cell('مبلغ')}</a:tr><a:tr>{cell('فروش')}{cell('10')}</a:tr></a:tbl></p:sld>"
    )
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as zf:
        zf.writestr("ppt/slides/slide1.xml", slide)
    text = _parse("a.pptx", out.getvalue()).raw_text
    assert "سقف مسئولیت" in text and text.count("فروش") == 1


def test_running_header_is_removed_but_numbered_clauses_are_kept():
    bodies = ["سقف مسئولیت", "مدت قرارداد", "شرایط پرداخت", "حل اختلاف", "فسخ"]
    pages = [f"شرکت نمونه - صفحه {i}\n{body}" for i, body in enumerate(bodies)]
    assert strip_repeated_headers_footers(pages) == bodies
    clauses = [f"ماده {i}\n{body}" for i, body in enumerate(bodies)]
    assert strip_repeated_headers_footers(clauses) == clauses


@pytest.mark.parametrize(("cell", "value"), [("-12%", "-12"), ("-1,200 ریال", "-1200"), ("+5%", "5"), ("۱۲/۵ درصد", "12.5")])
def test_signed_and_slash_decimal_cells(cell, value):
    stored = binary_parser._sanitize_spreadsheet_cell(cell)
    assert stored == cell
    assert str(parse_financial_cell(stored)[0]) == value


def test_formula_cells_are_still_neutralised():
    assert binary_parser._sanitize_spreadsheet_cell("=HYPERLINK(1)").startswith("'")
    assert binary_parser._sanitize_spreadsheet_cell("-1+cmd()").startswith("'")


def test_archive_that_unpacks_to_a_huge_size_is_refused(monkeypatch):
    monkeypatch.setattr(binary_parser, "_MAX_UNPACKED_BYTES", 1000)
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("ppt/slides/slide1.xml", "x" * 5000)
    with pytest.raises(ValueError, match="حجم"):
        _parse("a.pptx", out.getvalue())


def test_pdf_scale_is_read_from_the_line_above_its_table():
    import pymupdf

    pdf = pymupdf.open()
    page = pdf.new_page()
    for i in range(8):
        page.insert_text((50, 60 + i * 15), f"Introductory line {i}")
    page.insert_text((50, 195), "(in millions IRR)")
    for r, row in enumerate((("Item", "Amount"), ("Sales", "1200"), ("Costs", "800"))):
        for c, text in enumerate(row):
            page.draw_rect(pymupdf.Rect(50 + c * 100, 205 + r * 20, 150 + c * 100, 225 + r * 20))
            page.insert_text((55 + c * 100, 220 + r * 20), text)
    table = _parse("a.pdf", pdf.tobytes()).tables[0]
    assert table.headers == ["Item", "Amount"] and table.scale_factor == 1_000_000


def test_scanned_pdf_without_text_recognition_is_refused():
    import pymupdf

    pdf = pymupdf.open()
    pdf.new_page()
    with pytest.raises(ValueError, match="متن"):
        _parse("a.pdf", pdf.tobytes())
