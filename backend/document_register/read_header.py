"""Read who a financial report belongs to, for which year, and on which basis, from the words on its first page."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import date

from ledger.periods import MONTHS, FiscalPeriod, only_period_in, parse_period
from rag_core.zero_norm import to_ascii_digits

_FIRST_PAGE = 4_000
_REPORT = re.compile(r"صورت\s*های\s*مالی|صورت\s+سود|ترازنامه|صورت\s+وضعیت\s+مالی|گزارش\s+(?:مالی|حسابرس)")
_ANY_REPORT = re.compile(r"گزارش|صورت|عملکرد|آمار|کارکرد|report|statement", re.IGNORECASE)
_COMPANY = re.compile(r"شرکت\s+([^\n()،:|]{2,80}?)\s*\((?:سهامی|با مسئولیت|تعاونی)[^)]*\)")
_CONSOLIDATED = re.compile(r"تلفیقی|consolidated", re.IGNORECASE)
_SEPARATE = re.compile(r"جداگانه|شرکت اصلی|separate", re.IGNORECASE)
_AUDITED = re.compile(r"حسابرسی\s+(شده|نشده)")
_DAY = r"\d{1,4}\s*(?:[/\-.]\s*\d{1,2}\s*[/\-.]\s*\d{1,4}|(?:" + "|".join(MONTHS) + r")(?:\s*ماه)?\s*\d{4})"
_YEAR_END = re.compile(rf"((?:سال مالی|دوره(?: مالی)?|(?:سه|شش|نه|\d{{1,2}}) ماهه)[^\n\d]{{0,25}}منتهی به\s*{_DAY})")
_ISSUED = re.compile(rf"(?:تاریخ\s+(?:انتشار|تایید|تأیید|تهیه|گزارش)|مورخ)\s*[:：]?\s*({_DAY})")


@dataclass(frozen=True, slots=True)
class Header:
    company: str = ""
    basis: str = ""
    audited: bool | None = None
    issued_on: date | None = None
    period: FiscalPeriod | None = None
    # The words that each field was read from.
    evidence: dict[str, str] = field(default_factory=dict)


def basis_in(text: str) -> str:
    """`consolidated` or `separate` when the text names exactly one of them."""
    both = bool(_CONSOLIDATED.search(text)), bool(_SEPARATE.search(text))
    return {(True, False): "consolidated", (False, True): "separate"}.get(both, "")


def read_header(title: str, text: str) -> Header:
    """Only what the page says in fixed words is read. Everything else stays empty for a person to fill in."""
    page = f"{title}\n{text[:_FIRST_PAGE]}".replace("\u200c", " ").replace("ي", "ی").replace("ك", "ک")
    named, name = _named_period(title, text)
    if not _REPORT.search(page):
        # A sales or stock report. Its name gives the period; whose it is and on which basis stay open.
        return Header(period=named, evidence={"period": name} if named else {})
    plain = to_ascii_digits(page)
    evidence: dict[str, str] = {}

    def first(name: str, pattern: re.Pattern[str]) -> re.Match[str] | None:
        if match := pattern.search(plain):
            evidence[name] = match[0].strip()
        return match

    company = first("company", _COMPANY)
    audited = first("audited", _AUDITED)
    ends = first("period", _YEAR_END)
    issued = first("issued_on", _ISSUED)
    period = parse_period(ends[1]) if ends else named
    if named and not ends:
        evidence["period"] = name
    day = parse_period(issued[1]) if issued else None
    basis = basis_in(plain)
    if basis:
        first("basis", _CONSOLIDATED if basis == "consolidated" else _SEPARATE)
    return Header(
        company=" ".join(company[1].split()) if company else "",
        basis=basis,
        audited=audited[1] == "شده" if audited else None,
        issued_on=day.end if day else None,
        period=period,
        evidence=evidence,
    )


def _named_period(title: str, text: str) -> tuple[FiscalPeriod | None, str]:
    """The period in the first line of a report or in its file name, such as «گزارش فروش خرداد ۱۴۰۳»."""
    first_line = next((line.strip("# \t") for line in text.splitlines() if line.strip("# \t")), "")
    for name in (first_line[:200], title):
        period = only_period_in(name) if _ANY_REPORT.search(name) else None
        # A single day in a name is mostly the day of writing.
        if period is not None and period.start is not None:
            return period, name
    return None, ""
