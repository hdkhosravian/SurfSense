"""Building a new embedding index from the stored text."""

from types import SimpleNamespace

import pytest

from ingestion import index_build
from ingestion.index_build import point_texts


def test_a_chunk_is_embedded_from_its_stored_text() -> None:
    payload = {"heading_path": "ماده ۵", "folder_path": "قراردادها", "text_preview": "کوتاه"}
    texts = point_texts("chunks", payload, {"text": "متن کامل ماده", "llm_context": "زمینه"})

    assert set(texts) == {"dense_content", "dense_context"}
    assert "متن کامل ماده" in texts["dense_content"]
    for text in texts.values():
        assert "زمینه" in text and "ماده ۵" in text
        assert "کوتاه" not in text


def test_a_chunk_without_a_row_falls_back_to_its_preview() -> None:
    assert "کوتاه" in point_texts("chunks", {"text_preview": "کوتاه"}, {})["dense_content"]


def test_a_table_card_names_its_columns_and_unit() -> None:
    texts = point_texts("tables", {"sheet_name": "درآمد", "headers": ["سال", "مبلغ"]}, {"unit_hint": "میلیون"})
    assert all(word in texts["dense_table_card"] for word in ("درآمد", "سال", "مبلغ", "میلیون"))


@pytest.mark.asyncio
async def test_a_short_failure_of_the_model_or_qdrant_does_not_end_the_build(monkeypatch) -> None:
    monkeypatch.setattr(index_build, "_RETRY_PAUSES", (0, 0))
    build = object.__new__(index_build._IndexBuild)
    build.index = SimpleNamespace(id="idx_1")
    calls: list[str] = []

    async def copy(doc: SimpleNamespace) -> None:
        calls.append(doc.id)
        if len(calls) < 3:
            raise TimeoutError

    async def progress() -> None:
        return None

    build._copy, build._progress = copy, progress
    await build._copy_patiently(SimpleNamespace(id="doc_1"))
    assert len(calls) == 3


def test_a_driver_error_is_not_shown_as_it_is() -> None:
    assert "Deadline" not in index_build.failure_text(TimeoutError("Deadline Exceeded"))
    assert index_build.failure_text(ValueError("نشانی مجاز نیست.")) == "نشانی مجاز نیست."
