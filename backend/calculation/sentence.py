"""Write the answer to a calculation. Every number in it is printed by code from the result, never by a model."""

from __future__ import annotations

from datetime import date
from decimal import Decimal

from calculation.compute import CalcResult, Line
from calculation.engine import rounded
from calculation.formulas import BY_KEY as FORMULAS
from calculation.request import CalcRequest, Limit, PeriodRef
from ledger.concepts import BY_KEY
from rag_core.zero_norm import to_jalali

_DIGITS = str.maketrans("0123456789,.-", "۰۱۲۳۴۵۶۷۸۹٬٫−")
_UNITS = {
    "IRR": "ریال",
    "IRN": "ریال جدید",
    "USD": "دلار",
    "EUR": "یورو",
    "GBP": "پوند",
    "AED": "درهم",
    "%": "درصد",
    "": "",
}
_BASIS = {"consolidated": "تلفیقی", "separate": "جداگانه", "": ""}
_OPERATION = {
    "total": "جمع",
    "average": "میانگین",
    "difference": "تغییر",
    "growth": "رشد",
    "ratio": "نسبت",
    "share": "سهم",
    "rank": "رتبه‌بندی",
    "list": "فهرست",
}
_LIMIT = {">": "بیش از {}", ">=": "{} و بیشتر", "<": "کمتر از {}", "<=": "{} و کمتر"}
_MARK = {"verified": "تأییدشده", "computed": "محاسبه‌شده", "partial": "ناقص"}


def amount(value: Decimal, unit: str) -> str:
    """Money and counts in full; a quotient to four places, which the text says."""
    places = -value.as_tuple().exponent if value.as_tuple().exponent < 0 else 0
    shown = value if places <= 4 else rounded(value, 2 if unit == "%" else 4)
    text = f"{shown:,f}"
    text = text.rstrip("0").rstrip(".") if "." in text else text
    return f"{text.translate(_DIGITS)} {_UNITS.get(unit, unit)}".strip()


def count(number: int) -> str:
    return f"{number:,}".translate(_DIGITS)


def day(value: date) -> str:
    return "{:04d}/{:02d}/{:02d}".format(*to_jalali(value)).translate(_DIGITS)


def period_label(period: PeriodRef) -> str:
    if period.start is None:
        return f"در {day(period.end)}"
    if to_jalali(period.start)[1:] == (1, 1) and to_jalali(period.end)[1] == 12:
        return f"سال {to_jalali(period.end)[0]}".translate(_DIGITS)
    return f"از {day(period.start)} تا {day(period.end)}"


def figure_name(concept: str) -> str:
    return BY_KEY[concept].label if concept in BY_KEY else concept.removeprefix("own:")


def limit_words(limit: Limit) -> str:
    return _LIMIT[limit.compare].format(amount(limit.value, limit.unit))


def understood(request: CalcRequest) -> str:
    """How the question was read. It stands above every answer, so that a wrong reading is seen at once."""
    if request.formula:
        formula = FORMULAS[request.formula]
        what = f"{formula.label} ({figure_name(formula.above)} تقسیم بر {figure_name(formula.below)})"
    elif request.operation == "ratio":
        what = f"نسبت {figure_name(request.concept)} به {figure_name(request.second_concept)}"
    else:
        what = f"{_OPERATION[request.operation]} «{figure_name(request.concept)}»"
    owners = "، ".join([*request.entities, *request.parts]) or "همه‌ی شرکت‌های این محدوده"
    limits = [limit_words(limit) for limit in request.limits]
    periods = "، ".join(period_label(p) for p in request.periods)
    return " | ".join(part for part in (what, owners, periods, _BASIS[request.basis], *limits) if part)


def answer_text(request: CalcRequest, result: CalcResult, unread: tuple[str, ...] = ()) -> str:
    lines = [f"**برداشت از پرسش:** {understood(request)}"]
    if unread:
        lines.append(f"این واژه‌ها در محاسبه به کار نرفت: «{'»، «'.join(unread)}».")
    if not result.lines:
        lines.append(result.reason)
        lines += [f"- {choice}" for choice in result.choices]
        return "\n\n".join([lines[0], "\n".join(lines[1:])]) + _missing(result)
    lines.append(f"**نتیجه ({_MARK[result.status]}):**")
    if len(result.lines) == 1 and not (result.lines[0].entity or result.lines[0].part):
        lines.append(f"**{amount(result.lines[0].value, result.lines[0].unit)}**")
    else:
        lines.append(
            "| موضوع | دوره | مقدار |\n| --- | --- | ---: |\n" + "\n".join(_row(line) for line in result.lines)
        )
    lines += [f"- {check.detail}" for check in result.checks if not check.passed and check.detail]
    if result.replaced:
        lines.append(f"{len(result.replaced)} رقم قدیمی‌تر با رقم سند تازه‌تر جایگزین شد.".translate(_DIGITS))
    return "\n\n".join(lines) + _missing(result)


def _row(line: Line) -> str:
    owner = " / ".join(name.replace("|", "\\|") for name in (line.entity, line.part) if name) or "کل"
    return f"| {owner} | {period_label(line.period) if line.period else '—'} | {amount(line.value, line.unit)} |"


def _missing(result: CalcResult) -> str:
    if not result.missing:
        return ""
    names = [
        " / ".join(part for part in (figure_name(m.concept), m.entity, m.part, period_label(m.period)) if part)
        for m in result.missing[:20]
    ]
    more = f"\n- و {len(result.missing) - 20} مورد دیگر".translate(_DIGITS) if len(result.missing) > 20 else ""
    return "\n\n**پیدا نشد:**\n- " + "\n- ".join(names) + more
