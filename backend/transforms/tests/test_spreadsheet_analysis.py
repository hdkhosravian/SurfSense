from __future__ import annotations

from rag_core.binary_parser import ParsedTable
from transforms.spreadsheet_analysis import analyze


def test_figures_leave_out_total_rows_and_text_columns() -> None:
    table = ParsedTable(
        sheet_name="فروش",
        headers=["شعبه", "مبلغ"],
        rows=[
            {"شعبه": "تهران", "مبلغ": "۱٬۵۰۰"},
            {"شعبه": "شیراز", "مبلغ": "500"},
            {"شعبه": "جمع کل", "مبلغ": "2000"},
        ],
    )
    sheets, markdown = analyze("فروش.xlsx", [table])
    assert sheets[0]["rowCount"] == 2
    assert sheets[0]["columns"] == [
        {"column": "مبلغ", "count": 2, "sum": "2,000", "average": "1,000", "min": "500", "max": "1,500"}
    ]
    assert "| مبلغ | 2 | 2,000 | 1,000 | 500 | 1,500 |" in markdown
