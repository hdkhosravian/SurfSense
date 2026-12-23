from __future__ import annotations

from datetime import UTC, datetime

from db.schema import ResearchThreadRow
from research.threads import documents_named, serialize_thread, with_exchange

Q = {"role": "user", "content": "سقف مسئولیت چیست؟", "id": "q1"}


def test_a_retry_takes_the_place_of_the_last_exchange() -> None:
    first = with_exchange([], Q, {"role": "assistant", "content": "یک"}, replace_last=False)
    retried = with_exchange(first, {**Q, "id": "q2"}, {"role": "assistant", "content": "دو"}, replace_last=True)
    assert [m["content"] for m in retried] == [Q["content"], "دو"]
    assert retried[0]["id"] == "q1"
    # A failed first try saved nothing, so there is nothing to replace.
    assert len(with_exchange([], Q, {"role": "assistant", "content": "دو"}, replace_last=True)) == 2


def test_old_messages_get_the_fields_that_the_interface_needs() -> None:
    thread = ResearchThreadRow(
        id="thr_1",
        workspace_id="ws_1",
        title="قدیمی",
        messages=[
            {"role": "user", "content": "پرسش"},
            {
                "role": "assistant",
                "content": "پاسخ",
                "citations": [{"documentId": "d1", "headingPath": "ماده ۳", "score": 0.61, "lexicalScore": 1.0}],
                "numericAudit": {"passed": True, "checkedNumbers": []},
            },
        ],
        updated_at=datetime(2026, 1, 1, tzinfo=UTC),
    )
    question, answer = serialize_thread(thread)["messages"]
    assert question["id"] != answer["id"] and question["createdAt"].startswith("2026-01-01T")
    assert answer["citations"][0]["score"] == 61 and answer["citations"][0]["lexicalScore"] == 100
    assert answer["citations"][0]["section"] == "ماده ۳"
    assert "numericAudit" not in answer


def test_a_refusal_still_names_the_documents_that_the_question_mentions() -> None:
    # Row security hides a conversation from a member who cannot open every named document.
    refusal = {"content": "پاسخی در منابع نیست.", "sourceDocumentIds": []}
    assert documents_named({"mentionedDocIds": ["doc_closed"]}, refusal) == {"doc_closed"}
    assert documents_named({}, {"sourceDocumentIds": ["doc_a"]}) == {"doc_a"}
