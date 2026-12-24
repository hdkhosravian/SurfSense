"""Ask a model where a document states its number, parties, dates and amount. Code reads the values from those words."""

from __future__ import annotations

import logging
import re
from typing import Any

from document_register.fields_from_quotes import KINDS, Fields, fields_from_quotes
from rag_core.llm_client import LlmClientError, generate_text, parse_json_object_lenient
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block
from rag_core.zero_norm import to_jalali

logger = logging.getLogger(__name__)

# The number, the parties and the dates stand at the start of a contract; signatures and dates also at its end.
_HEAD, _TAIL = 14_000, 3_000

INSTRUCTION = f"""You fill the register entry of one document. Reply with one JSON object:
{{"kind": "{'" | "'.join(KINDS)}",
 "number": {{"quote": "...", "value": "..."}},
 "parties": [{{"quote": "...", "value": "..."}}],
 "signed_on": {{"quote": "..."}}, "starts_on": {{"quote": "..."}}, "ends_on": {{"quote": "..."}},
 "amount": {{"quote": "..."}}}}

- "quote" is copied from the document word for word, 12 to 200 characters. Do not correct, translate or shorten it.
- "number" is the document's own number, not the number of another document that it mentions.
- "value" of a party is its name exactly as it stands inside the quote.
- Each date quote holds that one date only. The amount quote holds the total amount of the contract only, with its currency.
- For a law or a regulation, "signed_on" is the day of approval and "starts_on" is the day from which it applies.
- Leave a field out when the document does not state it. Never work a date or an amount out yourself.
{UNTRUSTED_NOTICE}"""


_LEGAL = re.compile(
    r"قرارداد|موافقت ?نامه|توافق ?نامه|الحاقیه|اصلاحیه|متمم|قانون|آیین ?نامه|بخش ?نامه|دستورالعمل|دادنامه|رأی|رای"
)


def may_be_legal(title: str, text: str) -> bool:
    """A cheap look, so that no model reads the thousands of other files."""
    return bool(_LEGAL.search(f"{title}\n{text[:1500]}".replace("\u200c", " ").replace("ي", "ی").replace("ك", "ک")))


def one_line(fields: Fields | None) -> str:
    """Contracts share most of their words. This line in front of every passage keeps one from passing for another."""
    if fields is None:
        return ""
    day = fields.signed_on or fields.starts_on
    return " | ".join(
        filter(
            None,
            [
                f"شماره {fields.number}" if fields.number else "",
                f"طرفین: {'، '.join(fields.parties)}" if fields.parties else "",
                "تاریخ {}/{:02d}/{:02d}".format(*to_jalali(day)) if day else "",
            ],
        )
    )


async def read_contract(*, title: str, text: str, rag_config: dict[str, Any], air_gapped: bool) -> Fields | None:
    """None when no model answered. The register then stays empty and the answer to a question says so."""
    shown = text if len(text) <= _HEAD + _TAIL else f"{text[:_HEAD]}\n[...]\n{text[-_TAIL:]}"
    try:
        reply = await generate_text(
            prompt=f"{wrap_untrusted_block('title', title[:300])}\n{wrap_untrusted_block('document', shown)}",
            system_instruction=INSTRUCTION,
            rag_config=rag_config,
            air_gapped=air_gapped,
            expect_json=True,
            temperature=0.0,
            max_tokens=1200,
        )
        return fields_from_quotes(parse_json_object_lenient(reply), text)
    except (LlmClientError, ValueError) as exc:
        logger.warning("The register fields of a document could not be read: %s", exc)
        return None
