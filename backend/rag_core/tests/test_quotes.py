from rag_core.quotes import find_quote


def test_only_letter_forms_and_spaces_may_differ():
    t = "ماده ۹ - جریمه\u200cی تأخیر\nبرای هر روز   تأخير نیم در هزار مبلغ قرارداد"
    a, b = find_quote("برای هر روز تأخیر نیم در هزار مبلغ", t)
    assert t[a:b] == "برای هر روز   تأخير نیم در هزار مبلغ"
    assert find_quote("برای هر روز تأخیر یک در هزار مبلغ", t) is None
    assert find_quote("تأخیر", t) is None
