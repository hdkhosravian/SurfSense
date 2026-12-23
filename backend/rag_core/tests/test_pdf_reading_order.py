"""Persian PDF text must come out in the order a person reads it, whatever order the file stores it in."""

from __future__ import annotations

from rag_core.pdf_reading_order import Glyph, line_text, page_lines


def _paint(visual: str, x: float = 10.0) -> list[Glyph]:
    """Lay characters out left to right, exactly as they appear on paper."""
    return [Glyph(c, x + i * 5, 10, x + i * 5 + 5, 20) for i, c in enumerate(visual)]


def _mirror(word: str) -> str:
    return word[::-1]


def test_numbers_keep_their_place_between_persian_words():
    visual = "1 " + _mirror("بخش") + " - 14 " + _mirror("ماده")
    assert line_text(_paint(visual)) == "ماده 14 - بخش 1"


def test_stored_order_of_glyphs_does_not_matter():
    glyphs = _paint("14 " + _mirror("ماده"))
    assert line_text(glyphs[::-1]) == line_text(glyphs) == "ماده 14"


def test_dates_amounts_and_percentages_are_not_reversed():
    for number in ("۱۴۰۳/۰۷/۰۱", "۱٬۲۰۰", "12.5", "20%"):
        assert line_text(_paint(number)) == number
        assert line_text(_paint(number + " " + _mirror("مبلغ"))) == f"مبلغ {number}"


def test_percent_sign_follows_the_number_wherever_it_is_painted():
    assert line_text(_paint("%20 " + _mirror("سهم"))) == "سهم 20%"


def test_hyphenated_numbers_after_a_persian_word_are_painted_from_the_right():
    assert line_text(_paint("12-3-" + _mirror("شناسه"))) == "شناسه-3-12"
    assert line_text(_paint("1403-07-01")) == "1403-07-01"


def test_minus_sign_stays_in_front_of_the_number():
    assert line_text(_paint("350- " + _mirror("مبلغ"))) == "مبلغ -350"


def test_latin_phrase_inside_persian_line():
    assert line_text(_paint(_mirror("است") + " ISO 9001 " + _mirror("گواهی"))) == "گواهی ISO 9001 است"


def test_english_line_is_untouched():
    assert line_text(_paint("Total 12 of 40")) == "Total 12 of 40"


def test_half_space_stays_inside_its_word():
    glyphs = _paint(_mirror("میشود"))
    glyphs.reverse()
    end = glyphs[1].x0
    glyphs.insert(2, Glyph("\u200c", end, 10, end, 20))
    assert line_text(glyphs) == "می\u200cشود"


def test_font_shapes_become_letters_but_spelling_is_kept():
    assert line_text(_paint(_mirror("ﻣﺎﺩﻩ"))) == "ماده"
    # Arabic yeh and kaf are the author's spelling, not a font shape.
    assert line_text(_paint(_mirror("علي ك"))) == "علي ك"


def test_pieces_on_one_baseline_become_one_line():
    right, left = _paint(_mirror("ماده"), x=100), _paint("14", x=88)
    assert page_lines([right, left]) == ["ماده 14"]


def test_distant_pieces_stay_separate_and_read_from_the_right():
    right, left = _paint(_mirror("قسط"), x=300), _paint(_mirror("مبلغ"), x=100)
    assert page_lines([left, right]) == ["قسط", "مبلغ"]
