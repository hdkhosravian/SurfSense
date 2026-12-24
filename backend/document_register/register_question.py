"""Answer "which documents" and "how much are the contracts worth" from the register, not from passages."""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping, Sequence
from dataclasses import dataclass, field, replace
from datetime import date, timedelta
from decimal import Decimal
from typing import Literal

from calculation.limits import limits_in, meets
from calculation.question_periods import periods_in
from calculation.request import Limit
from calculation.sentence import amount, day, limit_words
from document_register.in_force import Change, Dated, Force, extended_end, state_on
from ledger.concepts import name_key

_PLURAL = " ?ها(?:ی|یی)?"
# The kind in the register, one of it, and more than one.
_KIND = (
    (
        "contract",
        "قرارداد|(?:موافقت|تفاهم|توافق) ?نامه",
        f"(?:قرارداد|(?:موافقت|تفاهم|توافق) ?نامه){_PLURAL}",
    ),
    ("amendment", "الحاقیه|اصلاحیه|متمم", f"(?:الحاقیه|اصلاحیه|متمم){_PLURAL}"),
    ("law", "قانون", f"قوانین|قانون{_PLURAL}"),
    ("regulation", "آیین نامه|بخش ?نامه|دستورالعمل", f"(?:آیین نامه|بخش ?نامه|دستورالعمل){_PLURAL}"),
    ("ruling", "رای|دادنامه", f"آرا|آرای|(?:رای|دادنامه){_PLURAL}"),
    ("letter", "نامه", f"نامه{_PLURAL}|مکاتبات"),
)
# The register cannot list these, but a few passages do not name all of them either.
_ANY_KIND = f"اسناد|مدارک|شعب|مشتریان|محصولات|(?:سند|پرونده|گزارش|صورت ?جلسه|شرکت|شعبه|مشتری|محصول|پروژه){_PLURAL}"
_EACH = "(?:همه|تمام|فهرست|لیست|کدام|چند|جمع|مجموع|کل)"
_TOTAL = re.compile(r"(?<!\w)(?:جمع|مجموع)(?!\w)")
_BEFORE = re.compile(r"(?<!\w)(?:قبل از|پیش از|تا قبل از)(?!\w)")
_AFTER = re.compile(r"(?<!\w)(?:بعد از|پس از|از تاریخ)(?!\w)")
_ENDING = re.compile(r"(?<!\w)(?:منقضی|پایان می یاب\w*|تمام می شو\w*|سررسید|انقضا\w*|خاتمه)(?!\w)")
_ENDED = re.compile(r"(?<!\w)(?:منقضی ?شده|پایان ?یافته|خاتمه ?یافته|تمام ?شده)(?!\w)")
_LARGEST = re.compile(r"(?<!\w)(?:بزرگ ?ترین|گران ?ترین|بیشترین مبلغ|بالاترین مبلغ)(?!\w)")
_IN_FORCE = re.compile(r"(?<!\w)(?:فعال|جاری|معتبر|لازم الاجرا|در جریان|نافذ)(?!\w)")
_KNOWN_WORDS = re.compile(
    r"(?<!\w)(?:همه|تمام|فهرست|لیست|کدام|چند|چقدر|جمع|مجموع|مبلغ|کل|قبل|پیش|بعد|پس|از|تا|در|تاریخ|سال|را|کن|کنید|بده|بدهید|است|اند|بوده|هست|هستند|"
    r"شده|منعقد|منعقدشده|امضاشده|امضا|امضای|بسته|شد|شدند|ها|های|هایی|یک|کامل|که|و|به|با|ی|پایان|مورد|شرکت|طرف|طرفین|ارزش|می|شوند|شود|یابد|یابند|"
    r"بودند|باشد|باشند|داریم|دارد|دارند|ایم|کرده|بسته ایم|هنوز|اکنون|الان|امروز|حال|حاضر|بین|هر|تعداد|نشان|پیدا|بگو|لطفا|یافته)(?!\w)"
)
_SHOWN = 200


@dataclass(frozen=True, slots=True)
class Entry:
    document_id: str
    title: str
    kind: str
    number: str = ""
    parties: tuple[str, ...] = ()
    signed_on: date | None = None
    starts_on: date | None = None
    ends_on: date | None = None
    amount: Decimal | None = None
    currency: str = ""

    @property
    def starts(self) -> date | None:
        return self.starts_on or self.signed_on


@dataclass(frozen=True, slots=True)
class RegisterRequest:
    kind: str
    wants: Literal["list", "total"]
    # "any" when the question names no day.
    by: Literal["start", "end", "in_force", "any"]
    first: date | None
    last: date | None
    party: str = ""
    unread: tuple[str, ...] = ()
    limits: tuple[Limit, ...] = ()
    largest_first: bool = False


@dataclass(slots=True)
class RegisterAnswer:
    found: list[Entry] = field(default_factory=list)
    # The register does not say when these start or end, so they may belong to the list.
    undated: list[Entry] = field(default_factory=list)
    totals: dict[str, Decimal] = field(default_factory=dict)
    without_amount: list[Entry] = field(default_factory=list)
    # An amendment in force states an amount of its own, so the contract's first amount may be out of date.
    changed_amount: list[Entry] = field(default_factory=list)
    # The question names an amount, and the register has none for these or has one in another currency.
    not_compared: list[Entry] = field(default_factory=list)


def _asked_for(question: str) -> tuple[str, bool]:
    """The kind of document that the question wants all of, and whether it says "all", "which" or "how many"."""
    plain = name_key(question)
    for key, one, many in _KIND:
        # «چند درصد مبلغ قرارداد» counts percents, so one contract must stand right after the counting word.
        if re.search(rf"(?<!\w)(?:{_EACH}(?: \w+){{0,2}} (?:{many})|(?:کدام|چند|هر) (?:{one}))(?!\w)", plain):
            return key, True
        if re.search(rf"(?<!\w)(?:{many})(?!\w)", plain):
            return key, False
    return "", False


def asks_for_all(question: str) -> bool:
    """The question wants every document of a kind. The best few passages cannot answer it completely."""
    plain = name_key(question)
    return bool(_asked_for(question)[0] or re.search(rf"(?<!\w){_EACH}(?: \w+){{0,2}} (?:{_ANY_KIND})(?!\w)", plain))


def read_register_question(question: str, parties: Iterable[str], *, today: date) -> RegisterRequest | None:
    """None when the register cannot list the documents that the question is about."""
    plain = name_key(question)
    kind, says_all = _asked_for(question)
    if not kind:
        return None
    limits, without_limits = limits_in(question)
    if any(limit.unit == "%" for limit in limits):
        # A share stands in the text of a contract and not in the register, so its words stay unread.
        limits, without_limits = [], question
    in_force, ending = bool(_IN_FORCE.search(plain)), bool(_ENDING.search(plain))
    ended, largest = bool(_ENDED.search(plain)), bool(_LARGEST.search(plain))
    periods, rest = periods_in(without_limits, today=today)
    if any(a.start is None or b.start != a.end + timedelta(days=1) for a, b in zip(periods, periods[1:])):
        # Two separate years are two questions.
        return None
    by: Literal["start", "end", "in_force", "any"]
    if in_force:
        if len(periods) > 1:
            return None
        first = last = periods[0].end if periods else today
        by = "in_force"
    elif ended and not periods:
        first, last, by = None, today - timedelta(days=1), "end"
    elif not periods:
        if ending or _BEFORE.search(plain) or _AFTER.search(plain):
            return None
        first, last, by = None, None, "any"
    else:
        start, end = periods[0].start or periods[0].end, periods[-1].end
        by = "end" if ending else "start"
        if _BEFORE.search(plain):
            first, last = None, start - timedelta(days=1)
        elif _AFTER.search(plain):
            first, last = end + timedelta(days=1), None
        elif ending and re.search(r"(?<!\w)تا(?!\w)", plain):
            first, last = today, end
        else:
            first, last = start, end
    party = max((p for p in parties if name_key(p) and name_key(p) in plain), key=len, default="")
    rest = rest.replace(name_key(party), " ") if party else rest
    for pattern in (
        *(f"{many}|{one}" for _, one, many in _KIND),
        _BEFORE.pattern,
        _AFTER.pattern,
        _ENDED.pattern,
        _LARGEST.pattern,
        _ENDING.pattern,
        _IN_FORCE.pattern,
        _KNOWN_WORDS.pattern,
    ):
        rest = re.sub(rf"(?<!\w)(?:{pattern})(?!\w)", " ", rest)
    if rest.split() and not says_all:
        # «سقف جریمه در قراردادهای ۱۴۰۲» asks about a clause, not for a list.
        return None
    if by == "any" and rest.split() and not (party or limits or largest):
        # «کدام قراردادها جریمه دارند؟» names nothing that the register holds.
        return None
    # An amount without a unit is read as rial, and the answer says so.
    limits = [limit.model_copy(update={"unit": limit.unit or "IRR"}) for limit in limits]
    wants: Literal["list", "total"] = "total" if _TOTAL.search(plain) else "list"
    return RegisterRequest(kind, wants, by, first, last, party, tuple(rest.split()), tuple(limits), largest)


def answer_from_register(
    request: RegisterRequest, entries: Sequence[Entry], changes: Sequence[Change]
) -> RegisterAnswer:
    result = RegisterAnswer()
    register = {e.document_id: Dated(e.document_id, e.starts, e.ends_on) for e in entries}
    by_id: Mapping[str, Entry] = {e.document_id: e for e in entries}
    for stated in entries:
        entry = replace(stated, ends_on=extended_end(register[stated.document_id], changes, register))
        if entry.kind != request.kind or (request.party and request.party not in entry.parties):
            continue
        if request.by == "any":
            result.found.append(entry)
            continue
        if request.by == "in_force":
            assert request.last is not None
            state: Force = state_on(register[entry.document_id], request.last, changes, register)
            if state == "unknown":
                result.undated.append(entry)
            elif state == "in_force":
                result.found.append(entry)
            continue
        when = entry.starts if request.by == "start" else entry.ends_on
        if when is None:
            result.undated.append(entry)
        elif (request.first is None or when >= request.first) and (request.last is None or when <= request.last):
            result.found.append(entry)
    result.found.sort(key=lambda e: ((e.starts if request.by != "end" else e.ends_on) or date.max, e.document_id))
    if request.limits or request.largest_first:
        # Only rial can be put in order with rial, so "largest" has the condition "in rial".
        limits = request.limits or (Limit(compare=">=", value=Decimal(0), unit="IRR"),)
        met = {e.document_id: meets(limits, *_money(e)) if e.amount is not None else None for e in result.found}
        result.not_compared = [e for e in result.found if met[e.document_id] is None]
        result.found = [e for e in result.found if met[e.document_id]]
        if request.largest_first:
            result.found.sort(key=lambda e: _money(e)[0], reverse=True)
    for entry in result.found:
        if entry.amount is None:
            result.without_amount.append(entry)
            continue
        if any(
            c.changes_id == entry.document_id
            and by_id.get(c.document_id, entry).amount is not None
            and c.document_id != entry.document_id
            for c in changes
        ):
            result.changed_amount.append(entry)
        value, currency = _money(entry)
        result.totals[currency] = result.totals.get(currency, Decimal(0)) + value
    return result


def _money(entry: Entry) -> tuple[Decimal, str]:
    assert entry.amount is not None
    return (entry.amount * 10, "IRR") if entry.currency == "IRT" else (entry.amount, entry.currency)


def _cell(text: str) -> str:
    return text.replace("|", "\\|")


def register_text(request: RegisterRequest, result: RegisterAnswer, *, reviewed: int, unregistered: int) -> str:
    """`reviewed` is how many documents have a register entry of any kind; `unregistered` is how many have none."""
    what = {"start": "تاریخ شروع", "end": "تاریخ پایان", "in_force": "معتبر بودن", "any": "همه‌ی تاریخ‌ها"}[request.by]
    span = " ".join(
        filter(None, [request.first and f"از {day(request.first)}", request.last and f"تا {day(request.last)}"])
    )
    if request.by == "in_force" and request.last:
        span = f"در {day(request.last)}"
    read = [f"{what} {span}".strip(), request.party, *(f"مبلغ {limit_words(x)}" for x in request.limits)]
    read += ["به ترتیب مبلغ"] if request.largest_first else []
    lines = [f"**برداشت از پرسش:** {' | '.join(filter(None, read))}"]
    if request.unread:
        lines.append(
            f"**این شرط‌ها بررسی نشده است: «{'»، «'.join(request.unread)}».** "
            "فهرست زیر فقط بر پایه‌ی تاریخ، طرف و مبلغ قرارداد است. برای سنجیدن این شرط در متن همه‌ی سندها، در صفحه‌ی بازبینی «بررسی کامل» را اجرا کنید."
        )
    lines.append(f"**{amount(Decimal(len(result.found)), '')} سند پیدا شد.**")
    # A total that leaves out a condition of the question would be read as its answer.
    if request.wants == "total" and not request.unread:
        lines += [f"**جمع مبلغ: {amount(value, currency)}**" for currency, value in sorted(result.totals.items())]
    if result.found:
        rows = [
            f"| {_cell(e.title)} | {_cell(e.number) or '—'} | {e.starts and day(e.starts) or '—'} | {e.ends_on and day(e.ends_on) or '—'} | "
            f"{amount(e.amount, e.currency) if e.amount is not None else '—'} |"
            for e in result.found[:_SHOWN]
        ]
        lines.append("| سند | شماره | شروع | پایان | مبلغ |\n| --- | --- | --- | --- | ---: |\n" + "\n".join(rows))
        if len(result.found) > _SHOWN:
            lines.append(f"{amount(Decimal(len(result.found) - _SHOWN), '')} سند دیگر در این جدول نیامده است.")
    for title, items in (
        ("تاریخ این سندها معلوم نیست و ممکن است جزو پاسخ باشند", result.undated),
        ("مبلغ این سندها ثبت نشده یا واحد پول دیگری دارد و ممکن است جزو پاسخ باشند", result.not_compared),
        ("مبلغ این سندها ثبت نشده و در جمع نیامده است", result.without_amount if request.wants == "total" else []),
        (
            "الحاقیه‌ی این قراردادها مبلغ دیگری دارد؛ پاسخ با مبلغ اولیه حساب شده است",
            result.changed_amount if request.wants == "total" or request.limits else [],
        ),
    ):
        if items:
            more = f"\n- و {amount(Decimal(len(items) - 50), '')} سند دیگر" if len(items) > 50 else ""
            lines.append(f"**{title}:**\n" + "\n".join(f"- {e.title}" for e in items[:50]) + more)
    lines.append(
        f"این پاسخ از شناسنامه‌ی {amount(Decimal(reviewed), '')} سند ساخته شد."
        + (
            f" {amount(Decimal(unregistered), '')} سند شناسنامه ندارد یا نوع آن معلوم نیست و بررسی نشده است."
            if unregistered
            else ""
        )
    )
    return "\n\n".join(lines)
