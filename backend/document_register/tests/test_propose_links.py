from document_register.propose_links import number_key, propose_links

KNOWN = {number_key("1402-ق/15"): ["c1"], number_key("88"): ["c2", "c3"]}


def links(text, own_number=""):
    return [(k.kind, k.changes_id, k.clause) for k in propose_links("a1", text, KNOWN, own_number=own_number)]


def test_a_clause_of_the_named_contract():
    text = "الحاقیه شماره ۲ به قرارداد شماره ۱۴۰۲/ق-۱۵\nماده ۵ قرارداد به شرح زیر اصلاح می‌شود."
    assert links(text) == [("amends", "c1", "ماده:5")]


def test_a_contract_that_is_not_among_the_files_is_reported():
    [orphan] = propose_links("a1", "این قرارداد جایگزین قرارداد شماره ۹۹/۱ می‌شود", KNOWN)
    assert (orphan.kind, orphan.changes_id, orphan.number) == ("replaces", "", "۹۹/۱")


def test_a_number_that_two_documents_carry_is_left_to_a_person():
    assert links("این سند قرارداد شماره ۸۸ را لغو می‌کند") == [("repeals", "", "")]


def test_with_two_numbers_no_clause_is_given_to_either():
    text = "اصلاحیه‌ی قرارداد شماره ۱۴۰۲/ق-۱۵ و قرارداد شماره ۹۹/۱\nماده ۵ اصلاح می‌شود."
    assert links(text) == [("amends", "c1", ""), ("amends", "", "")]


def test_the_number_of_the_document_itself_is_no_link():
    assert links("قرارداد شماره ۱۴۰۲/ق-۱۵ برای افزایش ظرفیت", own_number="۱۴۰۲/ق-۱۵") == []
