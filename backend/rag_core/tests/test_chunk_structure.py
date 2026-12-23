"""Sections must follow the document's own structure, and no text may be lost."""

from __future__ import annotations

from rag_core.unified_chunker import build_unified_hierarchy, stitch_layout_pages


def _sections(text: str, **options):
    return build_unified_hierarchy(doc_id="d", raw_text=text, **options).sections


FILLER = "پیمانکار متعهد است تعهدات خود را در موعد مقرر انجام دهد و گزارش پیشرفت کار را هر ماه ارائه کند. "


def test_ordinary_sentences_are_not_headings():
    text = "# گزارش\n" + "\n".join(
        f"{start} {FILLER * 3}"
        for start in ("بخش مهمی از کار", "اصلاحات لازم", "نتیجه‌گیری نهایی", "لمس صفحه", "تعریف کار", "بند مربوط به هزینه")
    )
    assert {s.heading_path for s in _sections(text)} == {"گزارش"}


def test_numbered_and_named_headings_are_found():
    for heading in ("ماده ۱۴ - سقف مسئولیت", "ماده 14", "بخش اول", "فصل دوم - تعاریف", "پیوست الف", "قضیه ۲.۱", "تعریف:", "Article IV"):
        text = f"# سند\n{FILLER * 14}\n{heading}\n{FILLER * 14}"
        assert any(heading in s.heading_path for s in _sections(text)), heading


def test_sub_clauses_stay_with_their_article():
    text = "\n".join(
        f"ماده {i} - موضوع {i}\n" + "\n".join(f"بند {j}: {FILLER}" for j in range(1, 6)) for i in range(1, 4)
    )
    sections = _sections(text)
    assert [s.heading_path for s in sections] == [f"ماده {i} - موضوع {i}" for i in range(1, 4)]
    assert all(f"بند {j}" in s.text for s in sections for j in range(1, 6))


def test_a_long_clause_is_labelled_by_its_opening_words():
    text = f"ماده ۱: {FILLER * 4}\nماده ۲: {FILLER * 4}"
    assert [s.heading_path for s in _sections(text)] == ["ماده ۱", "ماده ۲"]


def test_different_tables_on_two_pages_are_not_joined():
    text = (
        "## صفحه 1\n| نام | سن |\n| --- | --- |\n| علی | ۳۰ |\n"
        "## صفحه 2\n| شهر | مبلغ |\n| --- | --- |\n| تهران | ۵۰۰ |\n"
    )
    assert "| شهر | مبلغ |" in "\n".join(s.text for s in _sections(text))


def test_a_table_that_continues_on_the_next_page_is_joined():
    header = "| نام | سن |\n| --- | --- |\n"
    result = build_unified_hierarchy(doc_id="d", raw_text=f"## صفحه 1\n{header}| علی | ۳۰ |\n## صفحه 2\n{header}| رضا | ۴۰ |\n")
    assert result.stitched_page_breaks == 1
    assert "\n".join(s.text for s in result.sections).count("| نام | سن |") == 1


def test_an_unclosed_formula_or_code_block_does_not_swallow_the_document():
    for opener in ("$$ x = 1", "```python"):
        text = f"{opener}\n" + "\n".join(f"ماده {i} - عنوان\n{FILLER * 4}" for i in range(1, 7))
        result = build_unified_hierarchy(doc_id="d", raw_text=text)
        assert len(result.sections) >= 6
        assert max(c.token_estimate for c in result.chunks) < 600


def test_every_word_reaches_a_chunk():
    text = "\n".join(f"ماده {i}\n" + "\n".join(f"کلمه{i}x{j} {FILLER}" for j in range(30)) for i in range(1, 5))
    chunks = " ".join(c.text for c in build_unified_hierarchy(doc_id="d", raw_text=text).chunks)
    assert all(f"کلمه{i}x{j} " in chunks for i in range(1, 5) for j in range(30))


def test_a_title_page_is_not_joined_to_the_next_page():
    lines, joined = stitch_layout_pages("## صفحه ۱\nگزارش سالانه\n## صفحه ۲\nفهرست مطالب\n")
    assert joined == 0
    assert [(page, text) for page, _, text in lines] == [(1, "گزارش سالانه"), (2, "فهرست مطالب")]


def test_a_sentence_that_crosses_the_page_break_is_joined():
    lines, joined = stitch_layout_pages(
        "## صفحه ۱\nپیمانکار موظف است گزارش پیشرفت کار را در پایان هر ماه\n## صفحه ۲\nبه کارفرما تحویل دهد.\n"
    )
    assert joined == 1 and "هر ماه به کارفرما" in lines[0][2]


MINUTES = """# صورت‌جلسه هیئت‌مدیره

جلسه شماره ۱۴۷ در دفتر مرکزی برگزار شد.

## مصوبه ۱ - گزارش عملکرد
فروش شش‌ماهه نخست ۲٬۱۴۰ میلیارد ریال بود و هیئت‌مدیره گزارش را تأیید کرد.

## مصوبه ۲ - خرید ناوگان
خرید ۱۲ دستگاه کامیون یخچال‌دار با چهار رأی موافق و یک رأی مخالف تصویب شد.

## مصوبه ۳ - افزایش سرمایه
افزایش سرمایه از ۳۰۰ به ۴۵۰ میلیارد ریال برای طرح در مجمع تصویب شد.
"""


def _chunks(text: str):
    return build_unified_hierarchy(doc_id="d", raw_text=text).chunks


def test_a_title_alone_is_not_a_passage() -> None:
    plain = "آیین‌نامه انضباطی شرکت پخش البرز\n\nماده 1- ساعات کار\nساعات کار 44 ساعت در هفته است.\n\nماده 2- اضافه‌کاری\nسقف اضافه‌کاری 60 ساعت در ماه است.\n"
    for text in (plain, MINUTES * 4):
        for chunk in _chunks(text):
            body = [line for line in chunk.text.splitlines() if line.strip() and not line.startswith("#")]
            assert len(body) >= 1 and chunk.text.strip() != "آیین‌نامه انضباطی شرکت پخش البرز", chunk.text
    first = _chunks(plain)[0]
    assert first.text.startswith("آیین‌نامه انضباطی") and "ماده 1" in first.text and first.heading_path.startswith("ماده 1")


def test_short_items_under_headings_stay_whole_and_keep_their_heading() -> None:
    other = "\n# دستورالعمل پشتیبان‌گیری\n\n## زمان‌بندی\nپشتیبان کامل هر شب ساعت ۲ بامداد گرفته می‌شود.\n\n## محل نگه‌داری\nیک نسخه در مرکز داده تهران می‌ماند.\n"
    chunks = _chunks(MINUTES * 5 + other * 4)
    assert len(chunks) > 12
    for chunk in chunks:
        first = chunk.text.strip().splitlines()[0]
        assert first.startswith("#"), f"a passage starts inside an item: {first}"
        assert first.lstrip("# ").strip() in chunk.heading_path, (first, chunk.heading_path)
    backup = [c for c in chunks if "پشتیبان کامل" in c.text]
    assert backup and all("صورت‌جلسه" not in c.heading_path for c in backup)


def test_a_short_document_with_several_headings_is_cited_by_heading() -> None:
    chunks = _chunks(MINUTES)
    fleet = [c for c in chunks if "کامیون" in c.text]
    assert len(fleet) == 1 and fleet[0].heading_path.endswith("مصوبه ۲ - خرید ناوگان")
    assert "افزایش سرمایه" not in fleet[0].text


def test_a_long_paragraph_is_not_indexed_twice() -> None:
    # The overlap is a few lines of context. A paragraph near the passage size must not come back whole.
    paragraphs = [" ".join(f"واژه{i}_{k}" for k in range(120)) + "." for i in range(6)]
    result = build_unified_hierarchy(doc_id="d", raw_text="# سند\n\n" + "\n\n".join(paragraphs))
    for i in range(6):
        assert sum(f"واژه{i}_60 " in chunk.text for chunk in result.chunks) == 1


def test_a_text_of_blank_lines_gives_no_passage() -> None:
    result = build_unified_hierarchy(doc_id="d", raw_text="  \n\n\t\n")
    assert result.chunks == () and result.sections == ()



def test_a_long_line_is_cut_at_sentences_and_not_inside_an_abbreviation() -> None:
    from rag_core.unified_chunker import _ABBREV_SAFE_SENTENCE_SPLIT_RE as sentences

    def cut(text: str) -> list[str]:
        return [part for part in sentences.split(text) if part.strip()]

    assert cut("Dr. Smith came. He left.") == ["Dr. Smith came.", "He left."]
    assert cut("بر اساس ر.ک. بند ۲ عمل شود. پایان.") == ["بر اساس ر.ک. بند ۲ عمل شود.", "پایان."]
    # The number of a list item stays with its item, and a year at the end of a sentence still ends it.
    assert cut("۱. بند اول. ۲. بند دوم.") == ["۱. بند اول.", "۲. بند دوم."]
    assert cut("در سال 2024. بعد رفت.") == ["در سال 2024.", "بعد رفت."]


def test_and_is_not_the_label_of_an_article() -> None:
    from rag_core.unified_chunker import _LEGAL_HEADING_RE as heading

    assert not heading.match("ماده و انرژی دو صورت از یک چیزند")
    assert heading.match("بند و: تعهدات کارفرما") and heading.match("بند و") and heading.match("بند ب تعهدات")


def test_text_before_the_first_heading_does_not_take_the_next_heading() -> None:
    from rag_core.unified_chunker import _shared_heading

    assert _shared_heading(["", "فصل اول"]) == ""
    assert _shared_heading(["فصل اول > ماده ۱", "فصل اول > ماده ۲"]) == "فصل اول"


def test_a_long_heading_at_the_foot_of_a_page_is_not_joined_to_the_next_page() -> None:
    from rag_core.unified_chunker import stitch_layout_pages

    def lines(last_line: str) -> list[str]:
        text = f"## صفحه 1\nمتن صفحه اول تمام شد.\n{last_line}\n## صفحه 2\nپیمانکار باید کار را تحویل دهد."
        return [line for _, _, line in stitch_layout_pages(text)[0]]

    heading = "ماده ۱۲ تعهدات و مسئولیت‌های طرفین قرارداد حاضر"
    assert heading in lines(heading)
    # A sentence that the page break cut is still joined.
    assert "پیمانکار موظف است کار را در موعد مقرر پیمانکار باید کار را تحویل دهد." in lines("پیمانکار موظف است کار را در موعد مقرر")
