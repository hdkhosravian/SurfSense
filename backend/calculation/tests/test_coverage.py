from calculation.compute import CalcResult
from calculation.coverage import Gaps, note_gaps


def test_a_result_with_unread_documents_is_not_sure():
    result = CalcResult("verified", lines=["one line"])
    note_gaps(result, Gaps(documents=3))
    assert result.status == "computed"
    assert result.checks[-1].name == "documents_read" and not result.checks[-1].passed
    assert result.checks[-1].detail.startswith("۳ سند")


def test_a_figure_that_was_not_found_says_what_was_not_read():
    result = CalcResult("not_found", reason="این رقم پیدا نشد.")
    note_gaps(result, Gaps(cells=2))
    assert result.status == "not_found"
    assert result.reason.startswith("این رقم پیدا نشد.") and "۲ خانه" in result.reason


def test_nothing_missing_changes_nothing():
    result = CalcResult("verified", lines=["one line"])
    note_gaps(result, Gaps())
    assert result.status == "verified" and result.checks[-1].passed
