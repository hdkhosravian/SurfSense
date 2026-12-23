"""Per-page Persian BiDi, Math/LaTeX, CID/PUA, and visual triage triggering selective VLM repair."""

from __future__ import annotations

import re
from dataclasses import dataclass

# Arabic Presentation Forms-A (FB50-FDFF) & Forms-B (FE70-FEFF) signal visual-glyph PDF corruption.
_PRESENTATION_FORM_RE = re.compile(r"[\uFB50-\uFDFF\uFE70-\uFEFF]")
_PUA_GLYPH_RE = re.compile(r"[\uE000-\uF8FF]")
_CID_ARTIFACT_RE = re.compile(r"\(cid:\d+\)", re.IGNORECASE)
_ISOLATED_GLYPH_RE = re.compile(r"(?:^|\s)[\u0621-\u06CC](?:\s+[\u0621-\u06CC]){3,}(?:\s|$)")

# Math/scientific symbols and broken multi-line equation patterns.
_MATH_SYMBOL_RE = re.compile(r"[∑∏∫∬∮√∂∇∞≈≠≤≥∈∉⊂⊃⊆⊇∪∩∀∃⇒⇔→←±×÷αβγδεζηθικλμνξπρστυφχψωΔΣΠΩλ]")
_LATEX_CMD_RE = re.compile(r"\\(?:frac|sum|int|prod|sqrt|lim|begin|end|alpha|beta|gamma|theta|sigma|partial|nabla|infty)\b")
_BROKEN_FORMULA_LINES_RE = re.compile(r"(?:^|\n)[a-zA-Z0-9∑∫√∂=+\-*/()]{1,4}\n[a-zA-Z0-9∑∫√∂=+\-*/()]{1,4}\n[a-zA-Z0-9∑∫√∂=+\-*/()]{1,4}(?:\n|$)")

# Reversed Jalali years next to Persian date nouns ("سال 3041" for "سال 1403"). A year that already starts with 13 or 14 is not reversed.
_REVERSED_JALALI_RE = re.compile(r"(?:سال|تاریخ|مورخ|دوره)\s+(?![1۱][34۳۴])[0-9۰-۹][0-9۰-۹][34۳۴][1۱]\b")

# Borderless tabular density: lines with >= 3 wide multi-space column gaps containing numbers.
_BORDERLESS_TABLE_LINE_RE = re.compile(r"(?:\S+\s{3,}\S+){2,}")

# Common Persian tokens written backwards when PDF text streams extract visually left-to-right.
_REVERSED_MARKERS = (
    "تسا",  # است
    "دوش",  # شود
    "یارب",  # برای
    "رارق",  # قرار
    "هدام",  # ماده
    "تکرش",  # شرکت
    "دنس",  # سند
    "شرازگ",  # گزارش
    "دنب",  # بند
    "خیرات",  # تاریخ
    "نوناق",  # قانون
    "غلبم",  # مبلغ
    "باسح",  # حساب
    "ترازو",  # وزارت
    "رامش",  # شمار
)


@dataclass(frozen=True, slots=True)
class PageTriageResult:
    page_number: int
    score: float  # 0.0 (broken/scan) .. 1.0 (clean text)
    needs_vlm: bool
    bidi_warning: bool
    reasons: tuple[str, ...]
    has_math: bool = False
    has_visuals: bool = False
    has_table_layout_risk: bool = False
    recommended_parser: str = "native"


@dataclass(frozen=True, slots=True)
class DocumentTriageReport:
    overall_score: float
    bidi_warning: bool
    vlm_page_numbers: tuple[int, ...]
    page_results: tuple[PageTriageResult, ...]
    math_page_numbers: tuple[int, ...] = ()
    visual_page_numbers: tuple[int, ...] = ()


def triage_page(
    page_number: int,
    text: str,
    *,
    image_count: int = 0,
    drawing_count: int = 0,
) -> PageTriageResult:
    """Evaluate a PDF page's extracted text & visual density for BiDi, math/CID corruption, or charts."""
    stripped = (text or "").strip()
    reasons: list[str] = []
    penalty = 0.0
    bidi_warning = False
    has_math = False
    has_visuals = False
    has_table_layout_risk = False

    if len(stripped) < 40:
        has_corruption = bool(
            _PRESENTATION_FORM_RE.search(stripped)
            or "\uFFFD" in stripped
            or _CID_ARTIFACT_RE.search(stripped)
            or _PUA_GLYPH_RE.search(stripped)
            or _ISOLATED_GLYPH_RE.search(stripped)
            or any(w in _REVERSED_MARKERS for w in stripped.split())
        )
        has_valid_letters = bool(re.search(r"[\u0621-\u06CCA-Za-z]{2,}", stripped))
        if (
            len(stripped) >= 3
            and image_count == 0
            and drawing_count <= 20
            and has_valid_letters
            and not has_corruption
        ):
            return PageTriageResult(
                page_number=page_number,
                score=0.95,
                needs_vlm=False,
                bidi_warning=False,
                reasons=(),
                has_math=bool(_MATH_SYMBOL_RE.search(stripped) or _LATEX_CMD_RE.search(stripped)),
                has_visuals=False,
                has_table_layout_risk=False,
                recommended_parser="native_layout",
            )
        return PageTriageResult(
            page_number=page_number,
            score=0.05,
            needs_vlm=True,
            bidi_warning=False,
            reasons=("header_only_or_scanned_page",),
            has_math=False,
            has_visuals=image_count > 0 or drawing_count > 20,
            has_table_layout_risk=False,
            recommended_parser="vlm_ocr",
        )

    total_chars = max(1, len(stripped))
    pres_count = len(_PRESENTATION_FORM_RE.findall(stripped))
    if pres_count / total_chars > 0.02:
        penalty += 0.45
        bidi_warning = True
        reasons.append("arabic_presentation_forms_detected")

    replacement_count = stripped.count("\uFFFD")
    if replacement_count >= 2 or (replacement_count / total_chars) > 0.005:
        penalty += 0.40
        reasons.append("unicode_replacement_chars")

    pua_count = len(_PUA_GLYPH_RE.findall(stripped))
    cid_count = len(_CID_ARTIFACT_RE.findall(stripped))
    if cid_count >= 1 or pua_count >= 3 or (pua_count / total_chars) > 0.005:
        penalty += 0.45
        has_math = True
        reasons.append("broken_cid_or_math_pua_glyphs")

    if _ISOLATED_GLYPH_RE.search(stripped):
        penalty += 0.35
        bidi_warning = True
        reasons.append("isolated_persian_glyphs")

    words = stripped.split()
    reversed_hits = sum(1 for w in words if w in _REVERSED_MARKERS)
    if reversed_hits >= 2:
        penalty += 0.50
        bidi_warning = True
        reasons.append("reversed_visual_persian_tokens")

    if _REVERSED_JALALI_RE.search(stripped):
        penalty += 0.35
        bidi_warning = True
        reasons.append("reversed_rtl_numeric_year")

    math_sym_count = len(_MATH_SYMBOL_RE.findall(stripped))
    latex_cmd_count = len(_LATEX_CMD_RE.findall(stripped))
    broken_formula_hits = len(_BROKEN_FORMULA_LINES_RE.findall(stripped))
    if math_sym_count >= 3 or latex_cmd_count >= 1 or broken_formula_hits >= 1:
        has_math = True
        if broken_formula_hits >= 1 and latex_cmd_count == 0:
            penalty += 0.38
            reasons.append("fragmented_math_layout_needs_latex_vlm")
        elif math_sym_count >= 6 and latex_cmd_count == 0:
            penalty += 0.25
            reasons.append("dense_unformatted_math_symbols")

    if image_count >= 2 or (image_count >= 1 and len(stripped) < 400) or drawing_count >= 80:
        has_visuals = True
        if image_count >= 1 and len(stripped) < 300:
            penalty += 0.38
            reasons.append("chart_or_figure_heavy_page")
        elif drawing_count >= 120:
            penalty += 0.20
            reasons.append("complex_vector_diagram_or_chart")

    borderless_lines = sum(1 for ln in stripped.splitlines() if _BORDERLESS_TABLE_LINE_RE.search(ln))
    if borderless_lines >= 5:
        has_table_layout_risk = True
        if borderless_lines >= 12:
            penalty += 0.15
            reasons.append("dense_borderless_tabular_layout")

    score = max(0.0, round(1.0 - penalty, 4))
    needs_vlm = score < 0.65 or bidi_warning or ("broken_cid_or_math_pua_glyphs" in reasons)
    if needs_vlm and has_math:
        recommended_parser = "vlm_latex"
    elif needs_vlm and has_visuals:
        recommended_parser = "vlm_visual"
    elif needs_vlm:
        recommended_parser = "vlm_ocr"
    else:
        recommended_parser = "native_layout"

    return PageTriageResult(
        page_number=page_number,
        score=score,
        needs_vlm=needs_vlm,
        bidi_warning=bidi_warning,
        reasons=tuple(reasons),
        has_math=has_math,
        has_visuals=has_visuals,
        has_table_layout_risk=has_table_layout_risk,
        recommended_parser=recommended_parser,
    )


def triage_pages(
    pages: list[str],
    *,
    page_visual_stats: list[tuple[int, int]] | None = None,
) -> DocumentTriageReport:
    if not pages:
        return DocumentTriageReport(
            overall_score=1.0,
            bidi_warning=False,
            vlm_page_numbers=(),
            page_results=(),
            math_page_numbers=(),
            visual_page_numbers=(),
        )
    results_list: list[PageTriageResult] = []
    for idx, page_text in enumerate(pages):
        img_cnt, draw_cnt = (
            page_visual_stats[idx]
            if page_visual_stats and idx < len(page_visual_stats)
            else (0, 0)
        )
        results_list.append(
            triage_page(idx + 1, page_text, image_count=img_cnt, drawing_count=draw_cnt)
        )
    results = tuple(results_list)
    avg_score = round(sum(r.score for r in results) / len(results), 4)
    vlm_pages = tuple(r.page_number for r in results if r.needs_vlm)
    math_pages = tuple(r.page_number for r in results if r.has_math)
    visual_pages = tuple(r.page_number for r in results if r.has_visuals)
    any_bidi = any(r.bidi_warning for r in results)
    return DocumentTriageReport(
        overall_score=avg_score,
        bidi_warning=any_bidi,
        vlm_page_numbers=vlm_pages,
        page_results=results,
        math_page_numbers=math_pages,
        visual_page_numbers=visual_pages,
    )
