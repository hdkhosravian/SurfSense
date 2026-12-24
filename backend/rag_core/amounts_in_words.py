"""Read the share, the amount of money or the number of days that a text states, in digits or in Persian words."""

from __future__ import annotations

import re
from decimal import Decimal
from typing import Literal

from rag_core.fact_math import parse_decimal_safe
from rag_core.zero_norm import to_ascii_digits

Unit = Literal["percent", "rial", "day"]
_ONES = "صفر یک دو سه چهار پنج شش هفت هشت نه ده یازده دوازده سیزده چهارده پانزده شانزده هفده هجده نوزده".split()
_WORDS = {w: Decimal(i) for i, w in enumerate(_ONES)}
_WORDS |= {w: Decimal(20 + 10 * i) for i, w in enumerate("بیست سی چهل پنجاه شصت هفتاد هشتاد نود".split())}
_WORDS |= {w: Decimal(100 * (i + 1)) for i, w in enumerate("صد دویست سیصد چهارصد پانصد ششصد هفتصد هشتصد نهصد".split())}
_WORDS |= {"نیم": Decimal("0.5"), "یکصد": Decimal(100), "یکهزار": Decimal(1000)}
_SCALES = {
    "هزار": Decimal(10**3),
    "میلیون": Decimal(10**6),
    "میلیارد": Decimal(10**9),
    "تریلیون": Decimal(10**12),
}
CURRENCIES = {
    "ریال جدید": "IRN",
    "ریال": "IRR",
    "تومان": "IRT",
    "دلار": "USD",
    "یورو": "EUR",
    "پوند": "GBP",
    "درهم": "AED",
}
_DIGITS = r"\d[\d,٬]*(?:[.٫/]\d+)?"
_WORD = rf"(?:{'|'.join(sorted(_WORDS, key=len, reverse=True))})(?!\w)"
_SCALE = rf"(?:{'|'.join(_SCALES)})(?!\w)"
_MORE = rf"(?:\s+و\s+(?:{_WORD}|{_SCALE}|{_DIGITS})(?:\s*{_SCALE})*)*"
_HALF = r"(?:\s+و\s+نیم(?!\w))?"
# «بندهای ۵ و ۱۰ درصد» names two numbers, so digits are joined only after a word such as «میلیون».
NUMBER = (
    rf"(?<![\w,٬.٫/])(?:{_DIGITS}{_HALF}(?:\s*{_SCALE})+{_MORE}|{_DIGITS}{_HALF}|"
    rf"(?:{_WORD}|{_SCALE})(?:\s*{_SCALE})*{_MORE})(?![,٬.٫/]?\d)"
)
_TOKEN = re.compile(rf"{_DIGITS}|[^\W\d]+")
_MONEY = re.compile(rf"({NUMBER})\s*(?:\(\s*({NUMBER})\s*\)\s*)?({'|'.join(CURRENCIES)})(?!\w)")
_OTHER: dict[Unit, tuple[tuple[re.Pattern[str], Decimal], ...]] = {
    "percent": (
        (re.compile(rf"({NUMBER})\s*(?:درصد|%|٪)"), Decimal(1)),
        (re.compile(rf"({NUMBER})\s*(?:در هزار)(?!\w)"), Decimal("0.1")),
    ),
    "day": ((re.compile(rf"({NUMBER})\s*روز(?!\w)"), Decimal(1)),),
}


def plain(text: str) -> str:
    return " ".join(to_ascii_digits(text).replace("\u200c", " ").replace("ي", "ی").replace("ك", "ک").split())


def value_of(number: str) -> Decimal | None:
    """The value of words that `NUMBER` matched; None when they do not form one number."""
    done: list[Decimal] = []
    group: Decimal | None = None
    words = [w for w in _TOKEN.findall(number) if w != "و"]
    for i, word in enumerate(words):
        if scale := _SCALES.get(word):
            lower = []
            while done and done[-1] < scale:
                lower.append(done.pop())
            # «دو هزار و پانصد میلیارد» is one number, «پنج میلیون و دو میلیارد» is not.
            if group is not None and any(part >= 10**6 for part in lower):
                return None
            done.append((sum(lower, group or Decimal(0)) if lower or group is not None else Decimal(1)) * scale)
            group = None
            continue
        part = _WORDS[word] if word in _WORDS else parse_decimal_safe(word.replace("/", "."))
        if part is None:
            return None
        if word == "نیم" and group is None and done and i == len(words) - 1:
            # «دو میلیارد و نیم» means half a milliard more.
            part = _SCALES[words[i - 1]] / 2
        elif group is not None and part >= _room(group):
            return None
        group = (group or Decimal(0)) + part
    parts = [*done, *([group] if group is not None else [])]
    return sum(parts, Decimal(0)) if all(a > b for a, b in zip(parts, parts[1:])) else None


def _room(group: Decimal) -> int:
    """What may follow: less than 100 after hundreds, less than 10 after tens, and only «نیم» after anything else."""
    return 100 if group % 100 == 0 else 10 if group % 10 == 0 and group >= 20 else 1


def moneys_in(text: str) -> list[tuple[Decimal, str]]:
    """Every amount in full with its currency, each once, in the order of the text."""
    found = []
    for digits, words, currency in _MONEY.findall(plain(text)):
        for number in filter(None, (digits, words)):
            if (value := value_of(number)) is not None:
                found.append((value, CURRENCIES[currency]))
    return list(dict.fromkeys(found))


def values_in(quote: str, unit: Unit) -> list[Decimal]:
    """Every value with this unit, each once, in the order of the text. Toman becomes rial, per mille becomes percent."""
    if unit == "rial":
        rials = [v * 10 if currency == "IRT" else v for v, currency in moneys_in(quote) if currency in ("IRR", "IRT")]
        return list(dict.fromkeys(rials))
    found = [
        (match.start(), value * factor)
        for pattern, factor in _OTHER[unit]
        for match in pattern.finditer(plain(quote))
        if (value := value_of(match[1])) is not None
    ]
    return list(dict.fromkeys(value for _, value in sorted(found)))
