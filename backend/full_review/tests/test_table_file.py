import csv
import io

from full_review.table_file import as_csv


def test_the_table_opens_in_excel_and_runs_nothing():
    row = {
        "title": "=HYPERLINK(1)",
        "state": "found",
        "decision": "relevant",
        "quotes": [{"text": "جریمه ۱۵ درصد"}, {"text": "بند ۲"}],
        "note": "",
    }
    content = as_csv([row])
    assert content.startswith(b"\xef\xbb\xbf"), "Excel needs the mark to read Persian"
    [_, line] = list(csv.reader(io.StringIO(content.decode("utf-8-sig"))))
    assert line == ["'=HYPERLINK(1)", "پیدا شد", "تأیید شد", "جریمه ۱۵ درصد\nبند ۲", ""]
