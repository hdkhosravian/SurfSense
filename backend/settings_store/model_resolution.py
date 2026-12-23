"""Turn saved settings into the one flat config that every model call reads."""

from __future__ import annotations

from typing import Any, NamedTuple

from sqlalchemy import select, text

from db.schema import EmbeddingIndexRow
from qdrant_store.settings import QdrantSettings
from settings_store.egress_rules import MODEL_CATEGORIES, allowed_hosts

GEMINI_CHOICE = "gemini"

# A server address and its model name belong together, so a layer replaces the whole group.
_ENDPOINT_GROUPS = ("utilityLlm", "llm", "vlm", "reranker", "embedding")
_GROUP_OF_FLAG = {"enableLlmRerank": "reranker"}
_SCREEN_ONLY_KEYS = frozenset(
    {
        "profile",
        "utilityLlm",
        "visionParseLlm",
        "reranker",
        "embeddingIndexes",
        "activeIndexId",
        "childMaxTokens",
        "enableContextualChunking",
        "egressAllowlist",
    }
)


class ResolvedModels(NamedTuple):
    rag_config: dict[str, Any]
    air_gapped: bool


def _endpoint_keys(prefix: str, entry: Any) -> dict[str, Any]:
    if not isinstance(entry, dict):
        return {}
    model_id = str(entry.get("modelId") or "").strip()
    if entry.get("providerKind") == "gemini":
        # The screen keeps the last local address beside a Gemini choice. It is not Gemini's address.
        return {f"{prefix}ProviderKind": "gemini", f"{prefix}ModelId": model_id}
    base_url = str(entry.get("baseUrl") or "").strip()
    return {f"{prefix}BaseUrl": base_url, f"{prefix}ModelId": model_id} if base_url and model_id else {}


def _is_off(entry: Any) -> bool:
    return isinstance(entry, dict) and (entry.get("enabled") is False or entry.get("providerKind") == "disabled")


def _reranker_keys(entry: Any) -> dict[str, Any]:
    if _is_off(entry):
        return {"enableLlmRerank": False}
    if entry.get("providerKind") == "llm_listwise":
        return {"enableLlmRerank": True}
    keys = _endpoint_keys("reranker", entry)
    if keys:
        # The caller adds /rerank itself, and people paste the full address.
        keys["rerankerBaseUrl"] = keys["rerankerBaseUrl"].rstrip("/").removesuffix("/rerank")
    return keys


def flatten_rag_config(raw: dict[str, Any] | None) -> dict[str, Any]:
    """Translate the shape that the settings screen saves. Flat keys pass through unchanged."""
    raw = raw or {}
    flat = {k: v for k, v in raw.items() if k not in _SCREEN_ONLY_KEYS}
    if not _is_off(raw.get("utilityLlm")):
        flat |= _endpoint_keys("utilityLlm", raw.get("utilityLlm"))
    if _is_off(raw.get("visionParseLlm")):
        flat["vlmProviderKind"] = "disabled"
    else:
        flat |= _endpoint_keys("vlm", raw.get("visionParseLlm"))
    if isinstance(raw.get("reranker"), dict):
        flat |= _reranker_keys(raw["reranker"])
    if raw.get("childMaxTokens"):
        flat["childTargetTokens"] = raw["childMaxTokens"]
    if "enableContextualChunking" in raw:
        flat["enableContextualLlm"] = bool(raw["enableContextualChunking"])
    if raw.get("profile") == "fast":
        flat = {k: v for k, v in flat.items() if _group_of(k) != "reranker"}
        flat |= {"enableLlmPlanner": False, "enableLlmRerank": False}
    return flat


def _group_of(key: str) -> str | None:
    return _GROUP_OF_FLAG.get(key) or next((g for g in _ENDPOINT_GROUPS if key.startswith(g)), None)


def merge_model_layers(*layers: dict[str, Any]) -> dict[str, Any]:
    """Merge from weakest to strongest without mixing the address of one server with the model of another."""
    merged: dict[str, Any] = {}
    for layer in layers:
        replaced = {_group_of(k) for k in layer} - {None}
        merged = {k: v for k, v in merged.items() if _group_of(k) not in replaced} | layer
    return merged


def connection_api_url(kind: str, base_url: str) -> str:
    """Ollama answers its own API at the root and the OpenAI-compatible one under /v1."""
    base = base_url.rstrip("/")
    return f"{base}/v1" if kind == "ollama" and not base.endswith("/v1") else base


def text_slot_layer(
    slots: dict[str, Any], endpoints: dict[str, Any], connections: list[dict[str, Any]]
) -> dict[str, Any]:
    """The answer model picked in settings. A name without a usable connection selects nothing."""
    model_id = str(slots.get("text_gen") or "").strip()
    chosen = str(endpoints.get("text_gen") or "").strip()
    if not model_id or not chosen:
        return {}
    if chosen == GEMINI_CHOICE:
        return {"llmProviderKind": "gemini", "llmModelId": model_id}
    if chosen.startswith(("http://", "https://")):
        return {"llmBaseUrl": chosen, "llmModelId": model_id}
    for conn in connections:
        if conn["id"] == chosen:
            return {"llmBaseUrl": connection_api_url(conn["kind"], conn["baseUrl"]), "llmModelId": model_id}
    return {}


def index_layer(index: EmbeddingIndexRow) -> dict[str, Any]:
    """Queries must use the model that filled the active collections."""
    lexical_only = index.runner_kind == "local_lexical_fallback"
    return {
        "embeddingRunnerKind": index.runner_kind,
        "embeddingBaseUrl": index.base_url,
        "embeddingModelId": "" if lexical_only else index.model_id,
        "embeddingDimensions": index.dimensions,
        "embeddingSendDimensions": index.send_dimensions_param,
        "embeddingQueryPrefix": index.query_prefix,
        "embeddingDocumentPrefix": index.document_prefix,
        "calibratedCosineFloor": float(index.cosine_floor),
    }


async def load_active_index(session: Any, owner_id: str) -> EmbeddingIndexRow | None:
    return (
        await session.execute(
            select(EmbeddingIndexRow)
            .where(EmbeddingIndexRow.owner_id == owner_id, EmbeddingIndexRow.status == "active")
            .order_by(EmbeddingIndexRow.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()


async def resolve_model_config(
    session: Any,
    *,
    owner_id: str,
    workspace: Any | None = None,
    request_rag_config: dict[str, Any] | None = None,
    request_air_gapped: bool | None = None,
) -> ResolvedModels:
    """Merge request, workspace, the owner's settings and the active index, for the owner and members alike.

    Without a workspace this describes the caller's own global library.
    """
    # Members cannot read the owner's settings tables, so a definer function checks access and returns the model part.
    saved = (
        await session.execute(
            text("SELECT model_settings_for(:workspace_id)"),
            {"workspace_id": workspace.id if workspace is not None else None},
        )
    ).scalar_one_or_none() or {}
    stored_air_gapped = workspace.air_gapped if workspace is not None else saved.get("airGapped") is not False

    config = merge_model_layers(
        text_slot_layer(saved.get("slots") or {}, saved.get("endpoints") or {}, saved.get("connections") or []),
        flatten_rag_config(saved.get("ragConfig")),
        flatten_rag_config(workspace.rag_config if workspace is not None else None),
        flatten_rag_config(request_rag_config),
    )
    index = await load_active_index(session, owner_id)
    if index is not None:
        config = merge_model_layers(config, index_layer(index))
    else:
        # Without an index of their own, everyone shares the default collections, and those have one fixed size.
        config["embeddingDimensions"] = QdrantSettings().default_dimensions

    allowlist = allowed_hosts(saved.get("egressRules") or [], MODEL_CATEGORIES)
    config["egressAllowlist"] = sorted(allowlist) if allowlist else None
    return ResolvedModels(config, bool(stored_air_gapped or request_air_gapped))
