"""Checks on a written answer that need no model: which passage a statement rests on, and where a number came from.

A strong model seldom needs them. A small one cites clause numbers as passage numbers and lifts an amount from a
passage about something else; both were seen in tests.
"""

from __future__ import annotations

import re
from collections.abc import Iterable
from decimal import Decimal

from rag_core.fact_math import extract_numbers, format_decimal_plain
from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm

_MARKS = re.compile(r"(?:[ \t]*\[\d{1,3}\])+")
# A statement rests on a passage that holds at least half of its words.
_RESTS_ON = 0.5
# Without marks, a paragraph gets one only when the passage holds most of it.
_CLEARLY_FROM = 0.6
# A passage this close in meaning to the question is about the question, whatever its words.
_SAME_SUBJECT = 0.3
# The words of a passage's own label. Every passage holds them, so they say nothing about its subject.
_LABEL_WORDS = frozenset(tokenize_zero_norm("سند بخش صفحه اصلاح‌شده با متن پیش و پس از این قطعه"))
_GAPS = re.compile(r"[\s\u200c]+")


def _bags(passages: list[str]) -> list[set[str]]:
    return [set(tokenize_zero_norm(passage)) - _LABEL_WORDS for passage in passages]


def _support(statement: str, bags: list[set[str]]) -> list[float]:
    """For each passage, the share of the statement's words that it holds. Empty for a statement of one word."""
    words = expand_query_variants(statement)
    if len(words) < 2:
        return []
    return [sum(any(form in bag for form in forms) for forms in words) / len(words) for bag in bags]


def repair_citations(answer: str, passages: list[str]) -> str:
    """Point each citation at the passage that holds the statement, when the cited one clearly does not.

    A mark is changed only if another passage holds the statement at least twice as well; an answer in the
    model's own words, which no passage holds, keeps its marks. An answer without any mark gets one for each
    paragraph that a passage clearly holds.
    """
    if not passages:
        return answer
    bags = _bags(passages)
    if not _MARKS.search(answer):
        paragraphs = []
        for paragraph in answer.split("\n\n"):
            # A mark after a quote, a table row or a code fence would break it.
            plain = not paragraph.lstrip().startswith(">") and not paragraph.rstrip().endswith(("|", "```"))
            scores = _support(paragraph, bags) if plain else []
            best = max(range(len(scores)), key=scores.__getitem__) if scores else 0
            paragraphs.append(f"{paragraph.rstrip()} [{best + 1}]" if scores and scores[best] >= _CLEARLY_FROM else paragraph)
        return "\n\n".join(paragraphs)

    parts: list[str] = []
    last = 0
    for marks in _MARKS.finditer(answer):
        statement = answer[last : marks.start()]
        cited = list(dict.fromkeys(int(n) for n in re.findall(r"\d+", marks.group())))
        scores = _support(statement, bags)
        best = max(range(len(scores)), key=scores.__getitem__) if scores else 0
        if scores and scores[best] >= _RESTS_ON:
            cited = [n for n in cited if n <= len(scores) and scores[n - 1] >= scores[best] / 2] or [best + 1]
        space = marks.group()[: len(marks.group()) - len(marks.group().lstrip())]
        parts.append(statement + space + "".join(f"[{n}]" for n in cited))
        last = marks.end()
    return "".join(parts) + answer[last:]


def numbers_about_something_else(
    *, question: str, answer: str, passages: list[str], semantic_scores: list[float], known: Iterable[Decimal] = ()
) -> tuple[list[str], list[str], bool]:
    """Return the amounts that the answer took from a passage about another subject, and the words that show it.

    The third value is true when the answer has no other amount of its own, so it rests on the misplaced ones.

    The question's distinctive words are those that only some passages hold. An amount is misplaced when every
    passage that holds it lacks all of those words and is not close to the question in meaning: "the salary of the
    managing director" answered with the operating profit. Numbers of the question itself and results of
    calculations are not judged, and a number that no passage holds is left to the number check.

    A word also counts as held when the passage writes it in two parts: «مدیر عامل» for «مدیرعامل».
    """
    bags = _bags(passages)
    joined = [_GAPS.sub("", passage) for passage in passages]

    def holds(i: int, forms: tuple[str, ...] | list[str]) -> bool:
        return any(form in bags[i] or (len(form) > 3 and form in joined[i]) for form in forms)

    words = [forms for forms in expand_query_variants(question) if not forms[0][:1].isdigit()]
    distinctive = [forms for forms in words if 1 <= sum(holds(i, forms) for i in range(len(bags))) <= max(1, len(bags) // 2)]
    if not distinctive:
        return [], [], False
    given = {reading for readings in extract_numbers(question) for reading in readings} | set(known)
    held = [{reading for readings in extract_numbers(passage) for reading in readings} for passage in passages]
    misplaced: list[str] = []
    judged = 0
    for readings in extract_numbers(answer):
        if any(reading in given for reading in readings):
            continue
        judged += 1
        holders = [i for i, numbers in enumerate(held) if any(reading in numbers for reading in readings)]
        on_subject = any(
            semantic_scores[i] >= _SAME_SUBJECT or any(holds(i, forms) for forms in distinctive) for i in holders
        )
        if holders and not on_subject:
            misplaced.append(format_decimal_plain(readings[-1]))
    return list(dict.fromkeys(misplaced)), [forms[0] for forms in distinctive], bool(misplaced) and len(misplaced) == judged
