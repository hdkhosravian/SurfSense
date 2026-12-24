"""Read the period of a figure as real dates, so that a quarter is never added to a year."""

from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Literal

from ledger.concepts import name_key
from rag_core.zero_norm import is_jalali_leap_year, is_valid_jalali_date, jalali_to_iso_date, to_ascii_digits, to_jalali

MONTHS = ("فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند")
COUNTS = {
    "یک": 1,
    "دو": 2,
    "سه": 3,
    "چهار": 4,
    "پنج": 5,
    "شش": 6,
    "هفت": 7,
    "هشت": 8,
    "نه": 9,
    "ده": 10,
    "یازده": 11,
    "دوازده": 12,
}
ORDINALS = {"اول": 1, "نخست": 1, "دوم": 2, "سوم": 3, "چهارم": 4}
SEASONS = {"بهار": 1, "تابستان": 2, "پاییز": 3, "پائیز": 3, "زمستان": 4}
_DATE = re.compile(r"(?<!\d)((?:1[34]|20)\d{2})[/\-.](\d{1,2})[/\-.](\d{1,2})(?!\d)")
_YEAR = re.compile(r"(?<!\d)((?:1[34]|20)\d{2})(?!\d)")
_SPAN = re.compile(rf"(?<!\w)(\d{{1,2}}|{'|'.join(COUNTS)}) ?ماهه(?: (اول|نخست|دوم|سوم|چهارم))?(?!\w)")
_QUARTER = re.compile(r"(?<!\w)(?:q([1-4])|(?:فصل|سه ماهه) (اول|نخست|دوم|سوم|چهارم|[1-4]))(?!\w)")
_ORDINAL = "|".join(ORDINALS)
YEAR = r"(?:1[34]|20)\d{2}"
SAID = r"(?:سال|دوره)(?: مالی)? "
_MONTH = rf"(?:{'|'.join(MONTHS)})(?: ?ماه)?"
# A part of a year in words: "شش ماهه اول", "بهار", "مهر ماه".
PART_OF_YEAR = (
    rf"(?:(?:\d{{1,2}}|{'|'.join(COUNTS)}) ?ماهه(?: (?:{_ORDINAL}))?|(?:فصل|سه ماهه|نیمه|نیم سال) (?:{_ORDINAL})"
    rf"|{'|'.join(SEASONS)}|{_MONTH}|q[1-4])"
)
# Everything that may stand before the year in the name of a period.
BEFORE_YEAR = (
    rf"(?:{SAID})?(?:{PART_OF_YEAR} )?(?:{SAID})?(?:{YEAR} (?=منتهی به ))?(?:منتهی به )?(?:(?:\d{{1,2}} )?{_MONTH} )?"
)
# A period inside a longer text that `plain_dates` has made plain, where 1402/06/31 reads "1402 06 31".
LABEL = re.compile(rf"(?<!\w){BEFORE_YEAR}{YEAR}(?: \d{{1,2}} \d{{1,2}})?(?!\w)")
_NAMED_DAY = re.compile(
    rf"(?<!\d)(\d{{1,2}})[\s\u200c]*({'|'.join(MONTHS)})(?:[\s\u200c]*ماه)?[\s\u200c]*({YEAR})(?!\d)"
)
_DAY_FIRST = re.compile(rf"(?<!\d)(\d{{1,2}})\s*[/\-.]\s*(\d{{1,2}})\s*[/\-.]\s*({YEAR})(?!\d)")
_YEAR_MONTH = re.compile(rf"({YEAR})[/\-.](\d{{1,2}})")
_HALF = re.compile(r"(?<!\w)(?:نیمه|نیم سال|نیمسال) (اول|نخست|دوم)(?!\w)")


@dataclass(frozen=True, slots=True)
class FiscalPeriod:
    """`start` is None for a balance on one day. `months` is 0 for it."""

    kind: Literal["duration", "instant"]
    start: date | None
    end: date
    months: int


def _plain(text: str) -> str:
    cleaned = to_ascii_digits(text or "").lower().replace("ي", "ی").replace("ك", "ک")
    return re.sub(r"[\s\u200c_،()]+", " ", cleaned).strip()


def _month_end(year: int, month: int) -> date:
    if year >= 1900:
        following = date(year + month // 12, month % 12 + 1, 1)
        return following - timedelta(days=1)
    day = 31 if month <= 6 else 30 if month <= 11 else 30 if is_jalali_leap_year(year) else 29
    return date.fromisoformat(jalali_to_iso_date(year, month, day))


def _month_start(year: int, month: int) -> date:
    return date(year, month, 1) if year >= 1900 else date.fromisoformat(jalali_to_iso_date(year, month, 1))


def _back(year: int, month: int, months: int) -> tuple[int, int]:
    """The first month of a span of `months` that ends with this month."""
    index = year * 12 + (month - 1) - (months - 1)
    return index // 12, index % 12 + 1


def _span(end_year: int, end_month: int, months: int) -> FiscalPeriod:
    return FiscalPeriod(
        "duration", _month_start(*_back(end_year, end_month, months)), _month_end(end_year, end_month), months
    )


def dates_as_digits(text: str) -> str:
    """Write "۲۹ اسفند ۱۴۰۲", and 29/12/1402 that a PDF printed from right to left, as 1402/12/29."""
    text = to_ascii_digits(text).replace("ي", "ی").replace("ك", "ک")
    text = _NAMED_DAY.sub(lambda m: f"{m[3]}/{MONTHS.index(m[2]) + 1}/{m[1]}", text)
    return _DAY_FIRST.sub(r"\3/\2/\1", text)


def plain_dates(text: str) -> str:
    """The text as `LABEL` expects it."""
    return name_key(dates_as_digits(text))


def parse_period(text: str, *, year_end_month: int = 12) -> FiscalPeriod | None:
    """Return the dates that a period label names, or None when the label does not settle them.

    `year_end_month` is the last month of the company's financial year: 12 for Esfand, 6 for Shahrivar.
    """
    plain = dates_as_digits(_plain(text))
    years = set(_YEAR.findall(plain))
    if len(years) != 1:
        return None
    year = int(next(iter(years)))

    span = _SPAN.search(plain)
    months = int(span[1]) if span and span[1].isdigit() else COUNTS[span[1]] if span else 0
    if months > 12:
        return None

    full_date = _DATE.search(plain)
    if full_date:
        month, day = int(full_date[2]), int(full_date[3])
        if year < 1900 and not is_valid_jalali_date(year, month, day):
            return None
        try:
            end = date(year, month, day) if year >= 1900 else date.fromisoformat(jalali_to_iso_date(year, month, day))
        except ValueError:
            return None
        if not months and re.search(r"سال.*منتهی به|year ended", plain):
            months = 12
        if months and year < 1900 and (month, day) == (12, 29):
            # In a leap year Esfand has one day more, and many reports still write 29.
            end = _month_end(year, 12)
        if not months:
            return FiscalPeriod("instant", None, end, 0)
        return FiscalPeriod("duration", _month_start(*_back(year, month, months)), end, months)

    words = plain.replace("ماه ", " ").split()
    month = next((i for i, name in enumerate(MONTHS, start=1) if name in words), 0)
    if "منتهی به" in plain and month:
        months = months or (12 if "سال" in words else 0)
        return _span(year, month, months) if months else None
    year_month = _YEAR_MONTH.fullmatch(plain)
    if year_month:
        return _span(year, int(year_month[2]), 1) if 1 <= int(year_month[2]) <= 12 else None

    def after_year_start(first: int, length: int) -> FiscalPeriod:
        index = year * 12 + (year_end_month - 1) - 12 + first + length - 1
        return _span(index // 12, index % 12 + 1, length)

    quarter = _QUARTER.search(plain)
    if quarter:
        word = quarter[1] or quarter[2]
        return after_year_start((int(word) if word.isdigit() else ORDINALS[word]) * 3 - 2, 3)
    half = _HALF.search(plain)
    if half:
        return after_year_start(ORDINALS[half[1]] * 6 - 5, 6)
    if span:
        first = (ORDINALS[span[2]] - 1) * months + 1 if span[2] else 1
        return after_year_start(first, months) if first + months <= 13 else None
    season = next((n for name, n in SEASONS.items() if name in words), 0)
    if season:
        return _span(year, season * 3, 3)
    if month:
        return _span(year, month, 1)
    rest = re.sub(r"سال|مالی|دوره|منتهی به|fy|year|\d{4}|[\s:/\-–—]", "", plain)
    # Anything else in the label, such as "بودجه" or "تا کنون", means that it is not simply the year.
    return after_year_start(1, 12) if not rest else None


def parse_label(label: str, *, year_end_month: int = 12) -> FiscalPeriod | None:
    """Read a match of `LABEL`."""
    return parse_period(re.sub(rf"({YEAR}) (\d{{1,2}}) (\d{{1,2}})", r"\1/\2/\3", label), year_end_month=year_end_month)


def only_period_in(text: str) -> FiscalPeriod | None:
    """The period of a name such as «گزارش فروش خرداد ۱۴۰۳». Two periods in one name settle nothing."""
    labels = LABEL.findall(plain_dates(text))
    return parse_label(labels[0]) if len(labels) == 1 else None


def within(label: str, report: FiscalPeriod, *, year_end_month: int = 12) -> FiscalPeriod | None:
    """The dates of a label without a year, such as "مهر", in the year of the report that shows it."""
    if report.start is None or re.search(YEAR, to_ascii_digits(label)):
        return None
    for year in sorted({to_jalali(report.start)[0], to_jalali(report.end)[0]}):
        period = parse_period(f"{label} {year}", year_end_month=year_end_month)
        if period and period.start and report.start <= period.start and period.end <= report.end:
            return period
    return None


def balance_day(day: date) -> date:
    """In a leap year Esfand has one day more, and many reports still write 29 for the end of the year."""
    year, month, last = to_jalali(day)
    return _month_end(year, 12) if (month, last) == (12, 29) else day


def as_long_as(report: FiscalPeriod, day: date) -> FiscalPeriod | None:
    """The span that ends on `day` and is as long as the report's, when both end on the same day of the year."""
    if report.start is None:
        return None
    (year, month, last), (other, other_month, other_last) = to_jalali(report.end), to_jalali(day)
    first_year, first_month, first_day = to_jalali(report.start)
    # The last day of Esfand is the 29th or the 30th.
    if month != other_month or first_day != 1 or (last != other_last and min(last, other_last) < 29):
        return None
    return FiscalPeriod(
        "duration", _month_start(first_year + other - year, first_month), balance_day(day), report.months
    )
