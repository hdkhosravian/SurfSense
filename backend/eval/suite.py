"""Pure-Python 10-slice adversarial Persian RAG evaluation harness asserting >= 80/100."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from calculation.compute import compute
from calculation.request import CalcRequest, PeriodRef
from ledger.fact import LedgerFact
from ledger.periods import parse_period
from rag_core.hybrid_scorer import (
    CandidateChunk,
    build_superseding_document_map,
    evaluate_abstention_gate,
    rescore_hybrid_candidates,
)
from rag_core.persian_triage import triage_page
from rag_core.query_planner import plan_query
from rag_core.unified_chunker import build_unified_hierarchy
from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm
from research.number_check import check_numbers, unsupported


@dataclass(frozen=True, slots=True)
class EvalSliceResult:
    slice_id: str
    title: str
    passed: bool
    score: float
    details: str


def run_ten_slice_persian_eval() -> dict[str, Any]:
    """Execute all 10 adversarial Persian RAG slices deterministically and compute weighted score."""
    results: list[EvalSliceResult] = []

    # Slice 1: Zero-norm script & digit invariance (ک/ك, ی/ي, ZWNJ, Persian/Arabic/Latin digits).
    variants = expand_query_variants("می‌خواهیم گزارش مالی سال ۱۴۰۳ شرکت را بررسی کنیم")
    flat = {v for grp in variants for v in grp}
    s1_ok = "1403" in flat and ("میخواهیم" in flat or "می\u200cخواهیم" in flat)
    results.append(
        EvalSliceResult(
            slice_id="slice_01_zero_norm",
            title="گونه‌های نویسه فارسی و عربی، نیم‌فاصله و رقم‌ها",
            passed=s1_ok,
            score=100.0 if s1_ok else 0.0,
            details=f"Expanded {len(variants)} token groups without mutating source text.",
        )
    )

    # Slice 2: Persian BiDi & Mojibake PDF Triage detection.
    clean_triage = triage_page(1, "ماده ۱: کلیه پرداخت‌های مالی سال ۱۴۰۳ مطابق آیین‌نامه اجرایی انجام می‌شود.")
    garbled_triage = triage_page(2, "\ufffd\ufffd ﮎﮌ 12345 ??? \ufffd")
    s2_ok = (not clean_triage.needs_vlm) and garbled_triage.needs_vlm
    results.append(
        EvalSliceResult(
            slice_id="slice_02_persian_triage",
            title="تشخیص صفحه‌های خراب PDF",
            passed=s2_ok,
            score=100.0 if s2_ok else 0.0,
            details=f"clean={clean_triage.score}, garbled={garbled_triage.score}",
        )
    )

    # Slice 3: Cross-page table & paragraph stitching in Unified Chunker.
    doc_md = (
        "## صفحه 1\n"
        "# بخش اول\n\nاین یک پاراگراف ادامه\u200cدار در انتهای صفحه اول است که به صفحه دوم متصل می\u200cشود\n"
        "## صفحه 2\n"
        "و در ابتدای صفحه دوم بدون شکست جمله ادامه پیدا می\u200cکند.\n\n"
        "| شاخص | مقدار |\n|---|---|\n| درآمد | 1200 |\n"
        "## صفحه 3\n"
        "| هزینه | 800 |\n"
    )
    chunked = build_unified_hierarchy(doc_id="eval_doc", raw_text=doc_md)
    table_chunks = [c for c in chunked.chunks if c.is_table]
    s3_ok = bool(chunked.sections) and bool(table_chunks) and ("800" in table_chunks[0].text and "1200" in table_chunks[0].text)
    results.append(
        EvalSliceResult(
            slice_id="slice_03_cross_page_stitch",
            title="پیوند جدول و بند میان دو صفحه",
            passed=s3_ok,
            score=100.0 if s3_ok else 0.0,
            details=f"sections={len(chunked.sections)}, chunks={len(chunked.chunks)}, stitched={chunked.stitched_page_breaks}",
        )
    )

    # Slice 4: Query planner intent routing & dynamic semantic weight.
    p_exact = plan_query("متن دقیق ماده ۱۴ قانون کار در مورد تعلیق چیست؟")
    p_math = plan_query("مجموع درآمد سال ۱۴۰۳ نسبت به ۱۴۰۲ چقدر رشد داشته است؟")
    s4_ok = (
        p_exact.intent == "exact_lookup"
        and p_exact.semantic_weight < 0.5
        and p_math.needs_math_engine
        # A comparison needs both years; one year as a filter would drop the other.
        and p_math.jalali_years == (1402, 1403)
    )
    results.append(
        EvalSliceResult(
            slice_id="slice_04_query_planner",
            title="تشخیص نوع پرسش و سال شمسی",
            passed=s4_ok,
            score=100.0 if s4_ok else 0.0,
            details=f"exact={p_exact.intent}({p_exact.semantic_weight}), math={p_math.intent}(years={p_math.jalali_years})",
        )
    )

    # Slice 5: ADR 0033 cosineFloor + 6-field lexical + bitemporal boost.
    cands = [
        CandidateChunk(
            chunk_id="c_old",
            document_id="d1",
            parent_section_id="s1",
            text="گزارش درآمد شرکت در سال ۱۴۰۲ برابر با ۵۰۰ میلیارد ریال است.",
            heading="گزارش مالی ۱۴۰۲",
            dense_cosine=0.72,
            jalali_year=1402,
        ),
        CandidateChunk(
            chunk_id="c_new",
            document_id="d2",
            parent_section_id="s2",
            text="گزارش درآمد شرکت در سال ۱۴۰۳ برابر با ۷۲۰ میلیارد ریال است.",
            heading="گزارش مالی ۱۴۰۳",
            dense_cosine=0.72,
            jalali_year=1403,
        ),
    ]
    ranked = rescore_hybrid_candidates(
        query="گزارش درآمد سال ۱۴۰۳",
        candidates=cands,
        target_jalali_year=1403,
        cosine_floor=0.32,
        top_k=2,
    )
    s5_ok = len(ranked) == 2 and ranked[0].candidate.chunk_id == "c_new" and ranked[0].bitemporal_multiplier == 1.15
    results.append(
        EvalSliceResult(
            slice_id="slice_05_bitemporal_hybrid",
            title="امتیازدهی ترکیبی و تاریخ اعتبار سند",
            passed=s5_ok,
            score=100.0 if s5_ok else 0.0,
            details=f"top={ranked[0].candidate.chunk_id}, score={ranked[0].final_score}",
        )
    )

    # Slice 6: Strict Abstention Gate against unrelated corpus.
    weak = rescore_hybrid_candidates(
        query="پروتکل رمزنگاری کوانتومی ماهواره‌ای",
        candidates=[
            CandidateChunk(
                chunk_id="c_irrel",
                document_id="d9",
                parent_section_id=None,
                text="دستور پخت قرمه‌سبزی با سبزی معطر و لوبیا قرمز.",
                dense_cosine=0.21,
            )
        ],
        cosine_floor=0.32,
    )
    abst = evaluate_abstention_gate(weak)
    s6_ok = abst.abstain
    results.append(
        EvalSliceResult(
            slice_id="slice_06_abstention_gate",
            title="خودداری از پاسخ بدون مدرک",
            passed=s6_ok,
            score=100.0 if s6_ok else 0.0,
            details=f"abstained={abst.abstain}",
        )
    )

    # Slice 7: Transitive amendment chain resolution (A <- B <- C).
    smap = build_superseding_document_map([("doc_B", "doc_A"), ("doc_C", "doc_B")])
    s7_ok = smap.get("doc_A") == "doc_C" and smap.get("doc_B") == "doc_C"
    results.append(
        EvalSliceResult(
            slice_id="slice_07_transitive_amendments",
            title="زنجیره اصلاحیه‌های حقوقی",
            passed=s7_ok,
            score=100.0 if s7_ok else 0.0,
            details=f"resolved={smap}",
        )
    )

    # Slice 8: the same figure in two reports counts once, and the sum keeps every digit.
    year = parse_period("1403")
    assert year is not None
    facts = [
        LedgerFact(
            f"f{i}", doc, "revenue", company, year.start, year.end,
            value=amount, printed=amount, scale=Decimal(1), step=Decimal("0.01"), currency="IRR",
        )
        for i, (doc, company, amount) in enumerate(
            [("d1", "الف", Decimal("1250.50")), ("d2", "الف", Decimal("1250.50")), ("d1", "ب", Decimal("749.50"))]
        )
    ]
    total = compute(CalcRequest(operation="total", concept="revenue", periods=[PeriodRef(start=year.start, end=year.end)]), facts)
    s8_ok = bool(total.lines) and total.lines[0].value == Decimal("2000.00")
    results.append(
        EvalSliceResult(
            slice_id="slice_08_decimal_math",
            title="محاسبه دقیق اعشاری",
            passed=s8_ok,
            score=100.0 if s8_ok else 0.0,
            details=f"sum={total.lines[0].value if total.lines else None}",
        )
    )

    # Slice 9: a number that no cited passage states is found.
    source = ["درآمد 2,000 میلیارد ریال"]
    good = unsupported(check_numbers("درآمد کل 2000 میلیارد ریال بود [1].", passages=source))
    bad = unsupported(check_numbers("درآمد کل 99999 میلیارد ریال بود [1].", passages=source))
    s9_ok = not good and len(bad) == 1
    results.append(
        EvalSliceResult(
            slice_id="slice_09_numeric_audit",
            title="کنترل عددهای پاسخ با منبع",
            passed=s9_ok,
            score=100.0 if s9_ok else 0.0,
            details=f"refused={bad}, wrongly_refused={good}",
        )
    )

    # Slice 10: Tokenization preserves exact verbatim Persian digits & identifiers without destructive normalization.
    toks = tokenize_zero_norm("شناسه سند RFC-2026 و ماده ۱۲")
    s10_ok = "rfc-2026" in toks and "۱۲" in toks
    results.append(
        EvalSliceResult(
            slice_id="slice_10_identifier_integrity",
            title="حفظ شناسه‌ها و شماره بندها",
            passed=s10_ok,
            score=100.0 if s10_ok else 0.0,
            details=f"tokens={toks}",
        )
    )

    overall = round(sum(r.score for r in results) / len(results), 2)
    return {
        "overallScore": overall,
        "passed": overall >= 80.0,
        "threshold": 80.0,
        "sliceCount": len(results),
        "slices": [
            {
                "id": r.slice_id,
                "title": r.title,
                "passed": r.passed,
                "score": r.score,
                "details": r.details,
            }
            for r in results
        ],
    }
