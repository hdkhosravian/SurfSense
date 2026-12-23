"""The texts that stand for a chunk, a section or a table in the search index.

Ingestion and an index rebuild share these, so both put a document at the same place.
"""

from __future__ import annotations

from collections.abc import Iterable


def chunk_meta_text(domains: Iterable[str], entity_names: Iterable[str], formula_symbols: Iterable[str]) -> str:
    parts = (domains, entity_names, list(formula_symbols)[:10])
    return " ".join(" ".join(str(item) for item in part if item) for part in parts).strip()


def chunk_content_text(*, folder_path: str, heading_path: str, llm_context: str, text: str) -> str:
    return f"[{folder_path} | {heading_path} | {llm_context}]\n{text}"


def chunk_context_text(*, heading_path: str, llm_context: str, meta_text: str, text: str) -> str:
    return f"{heading_path} {llm_context} {meta_text}".strip() or text[:240]


def section_summary_text(heading_path: str, summary: str) -> str:
    return f"{heading_path} {summary}".strip()


def table_card_text(*, sheet_name: str, purpose: str, scale: str, currency: str, headers: Iterable[str]) -> str:
    return f"{sheet_name} {purpose} {scale} {currency} {' '.join(headers)}".strip()
