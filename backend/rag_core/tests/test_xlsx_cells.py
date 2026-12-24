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


def one_sheet(rows: str, merged: str = "") -> bytes:
    book = f'<workbook {_MAIN} xmlns:r="{_REL}"><sheets><sheet name="s" sheetId="1" r:id="rId1"/></sheets></workbook>'
    relations = (
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{_REL}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'
    )
    styles = f'<styleSheet {_MAIN}><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="9"/></cellXfs></styleSheet>'
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as file:
        file.writestr("xl/workbook.xml", book)
        file.writestr("xl/_rels/workbook.xml.rels", relations)
        file.writestr("xl/styles.xml", styles)
        file.writestr(
            "xl/worksheets/sheet1.xml", f"<worksheet {_MAIN}><sheetData>{rows}</sheetData>{merged}</worksheet>"
        )
    return out.getvalue()


def test_a_merged_amount_counts_once():
    rows = '<row r="1"><c r="A1"><v>900</v></c><c r="B1"><v>1402</v></c></row><row r="2"/><row r="3"/>'
    [sheet] = read_sheets(one_sheet(rows, '<mergeCells><mergeCell ref="A1:A3"/><mergeCell ref="B1:B3"/></mergeCells>'))
    assert (1, 1) in sheet.cells and (2, 1) not in sheet.cells
    assert sheet.cells[3, 2].text == "1402", "a merged year names every row"


def test_the_noise_of_binary_numbers_is_not_shown():
    rows = (
        '<row r="1"><c r="A1" s="1"><v>0.28000000000000003</v></c><c r="B1"><v>1234.5600000000001</v></c>'
        '<c r="C1"><v>900719925474099</v></c><c r="D1"><v>1.2E3</v></c></row>'
    )
    [sheet] = read_sheets(one_sheet(rows))
    assert [sheet.cells[1, c].text for c in (1, 2, 3, 4)] == ["28%", "1234.56", "900719925474099", "1200"]


def test_a_formula_with_an_empty_text_was_calculated():
    rows = (
        '<row r="1"><c r="A1" t="str"><f>IF(B1,1,"")</f><v></v></c><c r="B1"><f>C1</f><v></v></c>'
        '<c r="C1" t="e"><f>1/0</f><v>#DIV/0!</v></c></row>'
    )
    [sheet] = read_sheets(one_sheet(rows))
    assert (1, 1) not in sheet.cells
    # A program that only writes files leaves the value of a formula empty.
    assert sheet.cells[1, 2].empty_formula and sheet.cells[1, 3].empty_formula
