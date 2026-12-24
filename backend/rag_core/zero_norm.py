"""Zero-normalization Persian/Arabic/English/Math tokenization & query-side-only variant expansion.

Stored document text is NEVER mutated. Orthographic (ی/ي, ک/ك), ZWNJ (\u200c),
Persian/Arabic/ASCII digit equivalences, and LaTeX/Unicode math aliases are generated strictly at query time.
"""

from __future__ import annotations

import re
from datetime import date

_PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
_ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"
_ASCII_DIGITS = "0123456789"

_TO_ASCII_DIGITS = str.maketrans(_PERSIAN_DIGITS + _ARABIC_DIGITS, _ASCII_DIGITS * 2)
_TO_PERSIAN_DIGITS = str.maketrans(_ASCII_DIGITS + _ARABIC_DIGITS, _PERSIAN_DIGITS * 2)

# Arabic letters, marks and digits, without Arabic punctuation (، ؛ ؟ ٪ ۔), which would stick to the word before it.
_WORD_CHARS = r"0-9a-zA-Z\u0610-\u061A\u0620-\u0669\u066E-\u06D3\u06D5-\u06FF"
_AMOUNT_RE = re.compile(r"\d{1,3}(?:[,٬]\d{3})+|\d{4,}")

# Keeps ZWNJ (\u200c), LaTeX commands (\frac, \alpha), and biomedical/chemical tokens intact.
_TOKEN_RE = re.compile(
    r"\\[a-zA-Z]+"
    r"|[" + _WORD_CHARS + r"\u200c]+(?:(?:[./\-_٫٬]|,(?=[0-9۰-۹٠-٩]{3}))[" + _WORD_CHARS + r"]+)*"
    r"|[∑∏∫∬∮√∂∇∞≈≠≤≥∈∉⊂⊃⊆⊇∪∩∀∃⇒⇔→←±×÷αβγδεζηθικλμνξπρστυφχψωΔΣΠΩ]"
)
_MATH_SYMBOL_CHARS = frozenset("∑∏∫∬∮√∂∇∞≈≠≤≥∈∉⊂⊃⊆⊇∪∩∀∃⇒⇔→←±×÷αβγδεζηθικλμνξπρστυφχψωΔΣΠΩ")

# Bidirectional LaTeX <-> Unicode math symbol equivalences (query-side only).
_LATEX_UNICODE_PAIRS: tuple[tuple[str, str], ...] = (
    ("\\sum", "∑"),
    ("\\prod", "∏"),
    ("\\int", "∫"),
    ("\\sqrt", "√"),
    ("\\partial", "∂"),
    ("\\nabla", "∇"),
    ("\\infty", "∞"),
    ("\\approx", "≈"),
    ("\\neq", "≠"),
    ("\\leq", "≤"),
    ("\\le", "≤"),
    ("\\geq", "≥"),
    ("\\ge", "≥"),
    ("\\in", "∈"),
    ("\\notin", "∉"),
    ("\\forall", "∀"),
    ("\\exists", "∃"),
    ("\\implies", "⇒"),
    ("\\iff", "⇔"),
    ("\\to", "→"),
    ("\\pm", "±"),
    ("\\times", "×"),
    ("\\alpha", "α"),
    ("\\beta", "β"),
    ("\\gamma", "γ"),
    ("\\delta", "δ"),
    ("\\epsilon", "ε"),
    ("\\theta", "θ"),
    ("\\lambda", "λ"),
    ("\\mu", "μ"),
    ("\\pi", "π"),
    ("\\rho", "ρ"),
    ("\\sigma", "σ"),
    ("\\tau", "τ"),
    ("\\phi", "φ"),
    ("\\omega", "ω"),
    ("\\Delta", "Δ"),
    ("\\Sigma", "Σ"),
    ("\\Omega", "Ω"),
)
_MATH_ALIAS_MAP: dict[str, set[str]] = {}
for _ltx, _uni in _LATEX_UNICODE_PAIRS:
    _ltx_low = _ltx.lower()
    _uni_low = _uni.lower()
    _MATH_ALIAS_MAP.setdefault(_ltx_low, set()).add(_uni_low)
    _MATH_ALIAS_MAP.setdefault(_ltx_low, set()).add(_ltx_low.lstrip("\\"))
    _MATH_ALIAS_MAP.setdefault(_uni_low, set()).add(_ltx_low)
    _MATH_ALIAS_MAP.setdefault(_uni_low, set()).add(_ltx_low.lstrip("\\"))

_PERSIAN_ZWNJ_SUFFIXES = ("ها", "های", "هایی", "تر", "ترین", "ام", "ات", "اش")

_JALALI_RE = re.compile(r"(?<!\d)(1[34]\d{2})[/\-](0?[1-9]|1[0-2])(?:[/\-](0?[1-9]|[12]\d|3[01]))?(?!\d)")

_JALALI_YEAR_RANGE_RE = re.compile(
    r"(?<!\d)(1[34]\d{2})\s*(?:[-–—/]|تا|الی|to|و|با|یا|نسبت\s+به|در\s+مقابل|مقابل|vs\.?|versus|and)\s*(?:سال\s+)?(1[34]\d{2})(?!\d)",
    re.IGNORECASE,
)

_GREGORIAN_YEAR_RANGE_RE = re.compile(
    r"(?<!\d)(19\d{2}|20\d{2})\s*(?:[-–—/]|تا|الی|to|و|با|یا|نسبت\s+به|در\s+مقابل|مقابل|vs\.?|versus|and)\s*(?:year\s+)?(19\d{2}|20\d{2})(?!\d)",
    re.IGNORECASE,
)

_JALALI_YEAR_CONTEXT_RE = re.compile(
    r"(?:"
    r"(?:سال(?:\s+مالی)?|دوره(?:\s+مالی)?|مورخ|تاریخ|بودجه|گزارش|عملکرد|ترازنامه|صورت(?:\s+مالی)?|عملکرد\s+سال|"
    r"فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند|بهار|تابستان|پاییز|زمستان|"
    r"year|fiscal|fy|jalali|shamsi)\s*[:\-،]?\s*(1[34]\d{2})(?!\d)"
    r"|"
    r"(?<!\d)(1[34]\d{2})\s*(?:شمسی|هجری|ه\.ش|ه‍\.ش)"
    r")",
    re.IGNORECASE,
)

_GREGORIAN_YEAR_CONTEXT_RE = re.compile(
    r"(?:year|fiscal|fy|سال|دوره|in|from|since)\s*[:\-،]?\s*(19\d{2}|20\d{2})(?!\d)",
    re.IGNORECASE,
)

_ISO_DATE_RE = re.compile(r"(?<!\d)(20\d{2}|19\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])(?!\d)")

def _stop_key(token: str) -> str:
    """One spelling for a word that documents write with Arabic letters or without the half-space."""
    return token.replace("\u200c", "").replace("ي", "ی").replace("ك", "ک").replace("ى", "ی")


# Words that carry no subject. A rare one, such as «دارد» in a pool of headings, would otherwise count as a
# strong match. Written and spoken forms; nouns such as «کار» and «سال» stay, because documents are about them.
_PERSIAN_STOPWORDS = frozenset(
    _stop_key(word)
    for word in """
    و در به از که را رو این آن اون با برای واسه تا بر هم یا اما ولی اگر اگه هر نیز یک یه نه
    است هست نیست هستند بود بودند بوده باشد باشند شود شوند شد شدند شده بشه میشه نمیشه
    می‌شود می‌شوند نمی‌شود کرد کردند کرده کردن کند کنند کنه کنن می‌کند می‌کنند نمی‌کند
    دارد دارند داره دارن داشت داشتند داشته ندارد دهد دهند داد دادند می‌دهد می‌دهند
    باید نباید می‌توان می‌تواند می‌توانند بتواند می‌تونه می‌تونن
    چیست چیه کیست کیه چقدر چقد چند چنده چه چی کدام کدوم کجا کجاست چرا چگونه چطور چطوری آیا کی
    های ها می نمی من تو او ما شما آنها ایشان خود همه هیچ چون وقتی توسط درباره مورد طبق
    دیگر دیگه همین همان همون چنین البته فقط حتی یعنی مثل مانند توی
    the and for with that this from are was were is of in to on at by an as it be or
    what which how when where who why does do did can
    """.split()
)


def to_ascii_digits(text: str) -> str:
    """Convert Persian/Arabic numerals to ASCII strictly for numeric/date parsing (never storage)."""
    return text.translate(_TO_ASCII_DIGITS)


def _jalali_to_iso_unchecked(jy: int, jm: int = 1, jd: int = 1) -> str:
    jy_adj = jy + 1595
    days = (
        -355668
        + (365 * jy_adj)
        + ((jy_adj // 33) * 8)
        + (((jy_adj % 33) + 3) // 4)
        + jd
        + ((jm - 1) * 31 if jm < 7 else ((jm - 7) * 30) + 186)
    )
    gy = 400 * (days // 146097)
    days %= 146097
    if days > 36524:
        days -= 1
        gy += 100 * (days // 36524)
        days %= 36524
        if days >= 365:
            days += 1
    gy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        gy += (days - 1) // 365
        days = (days - 1) % 365
    gd = days + 1
    is_leap = (gy % 4 == 0 and gy % 100 != 0) or (gy % 400 == 0)
    sal_a = [0, 31, 29 if is_leap else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    gm = 1
    while gm <= 12 and gd > sal_a[gm]:
        gd -= sal_a[gm]
        gm += 1
    return f"{gy:04d}-{gm:02d}-{gd:02d}"


def is_jalali_leap_year(jy: int) -> bool:
    """Determine whether a Jalali year has 366 days (Esfand has 30 days) using the Borkowski epoch."""
    d0 = date.fromisoformat(_jalali_to_iso_unchecked(jy, 1, 1))
    d1 = date.fromisoformat(_jalali_to_iso_unchecked(jy + 1, 1, 1))
    return (d1 - d0).days == 366


def is_valid_jalali_date(jy: int, jm: int, jd: int) -> bool:
    """Validate Jalali month/day bounds including Esfand day 30 only on leap years."""
    if jm < 1 or jm > 12 or jd < 1:
        return False
    if jm <= 6:
        return jd <= 31
    if jm <= 11:
        return jd <= 30
    return jd <= (30 if is_jalali_leap_year(jy) else 29)


def jalali_to_iso_date(jy: int, jm: int = 1, jd: int = 1) -> str:
    """Convert a validated Jalali (Solar Hijri) date to Gregorian YYYY-MM-DD."""
    if not is_valid_jalali_date(jy, jm, jd):
        raise ValueError(f"Invalid Jalali date: {jy:04d}/{jm:02d}/{jd:02d}")
    return _jalali_to_iso_unchecked(jy, jm, jd)


def to_jalali(day: date) -> tuple[int, int, int]:
    """Convert a Gregorian date to Jalali year, month and day."""
    year = day.year - 621
    start = date.fromisoformat(jalali_to_iso_date(year))
    if start > day:
        year -= 1
        start = date.fromisoformat(jalali_to_iso_date(year))
    passed = (day - start).days
    month = passed // 31 + 1 if passed < 186 else (passed - 186) // 30 + 7
    return year, month, passed - (month - 1) * 31 + 1 if passed < 186 else (passed - 186) % 30 + 1


def tokenize_zero_norm(text: str, *, include_math: bool = True) -> list[str]:
    """Tokenize verbatim text preserving Persian/Arabic script, ZWNJ, digits, and optional LaTeX/math symbols."""
    if not text:
        return []
    out: list[str] = []
    for raw in _TOKEN_RE.findall(text):
        if raw in _MATH_SYMBOL_CHARS:
            if include_math:
                out.append(raw.lower())
            continue
        if raw.startswith("\\"):
            if include_math and len(raw) >= 2:
                out.append(raw.lower())
            continue
        tok = raw.strip("._-/\u200c")
        if len(tok) < 2 and not tok.isdigit():
            continue
        lowered = tok.lower()
        if _stop_key(lowered) in _PERSIAN_STOPWORDS:
            continue
        out.append(lowered)
    return out


_PERSIAN_WORD_RE = re.compile("[\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]+")


def expand_token_variants(token: str) -> list[str]:
    """Generate query-side orthographic, ZWNJ (prefix + suffix), numeral, and LaTeX/Unicode math variants."""
    if not token:
        return []
    variants: set[str] = {token}

    # Math LaTeX <-> Unicode symbol aliases.
    if token in _MATH_ALIAS_MAP:
        variants.update(_MATH_ALIAS_MAP[token])

    # Persian vs Arabic Yeh/Kaf/Tah-Marbuta equivalence.
    persian_form = token.replace("ي", "ی").replace("ى", "ی").replace("ك", "ک").replace("ة", "ه")
    arabic_form = token.replace("ی", "ي").replace("ک", "ك")
    variants.update({persian_form, arabic_form})
    if persian_form.endswith("ی"):
        # Some Arabic keyboards write the last «ی» of a word as «ى».
        variants.add(f"{persian_form[:-1]}ى")

    # ZWNJ vs joined vs split variants for Persian compounds (prefixes می/نمی & suffixes ها/های/تر/ترین).
    for base in list(variants):
        if "\u200c" in base:
            variants.add(base.replace("\u200c", ""))
            for part in base.split("\u200c"):
                if len(part) >= 2:
                    variants.add(part)
        else:
            if base.startswith(("می", "نمی")) and len(base) > 4:
                prefix = "نمی" if base.startswith("نمی") else "می"
                variants.add(f"{prefix}\u200c{base[len(prefix):]}")
            for suffix in _PERSIAN_ZWNJ_SUFFIXES:
                if base.endswith(suffix) and len(base) > len(suffix) + 2:
                    stem = base[: -len(suffix)]
                    variants.add(f"{stem}\u200c{suffix}")
                    variants.add(stem)
                    break

    # Number and the indefinite «ی»: a question says «دارو» or «دارویی» where the document says «داروهای».
    # There is no Persian stemmer here, so the question word brings these forms along.
    if _PERSIAN_WORD_RE.fullmatch(persian_form) and len(persian_form) >= 3:
        if not persian_form.endswith(("ها", "های")):
            variants.update(f"{persian_form}{joint}{plural}" for joint in ("", "\u200c") for plural in ("ها", "های"))
        for ending in ("یی", "ی"):
            if persian_form.endswith(ending) and len(persian_form) - len(ending) >= 3:
                variants.add(persian_form[: -len(ending)])
                break

    # An amount is written with or without thousands separators.
    if _AMOUNT_RE.fullmatch(token):
        plain = token.translate(_TO_ASCII_DIGITS).replace(",", "").replace("٬", "")
        variants.update({plain, f"{int(plain):,}", f"{int(plain):,}".replace(",", "٬")})

    # Digit script variants (ASCII <-> Persian).
    for base in list(variants):
        ascii_d = base.translate(_TO_ASCII_DIGITS)
        persian_d = base.translate(_TO_PERSIAN_DIGITS)
        variants.add(ascii_d)
        variants.add(persian_d)

    # Preserve the exact query token at index 0 so sparse/lexical position decay prioritizes it.
    rest = sorted(v for v in variants if v and v != token)
    return [token, *rest]


def expand_query_variants(query: str) -> list[list[str]]:
    """Return one variant group per meaningful query token for coverage & sparse expansion."""
    tokens = tokenize_zero_norm(query)
    seen: set[str] = set()
    groups: list[list[str]] = []
    for tok in tokens:
        if tok in seen:
            continue
        seen.add(tok)
        groups.append(expand_token_variants(tok))
    return groups


def extract_temporal_markers(text: str) -> dict[str, object]:
    """Extract Jalali (13xx/14xx) dates, Jalali/Gregorian years, and derived ISO validity bounds."""
    ascii_view = to_ascii_digits(text or "")
    jalali_matches = [
        m
        for m in _JALALI_RE.finditer(ascii_view)
        if is_valid_jalali_date(int(m.group(1)), int(m.group(2)), int(m.group(3)) if m.group(3) else 1)
    ]
    iso_matches = list(_ISO_DATE_RE.finditer(ascii_view))

    years_seen: list[int] = []
    seen_set: set[int] = set()

    def _add_year(yr: int) -> None:
        if 1300 <= yr <= 1499 and yr not in seen_set:
            seen_set.add(yr)
            years_seen.append(yr)

    for m in jalali_matches:
        _add_year(int(m.group(1)))

    for m in _JALALI_YEAR_RANGE_RE.finditer(ascii_view):
        _add_year(int(m.group(1)))
        _add_year(int(m.group(2)))

    for m in _JALALI_YEAR_CONTEXT_RE.finditer(ascii_view):
        for g in m.groups():
            if g is not None:
                _add_year(int(g))

    gregorian_years: list[int] = []
    for m in _GREGORIAN_YEAR_RANGE_RE.finditer(ascii_view):
        for grp in (int(m.group(1)), int(m.group(2))):
            if grp not in gregorian_years:
                gregorian_years.append(grp)
    for m in _GREGORIAN_YEAR_CONTEXT_RE.finditer(ascii_view):
        yr = int(m.group(1))
        if yr not in gregorian_years:
            gregorian_years.append(yr)

    iso_candidates: list[str] = [m.group(0) for m in iso_matches]
    if jalali_matches:
        first = jalali_matches[0]
        jalali_year: int | None = int(first.group(1))
        jalali_month: int | None = int(first.group(2))
        jalali_date: str | None = first.group(0)
        for m in jalali_matches:
            y = int(m.group(1))
            mo = int(m.group(2))
            d = int(m.group(3)) if m.group(3) else 1
            iso_candidates.append(jalali_to_iso_date(y, mo, d))
    elif years_seen:
        from datetime import date, timedelta

        jalali_year = years_seen[0]
        jalali_month = None
        jalali_date = None
        iso_candidates.append(jalali_to_iso_date(min(years_seen), 1, 1))
        next_nowruz = date.fromisoformat(jalali_to_iso_date(max(years_seen) + 1, 1, 1))
        iso_candidates.append((next_nowruz - timedelta(days=1)).isoformat())
    else:
        jalali_year = None
        jalali_month = None
        jalali_date = None

    if gregorian_years and not iso_candidates:
        iso_candidates.append(f"{min(gregorian_years):04d}-01-01")
        iso_candidates.append(f"{max(gregorian_years):04d}-12-31")

    iso_date = iso_matches[0].group(0) if iso_matches else (iso_candidates[0] if iso_candidates else None)
    valid_from = min(iso_candidates) if iso_candidates else None
    valid_to = max(iso_candidates) if iso_candidates else None

    return {
        "jalali_date": jalali_date,
        "jalali_year": jalali_year,
        "jalali_years": years_seen,
        "jalali_month": jalali_month,
        "gregorian_years": gregorian_years,
        "iso_date": iso_date,
        "valid_from": valid_from,
        "valid_to": valid_to,
    }


def extract_query_date_range(query: str) -> tuple[str | None, str | None]:
    """Return normalized (valid_from_iso, valid_to_iso) range extracted from a user query."""
    markers = extract_temporal_markers(query)
    vf = markers.get("valid_from")
    vt = markers.get("valid_to")
    return (str(vf) if vf else None, str(vt) if vt else None)
