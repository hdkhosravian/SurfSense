"""Vector store protocol and frozen DTOs isolating Qdrant SDK details from domain slices."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Protocol, runtime_checkable


@dataclass(frozen=True, slots=True)
class SparseVectorData:
    indices: tuple[int, ...]
    values: tuple[float, ...]


@dataclass(frozen=True, slots=True)
class HybridHit:
    point_id: str
    entity_id: str
    document_id: str
    tier: str
    score: float
    payload: dict[str, Any] = field(default_factory=dict)
    dense_score: float | None = None
    sparse_score: float | None = None


class VectorStoreError(RuntimeError):
    """Base error raised by qdrant_store."""


def serialize_points_for_outbox(points: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Convert SparseVectorData dataclasses into plain JSON-serializable dicts for JSONB outbox storage."""
    serialized: list[dict[str, Any]] = []
    for pt in points:
        vec_out: dict[str, Any] = {}
        for k, v in (pt.get("vectors") or {}).items():
            if isinstance(v, SparseVectorData):
                vec_out[k] = {"indices": list(v.indices), "values": list(v.values)}
            else:
                vec_out[k] = v
        serialized.append({"id": pt["id"], "vectors": vec_out, "payload": pt["payload"]})
    return serialized


def merge_dedup_hits(hit_groups: list[list[Any]]) -> list[Any]:
    """Deduplicate multi-hop sub-query hits by entity_id keeping highest score, dense_score, and sparse_score."""
    best: dict[str, Any] = {}
    for group in hit_groups:
        for hit in group:
            prev = best.get(hit.entity_id)
            if prev is None:
                best[hit.entity_id] = hit
            else:
                best_dense = max(
                    [v for v in (getattr(prev, "dense_score", None), getattr(hit, "dense_score", None)) if v is not None],
                    default=None,
                )
                best_sparse = max(
                    [v for v in (getattr(prev, "sparse_score", None), getattr(hit, "sparse_score", None)) if v is not None],
                    default=None,
                )
                winner = hit if hit.score > prev.score else prev
                if isinstance(winner, HybridHit) and (
                    winner.dense_score != best_dense or winner.sparse_score != best_sparse
                ):
                    best[hit.entity_id] = HybridHit(
                        point_id=winner.point_id,
                        entity_id=winner.entity_id,
                        document_id=winner.document_id,
                        tier=winner.tier,
                        score=winner.score,
                        payload=winner.payload,
                        dense_score=best_dense,
                        sparse_score=best_sparse,
                    )
                else:
                    best[hit.entity_id] = winner
    return sorted(best.values(), key=lambda h: h.score, reverse=True)


@runtime_checkable
class VectorStore(Protocol):
    async def ensure_index_collections(
        self,
        *,
        embedding_index_id: str,
        dimensions: int,
        bind_active_aliases: bool = True,
    ) -> dict[str, str]: ...

    async def upsert_tier_points(
        self,
        *,
        collection_or_alias: str,
        points: list[dict[str, Any]],
    ) -> int: ...

    async def patch_document_payload(
        self,
        *,
        owner_id: str,
        document_id: str,
        payload_patch: dict[str, Any],
        collections: tuple[str, ...] | None = None,
    ) -> None: ...

    async def delete_document_points(
        self,
        *,
        owner_id: str,
        document_id: str,
        collections: tuple[str, ...] | None = None,
    ) -> None: ...

    async def purge_container_points(
        self,
        *,
        owner_id: str,
        container_type: str,
        container_id: str,
        collections: tuple[str, ...] | None = None,
    ) -> None: ...

    async def swap_active_aliases(
        self, *, embedding_index_id: str, dimensions: int
    ) -> dict[str, str]: ...
