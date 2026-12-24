"""Read the condition on the amount: «بیش از ۲٫۵ میلیارد تومان», «بین ۵ تا ۱۰ میلیارد ریال», «از ۵ میلیارد ریال به بالا»."""

from __future__ import annotations

import operator
import re
from collections.abc import Sequence
from decimal import Decimal

from calculation.request import Limit
from ledger.periods import YEAR
from rag_core.amounts_in_words import CURRENCIES, NUMBER, plain, value_of

_UNIT = rf"(?:\s*(?:({'|'.join(CURRENCIES)})(?!\w)|(درصد(?!\w)|%|٪)))?"
# «بالای یک سال» is a condition on time and not on the amount.
_AMOUNT = rf"({NUMBER}){_UNIT}(?!\s*(?:سال|ماه|روز|هفته|فصل)(?!\w))"
_BETWEEN = re.compile(rf"(?<!\w)(?:بین|از)\s+{_AMOUNT}\s+(?:تا|و)\s+{_AMOUNT}")
_AFTER_WORDS = (
    (">", re.compile(rf"(?<!\w)(?:بالای|بالاتر از|بیش از|بیشتر از|بزرگ ?تر از)\s+{_AMOUNT}")),
    (">=", re.compile(rf"(?<!\w)(?:حداقل|دست کم)\s+{_AMOUNT}")),
    ("<", re.compile(rf"(?<!\w)(?:زیر|کمتر از|کوچک ?تر از|پایین ?تر از)\s+{_AMOUNT}")),
    ("<=", re.compile(rf"(?<!\w)(?:حداکثر|تا سقف)\s+{_AMOUNT}")),
)
_BEFORE_WORDS = (
    (">=", re.compile(rf"(?:(?<!\w)از\s+)?{_AMOUNT}\s+(?:به بالا|و بیشتر|یا بیشتر|و بالاتر)(?!\w)")),
    ("<=", re.compile(rf"{_AMOUNT}\s+(?:به پایین|و کمتر|یا کمتر)(?!\w)")),
)
_SIGN = ((">", re.compile(r"(?<!\w)مثبت(?!\w)")), ("<", re.compile(r"(?<!\w)منفی(?!\w)")))
_SCALE_WORDS = re.compile(r"(?:\s*(?:هزار|میلیون|میلیارد|تریلیون))+$")
_COMPARE = {">": operator.gt, ">=": operator.ge, "<": operator.lt, "<=": operator.le}


def limits_in(question: str) -> tuple[list[Limit], str]:
    """The conditions, and the question without their words. Words that give no clear amount stay in the question."""
    text, limits = plain(question), []
    if (match := _BETWEEN.search(text)) and (match[5] or match[6] or _SCALE_WORDS.search(match[4])):
        low, high = match[1], match[4]
        scale = _SCALE_WORDS.search(high)
        first, last = value_of(low), value_of(high[: scale.start()] if scale else high)
        # «بین ۵ تا ۱۰ میلیارد» means five milliard; «بین ۵۰۰٬۰۰۰ تا ۱ میلیون» does not mean 500,000 million.
        if scale and not match[2] and not _SCALE_WORDS.search(low) and None not in (first, last) and first < last:
            low += scale[0]
        ends = [_limit(">=", low, match[2] or match[5], match[3] or match[6]), _limit("<=", high, match[5], match[6])]
        if None not in ends:
            limits, text = ends, text.replace(match[0], " ")
    for compare, pattern in (*_AFTER_WORDS, *_BEFORE_WORDS):
        if (match := pattern.search(text)) and (limit := _limit(compare, *match.groups())):
            limits.append(limit)
            text = text.replace(match[0], " ")
    for compare, pattern in _SIGN:
        if pattern.search(text):
            # Zero is the same in every currency.
            limits.append(Limit(compare=compare, value=Decimal(0), unit=""))
            text = pattern.sub(" ", text)
    return limits, text


def _limit(compare: str, number: str, currency: str | None, percent: str | None) -> Limit | None:
    value = value_of(number)
    if value is None:
        return None
    unit = CURRENCIES[currency] if currency else "%" if percent else ""
    if not unit and re.fullmatch(YEAR, number.strip()):
        # «بیشتر از ۱۴۰۲» compares with a year.
        return None
    # One toman is ten rials.
    return Limit(compare=compare, value=value * 10 if unit == "IRT" else value, unit="IRR" if unit == "IRT" else unit)


def meets(limits: Sequence[Limit], value: Decimal, unit: str) -> bool | None:
    """None when the amount has another unit than the condition, so that nobody can compare them."""
    if any(limit.unit and limit.unit != unit for limit in limits):
        return None
    return all(_COMPARE[limit.compare](value, limit.value) for limit in limits)
