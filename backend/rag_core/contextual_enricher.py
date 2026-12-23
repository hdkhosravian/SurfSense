"""Chunk-level Contextual Retrieval enrichment (document breadcrumb, scale banner, bound glossary, situational summary).

Never mutates stored verbatim chunk.text — produces sidecar llm_context strictly for embedding & retrieval context.
"""

from __future__ import annotations

import asyncio
import re
from typing import Any

from rag_core.llm_client import generate_text
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block
from rag_core.unified_chunker import ChildChunk


def _normalize_glossary_text(text: str) -> str:
    return (
        text.lower()
        .replace("ي", "ی")
        .replace("ك", "ک")
        .replace("ة", "ه")
        .replace("\u200c", " ")
    )


def collect_document_glossary(section_schemas: dict[str, dict[str, Any]]) -> list[dict[str, str]]:
    """Aggregate all definedTerms across every section of a document for cross-section glossary binding."""
    seen: set[str] = set()
    glossary: list[dict[str, str]] = []
    for schema in section_schemas.values():
        for item in schema.get("definedTerms") or []:
            if not isinstance(item, dict):
                continue
            term = str(item.get("term") or "").strip()
            defn = str(item.get("definition") or "").strip()
            norm_term = _normalize_glossary_text(term)
            if term and defn and norm_term not in seen:
                seen.add(norm_term)
                glossary.append({"term": term[:100], "definition": defn[:240]})
    return glossary


def bind_glossary_for_text(
    text: str,
    glossary: list[dict[str, str]],
    *,
    max_terms: int = 4,
) -> list[dict[str, str]]:
    """Return document-wide glossary definitions whose term appears as a full word/phrase inside text."""
    if not text or not glossary:
        return []
    norm_text = _normalize_glossary_text(text)
    matched: list[dict[str, str]] = []
    for entry in glossary:
        term = entry.get("term", "").strip()
        if not term:
            continue
        norm_term = _normalize_glossary_text(term)
        if not norm_term:
            continue
        pattern = re.compile(
            rf"(?<![A-Za-z0-9\u0600-\u06FF]){re.escape(norm_term)}(?![A-Za-z0-9\u0600-\u06FF])"
        )
        if pattern.search(norm_text):
            matched.append(entry)
            if len(matched) >= max_terms:
                break
    return matched


def build_deterministic_chunk_context(
    *,
    chunk: ChildChunk,
    document_title: str,
    section_schema: dict[str, Any],
    doc_glossary: list[dict[str, str]] | None = None,
    unit_scale_banner: str = "",
) -> str:
    """Build a crisp, zero-latency contextual header per chunk without mutating chunk.text."""
    parts: list[str] = []
    if document_title:
        parts.append(f"سند: {document_title}")
    if chunk.heading_path:
        parts.append(f"مسیر بخش: {chunk.heading_path}")
    if unit_scale_banner:
        parts.append(f"مقیاس/واحد: {unit_scale_banner}")

    domains = [str(d) for d in (section_schema.get("domains") or []) if d]
    if domains:
        parts.append(f"حوزه: {', '.join(domains[:3])}")

    summary = str(section_schema.get("sectionSummary") or "").strip()
    if summary:
        parts.append(f"زمینه بخش: {summary[:220]}")

    entities = [
        str(e.get("name"))
        for e in (section_schema.get("entities") or [])
        if isinstance(e, dict) and e.get("name")
    ]
    if entities:
        parts.append(f"موجودیت‌ها: {', '.join(entities[:5])}")

    if chunk.has_math and chunk.formula_symbols:
        parts.append(f"نمادهای ریاضی: {' '.join(chunk.formula_symbols[:8])}")

    bound = bind_glossary_for_text(chunk.text, doc_glossary or [], max_terms=3)
    if bound:
        defs_str = "؛ ".join(f"{b['term']}: {b['definition'][:90]}" for b in bound)
        parts.append(f"تعاریف مرتبط: {defs_str}")

    return " | ".join(parts)[:680]


async def enrich_chunks_contextual(
    *,
    chunks: list[ChildChunk],
    document_title: str,
    section_schemas: dict[str, dict[str, Any]],
    unit_scale_banner: str = "",
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
    use_llm: bool = False,
    max_llm_chunks: int = 40,
    max_concurrency: int = 4,
    domain_profile: dict[str, Any] | None = None,
    system_prompt_override: str | None = None,
) -> dict[str, str]:
    """Produce chunk-specific contextual headers (deterministic always, optional LLM situational prefix)."""
    doc_glossary = collect_document_glossary(section_schemas)
    contexts: dict[str, str] = {}

    for chk in chunks:
        sec_schema = section_schemas.get(chk.parent_section_id) or {}
        contexts[chk.chunk_id] = build_deterministic_chunk_context(
            chunk=chk,
            document_title=document_title,
            section_schema=sec_schema,
            doc_glossary=doc_glossary,
            unit_scale_banner=unit_scale_banner,
        )

    if not use_llm or not chunks:
        return contexts

    domain_name = str((domain_profile or {}).get("name") or "عمومی")
    default_sys = (
        f"Write one sentence of at most 35 words, in the language of the chunk, that places the chunk in its document "
        f"(domain '{domain_name}'): the document and section it belongs to, and the party, period, account, clause, "
        "committee or patient it is about. Use the words that a person searching for it would use. State only what the "
        "metadata and the chunk say, add no facts, and do not repeat the chunk. Output the sentence only. "
        f"{UNTRUSTED_NOTICE}"
    )
    sys_instruction = "\n\n".join(filter(None, [(system_prompt_override or "").strip(), default_sys]))

    sem = asyncio.Semaphore(max(1, max_concurrency))
    target_chunks = chunks[: max(0, max_llm_chunks)]

    async def _enrich_one(chk: ChildChunk) -> None:
        base_ctx = contexts[chk.chunk_id]
        prompt = wrap_untrusted_block("chunk_metadata", base_ctx) + "\n" + wrap_untrusted_block("chunk", chk.text[:900])
        async with sem:
            try:
                generated = await generate_text(
                    prompt=prompt,
                    system_instruction=sys_instruction,
                    rag_config=rag_config,
                    air_gapped=air_gapped,
                    expect_json=False,
                    temperature=0.0,
                    max_tokens=120,
                    utility=True,
                )
                cleaned = " ".join(generated.split()).strip()
                if cleaned:
                    contexts[chk.chunk_id] = f"{cleaned} | {base_ctx}"[:760]
            except Exception:
                return

    await asyncio.gather(*(_enrich_one(c) for c in target_chunks))
    return contexts
