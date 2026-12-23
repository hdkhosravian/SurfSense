"""Async Qdrant gRPC client managing 3-tier collections, INT8 quantization, true dense cosine recovery, and grouping."""

from __future__ import annotations

import asyncio
import logging
from typing import Any

logger = logging.getLogger(__name__)

from qdrant_store.collections import (
    CHUNKS_ALIAS,
    COMMON_PAYLOAD_INDEXES,
    SECTIONS_ALIAS,
    TABLES_ALIAS,
    TIER_ALIASES,
    TIER_PAYLOAD_INDEXES,
    PayloadIndexSpec,
    physical_collection_name,
)
from qdrant_store.filters import SearchScopeFilter, build_filter_spec
from qdrant_store.protocol import HybridHit, SparseVectorData, VectorStoreError
from qdrant_store.settings import QdrantSettings


class QdrantVectorStore:
    """High-throughput AsyncQdrantClient wrapper speaking gRPC with INT8 scalar quantization."""

    def __init__(self, settings: QdrantSettings | None = None) -> None:
        self._settings = settings or QdrantSettings()
        self._client: Any | None = None
        self._default_index_ready = False

    def _get_client(self) -> Any:
        if self._client is not None:
            return self._client
        if not self._settings.url:
            raise VectorStoreError("QDRANT_URL is not configured.")
        from qdrant_client import AsyncQdrantClient

        self._client = AsyncQdrantClient(
            url=self._settings.url,
            grpc_port=self._settings.grpc_port,
            prefer_grpc=self._settings.prefer_grpc,
            api_key=self._settings.api_key,
            timeout=self._settings.timeout_seconds,
        )
        return self._client

    async def is_healthy(self) -> bool:
        """Lightweight liveness check against Qdrant."""
        try:
            client = self._get_client()
            await client.get_collections()
            return True
        except Exception:
            return False

    async def ensure_default_index(self) -> bool:
        """Create the default collections once Qdrant answers; return whether it answers now."""
        if self._default_index_ready:
            return await self.is_healthy()
        try:
            await self.ensure_index_collections(
                collection_key=self._settings.default_index_id,
                dimensions=self._settings.default_dimensions,
                bind_active_aliases=True,
            )
        except Exception as exc:
            logger.warning("Qdrant is not ready; its default collections will be created later: %s", exc)
            return False
        self._default_index_ready = True
        return True

    async def dense_dimensions(self, collection_or_alias: str) -> int | None:
        """Return the vector size a collection was made for, or None when Qdrant cannot tell."""
        try:
            info = await self._get_client().get_collection(collection_or_alias)
        except Exception:
            return None
        vectors = info.config.params.vectors
        return next((v.size for v in vectors.values()), None) if isinstance(vectors, dict) else None

    async def close(self) -> None:
        if self._client is not None:
            await self._client.close()
            self._client = None

    async def ensure_index_collections(
        self,
        *,
        collection_key: str,
        dimensions: int,
        bind_active_aliases: bool = True,
    ) -> dict[str, str]:
        """Create the 3 collections of one vector space if they are missing, and optionally bind the aliases.

        `collection_key` is the default index id or `vector_space_key(...)`. Every tenant with that key shares
        the collections; the tenant HNSW (payload_m per owner_id) and the owner filter keep them apart.
        """
        from qdrant_client import models

        client = self._get_client()
        created: dict[str, str] = {}

        for tier in ("chunks", "sections", "tables"):
            name = physical_collection_name(tier, collection_key, dimensions)
            created[tier] = name
            exists = await client.collection_exists(name)
            if not exists:
                vectors_cfg, sparse_cfg = self._tier_vector_configs(tier, dimensions, models)
                await self._create_unless_another_did(
                    client,
                    collection_name=name,
                    vectors_config=vectors_cfg,
                    sparse_vectors_config=sparse_cfg,
                    # Multitenant HNSW colocation (m=0 globally, payload_m=16 per owner_id).
                    hnsw_config=models.HnswConfigDiff(m=0, payload_m=16),
                    quantization_config=models.ScalarQuantization(
                        scalar=models.ScalarQuantizationConfig(
                            type=models.ScalarType.INT8,
                            quantile=0.99,
                            always_ram=True,
                        )
                    ),
                    on_disk_payload=True,
                )
            await self._ensure_payload_indexes(client, name, tier, models)

        if bind_active_aliases:
            await self.swap_active_aliases(
                embedding_index_id=collection_key,
                dimensions=dimensions,
            )
        return created

    @staticmethod
    async def _create_unless_another_did(client: Any, **collection: Any) -> None:
        """Two people who choose the same model at the same moment both try to create its shared collection."""
        try:
            await client.create_collection(**collection)
        except Exception:
            if not await client.collection_exists(collection["collection_name"]):
                raise

    def _tier_vector_configs(self, tier: str, dimensions: int, models: Any) -> tuple[dict[str, Any], dict[str, Any]]:
        if tier == "chunks":
            return (
                {
                    "dense_content": models.VectorParams(
                        size=dimensions, distance=models.Distance.COSINE, on_disk=True
                    ),
                    "dense_context": models.VectorParams(
                        size=dimensions, distance=models.Distance.COSINE, on_disk=True
                    ),
                },
                {"sparse_lexical": models.SparseVectorParams(modifier=models.Modifier.IDF)},
            )
        if tier == "sections":
            return (
                {
                    "dense_summary": models.VectorParams(
                        size=dimensions, distance=models.Distance.COSINE, on_disk=True
                    ),
                },
                {"sparse_section": models.SparseVectorParams(modifier=models.Modifier.IDF)},
            )
        return (
            {
                "dense_table_card": models.VectorParams(
                    size=dimensions, distance=models.Distance.COSINE, on_disk=True
                ),
            },
            {"sparse_schema": models.SparseVectorParams(modifier=models.Modifier.IDF)},
        )

    async def _ensure_payload_indexes(
        self, client: Any, collection_name: str, tier: str, models: Any
    ) -> None:
        specs: tuple[PayloadIndexSpec, ...] = COMMON_PAYLOAD_INDEXES + TIER_PAYLOAD_INDEXES.get(tier, ())
        present = (await client.get_collection(collection_name)).payload_schema or {}
        for spec in specs:
            if spec.field_name in present:
                continue
            # Not waiting: some 50 indexes per tier at about a second each outlast the health check.
            await client.create_payload_index(
                collection_name=collection_name,
                field_name=spec.field_name,
                field_schema=self._to_qdrant_schema(spec, models),
                wait=False,
            )

    def _to_qdrant_schema(self, spec: PayloadIndexSpec, models: Any) -> Any:
        if spec.schema_type == "keyword":
            return models.KeywordIndexParams(type="keyword", is_tenant=spec.is_tenant)
        if spec.schema_type == "text":
            return models.TextIndexParams(
                type="text",
                tokenizer=models.TokenizerType.MULTILINGUAL,
                lowercase=False,
            )
        mapping = {
            "bool": models.PayloadSchemaType.BOOL,
            "integer": models.PayloadSchemaType.INTEGER,
            "float": models.PayloadSchemaType.FLOAT,
            "datetime": models.PayloadSchemaType.DATETIME,
        }
        return mapping[spec.schema_type]

    async def swap_active_aliases(
        self, *, embedding_index_id: str, dimensions: int
    ) -> dict[str, str]:
        """Atomically delete existing aliases (if present) and rebind all 3 active aliases to target collections."""
        from qdrant_client import models

        client = self._get_client()
        existing_aliases: set[str] = set()
        try:
            aliases_resp = await client.get_aliases()
            existing_aliases = {a.alias_name for a in (aliases_resp.aliases or [])}
        except Exception:
            existing_aliases = set()

        actions: list[Any] = []
        bound: dict[str, str] = {}
        for tier, alias_name in TIER_ALIASES.items():
            phys = physical_collection_name(tier, embedding_index_id, dimensions)
            bound[alias_name] = phys
            if alias_name in existing_aliases:
                actions.append(
                    models.DeleteAliasOperation(
                        delete_alias=models.DeleteAlias(alias_name=alias_name)
                    )
                )
            actions.append(
                models.CreateAliasOperation(
                    create_alias=models.CreateAlias(
                        collection_name=phys,
                        alias_name=alias_name,
                    )
                )
            )
        await client.update_collection_aliases(change_aliases_operations=actions)
        return bound

    async def upsert_tier_points(
        self,
        *,
        collection_or_alias: str,
        points: list[dict[str, Any]],
    ) -> int:
        if not points:
            return 0
        from qdrant_client import models

        client = self._get_client()
        qdrant_points = []
        for item in points:
            vector_map: dict[str, Any] = {}
            for vec_name, vec_val in item["vectors"].items():
                if isinstance(vec_val, SparseVectorData):
                    vector_map[vec_name] = models.SparseVector(
                        indices=list(vec_val.indices),
                        values=list(vec_val.values),
                    )
                elif isinstance(vec_val, dict) and "indices" in vec_val:
                    vector_map[vec_name] = models.SparseVector(
                        indices=list(vec_val["indices"]),
                        values=list(vec_val["values"]),
                    )
                else:
                    vector_map[vec_name] = list(vec_val)
            qdrant_points.append(
                models.PointStruct(
                    id=item["id"],
                    vector=vector_map,
                    payload=item["payload"],
                )
            )

        # Batch upserts in chunks of 128 to keep gRPC frame latency predictable.
        for idx in range(0, len(qdrant_points), 128):
            await client.upsert(
                collection_name=collection_or_alias,
                points=qdrant_points[idx : idx + 128],
                wait=True,
            )
        return len(qdrant_points)

    async def patch_document_payload(
        self,
        *,
        owner_id: str,
        document_id: str,
        payload_patch: dict[str, Any],
        collections: tuple[str, ...] | None = None,
    ) -> None:
        """Zero-re-embed metadata patch (folder move, soft delete, supersession, sharing) across all 3 tiers."""
        from qdrant_client import models

        client = self._get_client()
        doc_filter = models.Filter(
            must=[
                models.FieldCondition(key="owner_id", match=models.MatchValue(value=owner_id)),
                models.FieldCondition(key="document_id", match=models.MatchValue(value=document_id)),
            ]
        )
        targets = collections or (CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS)
        for col in targets:
            await client.set_payload(
                collection_name=col,
                payload=payload_patch,
                points=doc_filter,
                wait=True,
            )

    async def delete_document_points(
        self,
        *,
        owner_id: str,
        document_id: str,
        collections: tuple[str, ...] | None = None,
    ) -> None:
        from qdrant_client import models

        client = self._get_client()
        doc_filter = models.Filter(
            must=[
                models.FieldCondition(key="owner_id", match=models.MatchValue(value=owner_id)),
                models.FieldCondition(key="document_id", match=models.MatchValue(value=document_id)),
            ]
        )
        targets = collections or (CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS)
        for col in targets:
            await client.delete(
                collection_name=col,
                points_selector=models.FilterSelector(filter=doc_filter),
                wait=True,
            )

    async def read_document_points(
        self, *, collection: str, owner_id: str, document_id: str, sparse_vector: str
    ) -> list[tuple[dict[str, Any], SparseVectorData | None]]:
        """Payload and keyword vector of each point, for copying a document into another index."""
        from qdrant_client import models

        client = self._get_client()
        found: list[tuple[dict[str, Any], SparseVectorData | None]] = []
        offset: Any = None
        while True:
            points, offset = await client.scroll(
                collection_name=collection,
                scroll_filter=models.Filter(
                    must=[
                        models.FieldCondition(key="owner_id", match=models.MatchValue(value=owner_id)),
                        models.FieldCondition(key="document_id", match=models.MatchValue(value=document_id)),
                    ]
                ),
                limit=256,
                offset=offset,
                with_payload=True,
                with_vectors=[sparse_vector],
            )
            for point in points:
                sparse = (point.vector or {}).get(sparse_vector)
                found.append(
                    (
                        dict(point.payload or {}),
                        SparseVectorData(indices=tuple(sparse.indices), values=tuple(sparse.values)) if sparse else None,
                    )
                )
            if offset is None:
                return found

    async def purge_container_points(
        self,
        *,
        owner_id: str,
        container_type: str,
        container_id: str,
        collections: tuple[str, ...] | None = None,
    ) -> None:
        """Immediately purge all 3 tiers for a workspace or global library (e.g., Vault opt-out)."""
        from qdrant_client import models

        client = self._get_client()
        container_filter = models.Filter(
            must=[
                models.FieldCondition(key="owner_id", match=models.MatchValue(value=owner_id)),
                models.FieldCondition(key="container_type", match=models.MatchValue(value=container_type)),
                models.FieldCondition(key="container_id", match=models.MatchValue(value=container_id)),
            ]
        )
        targets = collections or (CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS)
        for col in targets:
            await client.delete(
                collection_name=col,
                points_selector=models.FilterSelector(filter=container_filter),
                wait=True,
            )

    async def hybrid_search_chunks(
        self,
        *,
        scope: SearchScopeFilter,
        dense_query: list[float] | None,
        sparse_query: SparseVectorData | None,
        limit: int = 60,
        group_by_doc: bool = False,
        group_size: int = 3,
        collection_name: str | None = None,
    ) -> list[HybridHit]:
        """Run hybrid recall on chunks while recovering true dense cosine scores for ADR 0033 rescaling."""
        from qdrant_client import models

        target_col = collection_name or CHUNKS_ALIAS
        client = self._get_client()
        qdrant_filter = models.Filter.model_validate(build_filter_spec(scope))
        search_params = models.SearchParams(
            quantization=models.QuantizationSearchParams(rescore=True, oversampling=2.0)
        )

        prefetches = []
        if dense_query:
            prefetches.append(
                models.Prefetch(
                    query=dense_query,
                    using="dense_content",
                    filter=qdrant_filter,
                    limit=max(limit, 60),
                    params=search_params,
                )
            )
            prefetches.append(
                models.Prefetch(
                    query=dense_query,
                    using="dense_context",
                    filter=qdrant_filter,
                    limit=max(limit // 2, 30),
                    params=search_params,
                )
            )
        if sparse_query and sparse_query.indices:
            prefetches.append(
                models.Prefetch(
                    query=models.SparseVector(
                        indices=list(sparse_query.indices),
                        values=list(sparse_query.values),
                    ),
                    using="sparse_lexical",
                    filter=qdrant_filter,
                    limit=max(limit, 60),
                )
            )
        if not prefetches:
            return []

        # Run RRF fusion for recall diversity AND direct dense cosine queries in parallel so downstream
        # ADR 0033 cosineFloor rescaling receives true cosine similarity [0..1], never raw RRF scores (~0.016).
        async def _run_fusion():
            if group_by_doc:
                return await client.query_points_groups(
                    collection_name=target_col,
                    prefetch=prefetches,
                    query=models.FusionQuery(fusion=models.Fusion.RRF),
                    group_by="document_id",
                    group_size=group_size,
                    limit=max(1, limit // max(1, group_size)),
                    with_payload=True,
                )
            return await client.query_points(
                collection_name=target_col,
                prefetch=prefetches,
                query=models.FusionQuery(fusion=models.Fusion.RRF),
                limit=limit,
                with_payload=True,
            )

        async def _run_dense_scores(vec_name: str, q_limit: int):
            return await client.query_points(
                collection_name=target_col,
                query=dense_query,
                using=vec_name,
                query_filter=qdrant_filter,
                limit=q_limit,
                search_params=search_params,
                with_payload=False,
            )

        async def _run_sparse_scores(q_limit: int):
            return await client.query_points(
                collection_name=target_col,
                query=models.SparseVector(
                    indices=list(sparse_query.indices),  # type: ignore[union-attr]
                    values=list(sparse_query.values),  # type: ignore[union-attr]
                ),
                using="sparse_lexical",
                query_filter=qdrant_filter,
                limit=q_limit,
                with_payload=False,
            )

        dense_cosines: dict[str, float] = {}
        sparse_scores: dict[str, float] = {}

        if dense_query:
            branch_tasks: list[Any] = [
                _run_fusion(),
                _run_dense_scores("dense_content", max(limit, 60)),
                _run_dense_scores("dense_context", max(limit // 2, 30)),
            ]
            has_sparse = bool(sparse_query and sparse_query.indices)
            if has_sparse:
                branch_tasks.append(_run_sparse_scores(max(limit, 60)))

            gathered = await asyncio.gather(*branch_tasks, return_exceptions=True)
            fusion_resp = gathered[0]
            if isinstance(fusion_resp, Exception):
                raise fusion_resp

            for resp in gathered[1:3]:
                if isinstance(resp, Exception):
                    logger.warning("Qdrant auxiliary dense cosine query failed: %s", resp)
                    continue
                for pt in getattr(resp, "points", None) or []:
                    pid = str(pt.id)
                    val = max(0.0, min(1.0, float(pt.score)))
                    if val > dense_cosines.get(pid, 0.0):
                        dense_cosines[pid] = val

            if has_sparse and len(gathered) > 3:
                sp_resp = gathered[3]
                if isinstance(sp_resp, Exception):
                    logger.warning("Qdrant auxiliary sparse BM25 query failed: %s", sp_resp)
                else:
                    for pt in getattr(sp_resp, "points", None) or []:
                        pid = str(pt.id)
                        sparse_scores[pid] = max(0.0, float(pt.score))
        else:
            # Sparse-only recall: single direct sparse query preserves exact BM25-IDF scores with zero redundant calls.
            if group_by_doc:
                fusion_resp = await client.query_points_groups(
                    collection_name=target_col,
                    query=models.SparseVector(
                        indices=list(sparse_query.indices),  # type: ignore[union-attr]
                        values=list(sparse_query.values),  # type: ignore[union-attr]
                    ),
                    using="sparse_lexical",
                    query_filter=qdrant_filter,
                    group_by="document_id",
                    group_size=group_size,
                    limit=max(1, limit // max(1, group_size)),
                    with_payload=True,
                )
            else:
                fusion_resp = await client.query_points(
                    collection_name=target_col,
                    query=models.SparseVector(
                        indices=list(sparse_query.indices),  # type: ignore[union-attr]
                        values=list(sparse_query.values),  # type: ignore[union-attr]
                    ),
                    using="sparse_lexical",
                    query_filter=qdrant_filter,
                    limit=limit,
                    with_payload=True,
                )

        if group_by_doc:
            hits: list[HybridHit] = []
            for grp in fusion_resp.groups:
                for pt in grp.hits:
                    pid = str(pt.id)
                    payload = dict(pt.payload or {})
                    hits.append(
                        HybridHit(
                            point_id=pid,
                            entity_id=str(payload.get("entity_id") or pid),
                            document_id=str(payload.get("document_id", "")),
                            tier="chunks",
                            score=float(pt.score),
                            payload=payload,
                            dense_score=dense_cosines.get(pid, 0.0) if dense_query else 0.0,
                            sparse_score=sparse_scores.get(pid) if dense_query else max(0.0, float(pt.score)),
                        )
                    )
            return hits

        return [
            HybridHit(
                point_id=str(pt.id),
                entity_id=str((pt.payload or {}).get("entity_id") or pt.id),
                document_id=str((pt.payload or {}).get("document_id", "")),
                tier="chunks",
                score=float(pt.score),
                payload=dict(pt.payload or {}),
                dense_score=dense_cosines.get(str(pt.id), 0.0) if dense_query else 0.0,
                sparse_score=sparse_scores.get(str(pt.id)) if dense_query else max(0.0, float(pt.score)),
            )
            for pt in fusion_resp.points
        ]

    async def hybrid_search_tier(
        self,
        *,
        tier: str,
        scope: SearchScopeFilter,
        dense_query: list[float] | None,
        sparse_query: SparseVectorData | None,
        limit: int = 20,
        collection_name: str | None = None,
    ) -> list[HybridHit]:
        """Run hybrid search on sections or tables tier using per-tenant collection or active alias."""
        from qdrant_client import models

        target_col = collection_name or (SECTIONS_ALIAS if tier == "sections" else TABLES_ALIAS)
        dense_name = "dense_summary" if tier == "sections" else "dense_table_card"
        sparse_name = "sparse_section" if tier == "sections" else "sparse_schema"

        client = self._get_client()
        qdrant_filter = models.Filter.model_validate(build_filter_spec(scope))
        prefetches = []
        if dense_query:
            prefetches.append(
                models.Prefetch(
                    query=dense_query,
                    using=dense_name,
                    filter=qdrant_filter,
                    limit=max(limit * 2, 30),
                )
            )
        if sparse_query and sparse_query.indices:
            prefetches.append(
                models.Prefetch(
                    query=models.SparseVector(
                        indices=list(sparse_query.indices),
                        values=list(sparse_query.values),
                    ),
                    using=sparse_name,
                    filter=qdrant_filter,
                    limit=max(limit * 2, 30),
                )
            )
        if not prefetches:
            return []

        response = await client.query_points(
            collection_name=target_col,
            prefetch=prefetches,
            query=models.FusionQuery(fusion=models.Fusion.RRF),
            limit=limit,
            with_payload=True,
        )
        return [
            HybridHit(
                point_id=str(pt.id),
                entity_id=str((pt.payload or {}).get("entity_id") or pt.id),
                document_id=str((pt.payload or {}).get("document_id", "")),
                tier=tier,
                score=float(pt.score),
                payload=dict(pt.payload or {}),
            )
            for pt in response.points
        ]
