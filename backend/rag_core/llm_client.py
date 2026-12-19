"""Unified async LLM & VLM client (Gemini + OpenAI-compatible) guarded by SSRF, Air-Gap, and host-scoped server keys."""

from __future__ import annotations

from functools import lru_cache
import base64
import json
import logging
import os
from typing import Any
from urllib.parse import urlparse

from security_guard.ssrf import validate_safe_http_url

logger = logging.getLogger(__name__)


class LlmClientError(RuntimeError):
    """Raised when an LLM/VLM provider is unreachable, blocked by policy, or returns invalid output."""


@lru_cache(maxsize=4)
def get_gemini_client(api_key: str) -> Any:
    """Reuse a cached google-genai Client per API key to avoid per-request socket leaks."""
    from google import genai

    return genai.Client(api_key=api_key)


def should_attach_server_api_key(
    target_url: str,
    *,
    configured_base_env: str,
) -> bool:
    """Only send a server-side secret API key to the exact host:port configured by the operator.

    Prevents a user-supplied base_url (even one on an allowlisted host) from harvesting server credentials.
    """
    configured_raw = os.environ.get(configured_base_env, "").strip()
    if not configured_raw:
        return False
    target = urlparse(target_url)
    configured = urlparse(configured_raw)
    if not target.hostname or not configured.hostname:
        return False
    target_port = target.port or (443 if target.scheme == "https" else 80)
    configured_port = configured.port or (443 if configured.scheme == "https" else 80)
    return (
        target.scheme.lower() == configured.scheme.lower()
        and target.hostname.lower() == configured.hostname.lower()
        and target_port == configured_port
    )


async def generate_text(
    *,
    prompt: str,
    system_instruction: str = "",
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
    expect_json: bool = False,
    temperature: float = 0.15,
    max_tokens: int = 2048,
) -> str:
    """Invoke configured OpenAI-compatible local/remote endpoint or Gemini Flash on the server."""
    cfg = rag_config or {}
    base_url = str(cfg.get("llmBaseUrl") or os.environ.get("OPENAI_COMPATIBLE_BASE_URL", "")).strip()
    model_id = str(cfg.get("llmModelId") or "").strip()

    if base_url and model_id:
        return await _call_openai_compatible(
            base_url=base_url,
            model_id=model_id,
            prompt=prompt,
            system_instruction=system_instruction,
            air_gapped=air_gapped,
            expect_json=expect_json,
            temperature=temperature,
            max_tokens=max_tokens,
        )

    if air_gapped:
        raise LlmClientError("Air-Gapped mode is active and no local LLM endpoint is configured.")

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not gemini_key:
        raise LlmClientError("GEMINI_API_KEY is not configured on the backend.")

    from google.genai import types

    client = get_gemini_client(gemini_key)
    gemini_model = model_id or os.environ.get("GEMINI_DEFAULT_MODEL", "gemini-2.5-flash")
    config_kwargs: dict[str, Any] = {
        "temperature": temperature,
        "max_output_tokens": max_tokens,
    }
    if system_instruction:
        config_kwargs["system_instruction"] = system_instruction
    if expect_json:
        config_kwargs["response_mime_type"] = "application/json"

    try:
        response = await client.aio.models.generate_content(
            model=gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(**config_kwargs),
        )
    except Exception as exc:
        logger.warning("Gemini generation failed (model=%s): %s", gemini_model, exc)
        raise LlmClientError(f"Gemini generation failed: {exc}") from exc
    return (response.text or "").strip()


async def repair_pdf_page_with_vlm(
    *,
    page_number: int,
    png_bytes: bytes,
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
    page_signals: dict[str, Any] | None = None,
    prompt_override: str | None = None,
) -> str:
    """Repair a corrupted, scanned, math-heavy, or chart-heavy PDF page image into verbatim Markdown + LaTeX."""
    sig = page_signals or {}
    extra_directives: list[str] = []
    if sig.get("has_math"):
        extra_directives.append(
            "Transcribe ALL mathematical formulas, equations, fractions, integrals, matrices, and Greek/script symbols "
            "into valid LaTeX ($...$ inline, $$...$$ for display equations). Keep theorem/lemma/proof labels intact."
        )
    if sig.get("has_visuals"):
        extra_directives.append(
            "For any chart, graph, or diagram, write a [نمودار/تصویر] block stating the title, axis units, and exact data values in a Markdown table."
        )
    if sig.get("has_table_layout_risk"):
        extra_directives.append(
            "Reconstruct all bordered and borderless tables as GitHub-Flavored Markdown tables. Flatten merged multi-row headers as 'Parent — Child' and keep unit/scale headers (e.g. ارقام به میلیون ریال) directly above the table."
        )
    extra_block = (" " + " ".join(extra_directives)) if extra_directives else ""
    base_prompt = (
        f"Extract all text, headings, footnotes, equations, and tables from page {page_number} into clean Markdown in true reading order. "
        "Preserve Persian/Arabic script, ZWNJ (نیم‌فاصله), accounting parentheses (e.g. (25,000)), and exact numbers verbatim. "
        "Use LaTeX ($...$ / $$...$$) for mathematical expressions and standard Markdown pipe tables for tabular data."
        f"{extra_block} Output Markdown only without commentary."
    )
    prompt = f"{prompt_override.strip()}\n\n{base_prompt}" if (prompt_override and prompt_override.strip()) else base_prompt
    cfg = rag_config or {}
    vlm_url = str(
        cfg.get("vlmBaseUrl")
        or os.environ.get("VLM_BASE_URL", "")
        or cfg.get("llmBaseUrl")
        or os.environ.get("OPENAI_COMPATIBLE_BASE_URL", "")
    ).strip()
    vlm_model = str(cfg.get("vlmModelId") or "").strip()

    if vlm_url and vlm_model:
        validation = await validate_safe_http_url(
            vlm_url,
            allow_loopback_only=True,
            specific_allowlist_env="ALLOWED_LLM_HOSTS",
            skip_dns_in_offline=air_gapped,
        )
        if not validation.valid or not validation.normalized:
            raise LlmClientError(validation.error or "VLM URL blocked by SSRF policy.")
        if air_gapped and not validation.is_internal:
            raise LlmClientError("External VLM endpoints are blocked in Air-Gapped mode.")

        import httpx

        b64 = base64.b64encode(png_bytes).decode("ascii")
        headers = {"Content-Type": "application/json"}
        api_key = os.environ.get("OPENAI_COMPATIBLE_API_KEY", "").strip()
        if api_key and (
            should_attach_server_api_key(validation.normalized, configured_base_env="OPENAI_COMPATIBLE_BASE_URL")
            or should_attach_server_api_key(validation.normalized, configured_base_env="VLM_BASE_URL")
        ):
            headers["Authorization"] = f"Bearer {api_key}"
        endpoint = validation.normalized.rstrip("/") + "/chat/completions"
        payload = {
            "model": vlm_model,
            "temperature": 0.0,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt},
                        {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}},
                    ],
                }
            ],
        }
        try:
            async with httpx.AsyncClient(timeout=45.0, follow_redirects=False) as client:
                res = await client.post(endpoint, headers=headers, json=payload)
                res.raise_for_status()
                data = res.json()
                return str(data["choices"][0]["message"]["content"]).strip()
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            logger.warning("OpenAI-compatible VLM failed on page %d: %s", page_number, exc)
            raise LlmClientError(f"VLM endpoint failed: {exc}") from exc

    if air_gapped:
        return ""

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not gemini_key:
        return ""

    from google.genai import types

    client = get_gemini_client(gemini_key)
    try:
        response = await client.aio.models.generate_content(
            model=os.environ.get("GEMINI_VLM_MODEL", "gemini-2.5-flash"),
            contents=[
                types.Part.from_bytes(data=png_bytes, mime_type="image/png"),
                prompt,
            ],
        )
    except Exception as exc:
        logger.warning("Gemini VLM failed on page %d: %s", page_number, exc)
        raise LlmClientError(f"Gemini VLM failed: {exc}") from exc
    return (response.text or "").strip()


async def _call_openai_compatible(
    *,
    base_url: str,
    model_id: str,
    prompt: str,
    system_instruction: str,
    air_gapped: bool,
    expect_json: bool,
    temperature: float,
    max_tokens: int,
) -> str:
    validation = await validate_safe_http_url(
        base_url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_LLM_HOSTS",
        skip_dns_in_offline=air_gapped,
    )
    if not validation.valid or not validation.normalized:
        raise LlmClientError(validation.error or "LLM URL rejected by SSRF guard.")
    if air_gapped and not validation.is_internal:
        raise LlmClientError("External LLM hosts are blocked while Air-Gapped mode is on.")

    import httpx

    headers = {"Content-Type": "application/json"}
    api_key = os.environ.get("OPENAI_COMPATIBLE_API_KEY", "").strip()
    if api_key and should_attach_server_api_key(
        validation.normalized, configured_base_env="OPENAI_COMPATIBLE_BASE_URL"
    ):
        headers["Authorization"] = f"Bearer {api_key}"

    messages: list[dict[str, str]] = []
    if system_instruction:
        messages.append({"role": "system", "content": system_instruction})
    messages.append({"role": "user", "content": prompt})

    body: dict[str, Any] = {
        "model": model_id,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if expect_json:
        body["response_format"] = {"type": "json_object"}

    endpoint = validation.normalized.rstrip("/") + "/chat/completions"
    try:
        async with httpx.AsyncClient(timeout=45.0, follow_redirects=False) as client:
            res = await client.post(endpoint, headers=headers, json=body)
            res.raise_for_status()
            data = res.json()
            return str(data["choices"][0]["message"]["content"]).strip()
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
        raise LlmClientError(f"LLM endpoint failed: {exc}") from exc


def parse_json_object_lenient(raw: str) -> dict[str, Any]:
    """Parse strict or fenced JSON object returned by an LLM without crashing ingestion."""
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start == -1 or end == -1 or end <= start:
        return {}
    try:
        parsed = json.loads(cleaned[start : end + 1])
        return parsed if isinstance(parsed, dict) else {}
    except json.JSONDecodeError:
        return {}
