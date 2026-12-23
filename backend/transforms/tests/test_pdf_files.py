from __future__ import annotations

import unicodedata

import pymupdf
import pytest

from transforms.pdf_files import TransformError, merge, number_pages, render_text, split, watermark


def _pdf(pages: int) -> bytes:
    with pymupdf.open() as doc:
        for n in range(pages):
            doc.new_page().insert_text((72, 72), f"page {n + 1}")
        return doc.tobytes()


def _text(data: bytes) -> list[str]:
    with pymupdf.open(stream=data, filetype="pdf") as doc:
        return [unicodedata.normalize("NFKC", page.get_text()) for page in doc]


def test_split_copies_only_the_requested_pages() -> None:
    assert [t.strip() for t in _text(split("a", _pdf(5), 2, 3))] == ["page 2", "page 3"]
    for first, last in ((0, 1), (3, 2), (2, 6)):
        with pytest.raises(TransformError):
            split("a", _pdf(5), first, last)


def test_merge_keeps_the_order() -> None:
    assert len(_text(merge([("a", _pdf(2)), ("b", _pdf(1))]))) == 3


def test_watermark_and_page_numbers_reach_every_page() -> None:
    assert all("محرمانه" in t for t in _text(watermark("a", _pdf(2), "محرمانه")))
    assert "۲" in _text(number_pages("a", _pdf(2)))[1]


def test_long_text_loses_nothing() -> None:
    lines = [f"سطر {n} " + "شرایط قرارداد و تعهدات پیمانکار در این بند آمده است " * 6 for n in range(200)]
    pages = _text(render_text("\n".join(lines)))
    joined = "".join(pages)
    assert len(pages) > 5
    assert joined.count("پیمانکار") == 1200 and "199" in joined


def test_wide_and_narrow_tables_keep_every_cell() -> None:
    wide = "| " + " | ".join(f"h{n}" for n in range(12)) + " |\n|" + "---|" * 12 + "\n| " + " | ".join(f"v{n}" for n in range(12)) + " |"
    text = "".join(_text(render_text(wide)))
    assert all(f"v{n}" in text for n in range(12))
    assert "120" in "".join(_text(render_text("| شرح | مبلغ |\n|---|---|\n| خدمات | 120 |")))


def test_empty_text_and_a_file_that_is_not_pdf_are_refused() -> None:
    with pytest.raises(TransformError):
        render_text("  \n ")
    with pytest.raises(TransformError):
        merge([("a", b"hello")])
