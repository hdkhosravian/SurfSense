"""Deterministic Decimal/NUMERIC(28,8) fact math engine, accounting/clinical guards & Numeric Grounding Audit."""

from __future__ import annotations

import re
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from typing import Any

from rag_core.zero_norm import to_ascii_digits

# A number may carry a sign or accounting brackets, and must not sit inside a word. Only letters and digits
# count as "inside a word": the Persian comma and other marks of the Arabic block do not. A hyphen after the
# number belongs to it only when no digit follows, so the parts of a date or a range are not read as negative.
_WORD_CHAR = "a-zA-Z0-9\u0621-\u064A\u0660-\u0669\u066E-\u06D3\u06F0-\u06F9"
_NUMBER_RE = re.compile(
    rf"(?<![{_WORD_CHAR}])(\(?[-−]?[0-9۰-۹٠-٩][0-9۰-۹٠-٩,٬٫.]*(?:-(?![0-9۰-۹٠-٩]))?\)?)(?![a-zA-Z])"
)
# A full stop or comma that ends the sentence, not the number: "۱۲.۵." and "۱۰۰،".
_TRAILING_MARK = re.compile(r"[.,٬٫]+(?=[-)]*$)")
_CITATION_BRACKET_RE = re.compile(r"\[\s*[0-9۰-۹٠-٩]{1,3}\s*\]")

# Column role guards preventing IDs, invoice numbers, and clinical reference ranges from being summed as financial facts.
ID_COL_RE = re.compile(
    r"^(?:ردیف|(?:شماره|کد|شناسه|تلفن|موبایل|همراه|فکس|شبا|کارت|سریال)(?:[\s\u200c]+\S+){0,3}|کدپستی|کدملی|"
    r"row|no\.?|#|id|code|sku|serial(?:\s*(?:no\.?|number))?|(?:invoice|account|card|phone|contract)\s*(?:no\.?|number|code)|"
    r"phone|mobile|tel|fax|iban|ref(?:erence)?\s*id)$",
    re.IGNORECASE,
)
REF_RANGE_COL_RE = re.compile(
    r"(?:محدوده\s*(?:نرمال|طبیعی|مرجع)|بازه\s*(?:نرمال|مرجع)|reference\s*range|normal\s*range|ref\.?\s*interval)",
    re.IGNORECASE,
)
UNIT_COL_RE = re.compile(r"^(?:واحد|یکا|ارز|واحد\s*اندازه‌گیری|unit|units|currency|uom)$", re.IGNORECASE)
TOTAL_SUMMARY_ROW_RE = re.compile(
    r"^(?:جمع(?:\s*کل|\s*نهایی|\s*بخش|\s*جزء)?|مجموع(?:\s*کل)?|سرجمع|تراز|total|subtotal|grand\s*total|net\s*total)\b",
    re.IGNORECASE,
)

_INLINE_SCALE_RE: tuple[tuple[re.Pattern[str], Decimal], ...] = (
    (re.compile(r"(?:میلیارد|billion|\bB\b)", re.IGNORECASE), Decimal("1000000000")),
    (re.compile(r"(?:میلیون|million|\bM\b)", re.IGNORECASE), Decimal("1000000")),
    (re.compile(r"(?:هزار|thousand|\bK\b)", re.IGNORECASE), Decimal("1000")),
)
_INLINE_CURRENCY_RE: tuple[tuple[re.Pattern[str], str], ...] = (
    (re.compile(r"ریال\s+جدید"), "IRN"),
    (re.compile(r"ریال|\bIRR\b", re.IGNORECASE), "IRR"),
    (re.compile(r"تومان|\bIRT\b", re.IGNORECASE), "IRT"),
    (re.compile(r"دلار|\bUSD\b|\$", re.IGNORECASE), "USD"),
    (re.compile(r"یورو|\bEUR\b|€", re.IGNORECASE), "EUR"),
    (re.compile(r"پوند|\bGBP\b|£", re.IGNORECASE), "GBP"),
    (re.compile(r"درهم|\bAED\b", re.IGNORECASE), "AED"),
)

# Prose fact pattern: handles verbs, inequalities (<=, >=, <, >), Persian negative word ("منفی"), and direct metric+number+unit/percent phrases.
_PROSE_FACT_RE = re.compile(
    r"([\u0600-\u06FFa-zA-Z][\u0600-\u06FFa-zA-Z0-9\u200c \t\u00a0\-]{1,42}?)"
    r"\s*(?:(?:برابر(?:\s+با)?|معادل|مبلغ|به\s+میزان|حدود|کمتر\s+از|بیشتر\s+از|حداکثر|حداقل|<=|>=|≤|≥|<|>|:|=|was|is|of)\s*|\s+)"
    r"(منفی\s+)?"
    r"(\(?[-−]?[0-9۰-۹٠-٩][0-9۰-۹٠-٩,٬٫.]*(?:/[0-9۰-۹٠-٩]{1,3}(?=\s*(?:درصد|%|٪)))?-?\)?)"
    r"\s*(میلیارد|میلیون|هزار)?\s*(ریال|تومان|دلار|یورو|درهم|درصد|%|٪|mg/dL|mg/L|mmol/L|mmHg|kg|g|mL|U/L|USD|IRR|EUR)?",
    re.IGNORECASE,
)

_SCALE_WORD_STRIP_RE = re.compile(r"\b(?:میلیارد|میلیون|هزار|billion|million|thousand)\b\s*", re.IGNORECASE)

_JALALI_MONTH_ORDER: dict[str, int] = {
    "فروردین": 1,
    "اردیبهشت": 2,
    "خرداد": 3,
    "تیر": 4,
    "مرداد": 5,
    "شهریور": 6,
    "مهر": 7,
    "آبان": 8,
    "آذر": 9,
    "دی": 10,
    "بهمن": 11,
    "اسفند": 12,
}

_QUARTER_ORDER: tuple[tuple[re.Pattern[str], int], ...] = (
    (re.compile(r"(?:Q1|فصل\s*1|فصل\s*اول|سه‌ماهه\s*اول|سه\s*ماهه\s*اول|بهار)", re.IGNORECASE), 1),
    (re.compile(r"(?:Q2|فصل\s*2|فصل\s*دوم|سه‌ماهه\s*دوم|سه\s*ماهه\s*دوم|تابستان)", re.IGNORECASE), 2),
    (re.compile(r"(?:Q3|فصل\s*3|فصل\s*سوم|سه‌ماهه\s*سوم|سه\s*ماهه\s*سوم|پاییز|پائیز)", re.IGNORECASE), 3),
    (re.compile(r"(?:Q4|فصل\s*4|فصل\s*چهارم|سه‌ماهه\s*چهارم|سه\s*ماهه\s*چهارم|زمستان)", re.IGNORECASE), 4),
)


def is_identifier_column(header: str) -> bool:
    return bool(ID_COL_RE.match((header or "").strip()))


def is_reference_range_column(header: str) -> bool:
    return bool(REF_RANGE_COL_RE.search((header or "").strip()))


def is_unit_column(header: str) -> bool:
    return bool(UNIT_COL_RE.match((header or "").strip()))


def is_summary_row_label(label: str) -> bool:
    return bool(TOTAL_SUMMARY_ROW_RE.match((label or "").strip()))


def _period_sort_key(period: str) -> tuple[int, int, int, str]:
    """Chronological sort key handling Persian/Arabic digits, Jalali years/months, and quarters."""
    norm = to_ascii_digits(period or "").strip()
    year_match = re.search(r"\b(1[34]\d{2}|20\d{2})\b", norm)
    year = int(year_match.group(1)) if year_match else 0

    month = 0
    for m_name, m_idx in _JALALI_MONTH_ORDER.items():
        if m_name in norm:
            month = m_idx
            break
    if month == 0:
        slash_date = re.search(r"(?:1[34]\d{2}|20\d{2})[/\-](\d{1,2})(?:[/\-](\d{1,2}))?", norm)
        if slash_date:
            month = int(slash_date.group(1))
            day = int(slash_date.group(2) or 0)
            return (year, month, day, norm)

    quarter = 0
    for q_re, q_idx in _QUARTER_ORDER:
        if q_re.search(norm):
            quarter = q_idx
            break

    sub = month if month > 0 else (quarter * 3 if quarter > 0 else 0)
    return (year, sub, 0, norm)


@dataclass(frozen=True, slots=True)
class FactRecord:
    metric: str
    entity: str
    period: str
    value: Decimal
    unit: str = ""
    currency: str = ""
    source_title: str = ""
    scale_factor: Decimal = Decimal("1")
    is_summary_row: bool = False
    row_index: int | None = None

    @property
    def normalized_value(self) -> Decimal:
        return self.value * self.scale_factor


@dataclass(frozen=True, slots=True)
class MathResult:
    operation: str
    metric: str
    result: Decimal
    unit: str
    currency: str
    formula: str
    operand_count: int
    warning: str = ""


@dataclass(frozen=True, slots=True)
class NumericAuditResult:
    passed: bool
    checked_numbers: tuple[str, ...]
    ungrounded_numbers: tuple[str, ...]
    grounded_ratio: float


def format_decimal_plain(val: Decimal) -> str:
    """Format a finite Decimal without scientific notation (e.g. '1000' instead of '1E+3')."""
    if not val.is_finite():
        return "0"
    rendered = format(val, "f")
    if "." in rendered:
        rendered = rendered.rstrip("0").rstrip(".")
    return "0" if rendered in {"", "-0"} else rendered


def parse_decimal_safe(raw: object) -> Decimal | None:
    """Parse exact Decimal including accounting negative parentheses (25,000), trailing RTL minus 12,000-, and currency/percent marks."""
    if isinstance(raw, bool):
        return None
    if isinstance(raw, Decimal):
        return raw if raw.is_finite() else None
    if isinstance(raw, (int, float)):
        try:
            d = Decimal(str(raw))
            return d if d.is_finite() else None
        except InvalidOperation:
            return None
    if not isinstance(raw, str):
        return None

    s = to_ascii_digits(raw).strip()
    if not s:
        return None

    # "۱۲/۵ درصد" is a decimal written with a slash; without a percent sign it could be a date or a ratio.
    s = re.sub(r"^([-−+]?\d+)/(\d{1,3})(?=\s*(?:%|٪|درصد))", r"\1.\2", s)

    # Reject ranges like "70 - 110" or "3.5-5.0" (clinical reference intervals) or dates "1403/05/12".
    if "/" in s or re.match(r"^\d[\d.,]*\s*[-–—~]\s*\d[\d.,]*$", s):
        return None

    # Strip currency / percent symbols BEFORE checking accounting parentheses or trailing RTL minus.
    s = re.sub(
        r"(?:\$|€|£|%|٪|\bUSD\b|\bIRR\b|\bIRT\b|\bEUR\b|\bAED\b|ریال|تومان|دلار|یورو|درصد)",
        "",
        s,
        flags=re.IGNORECASE,
    ).strip()

    negative = False
    if s.startswith("(") and s.endswith(")"):
        negative = True
        s = s[1:-1].strip()
    if s.endswith("-") and not s.startswith("-"):
        negative = True
        s = s[:-1].strip()

    cleaned = (
        s.replace("−", "-")
        .replace("–", "-")
        .replace(",", "")
        .replace("٬", "")
        .replace("،", "")
        .replace("٫", ".")
        .replace("\u200c", "")
        .replace(" ", "")
        .strip()
    )
    if not cleaned:
        return None
    try:
        d = Decimal(cleaned)
        if not d.is_finite():
            return None
        return -abs(d) if negative else d
    except InvalidOperation:
        return None


def parse_financial_cell(
    raw: object,
    *,
    table_scale: Decimal = Decimal("1"),
    default_currency: str = "",
) -> tuple[Decimal | None, Decimal, str, str]:
    """Parse a financial/clinical cell into (raw_value, scale_factor, currency, unit)."""
    if not isinstance(raw, str):
        val = parse_decimal_safe(raw)
        return val, table_scale, default_currency, ""
    text = raw.strip()
    if not text:
        return None, table_scale, default_currency, ""

    scale = table_scale
    has_inline_scale = False
    for pat, mult in _INLINE_SCALE_RE:
        if pat.search(text):
            scale = mult
            has_inline_scale = True
            text = pat.sub("", text).strip()
            break

    currency = default_currency
    explicit_currency: str | None = None
    for pat, code in _INLINE_CURRENCY_RE:
        if pat.search(text):
            currency = code
            explicit_currency = code
            break

    unit = "%" if ("%" in text or "٪" in text or "درصد" in text) else ""
    # Percentages never inherit table-level monetary scaling (e.g. x1,000 IRR).
    if unit == "%":
        scale = Decimal("1")
    # Cells overriding currency (e.g. USD inside a هزار ریال table) do not inherit IRR table scaling unless explicitly scaled.
    elif explicit_currency and default_currency and explicit_currency != default_currency and not has_inline_scale:
        scale = Decimal("1")

    val = parse_decimal_safe(text)
    return val, scale, currency, unit


def extract_prose_facts(
    text: str,
    *,
    source_title: str = "",
    default_period: str = "",
    max_facts: int = 40,
) -> list[FactRecord]:
    """Extract numeric facts from narrative prose (financial, clinical, legal penalties) even when tables also exist."""
    if not text:
        return []
    out: list[FactRecord] = []
    seen: set[tuple[str, str, str]] = set()
    for m in _PROSE_FACT_RE.finditer(text):
        metric = re.sub(r"\s+", " ", m.group(1)).strip(" -–—:،؛.")[:120]
        neg_word = (m.group(2) or "").strip()
        raw_num = m.group(3)
        scale_word = (m.group(4) or "").strip()
        unit_or_cur = (m.group(5) or "").strip()
        if not metric or len(metric) < 3:
            continue
        # Require either an explicit connector/inequality/negative word OR an explicit unit/scale so bare prose numbers aren't misread.
        matched_span = m.group(0)
        has_connector = bool(
            neg_word
            or re.search(r"(?:برابر|معادل|مبلغ|به\s+میزان|حدود|کمتر\s+از|بیشتر\s+از|حداکثر|حداقل|<=|>=|≤|≥|<|>|:|=|\bwas\b|\bis\b|\bof\b)", matched_span, re.IGNORECASE)
        )
        if not has_connector and not (unit_or_cur or scale_word):
            continue
        # Skip legal article numbers like "ماده 12" or "تبصره 2"
        if re.match(r"^(?:ماده|بند|تبصره|فصل|صفحه|جدول|قضیه|لم|Article|Section|Clause|Page|Table|Theorem)\b", metric, re.IGNORECASE):
            continue
        # The pattern takes a slash only in front of a percent sign, where it is a decimal mark.
        val = parse_decimal_safe(raw_num.replace("/", "."))
        if val is None:
            continue
        if neg_word and val > 0:
            val = -val
        # Skip bare Jalali/Gregorian years when no unit/currency is attached.
        if not unit_or_cur and not scale_word and Decimal("1300") <= abs(val) <= Decimal("2100"):
            continue
        scale = Decimal("1")
        if scale_word == "هزار":
            scale = Decimal("1000")
        elif scale_word == "میلیون":
            scale = Decimal("1000000")
        elif scale_word == "میلیارد":
            scale = Decimal("1000000000")

        currency = ""
        unit = unit_or_cur
        for pat, code in _INLINE_CURRENCY_RE:
            if pat.search(unit_or_cur):
                currency = code
                break
        if unit in {"درصد", "٪"}:
            unit = "%"

        dedup_key = (metric, format_decimal_plain(val), unit_or_cur)
        if dedup_key in seen:
            continue
        seen.add(dedup_key)
        out.append(
            FactRecord(
                metric=metric,
                entity=source_title[:120],
                period=default_period,
                value=val,
                unit=f"{scale_word} {unit}".strip() if scale_word else unit,
                currency=currency,
                source_title=source_title,
                scale_factor=scale,
            )
        )
        if len(out) >= max_facts:
            break
    return out


def base_unit(unit: str, currency: str) -> str:
    """Remove magnitude prefixes ('میلیون', 'میلیارد', 'هزار') when values are already normalized to base scale."""
    names = {"IRR": "ریال", "IRT": "تومان", "USD": "دلار", "EUR": "یورو", "GBP": "پوند", "AED": "درهم"}
    cleaned = _SCALE_WORD_STRIP_RE.sub("", unit or "").strip() or currency
    return names.get(cleaned, cleaned)


def compute_fact_math(
    facts: list[FactRecord],
    operation: str,
    *,
    exclude_summary_rows: bool = True,
    use_normalized_scale: bool = False,
) -> list[MathResult]:
    """Run exact Decimal arithmetic (sum, avg, min, max, median, growth_pct) with scale-safe units and entity-safe growth."""
    filtered = [f for f in facts if not (exclude_summary_rows and f.is_summary_row)]
    if not filtered:
        filtered = facts

    # Detect currency heterogeneity per metric so mixed currencies (e.g. USD + IRR) carry an explicit warning.
    currencies_by_metric: dict[str, set[str]] = {}
    for f in filtered:
        if f.currency.strip():
            currencies_by_metric.setdefault(f.metric.strip(), set()).add(f.currency.strip())

    # If facts for the same metric+currency have differing scale_factors, auto-normalize so 2B + 500M never equals 502!
    scales_by_mc: dict[tuple[str, str], set[Decimal]] = {}
    for f in filtered:
        scales_by_mc.setdefault((f.metric.strip(), f.currency.strip()), set()).add(f.scale_factor)

    grouped: dict[tuple[str, str, str, bool], list[FactRecord]] = {}
    for fact in filtered:
        metric_k = fact.metric.strip()
        cur_k = fact.currency.strip()
        mixed_scale = len(scales_by_mc.get((metric_k, cur_k), set())) > 1
        eff_norm = use_normalized_scale or mixed_scale
        unit_k = base_unit(fact.unit.strip(), cur_k) if eff_norm else fact.unit.strip()
        key = (metric_k, unit_k, cur_k, eff_norm)
        grouped.setdefault(key, []).append(fact)

    results: list[MathResult] = []
    for (metric, unit, currency, eff_norm), items in grouped.items():
        if not items:
            continue
        warning = ""
        if len(currencies_by_metric.get(metric, set())) > 1:
            warning = f"هشدار: شاخص «{metric}» با ارزهای متفاوت ({', '.join(sorted(currencies_by_metric[metric]))}) ثبت شده و هر ارز جداگانه محاسبه شد."

        vals = [i.normalized_value if eff_norm else i.value for i in items]
        if operation == "sum":
            total = sum(vals, Decimal("0")).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
            results.append(
                MathResult("sum", metric, total, unit, currency, " + ".join(format_decimal_plain(v) for v in vals[:20]), len(vals), warning)
            )
        elif operation == "avg":
            avg = (sum(vals, Decimal("0")) / Decimal(len(vals))).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
            results.append(
                MathResult("avg", metric, avg, unit, currency, f"sum({len(vals)}) / {len(vals)}", len(vals), warning)
            )
        elif operation == "median":
            ordered_vals = sorted(vals)
            mid = len(ordered_vals) // 2
            med = ordered_vals[mid] if len(ordered_vals) % 2 == 1 else (ordered_vals[mid - 1] + ordered_vals[mid]) / Decimal("2")
            med = med.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
            results.append(
                MathResult("median", metric, med, unit, currency, f"median({len(vals)})", len(vals), warning)
            )
        elif operation == "min":
            m = min(vals)
            results.append(MathResult("min", metric, m, unit, currency, f"min({len(vals)})", len(vals), warning))
        elif operation == "max":
            m = max(vals)
            results.append(MathResult("max", metric, m, unit, currency, f"max({len(vals)})", len(vals), warning))
        elif operation == "growth_pct" and len(vals) >= 2:
            # Group by entity first so multi-entity series never compare Entity A period 1 against Entity B period 2!
            by_entity: dict[str, list[FactRecord]] = {}
            for it in items:
                by_entity.setdefault(it.entity.strip(), []).append(it)
            multi_entity = len(by_entity) > 1
            emitted_per_entity = False
            for ent_name, ent_items in by_entity.items():
                if not any(x.period for x in ent_items):
                    if len(ent_items) < 2:
                        continue
                    v0 = ent_items[0].normalized_value if eff_norm else ent_items[0].value
                    v1 = ent_items[-1].normalized_value if eff_norm else ent_items[-1].value
                    lbl = f"{metric} [{ent_name}]" if multi_entity and ent_name else metric
                    if v0 != Decimal("0"):
                        g = (((v1 - v0) / abs(v0)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                        results.append(
                            MathResult(
                                "growth_pct",
                                lbl,
                                g,
                                "%",
                                currency,
                                f"(({format_decimal_plain(v1)} - {format_decimal_plain(v0)}) / |{format_decimal_plain(v0)}|) * 100",
                                len(ent_items),
                                warning,
                            )
                        )
                        emitted_per_entity = True
                    continue
                # Aggregate duplicate entries within the same (entity, period) before computing growth.
                per_totals: dict[str, Decimal] = {}
                for x in ent_items:
                    per_totals[x.period] = per_totals.get(x.period, Decimal("0")) + (x.normalized_value if eff_norm else x.value)
                ordered_p = sorted(per_totals.keys(), key=_period_sort_key)
                if len(ordered_p) >= 2:
                    v0, v1 = per_totals[ordered_p[0]], per_totals[ordered_p[-1]]
                    if v0 != Decimal("0"):
                        g = (((v1 - v0) / abs(v0)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                        lbl = f"{metric} [{ent_name}]" if multi_entity and ent_name else metric
                        results.append(
                            MathResult(
                                "growth_pct",
                                lbl,
                                g,
                                "%",
                                currency,
                                f"(({format_decimal_plain(v1)} - {format_decimal_plain(v0)}) / |{format_decimal_plain(v0)}|) * 100",
                                len(ent_items),
                                warning,
                            )
                        )
                        emitted_per_entity = True
            # When multiple entities exist, also emit consolidated period-over-period growth if periods align.
            if multi_entity and any(x.period for x in items):
                agg_per: dict[str, Decimal] = {}
                for x in items:
                    agg_per[x.period] = agg_per.get(x.period, Decimal("0")) + (x.normalized_value if eff_norm else x.value)
                ordered_all = sorted(agg_per.keys(), key=_period_sort_key)
                if len(ordered_all) >= 2:
                    v0, v1 = agg_per[ordered_all[0]], agg_per[ordered_all[-1]]
                    if v0 != Decimal("0"):
                        g = (((v1 - v0) / abs(v0)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                        results.append(
                            MathResult(
                                "growth_pct",
                                f"{metric} [جمع کل]",
                                g,
                                "%",
                                currency,
                                f"(({format_decimal_plain(v1)} - {format_decimal_plain(v0)}) / |{format_decimal_plain(v0)}|) * 100",
                                len(items),
                                warning,
                            )
                        )
            elif not emitted_per_entity and not multi_entity:
                ordered = sorted(items, key=lambda x: _period_sort_key(x.period)) if any(x.period for x in items) else items
                first_v = ordered[0].normalized_value if eff_norm else ordered[0].value
                last_v = ordered[-1].normalized_value if eff_norm else ordered[-1].value
                if first_v != Decimal("0"):
                    growth = (((last_v - first_v) / abs(first_v)) * Decimal("100")).quantize(
                        Decimal("0.01"), rounding=ROUND_HALF_UP
                    )
                    results.append(
                        MathResult(
                            "growth_pct",
                            metric,
                            growth,
                            "%",
                            currency,
                            f"(({format_decimal_plain(last_v)} - {format_decimal_plain(first_v)}) / |{format_decimal_plain(first_v)}|) * 100",
                            2,
                            warning,
                        )
                    )
    return results


_LIST_NUMBER_RE = re.compile(r"(?m)^[ \t]*(?:[-*>][ \t]+)?[0-9۰-۹٠-٩]{1,3}[.)\-][ \t]+")


def extract_numbers(text: str) -> list[tuple[Decimal, ...]]:
    """Read each number after removing citation marks and list numbers.

    "(25,000)" is a minus or plain brackets, and "۱۰-" is a minus or a clause number with a dash: keep both.
    """
    cleaned = _LIST_NUMBER_RE.sub(" ", _CITATION_BRACKET_RE.sub(" ", text or ""))
    found: list[tuple[Decimal, ...]] = []
    for match in _NUMBER_RE.findall(cleaned):
        match = _TRAILING_MARK.sub("", match)
        dec = parse_decimal_safe(match)
        if dec is not None:
            found.append((dec, -dec) if match.startswith("(") or match.endswith("-") else (dec,))
    return found


_SCALED_EVIDENCE_RE = re.compile(
    r"(\(?[-−]?[0-9۰-۹٠-٩][0-9۰-۹٠-٩,٬٫.]*-?\)?)\s*(میلیارد|میلیون|هزار|billion|million|thousand)",
    re.IGNORECASE,
)


def audit_numeric_grounding(
    *,
    answer_text: str,
    evidence_texts: list[str],
    math_results: list[MathResult] | None = None,
) -> NumericAuditResult:
    """Verify every quantitative claim matches evidence, scaled equivalents (هزار/میلیون/میلیارد), derived ratios, or deterministic math."""
    answer_nums = extract_numbers(answer_text)
    if not answer_nums:
        return NumericAuditResult(
            passed=True,
            checked_numbers=(),
            ungrounded_numbers=(),
            grounded_ratio=1.0,
        )

    base_evidence_nums: list[Decimal] = []
    allowed: set[Decimal] = set()
    scale_map = {
        "هزار": Decimal("1000"),
        "thousand": Decimal("1000"),
        "میلیون": Decimal("1000000"),
        "million": Decimal("1000000"),
        "میلیارد": Decimal("1000000000"),
        "billion": Decimal("1000000000"),
    }
    for ev in evidence_texts:
        for readings in extract_numbers(ev):
            allowed.update(readings)
            if len(base_evidence_nums) < 24 and readings[0] not in base_evidence_nums:
                base_evidence_nums.append(readings[0])
        # Also allow scaled forms (e.g., "2,500 میلیارد" -> 2,500,000,000,000 and 2,500,000 میلیون).
        for raw_n, sc_word in _SCALED_EVIDENCE_RE.findall(ev or ""):
            dec = parse_decimal_safe(raw_n)
            mult = scale_map.get(sc_word.lower())
            if dec is not None and mult is not None:
                full_val = dec * mult
                allowed.add(full_val)
                allowed.add(full_val / Decimal("1000"))
                allowed.add(full_val / Decimal("1000000"))

    # Allow 1-step exact derived arithmetic (sum, difference, ratio%, growth%) between key evidence numbers.
    for i in range(len(base_evidence_nums)):
        a = base_evidence_nums[i]
        for j in range(i + 1, len(base_evidence_nums)):
            b = base_evidence_nums[j]
            allowed.add(a + b)
            allowed.add(abs(a - b))
            allowed.add(b - a)
            allowed.add(a - b)
            if b != Decimal("0"):
                allowed.add(((a / b) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
                allowed.add((((a - b) / abs(b)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
            if a != Decimal("0"):
                allowed.add(((b / a) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
                allowed.add((((b - a) / abs(a)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))

    for mr in math_results or []:
        if mr.result.is_finite():
            allowed.add(mr.result)
            # Also accept rescaled displays (millions/billions/thousands) of deterministic math results.
            if abs(mr.result) >= Decimal("1000"):
                allowed.add((mr.result / Decimal("1000")).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP))
            if abs(mr.result) >= Decimal("1000000"):
                allowed.add((mr.result / Decimal("1000000")).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP))
            if abs(mr.result) >= Decimal("1000000000"):
                allowed.add((mr.result / Decimal("1000000000")).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP))

    def grounded(readings: tuple[Decimal, ...] | list[Decimal]) -> bool:
        return any(
            abs(dec - ref) <= max(Decimal("0.01"), abs(ref) * Decimal("0.0005")) for dec in readings for ref in allowed
        )

    # An answer may shorten a long amount: «۴۸۰ میلیارد» for 480,000,000,000 in the document.
    for raw_n, sc_word in _SCALED_EVIDENCE_RE.findall(answer_text):
        dec = parse_decimal_safe(raw_n)
        mult = scale_map.get(sc_word.lower())
        if dec is not None and mult is not None and grounded([dec * mult]):
            allowed.add(dec)

    ungrounded: list[str] = []
    for readings in answer_nums:
        if not grounded(readings):
            ungrounded.append(format_decimal_plain(readings[-1]))

    ratio = round((len(answer_nums) - len(ungrounded)) / len(answer_nums), 4)
    return NumericAuditResult(
        passed=len(ungrounded) == 0,
        checked_numbers=tuple(format_decimal_plain(readings[-1]) for readings in answer_nums),
        ungrounded_numbers=tuple(ungrounded),
        grounded_ratio=ratio,
    )


async def query_sql_numeric_facts(
    session: Any,
    *,
    document_ids: list[str],
    metric_keyword: str | None = None,
    entity_keyword: str | None = None,
    period_year: int | None = None,
) -> list[FactRecord]:
    """Load exact NUMERIC(28,8) facts from PostgreSQL under active RLS with optional period/metric/entity filters."""
    if not document_ids:
        return []
    from sqlalchemy import text

    sql = """
        SELECT
            f.metric, f.entity, f.period, f.numeric_value,
            COALESCE(f.scale_factor, 1) AS scale_factor,
            f.row_index, f.unit, f.currency, f.metadata_json,
            d.title AS source_title
        FROM extracted_facts f
        JOIN documents d ON d.id = f.document_id
        WHERE f.document_id = ANY(:doc_ids)
          AND d.is_deleted = false
    """
    params: dict[str, Any] = {"doc_ids": document_ids}
    if metric_keyword:
        sql += " AND f.metric ILIKE :kw"
        params["kw"] = f"%{metric_keyword}%"
    if entity_keyword:
        sql += " AND f.entity ILIKE :ent_kw"
        params["ent_kw"] = f"%{entity_keyword}%"
    if period_year is not None:
        year_ascii = to_ascii_digits(str(period_year))
        sql += " AND f.period ILIKE :yr_kw"
        params["yr_kw"] = f"%{year_ascii}%"

    sql += " ORDER BY f.period ASC, f.id ASC LIMIT 50000"

    rows = (await session.execute(text(sql), params)).mappings().all()
    out: list[FactRecord] = []
    for r in rows:
        meta = r["metadata_json"] if isinstance(r["metadata_json"], dict) else {}
        out.append(
            FactRecord(
                metric=str(r["metric"]),
                entity=str(r["entity"] or ""),
                period=str(r["period"] or ""),
                value=Decimal(str(r["numeric_value"])),
                unit=str(r["unit"] or ""),
                currency=str(r["currency"] or ""),
                source_title=str(r["source_title"] or ""),
                scale_factor=Decimal(str(r["scale_factor"] or "1")),
                is_summary_row=bool(meta.get("is_summary_row", False)),
                row_index=r["row_index"],
            )
        )
    return out
