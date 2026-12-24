"""Read numbers from cells and sentences as Decimal, and tell figure columns from identifiers and units."""

from __future__ import annotations

import re
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation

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

def is_identifier_column(header: str) -> bool:
    return bool(ID_COL_RE.match((header or "").strip()))


def is_reference_range_column(header: str) -> bool:
    return bool(REF_RANGE_COL_RE.search((header or "").strip()))


def is_unit_column(header: str) -> bool:
    return bool(UNIT_COL_RE.match((header or "").strip()))


def is_summary_row_label(label: str) -> bool:
    return bool(TOTAL_SUMMARY_ROW_RE.match((label or "").strip()))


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
