from decimal import Decimal as D

from full_review.verdict import PartVerdict, Threshold, combine, read_part

TEXT = "ماده ۹ - جریمه تأخیر معادل پانزده درصد مبلغ قرارداد است. ماده ۱۰ - ضمانت حسن انجام کار ۵٪ است."
OVER_TEN = Threshold(">", D(10), "percent")


def yes(*quotes, threshold=None, start=0):
    return read_part({"answer": "yes", "quotes": list(quotes)}, TEXT, start=start, threshold=threshold)


def test_a_find_points_at_the_words_of_the_document():
    verdict = yes("جریمه تأخیر معادل پانزده درصد مبلغ قرارداد است", threshold=OVER_TEN, start=100)
    assert verdict.answer == "yes" and TEXT[verdict.quotes[0][0] - 100 :].startswith("جریمه تأخیر")


def test_code_decides_the_threshold():
    assert yes("ضمانت حسن انجام کار ۵٪ است", threshold=OVER_TEN).answer == "no"
    assert yes("درصد مبلغ قرارداد است", threshold=OVER_TEN).answer == "unsure", "no number stands in the quotation"
    assert yes(TEXT, threshold=OVER_TEN).answer == "unsure", "one number passes and the other does not"
    both = yes("معادل پانزده درصد مبلغ", "انجام کار ۵٪ است", threshold=OVER_TEN)
    assert both.answer == "yes" and len(both.quotes) == 1


def test_an_invented_quotation_is_never_a_find():
    assert yes("جریمه تأخیر معادل بیست درصد مبلغ قرارداد است").answer == "unsure"
    assert read_part({}, TEXT, start=0).answer == "unsure"
    assert read_part({"answer": "yes", "quotes": "جریمه"}, TEXT, start=0).answer == "unsure"


def test_an_unread_part_keeps_a_document_out_of_not_found():
    no, found = PartVerdict("no"), PartVerdict("yes", ((1, 9),))
    assert combine([no, no]) == ("not_found", [], "")
    assert combine([no, None])[0] == "failed"
    assert combine([found, None]) == ("found", [(1, 9)], "1 بخش از 2 بخش این سند خوانده نشد.")
    assert combine([no, PartVerdict("unsure", reason="ناخوانا")]) == ("uncertain", [], "ناخوانا")
