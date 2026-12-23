"""Turn the stored output of a model into the shape that the interface draws.

The payload is stored as the model wrote it, so older rows go through the same mapping.
"""

from __future__ import annotations

from typing import Any

VIEW_KEYS = {
    "mindmap": "mindmap",
    "podcast": "podcast",
    "summary": "brief",
    "quiz": "quiz",
    "slides": "slides",
    "flashcards": "flashcards",
    "webpage": "webpage",
    "infographic": "infographic",
    "document": "documentOutput",
}
_CHARACTERS_PER_SECOND = 14


def _text(value: Any) -> str:
    return str(value).strip() if isinstance(value, (str, int, float)) else ""


def _items(value: Any) -> list[dict[str, Any]]:
    return [item for item in value if isinstance(item, dict)] if isinstance(value, list) else []


def _texts(value: Any) -> list[str]:
    return [text for item in value if (text := _text(item))] if isinstance(value, list) else []


def _first(item: dict[str, Any], *keys: str) -> str:
    return next((text for key in keys if (text := _text(item.get(key)))), "")


def _sections(value: Any) -> list[dict[str, str]]:
    sections = [{"heading": _first(s, "heading", "title"), "body": _first(s, "body", "content", "text")} for s in _items(value)]
    return [s for s in sections if s["heading"] or s["body"]]


def _clock(seconds: int) -> str:
    return f"{seconds // 60:02d}:{seconds % 60:02d}"


def _mindmap(payload: dict[str, Any], title: str) -> dict[str, Any] | None:
    branches = [
        {
            "id": f"branch_{n}",
            "label": label,
            "detail": _first(branch, "summary", "detail"),
            "children": _texts(branch.get("children")) or [_first(c, "label", "title") for c in _items(branch.get("children"))],
        }
        for n, branch in enumerate(_items(payload.get("branches")))
        if (label := _first(branch, "label", "title"))
    ]
    return {"root": _text(payload.get("root")) or title, "branches": branches} if branches else None


def _podcast(payload: dict[str, Any], title: str) -> dict[str, Any] | None:
    lines: list[dict[str, str]] = []
    seconds = 0
    for line in _items(payload.get("dialogue")) or _items(payload.get("lines")):
        spoken = _first(line, "text")
        if not spoken:
            continue
        lines.append(
            {"id": f"line_{len(lines)}", "speaker": _first(line, "speaker") or "گوینده", "timestamp": _clock(seconds), "text": spoken}
        )
        seconds += max(1, len(spoken) // _CHARACTERS_PER_SECOND)
    return {"duration": _clock(seconds), "lines": lines} if lines else None


def _brief(payload: dict[str, Any], title: str) -> dict[str, Any] | None:
    sections = [{"heading": "چکیده", "body": body}] if (body := _text(payload.get("summary"))) else []
    for key, heading in (("keyFindings", "یافته‌های کلیدی"), ("risks", "ریسک‌ها"), ("recommendations", "پیشنهادها")):
        if points := _texts(payload.get(key)):
            sections.append({"heading": heading, "body": "\n".join(f"• {point}" for point in points)})
    sections += _sections(payload.get("sections"))
    return {"sections": sections} if sections else None


def _quiz(payload: dict[str, Any], title: str) -> list[dict[str, Any]] | None:
    questions = []
    for item in _items(payload.get("questions")):
        options = _texts(item.get("options"))
        try:
            correct = int(item.get("correctIndex"))
        except (TypeError, ValueError):
            continue
        if not _text(item.get("question")) or len(options) < 2 or not 0 <= correct < len(options):
            continue
        questions.append(
            {
                "id": f"question_{len(questions)}",
                "question": _text(item["question"]),
                "options": options,
                "correctIndex": correct,
                "explanation": _first(item, "explanation"),
                "sourceTitle": _first(item, "sourceTitle"),
            }
        )
    return questions or None


def _slides(payload: dict[str, Any], title: str) -> list[dict[str, Any]] | None:
    slides = [
        {
            "id": f"slide_{n}",
            "title": _first(slide, "title"),
            "subtitle": _first(slide, "subtitle"),
            "bullets": _texts(slide.get("bullets")),
            "takeaway": _first(slide, "takeaway", "speakerNotes"),
        }
        for n, slide in enumerate(_items(payload.get("slides")))
        if _first(slide, "title") or _texts(slide.get("bullets"))
    ]
    return slides or None


def _flashcards(payload: dict[str, Any], title: str) -> list[dict[str, str]] | None:
    cards = [
        {"id": f"card_{n}", "front": front, "back": back, "sourceTitle": _first(card, "sourceTitle")}
        for n, card in enumerate(_items(payload.get("cards")))
        if (front := _first(card, "front")) and (back := _first(card, "back"))
    ]
    return cards or None


def _webpage(payload: dict[str, Any], title: str) -> dict[str, Any] | None:
    sections = _sections(payload.get("sections"))
    if not sections:
        return None
    kpis = [{"label": _first(k, "label"), "value": value} for k in _items(payload.get("kpis")) if (value := _first(k, "value"))]
    return {"htmlTitle": _text(payload.get("headline")) or title, "tagline": _first(payload, "subtitle"), "kpis": kpis, "sections": sections}


def _infographic(payload: dict[str, Any], title: str) -> dict[str, Any] | None:
    points = [
        {"metric": value, "title": _first(k, "label"), "detail": _first(k, "note")}
        for k in _items(payload.get("kpis"))
        if (value := _first(k, "value"))
    ]
    columns = _texts(payload.get("columns"))[1:]
    for row in _items(payload.get("rows")):
        values = _texts(row.get("values"))
        if not values:
            continue
        named = [f"{columns[n]}: {value}" if n < len(columns) and len(values) > 1 else value for n, value in enumerate(values)]
        points.append({"metric": _first(row, "criterion"), "title": named[0], "detail": "؛ ".join(named[1:])})
    if not points:
        return None
    return {"headline": _text(payload.get("headline")) or title, "subtitle": _first(payload, "subtitle"), "points": points}


def _document(payload: dict[str, Any], title: str) -> dict[str, Any] | None:
    sections = [{"heading": "مرور کلی", "body": overview}] if (overview := _text(payload.get("overview"))) else []
    sections += _sections(payload.get("sections"))
    concepts = [
        f"• {term}: {_first(c, 'explanation')}" for c in _items(payload.get("concepts")) if (term := _first(c, "term"))
    ]
    if concepts:
        sections.append({"heading": "مفاهیم", "body": "\n".join(concepts)})
    if questions := _texts(payload.get("reviewQuestions")):
        sections.append({"heading": "پرسش‌های مرور", "body": "\n".join(f"• {q}" for q in questions)})
    if not sections:
        return None
    return {
        "fileFormat": "docx",
        "fileName": f"{title}.docx",
        "version": "نسخه ۱",
        "outline": [s["heading"] for s in sections if s["heading"]],
        "previewText": "\n\n".join("\n".join(filter(None, (s["heading"], s["body"]))) for s in sections),
    }


_VIEWS = {
    "mindmap": _mindmap,
    "podcast": _podcast,
    "summary": _brief,
    "quiz": _quiz,
    "slides": _slides,
    "flashcards": _flashcards,
    "webpage": _webpage,
    "infographic": _infographic,
    "document": _document,
}


def artifact_view(kind: str, payload: Any, *, title: str) -> Any | None:
    """Return None when the payload holds nothing that can be shown."""
    return _VIEWS[kind](payload if isinstance(payload, dict) else {}, title)
