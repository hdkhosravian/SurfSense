"""Find the periods that a question names. Only the question's own words and today's date count; a model never supplies a year."""

from __future__ import annotations

import re
from datetime import date

from calculation.request import PeriodRef
from ledger.periods import LABEL, SAID, YEAR, parse_label, plain_dates
from rag_core.amounts_in_words import NUMBER, value_of
from rag_core.zero_norm import to_jalali

# Words that name a year only together with another one: the year of the question, or today's.
_THIS_YEAR = re.compile(r"(?<!\w)(?:امسال|(?:سال جاری|همین سال))(?!\w)")
_YEAR_BEFORE = re.compile(r"(?<!\w)(?:پارسال|سال (?:گذشته|قبل|پیش))(?!\w)")
_LAST_YEARS = re.compile(rf"({NUMBER}) سال (?:گذشته|اخیر)(?!\w)")
_SAID = f"(?:{SAID}|سال های )?"
_RANGE = re.compile(rf"(?<!\w)(?:(?:از|بین) {_SAID}({YEAR}) (?:تا|و)|{_SAID}({YEAR}) تا) {_SAID}({YEAR})(?!\w)")


def _with_years(plain: str, today: date) -> str:
    """Write «امسال» and «سه سال گذشته» as years. The answer shows them, so a wrong reading is seen."""
    this_year = to_jalali(today)[0]
    stated = set(re.findall(rf"(?<!\w){YEAR}(?!\w)", plain))
    if len(stated) > 1:
        # Nobody can tell which of them «سال قبل» belongs to.
        return plain
    before = int(stated.pop()) - 1 if stated else this_year - 1

    def last_years(match: re.Match[str]) -> str:
        count = value_of(match[1])
        whole = count is not None and count == int(count) and 1 <= count <= 59
        return f"از {this_year - int(count)} تا {this_year - 1}" if whole else match[0]

    plain = _LAST_YEARS.sub(last_years, plain)
    return _YEAR_BEFORE.sub(f"سال {before}", _THIS_YEAR.sub(f"سال {this_year}", plain))


def periods_in(question: str, *, year_end_month: int = 12, today: date | None = None) -> tuple[list[PeriodRef], str]:
    """Return the periods in order of time, and the question without the words that named them."""
    plain = plain_dates(question)
    if today is not None:
        plain = _with_years(plain, today)
    labels: list[str] = []

    def years(match: re.Match[str]) -> str:
        first, last = sorted((int(match[1] or match[2]), int(match[3])))
        # "بین 1400 و 1403" about a change means its two ends; the caller keeps the first and the last.
        labels.extend(str(y) for y in range(first, min(last, first + 59) + 1))
        return " "

    def one(match: re.Match[str]) -> str:
        labels.append(match[0])
        return " "

    rest = LABEL.sub(one, _RANGE.sub(years, plain))
    found: dict[tuple, PeriodRef] = {}
    for label in labels:
        period = parse_label(label, year_end_month=year_end_month)
        if period is None:
            return [], plain
        found[period.start, period.end] = PeriodRef(start=period.start, end=period.end)
    return sorted(found.values(), key=lambda p: (p.end, p.start or p.end)), " ".join(rest.split())
