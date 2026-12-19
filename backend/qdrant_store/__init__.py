"""Decoupled 3-tier Qdrant vector engine with 7-dimension indexed metadata and atomic aliases."""

from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import (
    CHUNKS_ALIAS,
    SECTIONS_ALIAS,
    TABLES_ALIAS,
    physical_collection_name,
)
from qdrant_store.filters import SearchScopeFilter, build_filter_spec
from qdrant_store.point_id import deterministic_point_id
from qdrant_store.protocol import HybridHit, SparseVectorData, VectorStore
from qdrant_store.settings import QdrantSettings

__all__ = [
    "CHUNKS_ALIAS",
    "HybridHit",
    "QdrantSettings",
    "QdrantVectorStore",
    "SECTIONS_ALIAS",
    "SearchScopeFilter",
    "SparseVectorData",
    "TABLES_ALIAS",
    "VectorStore",
    "build_filter_spec",
    "deterministic_point_id",
    "physical_collection_name",
]
