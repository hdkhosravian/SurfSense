"""The rows of a review as a CSV file that Excel opens in Persian."""

from __future__ import annotations

import csv
import io
from collections.abc import Iterable, Mapping
from typing import Any

STATE_LABEL = {
    "found": "پیدا شد",
    "uncertain": "نیازمند نظر شما",
    "not_found": "موردی ندارد",
    "failed": "خوانده نشد",
    "unreadable": "متن خواندنی ندارد",
    "pending": "در نوبت",
}
DECISION_LABEL = {"relevant": "تأیید شد", "not_relevant": "رد شد", "": ""}


def _safe(text: str) -> str:
    """A cell that starts with one of these characters would run as a formula."""
    return "'" + text if text[:1] in ("=", "+", "-", "@", "\t", "\r") else text


def as_csv(items: Iterable[Mapping[str, Any]]) -> bytes:
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["سند", "نتیجه", "نظر شما", "متن سند", "توضیح"])
    for item in items:
        quotes = "\n".join(q["text"] for q in item["quotes"])
        row = [item["title"], STATE_LABEL[item["state"]], DECISION_LABEL[item["decision"]], quotes, item["note"]]
        writer.writerow([_safe(value) for value in row])
    # Without the mark at the start, Excel reads Persian letters as another encoding.
    return out.getvalue().encode("utf-8-sig")
