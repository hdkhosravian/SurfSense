from rag_core.excerpt import relevant_excerpt

CLAUSES = "ماده ۵ - تعهدات\n" + "\n".join(
    f"بند {i} از ماده ۵: پیمانکار شماره {500 + i} متعهد می‌شود تعهدات را ظرف {i + 1} روز انجام دهد." for i in range(1, 13)
)


def test_the_excerpt_shows_the_sentence_that_answers_the_question():
    out = relevant_excerpt(CLAUSES, "پیمانکار شماره ۵۰۹ ظرف چند روز باید تعهدات را انجام دهد؟", 360)
    assert "شماره 509" in out
    assert len(out) <= 362


def test_short_text_is_not_changed():
    assert relevant_excerpt("  متن\nکوتاه ", "متن", 360) == "  متن\nکوتاه "


def test_the_excerpt_is_an_unchanged_part_of_the_document():
    out = relevant_excerpt(CLAUSES, "شماره 512", 300)
    assert out.strip("…") in CLAUSES
    assert out.startswith("…")


def test_text_without_a_match_starts_at_the_beginning():
    assert relevant_excerpt(CLAUSES, "رنگ مورد علاقه", 200).startswith("ماده ۵ - تعهدات")


def test_one_long_line_is_searched_by_sentence():
    line = " ".join(f"این جمله شماره {i} درباره موضوع دیگری است." for i in range(60)) + " سقف جریمه ده درصد است. " + "پایان متن. " * 40
    assert "سقف جریمه ده درصد است" in relevant_excerpt(line, "سقف جریمه چقدر است؟", 300)
