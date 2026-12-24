"""Check every number of a written answer against the passage that its own sentence cites."""

from __future__ import annotations

import re
from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass, replace
from decimal import ROUND_HALF_UP, Decimal
from typing import Literal

from rag_core.fact_math import parse_decimal_safe
from rag_core.zero_norm import to_ascii_digits

_SCALES = {"هزار": 3, "میلیون": 6, "میلیارد": 9, "تریلیون": 12, "thousand": 3, "million": 6, "billion": 9}
_DATE = r"(?:1[34]|20)\d{2}[/\-]\d{1,2}[/\-]\d{1,2}(?!\d)"
_NUMBER = re.compile(
    rf"(?<![\w.,/])(?P<date>{_DATE})"
    # A date in brackets is not a loss in brackets.
    rf"|(?<![\w/])(?!\({_DATE})"
    r"(?P<number>\(?[-−]?\d[\d,٬]*(?:[.٫/]\d+)?\)?)[ \u200c]*(?P<scale>"
    + "|".join(_SCALES)
    + r")?(?:[ \u200c]*(?P<percent>%|٪|درصد))?"
)
_MARK = re.compile(r"\[(\d{1,3})\]")
_LIST_NUMBER = re.compile(r"^[ \t]*(?:[-*>][ \t]+)?\d{1,3}[.)\-][ \t]+")
# The full stop of "2." at the start of a line ends no sentence.
_ONLY_LIST_NUMBER = re.compile(r"\s*(?:[-*>][ \t]+)?\d{1,3}\.")
_SENTENCE_END = re.compile(r"(?<=[؟!?\n])|(?<=\.)(?=\s)")
_ABOUT = re.compile(r"حدود|تقریب|نزدیک به|about|approximately")
# "نسبت به ۱۴۰۲ به ۱۵۰۰ رسید" names a year that the amount does not belong to.
_COMPARES = re.compile(r"نسبت به|مقایسه|قبل|پیش|compared|versus|than")
_YEAR = re.compile(r"(?:1[34]|20)\d{2}")

# An amount without its sign, and whether it is a percentage, with the years for which a table states it.
Stated = Mapping[tuple[Decimal, bool], Collection[int]]
State = Literal["in_source", "calculated", "in_question", "unsupported", "wrong_period"]


@dataclass(frozen=True, slots=True)
class CheckedNumber:
    text: str
    state: State
    passage: int | None = None
    # The position of its sentence in the answer, as `_sentences` counts.
    sentence: int = 0


@dataclass(frozen=True, slots=True)
class _Number:
    text: str
    value: Decimal | str
    percent: bool
    step: Decimal


def _numbers(text: str) -> list[_Number]:
    found = []
    for match in _NUMBER.finditer(to_ascii_digits(text)):
        if match["date"]:
            found.append(
                _Number(
                    match["date"], "/".join(p.zfill(2) for p in re.split(r"[/\-]", match["date"])), False, Decimal(0)
                )
            )
            continue
        digits = match["number"].replace("/", ".") if match["percent"] else match["number"]
        if digits.startswith("(") != digits.endswith(")"):
            digits = digits.strip("()")
        value = parse_decimal_safe(digits)
        if value is None:
            continue
        power = _SCALES.get(match["scale"] or "", 0)
        step = Decimal(1).scaleb(power + min(0, value.as_tuple().exponent))
        found.append(_Number(match[0].strip(), value.scaleb(power), bool(match["percent"]), step))
    return found


def amounts_in(text: str) -> set[Decimal]:
    """Every amount and percentage of a text in full and without its sign: "۱۲ میلیون" is 12000000."""
    return {abs(n.value) for n in _numbers(text) if isinstance(n.value, Decimal)}


def _same(claim: _Number, source: _Number, *, about: bool) -> bool:
    if isinstance(claim.value, str) or isinstance(source.value, str):
        return claim.value == source.value
    if claim.percent != source.percent:
        return False
    # The document shows a loss in brackets and the answer calls it a loss, so the sign is left to the reader.
    a, b = abs(claim.value), abs(source.value)
    return a == b or (
        about and claim.step > 0 and (b / claim.step).quantize(Decimal(1), ROUND_HALF_UP) * claim.step == a
    )


def check_numbers(
    answer: str,
    *,
    passages: Sequence[str],
    question: str = "",
    calculated: Collection[Decimal] = (),
    beside: Sequence[str] = (),
    ledger: Mapping[int, Stated] | None = None,
) -> list[CheckedNumber]:
    """Return the state of each number.

    `ledger` gives, for a passage, the amounts in the tables of its document. There the header of a column
    has given each number its scale. `beside` holds what code wrote from the register or copied from a document.

    No sum, difference or percentage of source numbers is accepted here: a calculation comes from the
    calculation engine, or the number is unsupported.
    """
    asked = _numbers(question)
    held = [_numbers(passage) for passage in passages]
    noted = [n for text in beside for n in _numbers(text)]
    results: list[CheckedNumber] = []
    for index, (sentence, paragraph) in enumerate(_sentences(answer)):
        plain = _LIST_NUMBER.sub("", to_ascii_digits(sentence))
        marks = [int(n) for n in _MARK.findall(plain)] or [int(n) for n in _MARK.findall(to_ascii_digits(paragraph))]
        cited = [n for n in dict.fromkeys(marks) if 1 <= n <= len(passages)]
        about = bool(_ABOUT.search(plain))
        claims = _numbers(_MARK.sub(" ", plain))
        years = set() if _COMPARES.search(plain) else {int(c.text) for c in claims if _YEAR.fullmatch(c.text)}
        for claim in claims:
            judged = _judge(claim, cited, held, noted, asked, calculated, ledger or {}, years, about)
            results.append(replace(judged, sentence=index))
    return results


def _sentences(answer: str) -> list[tuple[str, str]]:
    """Each sentence or table row with the paragraph that it stands in. Together they are the whole answer."""
    parts: list[tuple[str, str]] = []
    for paragraph in re.split(r"(?<=\n\n)", answer):
        number = ""
        for part in filter(None, _SENTENCE_END.split(paragraph)):
            if _ONLY_LIST_NUMBER.fullmatch(to_ascii_digits(part)):
                number += part
                continue
            parts.append((number + part, paragraph))
            number = ""
        if number:
            parts.append((number, paragraph))
    return parts


def without_unsupported(answer: str, results: Sequence[CheckedNumber]) -> str:
    """The answer without the sentences whose numbers no source supports."""
    bad = {r.sentence for r in results if r.state in ("unsupported", "wrong_period")}
    kept = "".join("\n" * (part.endswith("\n")) if i in bad else part for i, (part, _) in enumerate(_sentences(answer)))
    return re.sub(r"\n{3,}", "\n\n", kept).strip()


def _judge(claim, cited, held, noted, asked, calculated, ledger, years, about) -> CheckedNumber:
    if not isinstance(claim.value, str) and any(
        abs(claim.value) == abs(v)
        or (claim.step < 1 or about)
        and (abs(v) / claim.step).quantize(Decimal(1), ROUND_HALF_UP) * claim.step == abs(claim.value)
        for v in calculated
    ):
        return CheckedNumber(claim.text, "calculated")
    for n in cited:
        stated = None if isinstance(claim.value, str) else ledger.get(n, {}).get((abs(claim.value), claim.percent))
        if stated is not None or any(_same(claim, source, about=about) for source in held[n - 1]):
            if stated and len(years) == 1 and not years & set(stated):
                return CheckedNumber(claim.text, "wrong_period", n)
            return CheckedNumber(claim.text, "in_source", n)
    if any(_same(claim, source, about=False) for source in noted):
        return CheckedNumber(claim.text, "in_source")
    if any(_same(claim, source, about=False) for source in asked):
        return CheckedNumber(claim.text, "in_question")
    return CheckedNumber(claim.text, "unsupported")


def unsupported(results: Sequence[CheckedNumber]) -> list[str]:
    return list(dict.fromkeys(r.text for r in results if r.state in ("unsupported", "wrong_period")))
