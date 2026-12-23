"""Older Persian sites are not in UTF-8, and a wrong guess turns their text into noise."""

from web_import.router import _decode_page

_TEXT = "قرارداد پیمانکاری"


def test_the_charset_of_the_header_is_used() -> None:
    assert _decode_page(_TEXT.encode("windows-1256", "ignore"), "windows-1256") == _TEXT.encode(
        "windows-1256", "ignore"
    ).decode("windows-1256")


def test_the_charset_of_the_page_is_used_without_a_header() -> None:
    page = '<meta charset="windows-1256"><p>سلام</p>'
    assert "سلام" in _decode_page(page.encode("windows-1256"), None)


def test_an_unknown_charset_falls_back_to_utf8() -> None:
    assert _decode_page(_TEXT.encode(), "no-such-charset") == _TEXT
