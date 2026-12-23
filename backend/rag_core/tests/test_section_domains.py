"""The domain of a section is read from whole keywords, not from letters inside other words."""

from __future__ import annotations

from rag_core.schema_extractor import extract_section_schema_heuristic
from rag_core.unified_chunker import ChunkSection


def domains(text: str) -> list[str]:
    section = ChunkSection("s", 0, "", 1, 1, 1, 1, 10, text)
    return extract_section_schema_heuristic(section)["domains"]


def test_letters_inside_another_word_do_not_name_a_domain() -> None:
    # «آماده» holds «ماده», "three" holds "hr", «علم » holds «لم ».
    found = domains("گزارش آماده شد. There are three items. این علم تازه است.")
    assert not {"legal", "hr", "math"} & set(found)


def test_a_keyword_with_an_ending_still_names_its_domain() -> None:
    assert "legal" in domains("طبق ماده ۵ و تعهدات طرفین")
    assert "medical" in domains("داروهای بیمار ثبت شد.")
    assert "hr" in domains("واحد HR فهرست را فرستاد.")
