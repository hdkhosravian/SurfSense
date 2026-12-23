"""Recall against qdrant-client's in-process engine, which rejects a wrong call as the server client does."""

from __future__ import annotations

import warnings

import pytest
from qdrant_client import AsyncQdrantClient

from qdrant_store.client import QdrantVectorStore
from qdrant_store.filters import SearchScopeFilter
from qdrant_store.settings import QdrantSettings

SCOPE = SearchScopeFilter(owner_id="u1", global_owner_id="u1", workspace_id="w1", include_global_library=True)


def _payload(entity_id: str) -> dict:
    return {
        "entity_id": entity_id, "owner_id": "u1", "container_type": "workspace", "container_id": "w1",
        "document_id": "d1", "is_deleted": False, "is_superseded": False, "summary": entity_id,
    }


@pytest.fixture
async def store():
    warnings.simplefilter("ignore")
    built = QdrantVectorStore(QdrantSettings())
    built._client = AsyncQdrantClient(":memory:")
    await built.ensure_index_collections(collection_key="t", dimensions=4)
    yield built
    await built.close()


async def test_a_match_by_meaning_alone_keeps_its_cosine(store):
    near, far = [1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0]
    await store.upsert_tier_points(
        collection_or_alias="lenz_chunks_active",
        points=[
            {"id": i, "vectors": {"dense_content": v, "dense_context": v}, "payload": _payload(name)}
            for i, (name, v) in enumerate({"near": near, "far": far}.items(), start=1)
        ],
    )
    hits = await store.hybrid_search_chunks(scope=SCOPE, dense_query=near, sparse_query=None)
    scores = {h.entity_id: h.dense_score for h in hits}
    assert scores["near"] == pytest.approx(1.0, abs=1e-3)
    assert scores["far"] == pytest.approx(0.0, abs=1e-3)


@pytest.mark.parametrize(("tier", "vector"), [("sections", "dense_summary"), ("tables", "dense_table_card")])
async def test_sections_and_tables_are_found_by_meaning(store, tier, vector):
    await store.upsert_tier_points(
        collection_or_alias=f"lenz_{tier}_active",
        points=[{"id": 1, "vectors": {vector: [1.0, 0.0, 0.0, 0.0]}, "payload": _payload("only")}],
    )
    hits = await store.hybrid_search_tier(tier=tier, scope=SCOPE, dense_query=[1.0, 0.0, 0.0, 0.0], sparse_query=None)
    assert [h.entity_id for h in hits] == ["only"]
