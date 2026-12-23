"""Ask the model for the risky clauses of a document, part by part, so that a long contract is read to its end."""

from __future__ import annotations

import asyncio
import logging
import re
from dataclasses import dataclass
from typing import Any

from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.prompt_safety import wrap_untrusted_block

logger = logging.getLogger(__name__)

PART_CHARS = 24_000
MAX_PARTS = 8
_MAX_KEYWORD_FINDINGS = 20


@dataclass(frozen=True)
class Review:
    clauses: list[dict[str, Any]]
    # False when no part got a usable reply.
    answered: bool
    # True when at least one part got no usable reply.
    failed: bool
    # Characters after the limit, which nobody reviewed.
    left_out: int


def split_document(text: str) -> tuple[list[str], int]:
    """Return the parts, cut between paragraphs where possible, and the number of characters left out."""
    parts: list[str] = []
    position = 0
    while position < len(text) and len(parts) < MAX_PARTS:
        end = position + PART_CHARS
        if end < len(text):
            paragraph = text.rfind("\n\n", position + 1, end)
            end = paragraph if paragraph > position else end
        parts.append(text[position:end])
        position = end
    return [part for part in parts if part.strip()], max(0, len(text) - position)


async def review_document(
    text: str, *, instructions: str, system_instruction: str, rag_config: dict[str, Any], air_gapped: bool
) -> Review:
    parts, left_out = split_document(text)
    limit = asyncio.Semaphore(3)

    async def review_part(part: str) -> list[dict[str, Any]] | None:
        async with limit:
            try:
                reply = parse_json_object_lenient(
                    await generate_text(
                        prompt=f"{instructions}\n{wrap_untrusted_block('user_document', part)}",
                        system_instruction=system_instruction,
                        rag_config=rag_config,
                        air_gapped=air_gapped,
                        expect_json=True,
                        temperature=0.1,
                        max_tokens=8192,
                    )
                )
            except Exception as exc:
                logger.warning("The model did not review a part of the document: %s", exc)
                return None
        clauses = reply.get("clauses") if isinstance(reply, dict) else None
        # An empty list means that the part is clean. No list means that the model did not answer.
        return [c for c in clauses if isinstance(c, dict)] if isinstance(clauses, list) else None

    results = await asyncio.gather(*(review_part(part) for part in parts))
    return Review(
        clauses=[clause for result in results for clause in result or []],
        answered=any(result is not None for result in results),
        failed=any(result is None for result in results),
        left_out=left_out,
    )


def keyword_findings(text: str, keywords: tuple[str, ...]) -> list[dict[str, Any]]:
    """Point at paragraphs for a person to read when there is no model. A word is not evidence of a risk level."""
    findings: list[dict[str, Any]] = []
    for paragraph in re.split(r"\n\s*\n", text):
        clean = paragraph.strip()
        lowered = clean.lower()
        word = next((k for k in keywords if k in lowered), None)
        if word is None:
            continue
        findings.append(
            {
                "clauseNumber": f"مورد {len(findings) + 1}",
                "heading": f"نیازمند بررسی: «{word}»",
                "riskLevel": "medium",
                "originalText": clean[:1200],
                "proposedText": clean[:1200],
                "comment": f"مدل زبانی این سند را بررسی نکرد. این بند فقط به‌دلیل وجود واژه «{word}» برای بررسی انسانی نشان داده شده است.",
            }
        )
        if len(findings) >= _MAX_KEYWORD_FINDINGS:
            break
    return findings
