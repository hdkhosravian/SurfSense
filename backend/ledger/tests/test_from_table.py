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


def test_the_end_of_a_leap_year():
    """Many reports write 29 Esfand in every year, and the question means the end of the year."""
    year = read_header("", "صورت سود و زیان\nسال مالی منتهی به 1403/12/29")
    [asset, revenue] = columns([["شرح", "1403/12/29"], ["جمع دارایی‌ها", "5"], ["درآمد عملیاتی", "9"]], year)
    assert asset["period_end"] == revenue["period_end"] == date(2025, 3, 20)
    [payment] = columns([["تاریخ", "پرداخت"], ["1403/12/29", "7"]], year)
    assert payment["period_end"] == date(2025, 3, 19)
