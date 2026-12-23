"""People with the same embedding model share collections; anything that changes a stored vector separates them."""

from __future__ import annotations

from qdrant_store.collections import physical_collection_name, vector_space_key

MODEL = {
    "runner_kind": "openai_compatible", "base_url": "http://models.internal:8080/v1", "model_id": "bge-m3",
    "dimensions": 1024, "document_prefix": "", "send_dimensions_param": False,
}


def test_two_people_with_the_same_model_get_the_same_collections() -> None:
    first = vector_space_key(**MODEL)
    second = vector_space_key(**MODEL | {"base_url": "http://models.internal:8080/v1/"})
    assert first == second
    assert physical_collection_name("chunks", first, 1024) == physical_collection_name("chunks", second, 1024)
    assert first.startswith("m_") and len(first) == 22


def test_what_changes_a_vector_changes_the_collections() -> None:
    base = vector_space_key(**MODEL)
    for change in (
        {"model_id": "bge-large"}, {"base_url": "http://other.internal/v1"}, {"dimensions": 768},
        {"document_prefix": "passage: "}, {"send_dimensions_param": True}, {"runner_kind": "gemini"},
    ):
        assert vector_space_key(**MODEL | change) != base, change


async def test_a_collection_that_someone_else_just_created_is_not_an_error() -> None:
    from qdrant_store.client import QdrantVectorStore

    class _Client:
        def __init__(self, exists_after: bool) -> None:
            self.exists_after = exists_after

        async def create_collection(self, **_: object) -> None:
            raise RuntimeError("Collection already exists")

        async def collection_exists(self, _name: str) -> bool:
            return self.exists_after

    await QdrantVectorStore._create_unless_another_did(_Client(True), collection_name="shared")
    try:
        await QdrantVectorStore._create_unless_another_did(_Client(False), collection_name="shared")
    except RuntimeError:
        return
    raise AssertionError("a real failure must not be hidden")
