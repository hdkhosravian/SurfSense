from __future__ import annotations

import pytest

from studio.artifact_view import VIEW_KEYS, artifact_view
from studio.router import _KIND_SPECS, _fallback_payload

DOCS = [{"id": "d1", "title": "قرارداد", "snippet": "مبلغ قرارداد ۲۰ واحد است."}]


@pytest.mark.parametrize("kind", list(_KIND_SPECS))
def test_every_kind_built_from_documents_has_something_to_show(kind: str) -> None:
    assert artifact_view(kind, _fallback_payload(kind, DOCS), title="عنوان")


@pytest.mark.parametrize("kind", list(_KIND_SPECS))
@pytest.mark.parametrize("payload", [{}, {"questions": "x", "slides": [1], "cards": None, "branches": [[]], "sections": "y"}])
def test_an_answer_of_another_shape_shows_nothing_and_does_not_fail(kind: str, payload: dict) -> None:
    assert artifact_view(kind, payload, title="عنوان") is None


def test_shapes_match_the_interface() -> None:
    quiz = artifact_view(
        "quiz",
        {"questions": [{"question": "س", "options": ["الف", "ب"], "correctIndex": 7}, {"question": "ص", "options": ["الف", "ب"], "correctIndex": "1"}]},
        title="ت",
    )
    # A question whose right answer is not among the options cannot be graded.
    assert [(q["question"], q["correctIndex"]) for q in quiz] == [("ص", 1)]
    podcast = artifact_view("podcast", {"dialogue": [{"speaker": "میزبان", "text": "سلام " * 40}, {"text": "خداحافظ"}]}, title="ت")
    assert podcast["lines"][0]["timestamp"] == "00:00" and podcast["lines"][1]["timestamp"] != "00:00"
    brief = artifact_view("summary", {"summary": "متن", "risks": ["یک", "دو"], "keyFindings": []}, title="ت")
    assert brief["sections"] == [{"heading": "چکیده", "body": "متن"}, {"heading": "ریسک‌ها", "body": "• یک\n• دو"}]
    info = artifact_view("infographic", {"headline": "ه", "rows": [{"criterion": "سند", "values": ["چکیده"]}]}, title="ت")
    assert info["points"] == [{"metric": "سند", "title": "چکیده", "detail": ""}]
    assert set(VIEW_KEYS) == set(_KIND_SPECS)
