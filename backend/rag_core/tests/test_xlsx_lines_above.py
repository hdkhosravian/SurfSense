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
