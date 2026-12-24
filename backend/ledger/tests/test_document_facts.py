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
