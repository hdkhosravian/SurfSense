"""Ask a model which known name an unusual wording means. Its reply can only choose from the names it was given."""

from __future__ import annotations

import json
import logging
from collections.abc import Sequence
from typing import Any

from calculation.read_question import Known, names_from_reply
from calculation.sentence import figure_name
from ledger.concepts import name_key
from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block

logger = logging.getLogger(__name__)
_MOST_NAMES = 150

_SYSTEM = f"""You match words of a Persian question to names from a fixed list. {UNTRUSTED_NOTICE}
Reply with JSON only: {{"concepts": [{{"words": "...", "name": "..."}}], "entities": [...], "parts": [...]}}.
"words" is copied from the question, letter by letter. "name" is copied from the list, letter by letter.
Give a pair only when both mean the same thing. When you are not sure, leave the pair out. Never add a year or a number."""


async def ask_for_names(
    question: str, known: Known, unread: Sequence[str], *, rag_config: dict[str, Any], air_gapped: bool
) -> dict[str, dict[str, str]]:
    """Return {} when no model answers; the person is then asked which figure is meant."""
    listed = {
        "concepts": _near(known.concepts.values(), unread),
        "entities": _near(known.companies.values(), unread),
        "parts": _near(known.parts.values(), unread),
    }
    labels = {key: figure_name(key) for key in listed["concepts"]}
    names = {**listed, "concepts": [{"name": key, "means": labels[key]} for key in listed["concepts"]]}
    prompt = (
        f"{wrap_untrusted_block('untrusted_query', question)}\n"
        f"{wrap_untrusted_block('document', json.dumps(names, ensure_ascii=False))}"
    )
    try:
        reply = parse_json_object_lenient(
            await generate_text(
                prompt=prompt,
                system_instruction=_SYSTEM,
                rag_config=rag_config,
                air_gapped=air_gapped,
                expect_json=True,
                temperature=0.0,
                max_tokens=600,
                utility=True,
            )
        )
    except Exception as exc:
        logger.info("No model matched the words of a calculation question: %s", exc)
        return {}
    return names_from_reply(reply or {}, question, known)


def _near(names: Any, unread: Sequence[str]) -> list[str]:
    """All names when they are few; otherwise first those that share a word with the question."""
    distinct = sorted(set(names))
    if len(distinct) <= _MOST_NAMES:
        return distinct
    words = set(unread)
    return sorted(distinct, key=lambda name: -len(words & set(name_key(name).split())))[:_MOST_NAMES]
