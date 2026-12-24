"""Ask a model one question about one part of one document."""

from __future__ import annotations

from typing import Any

from full_review.verdict import Threshold
from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block

INSTRUCTION = f"""You check one part of one document against one criterion.
Reply with one JSON object: {{"answer": "yes" | "no" | "unsure", "quotes": ["..."], "reason": "..."}}

- "yes": this part holds text that meets the criterion. Copy that text into "quotes", word for word, in its own language, 20 to 400 characters each. Do not shorten, join or correct it.
- "unsure": this part may meet the criterion, but the text is unclear, cut off or refers to another place. Copy the text into "quotes" and write the reason in one Persian sentence.
- "no": nothing in this part meets the criterion.
- Use only this part. Do not use what you know about other documents or about the law.
- When you hesitate between "no" and "unsure", answer "unsure". A person reads those.
{UNTRUSTED_NOTICE}"""

_NUMBER_NOTE = (
    'Answer "yes" when this part states the number that the criterion is about, also when that number does not meet the '
    "condition, and quote every sentence that states it. Code compares the numbers."
)


async def ask_about_part(
    *,
    criterion: str,
    threshold: Threshold | None,
    title: str,
    part_text: str,
    rag_config: dict[str, Any],
    air_gapped: bool,
) -> dict[str, Any]:
    prompt = "\n".join(
        filter(
            None,
            [
                f"Criterion (Persian): {criterion}",
                _NUMBER_NOTE if threshold else "",
                wrap_untrusted_block("title", title[:300]),
                wrap_untrusted_block("part", part_text),
            ],
        )
    )
    reply = await generate_text(
        prompt=prompt,
        system_instruction=INSTRUCTION,
        rag_config=rag_config,
        air_gapped=air_gapped,
        expect_json=True,
        temperature=0.0,
        max_tokens=1500,
    )
    return parse_json_object_lenient(reply)
