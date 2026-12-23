"""Which model really serves each kind of work, so that the settings screen can show it."""

from __future__ import annotations

from typing import Any

from rag_core.llm_client import (
    LlmClientError,
    TextModel,
    choose_text_model,
    choose_vision_model,
    require_gemini_allowed,
    user_allowlist_from,
)
from security_guard.ssrf import validate_safe_http_url
from settings_store.model_resolution import ResolvedModels


def choose_embedding_model(cfg: dict[str, Any]) -> TextModel:
    provider = str(cfg.get("embeddingRunnerKind") or "openai_compatible")
    base_url = str(cfg.get("embeddingBaseUrl") or "")
    model_id = str(cfg.get("embeddingModelId") or "")
    if model_id and (base_url or provider == "gemini"):
        return TextModel(provider, base_url, model_id)
    return TextModel("none")


def choose_reranker(cfg: dict[str, Any], *, air_gapped: bool) -> TextModel:
    base_url = str(cfg.get("rerankerBaseUrl") or "")
    model_id = str(cfg.get("rerankerModelId") or "")
    if base_url and model_id:
        return TextModel("openai_compatible", base_url, model_id)
    if cfg.get("enableLlmRerank"):
        return choose_text_model(cfg, air_gapped=air_gapped, utility=True)
    return TextModel("none")


async def _refusal(model: TextModel, allowlist_env: str, cfg: dict[str, Any], air_gapped: bool) -> str | None:
    """The reason that the call itself would be refused, from the same check that the call makes."""
    if model.provider == "none":
        return None
    if model.provider == "gemini":
        if air_gapped:
            return "حالت آفلاین روشن است."
        try:
            await require_gemini_allowed(user_allowlist_from(cfg))
        except LlmClientError as exc:
            return str(exc)
        return None
    checked = await validate_safe_http_url(
        model.base_url,
        allow_loopback_only=True,
        specific_allowlist_env=allowlist_env,
        user_allowlist=user_allowlist_from(cfg),
        skip_dns_in_offline=air_gapped,
    )
    if not checked.valid:
        return checked.error
    return "حالت آفلاین روشن است." if air_gapped and not checked.is_internal else None


async def describe_effective_models(resolved: ResolvedModels, *, show_addresses: bool) -> list[dict[str, Any]]:
    cfg, air_gapped = resolved
    chosen = (
        ("answer", choose_text_model(cfg, air_gapped=air_gapped), "ALLOWED_LLM_HOSTS"),
        ("helper", choose_text_model(cfg, air_gapped=air_gapped, utility=True), "ALLOWED_LLM_HOSTS"),
        ("vision", choose_vision_model(cfg, air_gapped=air_gapped), "ALLOWED_LLM_HOSTS"),
        ("embedding", choose_embedding_model(cfg), "ALLOWED_EMBEDDING_HOSTS"),
        ("rerank", choose_reranker(cfg, air_gapped=air_gapped), "ALLOWED_RERANKER_HOSTS"),
    )
    return [
        {
            "role": role,
            "provider": model.provider,
            "modelId": model.model_id,
            "baseUrl": model.base_url if show_addresses else "",
            "blockedReason": await _refusal(model, allowlist_env, cfg, air_gapped),
        }
        for role, model, allowlist_env in chosen
    ]
