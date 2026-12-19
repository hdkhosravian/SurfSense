"""Deterministic UUIDv5 point ID generator so upserts and retries are strictly idempotent."""

from __future__ import annotations

import uuid

# Stable namespace UUID dedicated to Lenz Research Qdrant point IDs.
_LENZ_QDRANT_NAMESPACE = uuid.UUID("8417ff0c-859f-40b8-b9fd-6d673f28dade")


def deterministic_point_id(
    *,
    owner_id: str,
    container_type: str,
    container_id: str,
    tier: str,
    entity_id: str,
    embedding_index_id: str,
) -> str:
    """Return a stable UUIDv5 for a chunk, section, or table point."""
    composite = f"{owner_id}|{container_type}|{container_id}|{tier}|{entity_id}|{embedding_index_id}"
    return str(uuid.uuid5(_LENZ_QDRANT_NAMESPACE, composite))
