from __future__ import annotations

import pytest

from rag_core.knowledge_graph import _REF_HEADING_NORMALIZE_RE, build_document_kg_artifacts, normalize_ref_key
from rag_core.schema_extractor import extract_sections_bounded
from rag_core.unified_chunker import ChunkSection


@pytest.mark.parametrize("text", ["frequent 5", "علم ۲", "subsection 4", "Section titles", "note that"])
def test_words_that_only_contain_a_heading_word_are_not_references(text: str) -> None:
    assert _REF_HEADING_NORMALIZE_RE.search(text) is None


@pytest.mark.parametrize(
    ("text", "key"),
    [
        ("طبق ماده ۱۲ عمل شود", "ماده:12"),
        ("ماده ۱۲مکرر", "ماده:12"),
        ("بند (۴)", "بند:4"),
        ("جدول ۳-۲", "جدول:3-2"),
        ("Section 2.1.3", "section:2.1.3"),
        ("Appendix B", "appendix:b"),
        ("Article IV", "article:iv"),
    ],
)
def test_references_are_read_whole(text: str, key: str) -> None:
    assert normalize_ref_key(text) == key


def _section() -> ChunkSection:
    return ChunkSection("s1", 0, "ماده ۱", 1, 1, 1, 2, 10, "شرکت پارس مالک شرکت آب است.")


def test_long_model_values_fit_their_columns() -> None:
    schema = {
        "domains": ["d" * 90],
        "entities": [{"name": "پارس", "type": "t" * 90}, {"name": "آب", "type": "x"}],
        "relations": [
            {"source": "پارس", "relation": "owns", "target": "آب", "valid_from": "v" * 90, "valid_to": "v" * 90}
        ],
    }
    kg = build_document_kg_artifacts(
        owner_id="o", container_type="workspace", container_id="w", document_id="d",
        sections=[_section()], chunks=[], section_schemas={"s1": schema},
    )
    assert all(len(e.entity_type) <= 64 and all(len(d) <= 64 for d in e.domains) for e in kg.entities)
    assert kg.edges and all(len(e.valid_from) <= 32 and len(e.valid_to) <= 32 for e in kg.edges)


@pytest.mark.asyncio
async def test_offline_failures_are_reported_only_when_a_model_should_have_answered(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async def down(**_: object) -> str:
        raise RuntimeError("no answer")

    monkeypatch.setattr("rag_core.schema_extractor.generate_text", down)
    monkeypatch.delenv("OPENAI_COMPATIBLE_BASE_URL", raising=False)
    local = {"llmBaseUrl": "http://127.0.0.1:1/v1", "llmModelId": "local"}
    _, failed = await extract_sections_bounded([_section()], document_title="t", rag_config=local, air_gapped=True)
    assert failed == ["s1"]
    _, failed = await extract_sections_bounded([_section()], document_title="t", rag_config={}, air_gapped=True)
    assert failed == []
