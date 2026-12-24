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
