"""Turn a question into a calculation request.

Code reads the operation and the periods. A model may only say which known figure, company or part an
unusual wording means. Words that nothing read are reported, so an answer never ignores a condition silently.
"""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping, Sequence
from dataclasses import dataclass, field
from datetime import date
from typing import Any

from pydantic import ValidationError

from calculation.formulas import formula_in
from calculation.limits import limits_in
from calculation.question_periods import periods_in
from calculation.request import CalcRequest
from ledger.concepts import CONCEPTS, figure_key, name_key
from ledger.periods import balance_day
from rag_core.amounts_in_words import NUMBER, value_of

_OPERATIONS: tuple[tuple[str, str], ...] = (
    ("growth", r"رشد|درصد تغییر|چند درصد (?:بیشتر|کمتر|افزایش|کاهش|تغییر)|growth"),
    ("difference", r"اختلاف|تفاوت|چقدر (?:بیشتر|کمتر|تغییر)|چقدر (?:افزایش|کاهش)|difference"),
    ("share", r"سهم|چند درصد از|share"),
    ("list", r"فهرست|لیست|همه ردیف ها|تمام ردیف ها|list"),
    ("rank", r"بیشترین|کمترین|بالاترین|پایین ترین|بزرگترین|کوچکترین|برترین|top|highest|lowest"),
    ("average", r"میانگین|متوسط|average|avg"),
    ("total", r"جمع|مجموع|کل|total|sum"),
)
_COMPARES = r"مقایسه|در برابر|چند برابر|versus|compare"
_MORE_OR_LESS = r"بیشتر|کمتر|بالاتر|پایین تر|افزایش|کاهش|تغییر"
_LOWEST = re.compile(r"(?<!\w)(?:کمترین|پایین ترین|کوچکترین|lowest)(?!\w)")
_BY = (
    ("part", r"به تفکیک (?:شعبه|شعب|محصول|مشتری|پروژه|بخش|واحد)|(?:کدام|هر) (?:شعبه|محصول|مشتری|پروژه|بخش)"),
    ("entity", r"به تفکیک (?:شرکت|شرکت ها)|(?:کدام|هر) شرکت"),
    ("period", r"به تفکیک (?:سال|دوره|ماه|فصل)|(?:هر|کدام) (?:سال|دوره|ماه|فصل)"),
)
_BASIS = (("separate", r"غیر ?تلفیقی|جداگانه|شرکت اصلی|separate"), ("consolidated", r"تلفیقی|consolidated"))
# «سه شعبه با بیشترین فروش»
_HOW_MANY = re.compile(rf"({NUMBER}) (شرکت|شعبه|محصول|مشتری|پروژه|بخش|ردیف|مورد)(?!\w)")
# A condition that removes or limits something changes the number, so it may never be skipped.
_CONDITION = re.compile(
    r"(?<!\w)(?:بدون|بجز|جز|غیر|استثنا|استثنای|سوای|مگر|خارج|حذف|منهای|کسر|شرط|فقط|تنها|اگر|تعدیل|except|without|excluding|only|"
    # A plan is not a result, and one figure of a month is not the figure of its year.
    r"پیش بینی|پیش|بودجه|بودجه ای|برآورد|برآوردی|هدف|مصوب|ماهانه|ماهیانه|روزانه|هفتگی|فصلی|"
    # A year that `periods_in` could not settle.
    r"قبل|گذشته|اخیر|آینده|"
    # The start of a year is the end of the year before it.
    r"ابتدای|آغاز|شروع|"
    # What `limits_in` could not read, and any number that nothing else used.
    r"بیش|بیشتر|بالا|بالای|بالاتر|بزرگتر|حداقل|دست کم|کمتر|زیر|کوچکتر|پایین|حداکثر|سقف|\d+)(?!\w)"
)
# These ask for reasons, which stand in the text and not in the ledger.
_TEXT = re.compile(
    r"(?<!\w)(?:چرا|چگونه|چطور|علت|دلیل|دلایل|توضیح|تحلیل|شرح|خلاصه|یعنی|why|how come|explain|summari[sz]e)(?!\w)"
)
_AMOUNT = re.compile(r"(?<!\w)(?:چقدر|چه مقدار|چه میزان|چند|how much|how many)(?!\w)")
_FILLER = frozenset(
    "در از به برای با و یا که چقدر چه چند چیست است بود بوده شد شده هست میزان مقدار رقم مبلغ عدد شرکت سال مالی دوره طی "
    "بین نسبت محاسبه کن حساب بگو بگویید نشان بده لطفا را این آن ما ها های ی هر کدام داشته دارد داشت کنید ریال تومان هزار میلیون "
    "میلیارد درصد کل همه تمام کلیه کرده چقدره چنده تا پایان بر اساس مورد نظر یک the of in for what is was how much".split()
)


# Beside the name of a part these words say nothing more: «شعبه شیراز».
_KINDS_OF_PART = frozenset("شعبه شعب محصول مشتری پروژه بخش واحد نفر".split())


@dataclass(frozen=True, slots=True)
class Known:
    """What the readable documents hold. Names are in the form of `name_key`."""

    concepts: Mapping[str, str]
    companies: Mapping[str, str] = field(default_factory=dict)
    parts: Mapping[str, str] = field(default_factory=dict)
    # The last month of the financial year of each company.
    year_ends: Mapping[str, int] = field(default_factory=dict)

    def year_end_month(self, question: str) -> int:
        """The month in which the financial year of this question ends: that of the companies it names, or of all."""
        plain = f" {name_key(question)} "
        months = {m for name, m in self.year_ends.items() if f" {name} " in plain} or set(self.year_ends.values())
        return months.pop() if len(months) == 1 else 12


@dataclass(frozen=True, slots=True)
class Reading:
    request: CalcRequest | None
    unread: tuple[str, ...] = ()
    # Why there is no request, in words for the person.
    problem: str = ""
    choices: tuple[str, ...] = ()

    # The question names a sum, a comparison, a ratio or an amount.
    asks_for_a_number: bool = False
    # It names a sum, a comparison or a ratio, which no passage can settle.
    names_an_operation: bool = False
    # Only the missing detail stands between the question and an exact result, so the person is asked for it.
    stops: bool = False

    @property
    def skips_a_condition(self) -> bool:
        return bool(_CONDITION.search(" ".join(self.unread)))

    @property
    def asks_for_text(self) -> bool:
        return bool(_TEXT.search(" ".join(self.unread)))


def known_names(stored: Iterable[tuple[str, str]]) -> dict[str, str]:
    """`stored` holds the pairs of concept and wording that stand in the documents."""
    pairs = list(stored)
    keys = {key for key, _ in pairs}
    names = {name_key(name): c.key for c in CONCEPTS if c.key in keys for name in (*c.names, c.label)}
    # A report has the title "گزارش فروش سال ۱۴۰۲", and the question says only "فروش".
    without_title = {figure_key(wording): key for key, wording in pairs}
    return without_title | {name_key(wording): key for key, wording in pairs} | names


def read_question(
    question: str,
    known: Known,
    *,
    today: date | None = None,
    meant: Mapping[str, Any] | None = None,
) -> Reading:
    """`meant` is a model's reply that maps words of the question to names in `known`; see `names_from_reply`."""
    limits, without_limits = limits_in(question)
    periods, rest = periods_in(without_limits, year_end_month=known.year_end_month(question), today=today)
    periods = [p if p.start else p.model_copy(update={"end": balance_day(p.end)}) for p in periods]
    fields: dict[str, Any] = {"periods": periods, "limits": limits}

    def take(pattern: str) -> bool:
        nonlocal rest
        rest, count = re.subn(rf"(?<!\w)(?:{pattern})(?!\w)", " ", rest)
        rest = " ".join(rest.split())
        return count > 0

    def names(table: Mapping[str, str]) -> list[str]:
        found = []
        # Most names of a long list of customers do not stand in the question.
        for name in sorted((n for n in table if n and n in rest), key=len, reverse=True):
            if take(re.escape(name)):
                found.append(table[name])
        return list(dict.fromkeys(found))

    formula = formula_in(rest)
    if formula:
        fields |= {"operation": "ratio", "formula": formula[0].key}
        take(re.escape(formula[1]))
    fields["group_by"] = next((key for key, pattern in _BY if take(pattern)), "none")
    fields["basis"] = next((key for key, pattern in _BASIS if take(pattern)), "")
    # "نسبت سود خالص به درآمد عملیاتی" is a ratio, "رشد ۱۴۰۳ نسبت به ۱۴۰۲" is not.
    asks_ratio = not formula and bool(re.search(r"(?<!\w)نسبت (?!به)", rest))
    concepts = names(known.concepts)
    fields["entities"] = names(known.companies)
    fields["parts"] = names(known.parts)
    for key, words in (meant or {}).items():
        for wording, name in words.items():
            if take(re.escape(name_key(wording))):
                (concepts if key == "concepts" else fields[key]).append(name)
    lowest = bool(_LOWEST.search(rest))
    said = [key for key, pattern in _OPERATIONS if take(pattern)]
    compares = take(_COMPARES)
    sides = [
        key
        for key, several in (("part", fields["parts"]), ("entity", fields["entities"]), ("period", periods))
        if len(several) > 1
    ]
    if not said and sides and take(_MORE_OR_LESS):
        said = ["growth" if "درصد" in rest.split() else "difference"]
    if said and said[0] in ("growth", "difference") and len(periods) == 1 and sides:
        # Two companies are shown side by side. Their figures are never added.
        said, compares = ["total"], True
    if compares and not formula and (not said or said[0] == "total") and fields["group_by"] == "none":
        fields["group_by"] = sides[0] if sides else "none" if fields["entities"] else "entity"
    if not formula:
        fields["operation"] = "ratio" if asks_ratio else said[0] if said else "total"
        if fields["operation"] == "total" and limits:
            fields["operation"] = "list"
        if fields["operation"] in ("rank", "list") and (match := _HOW_MANY.search(rest)) and value_of(match[1]):
            fields["limit"] = min(int(value_of(match[1])), 500)
            if match[2] not in ("ردیف", "مورد"):
                fields["group_by"] = "entity" if match[2] == "شرکت" else "part"
            rest = rest.replace(match[0], " ")
    fields["highest_first"] = not lowest
    unread = tuple(w for w in rest.split() if w not in _FILLER and not (fields["parts"] and w in _KINDS_OF_PART))
    operation = bool(formula or said or compares or asks_ratio)
    asks = operation or bool(_AMOUNT.search(name_key(question)))

    def incomplete(problem: str, *, stops: bool, choices: Sequence[str] = ()) -> Reading:
        return Reading(None, unread, problem, tuple(choices), asks, operation, stops)

    if limits and fields["operation"] != "list":
        return incomplete(
            "شرط مبلغ فقط برای فهرست ردیف‌ها به کار می‌رود. پرسش را بدون شرط بنویسید تا همه‌ی مقدارها را ببینید.",
            stops=bool(concepts or formula),
        )
    if not formula and len(concepts) != (2 if asks_ratio else 1):
        if concepts:
            return incomplete("در هر پرسش یک رقم محاسبه می‌شود. کدام را می‌خواهید؟", stops=not unread, choices=concepts)
        # «درآمد» alone may be operating or financial income. A longer question is about something else.
        near = sorted({key for name, key in known.concepts.items() if unread and set(unread) <= set(name.split())})
        return incomplete("کدام رقم را می‌خواهید؟" if near else "", stops=bool(near), choices=near)
    if not formula:
        # The words stand in this order in the question.
        order = sorted(concepts, key=lambda key: _place(question, key, known.concepts))
        fields |= {"concept": order[0], "second_concept": order[1] if asks_ratio else ""}
    if not periods:
        return incomplete("کدام دوره را می‌خواهید؟", stops=not unread)
    if fields["operation"] in ("growth", "difference"):
        if len(periods) < 2:
            return incomplete("برای مقایسه دو دوره لازم است. دوره‌ی دیگر را هم بنویسید.", stops=not unread)
        fields["periods"] = [periods[0], periods[-1]]
    if fields["operation"] == "rank" and fields["group_by"] in ("none", "period"):
        fields["group_by"] = "part" if known.parts and not known.companies else "entity"
    try:
        return Reading(CalcRequest(**fields), unread, asks_for_a_number=asks, names_an_operation=operation)
    except ValidationError:
        return incomplete("پرسش محاسبه کامل نیست. رقم، شرکت و دوره را بنویسید.", stops=not unread)


def may_ask_for_a_figure(question: str, *, today: date | None = None) -> bool:
    """A cheap look before the database is asked: a period, an amount word, an operation or a known ratio."""
    plain = name_key(question)
    return bool(
        periods_in(question, today=today)[0]
        or formula_in(question)
        or _AMOUNT.search(plain)
        or any(re.search(rf"(?<!\w)(?:{p})(?!\w)", plain) for p in (_COMPARES, *(p for _, p in _OPERATIONS)))
    )


def _place(question: str, key: str, names: Mapping[str, str]) -> int:
    plain = name_key(question)
    return min((plain.find(name) for name, k in names.items() if k == key and name in plain), default=len(plain))


def names_from_reply(reply: Mapping[str, Any], question: str, known: Known) -> dict[str, dict[str, str]]:
    """Keep only pairs whose wording stands in the question and whose name exists in the documents."""
    plain = name_key(question)
    allowed: dict[str, set[str]] = {
        "concepts": set(known.concepts.values()),
        "entities": set(known.companies.values()),
        "parts": set(known.parts.values()),
    }
    kept: dict[str, dict[str, str]] = {}
    for key, names in allowed.items():
        pairs = reply.get(key)
        if isinstance(pairs, Sequence) and not isinstance(pairs, str):
            kept[key] = {
                str(pair["words"]): str(pair["name"])
                for pair in pairs
                if isinstance(pair, Mapping)
                and str(pair.get("name")) in names
                and (words := name_key(str(pair.get("words") or "")))
                and re.search(rf"(?<!\w){re.escape(words)}(?!\w)", plain)
            }
    return kept
