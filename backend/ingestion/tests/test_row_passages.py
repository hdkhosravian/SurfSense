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
