"""Comprehensive unit tests for late-2026 RAG v2 pipeline upgrades across all 4 document domains (Postgres-only)."""

from __future__ import annotations

import unittest
from decimal import Decimal

from eval.suite import run_four_domain_rag_v2_eval
from rag_core.binary_parser import (
    detect_table_scale_and_currency,
    extract_smart_table_from_matrix,
    extract_tables_from_markdown,
    reconstruct_multicolumn_reading_order,
    strip_repeated_headers_footers,
)
from rag_core.contextual_enricher import (
    bind_glossary_for_text,
    build_deterministic_chunk_context,
    collect_document_glossary,
)
from rag_core.fact_math import (
    FactRecord,
    compute_fact_math,
    extract_prose_facts,
    is_identifier_column,
    is_reference_range_column,
    is_summary_row_label,
    is_unit_column,
    parse_decimal_safe,
    parse_financial_cell,
)
from rag_core.hybrid_scorer import CandidateChunk, rescore_hybrid_candidates
from rag_core.knowledge_graph import (
    build_document_kg_artifacts,
    canonicalize_entity_key,
    normalize_ref_key,
    run_hipporag_ppr,
)
from rag_core.persian_triage import triage_page, triage_pages
from rag_core.pg_table_analytics import (
    AnalyticsQuerySpec,
    build_safe_pg_analytics_query,
    execute_inmemory_table_analytics,
    infer_analytics_spec_from_query,
)
from rag_core.query_planner import plan_query
from rag_core.sparse_encoder import encode_six_field_sparse, encode_sparse_query
from rag_core.unified_chunker import build_unified_hierarchy, collect_semantic_boundary_candidates
from rag_core.zero_norm import (
    expand_query_variants,
    extract_query_date_range,
    extract_temporal_markers,
    jalali_to_iso_date,
    tokenize_zero_norm,
)


class TestPhase1And2ParsingAndTriage(unittest.TestCase):
    def test_triage_detects_cid_pua_math_and_charts(self) -> None:
        cid_page = triage_page(1, "متن خراب (cid:42) (cid:19) \ue001\ue002\ue003")
        self.assertTrue(cid_page.needs_vlm)
        self.assertEqual(cid_page.recommended_parser, "vlm_ocr")

        math_page = triage_page(2, "Theorem 1: \\sum_{i=1}^n x_i^2 \\le \\int_0^1 f(t) dt + α β γ")
        self.assertTrue(math_page.has_math)

        chart_page = triage_page(3, "نمودار درآمد", image_count=2, drawing_count=35)
        self.assertTrue(chart_page.has_visuals)
        self.assertTrue(chart_page.needs_vlm)

        report = triage_pages(["متن ساده فارسی برای بررسی."])
        self.assertEqual(report.math_page_numbers, ())
        self.assertFalse(report.bidi_warning)

    def test_multicolumn_reading_order_rtl_and_ltr(self) -> None:
        # RTL 2-column layout (>=2 blocks per column): right column (x=320..560) MUST precede left column (x=40..280).
        rtl_blocks = [
            (40.0, 20.0, 560.0, 60.0, "تیتر سراسری صفحه اول"),
            (40.0, 100.0, 280.0, 150.0, "ستون چپ پاراگراف سوم فارسی"),
            (40.0, 170.0, 280.0, 220.0, "ستون چپ پاراگراف چهارم فارسی"),
            (320.0, 100.0, 560.0, 150.0, "ستون راست پاراگراف اول فارسی"),
            (320.0, 170.0, 560.0, 220.0, "ستون راست پاراگراف دوم فارسی"),
        ]
        ordered = reconstruct_multicolumn_reading_order(rtl_blocks, page_width=600.0)
        self.assertLess(ordered.index("تیتر سراسری"), ordered.index("ستون راست پاراگراف اول"))
        self.assertLess(ordered.index("ستون راست پاراگراف دوم"), ordered.index("ستون چپ پاراگراف سوم"))

    def test_strip_repeated_headers_and_footers(self) -> None:
        pages = [
            "گزارش سالانه شرکت پارس ۱۴۰۳\nمحتوای صفحه ۱ درباره درآمد.\nمحرمانه - شرکت پارس",
            "گزارش سالانه شرکت پارس ۱۴۰۳\nمحتوای صفحه ۲ درباره هزینه.\nمحرمانه - شرکت پارس",
            "گزارش سالانه شرکت پارس ۱۴۰۳\nمحتوای صفحه ۳ درباره سود.\nمحرمانه - شرکت پارس",
            "گزارش سالانه شرکت پارس ۱۴۰۳\nمحتوای صفحه ۴ درباره مالیات.\nمحرمانه - شرکت پارس",
        ]
        cleaned = strip_repeated_headers_footers(pages)
        self.assertEqual(len(cleaned), 4)
        self.assertTrue(all("گزارش سالانه شرکت پارس ۱۴۰۳" not in p for p in cleaned))
        self.assertTrue(all("محرمانه - شرکت پارس" not in p for p in cleaned))
        self.assertIn("محتوای صفحه ۱", cleaned[0])

    def test_smart_financial_table_banner_merged_headers_and_footnotes(self) -> None:
        matrix = [
            ["صورت وضعیت مالی شرکت نمونه"],
            ["(ارقام به میلیون ریال)"],
            ["", "درآمد عملیاتی", "", "هزینه"],
            ["شرح", "۱۴۰۲", "۱۴۰۳", "۱۴۰۳"],
            ["فروش داخلی", "1,200", "1,800", "(450)"],
            ["فروش صادراتی", "300", "500", "(100)"],
            ["* یادداشت ۱: ارقام حسابرسی شده است."],
        ]
        tbl = extract_smart_table_from_matrix(matrix, sheet_name="BalanceSheet")
        self.assertIsNotNone(tbl)
        assert tbl is not None
        self.assertEqual(tbl.scale_factor, 1_000_000.0)
        self.assertEqual(tbl.currency_hint, "IRR")
        self.assertEqual(len(tbl.rows), 2)
        self.assertTrue(any("۱۴۰۳" in h for h in tbl.headers))
        self.assertTrue(any("یادداشت ۱" in fn for fn in tbl.footnotes))

    def test_extract_tables_from_vlm_markdown(self) -> None:
        md = (
            "تراز آزمایشی (میلیارد ریال)\n\n"
            "| سرفصل | مانده ۱۴۰۲ | مانده ۱۴۰۳ |\n"
            "| --- | --- | --- |\n"
            "| نقد و بانک | 120 | 185 |\n"
            "| بدهی جاری | (40) | (55) |\n"
        )
        tables = extract_tables_from_markdown(md, page_number=4)
        self.assertEqual(len(tables), 1)
        self.assertEqual(tables[0].scale_factor, 1_000_000_000.0)
        self.assertEqual(tables[0].currency_hint, "IRR")
        self.assertEqual(len(tables[0].rows), 2)


class TestPhase3ZeroNormAstChunkerAndContextualEnricher(unittest.TestCase):
    def test_math_aware_zero_norm_and_jalali_iso(self) -> None:
        toks = tokenize_zero_norm(r"رابطه \sum_{i=1}^n \alpha_i \le \infty در تاریخ ۱۴۰۳/۰۹/۱۵")
        self.assertIn(r"\sum", toks)
        self.assertIn(r"\alpha", toks)
        self.assertIn(r"\le", toks)

        variants = expand_query_variants(r"مقدار \alpha و کتاب‌های مالی")
        flat = {v for grp in variants for v in grp}
        self.assertIn("α", flat)
        self.assertTrue("کتاب" in flat or "کتابهای" in flat)

        self.assertEqual(jalali_to_iso_date(1403, 9, 15), "2024-12-05")
        tm = extract_temporal_markers("تاریخ گزارش ۱۴۰۳/۰۹/۱۵")
        self.assertEqual(tm["iso_date"], "2024-12-05")
        vf, vt = extract_query_date_range("از سال ۱۴۰۱ تا ۱۴۰۳")
        self.assertEqual(vf, "2022-03-21")
        self.assertEqual(vt, "2025-03-20")

    def test_ast_chunker_preserves_display_math_proof_and_abbreviations(self) -> None:
        doc = (
            "## Theorem 2.1: Spectral Bound\n\n"
            "According to Eq. 2.1 and Dr. Ahmadi, the operator norm satisfies:\n\n"
            "$$\n\\|A\\|_2 = \\sup_{x \\ne 0} \\frac{\\|Ax\\|_2}{\\|x\\|_2} \\le \\sqrt{\\|A\\|_1 \\|A\\|_\\infty}\n$$\n\n"
            "Proof: Using Cauchy-Schwarz inequality on $y = Ax$, we obtain the bound directly.\n"
        )
        h = build_unified_hierarchy(doc_id="math_doc", raw_text=doc, child_target_tokens=60)
        self.assertTrue(any(c.has_math for c in h.chunks))
        # Ensure display equation was NEVER split across chunks.
        eq_chunks = [c for c in h.chunks if "\\sup_{x \\ne 0}" in c.text]
        self.assertEqual(len(eq_chunks), 1)
        self.assertIn("\\sqrt{\\|A\\|_1 \\|A\\|_\\infty}", eq_chunks[0].text)
        self.assertTrue(any("\\sup" in sym or "\\frac" in sym for sym in eq_chunks[0].formula_symbols))

    def test_fair_whole_document_boundary_sampling(self) -> None:
        # Build a large doc exceeding parent_max_tokens across multiple sections; ensure late sections are sampled too.
        sections = [f"# بخش {i}\n" + "\n".join(f"خط شماره {j} در بخش {i} شامل متن تحلیلی مفصل است." for j in range(120)) for i in range(1, 5)]
        big_text = "\n\n".join(sections)
        cands = collect_semantic_boundary_candidates(big_text, parent_max_tokens=400, max_candidates=120)
        self.assertGreater(len(cands), 20)
        self.assertLessEqual(len(cands), 120)
        # Must sample lines from both early and late parts of the document.
        self.assertGreater(max(cands.keys()), 300)

    def test_contextual_enricher_never_mutates_chunk_text(self) -> None:
        raw = "# ماده ۵\n\nپیمانکار موظف به پرداخت جریمه تأخیر می‌باشد."
        h = build_unified_hierarchy(doc_id="c1", raw_text=raw)
        chk = h.chunks[0]
        original_text = chk.text
        sec_schemas = {
            "s_def": {"definedTerms": [{"term": "جریمه تأخیر", "definition": "۰.۵ درصد به ازای هر روز"}]},
            chk.parent_section_id: {"domains": ["legal"], "sectionSummary": "تعهدات تاخیر پیمانکار", "entities": [{"name": "پیمانکار"}]},
        }
        glossary = collect_document_glossary(sec_schemas)
        ctx = build_deterministic_chunk_context(
            chunk=chk,
            document_title="قرارداد EPC",
            section_schema=sec_schemas[chk.parent_section_id],
            doc_glossary=glossary,
            unit_scale_banner="میلیون ریال",
        )
        self.assertEqual(chk.text, original_text)
        self.assertIn("قرارداد EPC", ctx)
        self.assertIn("جریمه تأخیر", ctx)
        self.assertIn("میلیون ریال", ctx)
        self.assertEqual(len(bind_glossary_for_text(chk.text, glossary)), 1)


class TestPhase4FinancialAnalyticsAndGuards(unittest.TestCase):
    def test_accounting_parentheses_rtl_minus_and_clinical_range_guard(self) -> None:
        self.assertEqual(parse_decimal_safe("(25,000)"), Decimal("-25000"))
        self.assertEqual(parse_decimal_safe("12,500-"), Decimal("-12500"))
        self.assertIsNone(parse_decimal_safe("70 - 110"))
        self.assertIsNone(parse_decimal_safe("1403/05/12"))

        self.assertTrue(is_identifier_column("ردیف"))
        self.assertTrue(is_identifier_column("Invoice No."))
        self.assertTrue(is_reference_range_column("محدوده نرمال"))
        self.assertTrue(is_unit_column("واحد"))
        self.assertTrue(is_summary_row_label("جمع کل"))

        val, scale, cur, _ = parse_financial_cell("(45.5) میلیون ریال")
        self.assertEqual(val, Decimal("-45.5"))
        self.assertEqual(scale, Decimal("1000000"))
        self.assertEqual(cur, "IRR")

    def test_prose_fact_extraction_and_summary_row_exclusion(self) -> None:
        prose = "میزان HbA1c برابر با 7.4 % و درآمد سالانه معادل 1,250 میلیون ریال می‌باشد."
        pf = extract_prose_facts(prose, source_title="report.pdf")
        self.assertGreaterEqual(len(pf), 2)

        facts = [
            FactRecord("درآمد", "تهران", "1403", Decimal("100"), "ریال", "IRR"),
            FactRecord("درآمد", "شیراز", "1403", Decimal("200"), "ریال", "IRR"),
            FactRecord("درآمد", "جمع کل", "1403", Decimal("300"), "ریال", "IRR", is_summary_row=True),
        ]
        sums = compute_fact_math(facts, "sum")
        self.assertEqual(sums[0].result, Decimal("300"))
        med = compute_fact_math(facts, "median")
        self.assertEqual(med[0].result, Decimal("150"))

    def test_pg_analytics_sql_injection_safety_and_aggregations(self) -> None:
        # Invalid operation must raise ValueError.
        with self.assertRaises(ValueError):
            build_safe_pg_analytics_query(AnalyticsQuerySpec(operation="DROP TABLE documents"), ["d1"])

        # Adversarial keyword must stay strictly bound in params, never interpolated into SQL.
        evil_kw = "درآمد'; DROP TABLE users; --"
        spec = AnalyticsQuerySpec(
            operation="top_n",
            metric_keyword=evil_kw,
            group_by="entity",
            limit=5,
        )
        sql, params = build_safe_pg_analytics_query(spec, ["doc_1"])
        self.assertNotIn("DROP TABLE", sql)
        self.assertIn(":metric_kw", sql)
        self.assertEqual(params["metric_kw"], f"%{evil_kw}%")
        self.assertIn("f.entity AS grp_label", sql)

        # In-memory Decimal twin validates GROUP BY, Top-N, Ratio, Growth, Median, StdDev.
        facts = [
            FactRecord("درآمد", "شعبه الف", "1402", Decimal("100"), "میلیون", "IRR"),
            FactRecord("درآمد", "شعبه الف", "1403", Decimal("150"), "میلیون", "IRR"),
            FactRecord("درآمد", "شعبه ب", "1403", Decimal("300"), "میلیون", "IRR"),
            FactRecord("سود", "شعبه ب", "1403", Decimal("90"), "میلیون", "IRR"),
        ]
        growth_spec = infer_analytics_spec_from_query("رشد درآمد شعبه الف چقدر بوده است؟", metric_keyword="درآمد", entity_keyword="شعبه الف")
        assert growth_spec is not None
        g_res = execute_inmemory_table_analytics(facts, growth_spec)
        self.assertEqual(g_res.rows[0].value, Decimal("50.00"))


class TestPhase5And6KnowledgeGraphPlannerAndHybridScorer(unittest.TestCase):
    def test_hipporag_ppr_resolves_aliases_relations_and_cross_refs(self) -> None:
        doc = (
            "# فصل ۱\n\nشرکت آلفا (پیمانکار) مسئول اجرای پروژه است.\n\n"
            "# ماده ۷\n\nدر صورت تخلف پیمانکار، جریمه مطابق ماده ۱۲ اعمال می‌شود.\n\n"
            "# ماده ۱۲\n\nبانک ملی ضامن شرکت آلفا می‌باشد."
        )
        h = build_unified_hierarchy(
            doc_id="kg_doc",
            raw_text=doc,
            child_target_tokens=20,
            short_doc_collapse_tokens=0,
            tiny_parent_tokens=0,
        )
        schemas: dict[str, dict[str, object]] = {}
        for s in h.sections:
            if "فصل ۱" in s.heading_path:
                schemas[s.section_id] = {
                    "entities": [{"name": "شرکت آلفا", "type": "organization", "aliases": ["پیمانکار"]}],
                    "relations": [],
                    "crossReferences": [],
                }
            elif "ماده ۷" in s.heading_path:
                schemas[s.section_id] = {
                    "entities": [{"name": "پیمانکار", "type": "organization"}],
                    "relations": [],
                    "crossReferences": ["ماده ۱۲"],
                }
            else:
                schemas[s.section_id] = {
                    "entities": [{"name": "بانک ملی", "type": "organization"}, {"name": "شرکت آلفا", "type": "organization"}],
                    "relations": [{"source": "بانک ملی", "relation": "guarantees", "target": "شرکت آلفا"}],
                    "crossReferences": [],
                }
        kg = build_document_kg_artifacts(
            owner_id="u1",
            container_type="workspace",
            container_id="w1",
            document_id="kg_doc",
            sections=list(h.sections),
            chunks=list(h.chunks),
            section_schemas=schemas,
        )
        # Alias merging: "پیمانکار" merged into "شرکت آلفا".
        self.assertEqual(len(kg.entities), 2)
        self.assertEqual(normalize_ref_key("ماده ۱۲"), "ماده:12")
        self.assertEqual(canonicalize_entity_key("شركت آلفا"), "شرکت آلفا")

        ppr = run_hipporag_ppr(
            query="ضامن پیمانکار طبق ماده ۱۲ کیست؟",
            entities=list(kg.entities),
            edges=list(kg.edges),
            entity_chunks=list(kg.entity_chunks),
            cross_refs=list(kg.cross_refs),
        )
        self.assertTrue(ppr.ranked_chunk_scores)
        self.assertTrue(any("guarantees" in p for p in ppr.relational_paths))
        self.assertTrue(len(ppr.resolved_cross_ref_chunk_ids) >= 1)

    def test_planner_history_coreference_and_graph_hybrid_boost(self) -> None:
        hist = [
            {"role": "user", "content": "گزارش مالی «شرکت فولاد مبارکه» در سال ۱۴۰۳ چیست؟"},
            {"role": "assistant", "content": "درآمد آن گزارش شده است."},
        ]
        plan = plan_query("سود خالص آن چقدر است؟", history=hist)
        self.assertIn("شرکت فولاد مبارکه", plan.resolved_query)

        sparse = encode_sparse_query("متفورمین هیدروکلراید")
        self.assertGreater(len(sparse.indices), 2)  # Includes character 4-gram fallback for rare medical words.

        c_plain = CandidateChunk(chunk_id="c1", document_id="d1", parent_section_id="s1", text="قرارداد پروژه", dense_cosine=0.65)
        c_graph = CandidateChunk(
            chunk_id="c2",
            document_id="d1",
            parent_section_id="s2",
            text="قرارداد پروژه",
            dense_cosine=0.65,
            graph_ppr_score=0.95,
            parent_section_boost=0.85,
        )
        ranked = rescore_hybrid_candidates(query="قرارداد پروژه", candidates=[c_plain, c_graph], cosine_floor=0.32)
        self.assertEqual(ranked[0].candidate.chunk_id, "c2")

    def test_four_domain_rag_v2_eval_passes(self) -> None:
        report = run_four_domain_rag_v2_eval()
        self.assertEqual(report["sliceCount"], 4)
        self.assertTrue(report["passed"], msg=str(report))
        self.assertGreaterEqual(report["overallScore"], 90.0)


class TestQABugFixesRegression(unittest.TestCase):
    def test_scale_banner_beats_footnote_and_ignores_monetary_amounts(self) -> None:
        # Bug #23: Explicit banner "(میلیون ریال)" must not be overridden by footnote amount "۵۰۰ میلیارد ریال".
        scale, scale_label, currency, _unit = detect_table_scale_and_currency(
            ["صورت سود و زیان (ارقام به میلیون ریال)"],
            footnote_lines=["یادداشت: وام بانکی ۵۰۰ میلیارد ریال در سال بعد تسویه می‌شود."],
        )
        self.assertEqual(scale, 1_000_000.0)
        self.assertEqual(currency, "IRR")
        self.assertIn("میلیون", scale_label)

    def test_csv_semicolon_cp1256_and_html_table_parsing(self) -> None:
        # Bug #33: cp1256 semicolon-delimited CSV and HTML table extraction.
        import asyncio
        from rag_core.binary_parser import parse_binary_document

        csv_text = "شرح;1402;1403\nفروش;100;150\nسود;20;35\n"
        parsed_csv = asyncio.run(parse_binary_document(data=csv_text.encode("cp1256"), filename="report.csv"))
        self.assertEqual(len(parsed_csv.tables), 1)
        self.assertEqual(len(parsed_csv.tables[0].headers), 3)
        self.assertEqual(len(parsed_csv.tables[0].rows), 2)

        html_doc = (
            "<html><body><h2>گزارش مالی</h2>"
            "<table><tr><th>شرح</th><th>مبلغ</th></tr>"
            "<tr><td>درآمد</td><td>500</td></tr></table></body></html>"
        ).encode("utf-8")
        parsed_html = asyncio.run(parse_binary_document(data=html_doc, filename="statement.html"))
        self.assertEqual(len(parsed_html.tables), 1)
        self.assertEqual(parsed_html.tables[0].rows[0].get("شرح"), "درآمد")

    def test_three_column_pdf_and_numbered_running_headers(self) -> None:
        # Bug #34: 3-column LTR layout reads left -> middle -> right.
        blocks_3col = [
            (20.0, 100.0, 180.0, 140.0, "Col1 A text"),
            (20.0, 160.0, 180.0, 200.0, "Col1 B text"),
            (220.0, 100.0, 380.0, 140.0, "Col2 A text"),
            (220.0, 160.0, 380.0, 200.0, "Col2 B text"),
            (420.0, 100.0, 580.0, 140.0, "Col3 A text"),
            (420.0, 160.0, 580.0, 200.0, "Col3 B text"),
        ]
        ordered = reconstruct_multicolumn_reading_order(blocks_3col, page_width=600.0)
        self.assertLess(ordered.index("Col1 B"), ordered.index("Col2 A"))
        self.assertLess(ordered.index("Col2 B"), ordered.index("Col3 A"))

        # Bug #35: Running footers with changing page numbers must be stripped.
        pages = [
            "گزارش سالانه\nمتن اصلی یک\nصفحه ۱ از ۴",
            "گزارش سالانه\nمتن اصلی دو\nصفحه ۲ از ۴",
            "گزارش سالانه\nمتن اصلی سه\nصفحه ۳ از ۴",
            "گزارش سالانه\nمتن اصلی چهار\nصفحه ۴ از ۴",
        ]
        cleaned = strip_repeated_headers_footers(pages)
        self.assertTrue(all("صفحه" not in p for p in cleaned))
        self.assertIn("متن اصلی یک", cleaned[0])

    def test_clean_short_cover_page_does_not_trigger_vlm_ocr(self) -> None:
        # Bug #36: Short clean text cover page should stay native_layout.
        res = triage_page(1, "گزارش سالانه ۱۴۰۴", image_count=0, drawing_count=0)
        self.assertFalse(res.needs_vlm)
        self.assertEqual(res.recommended_parser, "native_layout")
        self.assertGreaterEqual(res.score, 0.9)

    def test_currency_dollar_vs_inline_math_and_legal_article_preservation(self) -> None:
        # Bug #37: Currency dollar values must not trigger has_math.
        h_curr = build_unified_hierarchy(doc_id="cur1", raw_text="فروش برابر $100 و سود خالص برابر $20 ثبت شد.")
        self.assertFalse(any(c.has_math for c in h_curr.chunks))

        # Bug #38: Distinct legal articles must never be collapsed into a single section.
        legal_doc = (
            "ماده ۱\nموضوع قرارداد ارائه خدمات فنی است.\n\n"
            "ماده ۲\nمدت قرارداد یک سال شمسی است.\n\n"
            "ماده ۳\nمبلغ کل قرارداد یک میلیارد ریال است."
        )
        h_legal = build_unified_hierarchy(doc_id="leg1", raw_text=legal_doc)
        self.assertGreaterEqual(len(h_legal.sections), 3)

    def test_schema_medical_word_boundary_and_glossary_word_boundary(self) -> None:
        # Bug #39: "html" / "yaml" / "xml" must NOT trigger medical/phi tags.
        from rag_core.schema_extractor import extract_section_schema_heuristic
        from rag_core.unified_chunker import ChunkSection

        sec = ChunkSection(
            section_id="sec_tech",
            position=0,
            heading_path="تنظیمات فنی",
            page_start=1,
            page_end=1,
            start_line=1,
            end_line=1,
            token_estimate=20,
            text="فایل پیکربندی html و yaml و xml برای استقرار سرویس mlops بررسی شد.",
        )
        schema = extract_section_schema_heuristic(sec)
        self.assertNotIn("medical", schema["domains"])
        self.assertNotIn("phi", schema["sensitivityFlags"])

        # Bug #40: Word-boundary glossary binding + Arabic/Persian kaf/yeh normalization.
        glossary = [
            {"term": "شرکت", "definition": "شخص حقوقی ثبت‌شده"},
            {"term": "سود", "definition": "درآمد منهای هزینه"},
        ]
        bound_false = bind_glossary_for_text("دریافت سودیاب و مسدودیت حساب بررسی شد.", glossary)
        self.assertEqual(bound_false, [])
        bound_arabic = bind_glossary_for_text("اساسنامه شركت الف تصويب شد.", glossary)
        self.assertEqual(len(bound_arabic), 1)
        self.assertEqual(bound_arabic[0]["term"], "شرکت")

    def test_jalali_leap_year_validation(self) -> None:
        # Bug #41: 1402 is NOT a Jalali leap year (1402/12/30 invalid); 1403 IS a leap year.
        with self.assertRaises(ValueError):
            jalali_to_iso_date(1402, 12, 30)
        self.assertEqual(jalali_to_iso_date(1403, 12, 30), "2025-03-20")
        tm_bad = extract_temporal_markers("تاریخ نادرست 1402/12/30 در متن")
        self.assertIsNone(tm_bad.get("iso_date"))

    def test_kg_ordinals_anchor_only_and_word_boundary_ppr(self) -> None:
        # Bug #42: Persian ordinals normalize to digits.
        self.assertEqual(normalize_ref_key("ماده اول"), "ماده:1")
        self.assertEqual(normalize_ref_key("فصل سوم"), "فصل:3")

        # Bug #43: Short entity name "ال" must not match as substring of longer words like "مالیات"/"سالانه".
        from rag_core.knowledge_graph import KgEntityArtifact, KgEntityChunkArtifact

        ents = [KgEntityArtifact("e1", "ال", "ال", "organization", (), ("general",))]
        links = [KgEntityChunkArtifact("l1", "e1", "d1", "c1", "s1", 1)]
        ppr_miss = run_hipporag_ppr(
            query="مالیات سالانه شرکت چقدر است؟",
            entities=ents,
            edges=[],
            entity_chunks=links,
            cross_refs=[],
        )
        self.assertEqual(ppr_miss.matched_entities, ())

    def test_hybrid_scorer_batch_sigmoid_and_fact_math_double_scale_and_growth(self) -> None:
        # Bug #1 & #27: Batch sigmoid preserves monotonic order across positive and negative logits.
        from rag_core.hybrid_scorer import merge_cross_encoder_results

        c1 = CandidateChunk("c1", "d1", "s1", "سود شرکت ۱۴۰۳", dense_cosine=0.7)
        c2 = CandidateChunk("c2", "d1", "s2", "سود شرکت ۱۴۰۳", dense_cosine=0.7)
        base = rescore_hybrid_candidates(query="سود شرکت ۱۴۰۳", candidates=[c2, c1], cosine_floor=0.3)
        merged = merge_cross_encoder_results(
            base,
            [{"index": 0, "relevance_score": -4.0}, {"index": 1, "relevance_score": 4.0}],
            top_k=2,
        )
        self.assertEqual(merged[0].candidate.chunk_id, base[1].candidate.chunk_id)
        self.assertGreater(merged[0].final_score, merged[1].final_score)

        # Bug #15 & #16: Prose extraction avoids double-scaling; growth_pct groups per entity.
        pf = extract_prose_facts("درآمد سالانه معادل 1,250 میلیون ریال می‌باشد.", source_title="f.pdf")
        rev_fact = [f for f in pf if "درآمد" in f.metric][0]
        self.assertEqual(rev_fact.normalized_value, Decimal("1250000000"))

        growth_facts = [
            FactRecord("درآمد", "شعبه الف", "1402", Decimal("100"), "ریال", "IRR"),
            FactRecord("درآمد", "شعبه الف", "1403", Decimal("150"), "ریال", "IRR"),
            FactRecord("درآمد", "شعبه ب", "1402", Decimal("200"), "ریال", "IRR"),
            FactRecord("درآمد", "شعبه ب", "1403", Decimal("250"), "ریال", "IRR"),
        ]
        g_res = compute_fact_math(growth_facts, "growth_pct")
        by_lbl = {r.metric: r.result for r in g_res}
        self.assertEqual(by_lbl["درآمد [شعبه الف]"], Decimal("50.00"))
        self.assertEqual(by_lbl["درآمد [شعبه ب]"], Decimal("25.00"))

    def test_pg_analytics_row_lookup_and_threshold_filter(self) -> None:
        # Bug #14 & #18: row_lookup and threshold filtering work cleanly.
        facts = [
            FactRecord("درآمد", "شعبه الف", "1403", Decimal("80"), "میلیون", "IRR"),
            FactRecord("درآمد", "شعبه ب", "1403", Decimal("250"), "میلیون", "IRR"),
        ]
        spec_gt = infer_analytics_spec_from_query("شعبه‌هایی که درآمد بالای 100 دارند کدامند؟", metric_keyword="درآمد")
        self.assertIsNotNone(spec_gt)
        assert spec_gt is not None
        self.assertEqual(spec_gt.operation, "row_lookup")
        self.assertEqual(spec_gt.min_value, Decimal("100"))
        res_gt = execute_inmemory_table_analytics(facts, spec_gt)
        self.assertEqual(len(res_gt.rows), 1)
        self.assertEqual(res_gt.rows[0].group_label, "شعبه ب")

        spec_lookup = AnalyticsQuerySpec(operation="row_lookup", metric_keyword="درآمد", entity_keyword="شعبه الف")
        sql, params = build_safe_pg_analytics_query(spec_lookup, ["doc_1"])
        self.assertIn("f.entity AS grp_label", sql)
        self.assertIn("entity_kw", params)

    def test_planner_multi_year_comparison_preserves_full_span(self) -> None:
        # Bug #28: Comparing 1401 vs 1403 must produce span 1401..1403, not just 1401!
        plan = plan_query("مقایسه درآمد سال ۱۴۰۱ با ۱۴۰۳ چقدر تغییر کرده است؟")
        self.assertIsNotNone(plan.valid_from)
        self.assertIsNotNone(plan.valid_to)
        assert plan.valid_from is not None and plan.valid_to is not None
        self.assertTrue(plan.valid_from.startswith("2022"))
        self.assertTrue(plan.valid_to.startswith("2025"))


if __name__ == "__main__":
    unittest.main()
