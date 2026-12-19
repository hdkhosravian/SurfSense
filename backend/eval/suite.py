"""Pure-Python 10-slice adversarial Persian RAG evaluation harness asserting >= 80/100."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from typing import Any

from rag_core.fact_math import FactRecord, audit_numeric_grounding, compute_fact_math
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
            title="Zero-Norm Persian/Arabic/ZWNJ & Digit Expansion",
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
            title="Per-Page Persian BiDi/OCR Triage",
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
            title="Cross-Page Table & Paragraph Stitching",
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
        and p_math.jalali_year == 1403
    )
    results.append(
        EvalSliceResult(
            slice_id="slice_04_query_planner",
            title="Intent Routing & Jalali Year Extraction",
            passed=s4_ok,
            score=100.0 if s4_ok else 0.0,
            details=f"exact={p_exact.intent}({p_exact.semantic_weight}), math={p_math.intent}(year={p_math.jalali_year})",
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
            title="Bitemporal Boost & ADR 0033 Hybrid Rescoring",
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
            title="Hallucination Prevention via Abstention Gate",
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
            title="Transitive Legal Amendment Chain Resolution",
            passed=s7_ok,
            score=100.0 if s7_ok else 0.0,
            details=f"resolved={smap}",
        )
    )

    # Slice 8: Exact Decimal SQL Fact Math engine.
    facts = [
        FactRecord("درآمد", "شرکت الف", "1403", Decimal("1250.50"), "میلیارد", "IRR"),
        FactRecord("درآمد", "شرکت ب", "1403", Decimal("749.50"), "میلیارد", "IRR"),
    ]
    sums = compute_fact_math(facts, "sum")
    s8_ok = bool(sums) and sums[0].result == Decimal("2000.00")
    results.append(
        EvalSliceResult(
            slice_id="slice_08_decimal_math",
            title="Exact NUMERIC(28,8) Fact Math Engine",
            passed=s8_ok,
            score=100.0 if s8_ok else 0.0,
            details=f"sum={sums[0].result if sums else None}",
        )
    )

    # Slice 9: Post-Generation Numeric Grounding Audit catches fabricated numbers.
    audit_good = audit_numeric_grounding(
        answer_text="درآمد کل برابر 2000 میلیارد ریال بود.",
        evidence_texts=["درآمد 1250.50 و 749.50"],
        math_results=sums,
    )
    audit_bad = audit_numeric_grounding(
        answer_text="درآمد کل برابر 99999 میلیارد ریال بود.",
        evidence_texts=["درآمد 1250.50 و 749.50"],
        math_results=sums,
    )
    s9_ok = audit_good.passed and (not audit_bad.passed)
    results.append(
        EvalSliceResult(
            slice_id="slice_09_numeric_audit",
            title="Post-Generation Numeric Grounding Audit",
            passed=s9_ok,
            score=100.0 if s9_ok else 0.0,
            details=f"good={audit_good.passed}, hallucination_caught={not audit_bad.passed}",
        )
    )

    # Slice 10: Tokenization preserves exact verbatim Persian digits & identifiers without destructive normalization.
    toks = tokenize_zero_norm("شناسه سند RFC-2026 و ماده ۱۲")
    s10_ok = "rfc-2026" in toks and "۱۲" in toks
    results.append(
        EvalSliceResult(
            slice_id="slice_10_identifier_integrity",
            title="Alphanumeric Identifier & Clause Integrity",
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


def run_four_domain_rag_v2_eval() -> dict[str, Any]:
    """Benchmark all 4 target document domains: Simple, Math/LaTeX, 2,000+ Row Financial, Mixed Accounting+Legal+Medical."""
    from rag_core.binary_parser import extract_smart_table_from_matrix
    from rag_core.contextual_enricher import build_deterministic_chunk_context, collect_document_glossary
    from rag_core.fact_math import FactRecord, extract_prose_facts, parse_financial_cell
    from rag_core.knowledge_graph import build_document_kg_artifacts, run_hipporag_ppr
    from rag_core.pg_table_analytics import (
        AnalyticsQuerySpec,
        build_safe_pg_analytics_query,
        execute_inmemory_table_analytics,
        infer_analytics_spec_from_query,
    )
    from rag_core.sparse_encoder import encode_six_field_sparse
    from rag_core.zero_norm import jalali_to_iso_date

    results: list[EvalSliceResult] = []

    # Domain 1: Simple Persian/English Memo (clean chunking, contextual header, zero text mutation).
    simple_text = (
        "# دستورالعمل دورکاری\n\n"
        "کارکنان می‌توانند دو روز در هفته با هماهنگی مدیر مستقیم به صورت دورکاری فعالیت کنند.\n"
        "ساعات پاسخگویی ۹ صبح تا ۱۷ عصر می‌باشد."
    )
    simple_h = build_unified_hierarchy(doc_id="d_simple", raw_text=simple_text)
    d1_ctx = build_deterministic_chunk_context(
        chunk=simple_h.chunks[0],
        document_title="دستورالعمل دورکاری ۱۴۰۳",
        section_schema={"domains": ["hr"], "sectionSummary": "قوانین دورکاری و ساعات پاسخگویی"},
    )
    d1_ok = (
        len(simple_h.chunks) == 1
        and "دورکاری" in simple_h.chunks[0].text
        and "دستورالعمل دورکاری ۱۴۰۳" in d1_ctx
        and simple_h.chunks[0].text.strip().endswith("می‌باشد.")
    )
    results.append(
        EvalSliceResult(
            slice_id="domain_01_simple_doc",
            title="Simple Document Zero-Noise Chunking & Contextual Header",
            passed=d1_ok,
            score=100.0 if d1_ok else 0.0,
            details=f"chunks={len(simple_h.chunks)}, ctx_len={len(d1_ctx)}",
        )
    )

    # Domain 2: Mathematical Principles (LaTeX equation atomicity, Theorem+Proof cohesion, symbol retrieval).
    math_doc = (
        "## قضیه ۱.۱ (نابرابری کوشی-شوارتز)\n\n"
        "برای هر دو بردار $u, v \\in \\mathbb{R}^n$ رابطه زیر برقرار است:\n\n"
        "$$\n\\left| \\sum_{i=1}^{n} u_i v_i \\right|^2 \\le \\left( \\sum_{i=1}^{n} u_i^2 \\right) \\left( \\sum_{i=1}^{n} v_i^2 \\right)\n$$\n\n"
        "اثبات: تابع درجه دوم $f(t) = \\sum_{i=1}^{n} (u_i + t v_i)^2 \\ge 0$ را در نظر می‌گیریم. "
        "چون این عبارت برای هر $t \\in \\mathbb{R}$ نامنفی است، مبین آن غیرمثبت بوده و حکم ثابت می‌شود."
    )
    math_h = build_unified_hierarchy(doc_id="d_math", raw_text=math_doc, child_target_tokens=80)
    math_chunks = [c for c in math_h.chunks if c.has_math]
    intact_eq = any("\\left| \\sum_{i=1}^{n} u_i v_i \\right|^2" in c.text and "\\le" in c.text for c in math_chunks)
    math_plan = plan_query("اثبات قضیه کوشی-شوارتز و فرمول \\sum چیست؟")
    math_sparse = encode_six_field_sparse(text=math_doc, heading="قضیه ۱.۱")
    d2_ok = bool(math_chunks) and intact_eq and math_plan.intent == "math_proof_lookup" and bool(math_sparse.indices)
    results.append(
        EvalSliceResult(
            slice_id="domain_02_math_latex",
            title="Mathematical Theorem+Proof Atomicity & LaTeX Retrieval",
            passed=d2_ok,
            score=100.0 if d2_ok else 0.0,
            details=f"math_chunks={len(math_chunks)}, intact_eq={intact_eq}, intent={math_plan.intent}",
        )
    )

    # Domain 3: Financial Document with 2,400 Tabular Rows (scale banner, accounting parentheses, GROUP BY, Top-N, Ratio, Growth).
    matrix: list[list[Any]] = [
        ["صورت درآمد و هزینه شعب (ارقام به میلیون ریال)"],
        ["ردیف", "شعبه", "سال", "درآمد", "سود خالص"],
    ]
    branches = ["تهران", "اصفهان", "شیراز", "تبریز", "مشهد", "اهواز"]
    facts_2400: list[FactRecord] = []
    for i in range(1, 2401):
        br = branches[i % len(branches)]
        yr = "1402" if i <= 1200 else "1403"
        rev = 100 + (i % 50)
        net = -25 if (i % 10 == 0) else 30
        rev_str = f"{rev:,}"
        net_str = f"({abs(net)})" if net < 0 else str(net)
        if i <= 12:
            matrix.append([str(i), br, yr, rev_str, net_str])
        v_rev, sc_rev, cur_rev, _ = parse_financial_cell(rev_str, table_scale=Decimal("1000000"), default_currency="IRR")
        v_net, sc_net, cur_net, _ = parse_financial_cell(net_str, table_scale=Decimal("1000000"), default_currency="IRR")
        assert v_rev is not None and v_net is not None
        facts_2400.append(FactRecord("درآمد", br, yr, v_rev, "میلیون ریال", cur_rev, "financial.xlsx", sc_rev))
        facts_2400.append(FactRecord("سود خالص", br, yr, v_net, "میلیون ریال", cur_net, "financial.xlsx", sc_net))
    matrix.append(["", "جمع کل", "", "1500", "250"])

    smart_tbl = extract_smart_table_from_matrix(matrix, sheet_name="IncomeStmt")
    top3_spec = infer_analytics_spec_from_query("3 شعبه با بیشترین درآمد در سال ۱۴۰۳ کدامند؟", jalali_year=1403, metric_keyword="درآمد")
    assert top3_spec is not None
    top3_res = execute_inmemory_table_analytics(facts_2400, top3_spec)
    ratio_spec = AnalyticsQuerySpec(operation="ratio", metric_keyword="سود خالص", secondary_metric_keyword="درآمد", period_filter="1403")
    ratio_res = execute_inmemory_table_analytics(facts_2400, ratio_spec)
    pg_sql, pg_params = build_safe_pg_analytics_query(top3_spec, ["doc_fin_1"])
    d3_ok = (
        smart_tbl is not None
        and smart_tbl.scale_factor == 1_000_000.0
        and smart_tbl.currency_hint == "IRR"
        and len(top3_res.rows) == 3
        and top3_res.total_matched_rows == 1200
        and bool(ratio_res.rows)
        and ":doc_ids" in pg_sql
        and "doc_ids" in pg_params
    )
    results.append(
        EvalSliceResult(
            slice_id="domain_03_financial_2400_rows",
            title="2,400-Row Scaled Financial Table & PostgreSQL Analytics",
            passed=d3_ok,
            score=100.0 if d3_ok else 0.0,
            details=f"scale={smart_tbl.scale_factor if smart_tbl else None}, top3={len(top3_res.rows)}, matched={top3_res.total_matched_rows}",
        )
    )

    # Domain 4: Long Mixed-Domain PDF (Accounting + Legal + Medical) with Aliases, Cross-References, Glossary, and HippoRAG 2 PPR.
    mixed_doc = (
        "# فصل اول: تعاریف و طرفین قرارداد\n\n"
        "در این سند، «پیمانکار» به معنای شرکت مهندسی پارس‌مدیکال است. «جریمه تأخیر» معادل ۰.۵ درصد مبلغ کل قرارداد به ازای هر روز است.\n\n"
        "# ماده ۷: تعهدات پزشکی و آزمایشگاهی\n\n"
        "پیمانکار متعهد به پایش بیماران دیابتی با شاخص HbA1c برابر با 7.4 درصد می‌باشد. "
        "در صورت عدم انطباق، جریمه تأخیر طبق ماده ۱۲ اعمال می‌گردد.\n\n"
        "# ماده ۱۲: تسویه مالی و ضمانت‌نامه\n\n"
        "بانک سپهر ضامن تعهدات شرکت مهندسی پارس‌مدیکال به مبلغ ۵۰۰ میلیون ریال در تاریخ ۱۴۰۳/۰۹/۱۵ می‌باشد."
    )
    mixed_h = build_unified_hierarchy(
        doc_id="d_mixed",
        raw_text=mixed_doc,
        child_target_tokens=30,
        short_doc_collapse_tokens=0,
        tiny_parent_tokens=0,
    )
    sec_schemas: dict[str, dict[str, Any]] = {}
    for s in mixed_h.sections:
        if "فصل اول" in s.heading_path:
            sec_schemas[s.section_id] = {
                "domains": ["legal"],
                "definedTerms": [{"term": "جریمه تأخیر", "definition": "۰.۵ درصد مبلغ کل قرارداد به ازای هر روز"}],
                "entities": [{"name": "شرکت مهندسی پارس‌مدیکال", "type": "organization", "aliases": ["پیمانکار"]}],
                "relations": [],
                "crossReferences": [],
            }
        elif "ماده ۷" in s.heading_path:
            sec_schemas[s.section_id] = {
                "domains": ["medical", "legal"],
                "entities": [{"name": "پیمانکار", "type": "organization"}, {"name": "HbA1c", "type": "clinical_metric"}],
                "relations": [{"source": "پیمانکار", "relation": "monitors", "target": "HbA1c"}],
                "crossReferences": ["ماده ۱۲"],
            }
        else:
            sec_schemas[s.section_id] = {
                "domains": ["finance", "legal"],
                "entities": [{"name": "بانک سپهر", "type": "organization"}, {"name": "شرکت مهندسی پارس‌مدیکال", "type": "organization"}],
                "relations": [{"source": "بانک سپهر", "relation": "guarantees", "target": "شرکت مهندسی پارس‌مدیکال"}],
                "crossReferences": [],
            }

    kg = build_document_kg_artifacts(
        owner_id="u1",
        container_type="workspace",
        container_id="ws1",
        document_id="d_mixed",
        sections=list(mixed_h.sections),
        chunks=list(mixed_h.chunks),
        section_schemas=sec_schemas,
    )
    ppr = run_hipporag_ppr(
        query="ضامن مالی پیمانکار در صورت تخلف پزشکی HbA1c و جریمه ماده ۱۲ کیست؟",
        entities=list(kg.entities),
        edges=list(kg.edges),
        entity_chunks=list(kg.entity_chunks),
        cross_refs=list(kg.cross_refs),
    )
    prose_facts = extract_prose_facts(mixed_doc, source_title="mixed.pdf")
    doc_gloss = collect_document_glossary(sec_schemas)
    iso_dt = jalali_to_iso_date(1403, 9, 15)
    d4_ok = (
        bool(ppr.ranked_chunk_scores)
        and bool(ppr.relational_paths)
        and bool(ppr.resolved_cross_ref_chunk_ids)
        and any("جریمه تأخیر" == g["term"] for g in doc_gloss)
        and len(prose_facts) >= 1
        and iso_dt == "2024-12-05"
    )
    results.append(
        EvalSliceResult(
            slice_id="domain_04_mixed_multidomain_kg",
            title="Mixed Accounting+Legal+Medical PDF with Aliases, Cross-Refs & HippoRAG PPR",
            passed=d4_ok,
            score=100.0 if d4_ok else 0.0,
            details=f"entities={len(kg.entities)}, paths={len(ppr.relational_paths)}, xrefs={len(ppr.resolved_cross_ref_chunk_ids)}, iso={iso_dt}",
        )
    )

    overall = round(sum(r.score for r in results) / len(results), 2)
    return {
        "overallScore": overall,
        "passed": overall >= 90.0,
        "threshold": 90.0,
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
