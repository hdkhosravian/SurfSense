"""Read the verdict that the model states. Words elsewhere in the answer or in a quote never decide it."""

from __future__ import annotations

import re

NEEDS_REVIEW = "نیاز به بررسی"
_VERDICT_RE = re.compile(r"^[\s*#>_]*(?:پاسخ[\s*_]*[::][\s*_]*)?(بله|خیر|بخشی|نیاز به بررسی)(?![\w\u200c])[\s*_.،,؛:]*")


def read_verdict(answer: str) -> tuple[str, str]:
    """Return the verdict and the explanation that follows it."""
    match = _VERDICT_RE.match(answer)
    if match is None:
        return NEEDS_REVIEW, answer
    return match.group(1), answer[match.end() :].strip()
