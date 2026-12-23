"""An output is written from the documents themselves, not from their one-line summaries."""

from __future__ import annotations

from studio.source_text import source_text

CLAUSES = "\n".join(f"ماده {i} - جریمه تأخیر در بند {i} برابر {i} در هزار مبلغ قرارداد است." for i in range(1, 200))


def test_a_document_that_fits_is_given_whole() -> None:
    text = "ماده ۱ - موضوع قرارداد\nساخت انبار مرکزی."
    assert source_text(text, summary="قرارداد انبار", budget=2000) == text


def test_only_the_summary_is_used_when_there_is_no_text() -> None:
    assert source_text("", summary="خلاصه سند", budget=2000) == "خلاصه سند"


def test_a_long_document_gives_its_start_middle_and_end() -> None:
    cut = source_text(CLAUSES, summary="", budget=1200)
    assert len(cut) <= 1200
    assert cut.startswith("ماده 1 ") and cut.endswith("ماده 199 - جریمه تأخیر در بند 199 برابر 199 در هزار مبلغ قرارداد است.")
    # Every piece starts and ends at a line of the document, and the second comes from its middle.
    pieces = cut.split("\n[…]\n")
    assert len(pieces) == 3 and all(piece.startswith("ماده") and piece.endswith("است.") for piece in pieces)
    assert 60 < int(pieces[1].split()[1]) < 140


def test_a_document_just_over_the_budget_is_not_sent_twice_in_part() -> None:
    lines = [f"سطر {i:03d} از سند" for i in range(1, 121)]
    text = "\n".join(lines)
    cut = source_text(text, summary="", budget=len(text) - 60)
    used = [line for line in lines if line in cut]
    assert len(used) == len(set(used)) and all(cut.count(line) == 1 for line in used)
    assert len(used) > 100

