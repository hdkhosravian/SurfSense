from __future__ import annotations

import asyncio
import json

import pytest

from redline import document_review
from redline.document_review import MAX_PARTS, PART_CHARS, keyword_findings, review_document, split_document


def _review(monkeypatch: pytest.MonkeyPatch, text: str, reply) -> document_review.Review:
    async def fake(prompt: str, **_: object) -> str:
        return reply(prompt)

    monkeypatch.setattr(document_review, "generate_text", fake)
    return asyncio.run(
        review_document(text, instructions="i", system_instruction="s", rag_config={}, air_gapped=True)
    )


def test_a_clean_contract_is_a_success_without_findings(monkeypatch: pytest.MonkeyPatch) -> None:
    review = _review(monkeypatch, "ماده ۱\n\nطرفین متعهدند.", lambda _: '{"clauses": []}')
    assert (review.clauses, review.answered, review.failed) == ([], True, False)


@pytest.mark.parametrize("reply", ["{}", "متن آزاد", '{"clauses": "هیچ"}'])
def test_a_reply_without_a_clause_list_is_a_failure(monkeypatch: pytest.MonkeyPatch, reply: str) -> None:
    assert not _review(monkeypatch, "ماده ۱", lambda _: reply).answered


def test_every_part_of_a_long_document_is_reviewed(monkeypatch: pytest.MonkeyPatch) -> None:
    text = "\n\n".join(f"ماده {n}. " + "الف" * 3000 for n in range(12)) + "\n\nبند پایانی"

    def reply(prompt: str) -> str:
        found = [{"heading": "پایان", "originalText": "بند پایانی"}] if "بند پایانی" in prompt else []
        return json.dumps({"clauses": found}, ensure_ascii=False)

    review = _review(monkeypatch, text, reply)
    assert [c["heading"] for c in review.clauses] == ["پایان"] and not review.failed


def test_a_failed_part_and_text_over_the_limit_are_reported(monkeypatch: pytest.MonkeyPatch) -> None:
    text = "سالم" + "\n\n" + "ا" * PART_CHARS
    review = _review(monkeypatch, text, lambda p: '{"clauses": []}' if "سالم" in p else "{}")
    assert review.answered and review.failed
    parts, left_out = split_document("ب" * (PART_CHARS * MAX_PARTS + 7))
    assert len(parts) == MAX_PARTS and left_out == 7


def test_keyword_findings_do_not_claim_a_high_risk() -> None:
    findings = keyword_findings("عنوان\n\nدر صورت فسخ، خسارت پرداخت می‌شود.", ("فسخ",))
    assert [f["riskLevel"] for f in findings] == ["medium"] and "فسخ" in findings[0]["comment"]
