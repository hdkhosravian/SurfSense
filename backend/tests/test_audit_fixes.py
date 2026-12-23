"""Unit tests verifying P0/P1/P2 audit fixes across security, BM25F hybrid retrieval, chunking, and parsing."""

from __future__ import annotations

import asyncio
import io
import os
import unittest
import unittest.mock
import zipfile

from qdrant_store.filters import SearchScopeFilter, build_filter_spec
from rag_core.binary_parser import parse_binary_document
from rag_core.hybrid_scorer import CandidateChunk, rescore_hybrid_candidates
from rag_core.query_planner import plan_query
from rag_core.sparse_encoder import encode_six_field_sparse, encode_sparse_query
from rag_core.unified_chunker import (
    build_unified_hierarchy,
    collect_semantic_boundary_candidates,
)
from security_guard.secret_box import decrypt_secret, encrypt_secret
from security_guard.ssrf import validate_safe_http_url


class SecretBoxTests(unittest.TestCase):
    def setUp(self) -> None:
        self._prev = os.environ.get("MCP_CREDENTIAL_KEY")
        os.environ["MCP_CREDENTIAL_KEY"] = "unit-test-master-secret-key-2026"

    def tearDown(self) -> None:
        if self._prev is None:
            os.environ.pop("MCP_CREDENTIAL_KEY", None)
        else:
            os.environ["MCP_CREDENTIAL_KEY"] = self._prev

    def test_roundtrip_and_tamper_rejection(self) -> None:
        secret = "Bearer sk-lenz-super-secret-token-987654321"
        encrypted = encrypt_secret(secret)
        self.assertIsNotNone(encrypted)
        assert encrypted is not None
        self.assertNotEqual(encrypted, secret)
        self.assertTrue(encrypted.startswith(("enc:v1:", "enc:v1s:")))
        self.assertEqual(decrypt_secret(encrypted), secret)

        # Tampering with ciphertext must raise an error.
        prefix, payload = encrypted.rsplit(":", 1)
        # Not the last character: its spare bits are ignored by base64, so a change there can be harmless.
        flipped = "A" if payload[20] != "A" else "B"
        tampered = f"{prefix}:{payload[:20]}{flipped}{payload[21:]}"
        with self.assertRaises(Exception):
            decrypt_secret(tampered)

    def test_legacy_plaintext_tolerance(self) -> None:
        self.assertEqual(decrypt_secret("Bearer legacy-token"), "Bearer legacy-token")
        self.assertIsNone(encrypt_secret("   "))
        self.assertIsNone(decrypt_secret(None))


class SsrfGuardTests(unittest.TestCase):
    @unittest.mock.patch.dict(os.environ, {"ALLOW_PRIVATE_NETWORK_ENDPOINTS": "false"})
    def test_user_allowlist_cannot_bypass_private_or_metadata_ips(self) -> None:
        async def _run() -> None:
            for bad_url in (
                "http://127.0.0.1:8080/internal",
                "http://10.0.0.5/admin",
                "http://169.254.169.254/latest/meta-data/",
                "http://metadata.google.internal/computeMetadata/v1/",
            ):
                res = await validate_safe_http_url(
                    bad_url,
                    user_allowlist={"127.0.0.1", "10.0.0.5", "169.254.169.254", "metadata.google.internal"},
                    skip_dns_in_offline=True,
                )
                self.assertFalse(res.valid, f"Expected {bad_url} to be blocked")

        asyncio.run(_run())

    def test_private_host_allowed_only_when_explicitly_permitted(self) -> None:
        async def _run() -> None:
            res = await validate_safe_http_url(
                "http://127.0.0.1:11434/v1",
                allow_private_hosts=True,
                skip_dns_in_offline=True,
            )
            self.assertTrue(res.valid)
            # Metadata IP must stay blocked even if allow_private_hosts=True.
            meta_res = await validate_safe_http_url(
                "http://169.254.169.254/latest/meta-data/",
                allow_private_hosts=True,
                skip_dns_in_offline=True,
            )
            self.assertFalse(meta_res.valid)

        asyncio.run(_run())


class Bm25fAndHybridScorerTests(unittest.TestCase):
    def test_okapi_bm25f_tf_saturation_and_idf(self) -> None:
        c_high_tf = CandidateChunk(
            chunk_id="c1",
            document_id="d1",
            parent_section_id="s1",
            text="جریمه دیرکرد قرارداد جریمه دیرکرد ماده ۵ جریمه دیرکرد پرداخت",
            heading="جریمه دیرکرد",
            dense_cosine=0.55,
            sparse_score=0.9,
            qdrant_rrf_score=0.8,
        )
        c_low_tf = CandidateChunk(
            chunk_id="c2",
            document_id="d2",
            parent_section_id="s2",
            text="در این قرارداد به صورت گذرا به دیرکرد اشاره شده است و سایر بندها درباره محرمانگی و نگهداری و بایگانی و حمل و نقل و بیمه و بازرسی و تضمین و ضمانتنامه و شرایط عمومی است.",
            heading="شرایط عمومی",
            dense_cosine=0.55,
            sparse_score=0.2,
            qdrant_rrf_score=0.2,
        )
        c_distractor = CandidateChunk(
            chunk_id="c3",
            document_id="d3",
            parent_section_id="s3",
            text="این بند صرفاً درباره ساختار هیئت مدیره و ساعات کاری دفتر مرکزی است.",
            heading="مقررات اداری",
            dense_cosine=0.40,
            sparse_score=0.0,
            qdrant_rrf_score=0.05,
        )
        ranked = rescore_hybrid_candidates(
            query="جریمه دیرکرد قرارداد",
            candidates=[c_distractor, c_low_tf, c_high_tf],
            semantic_weight=0.5,
            top_k=3,
        )
        self.assertEqual(ranked[0].candidate.chunk_id, "c1")
        self.assertGreater(ranked[0].lexical_score, ranked[1].lexical_score)
        self.assertGreater(ranked[0].final_score, ranked[1].final_score)

    def test_sparse_encoder_bm25f_saturation_and_query_variants(self) -> None:
        vec_once = encode_six_field_sparse(text="قرارداد پیمانکاری")
        vec_many = encode_six_field_sparse(text="قرارداد قرارداد قرارداد قرارداد قرارداد پیمانکاری")
        self.assertTrue(vec_once.indices)
        self.assertEqual(len(vec_once.indices), len(vec_once.values))
        # Saturation caps raw TF growth below linear 5x scaling.
        max_once = max(vec_once.values)
        max_many = max(vec_many.values)
        self.assertGreater(max_many, max_once)
        self.assertLess(max_many, max_once * 3.0)

        q_vec = encode_sparse_query("قرارداد پیمانکاری")
        self.assertTrue(set(vec_once.indices).intersection(q_vec.indices))


class QueryPlannerAndRbacFilterTests(unittest.TestCase):
    def test_persian_compound_phrases_not_split(self) -> None:
        plan = plan_query("مقایسه صورت سود و زیان و خرید و فروش سال ۱۴۰۳")
        self.assertEqual(plan.intent, "multi_hop_comparison")
        self.assertTrue(
            all("سود و زیان" in sq or "خرید و فروش" in sq for sq in plan.sub_queries),
            f"Unexpected split in compound Persian phrase: {plan.sub_queries}",
        )

    def test_rbac_allowed_folders_scoped_to_workspace_branch_with_global_library(self) -> None:
        spec = build_filter_spec(
            SearchScopeFilter(
                owner_id="owner-1",
                workspace_id="ws-1",
                global_owner_id="member-2",
                include_global_library=True,
                rbac_allowed_folder_ids=("fld-allowed",),
                denied_folder_ids=("fld-secret",),
            )
        )
        should_branches = next(item["should"] for item in spec["must"] if "should" in item)
        self.assertEqual(len(should_branches), 2)
        ws_branch_must = should_branches[0]["must"]
        global_branch_must = should_branches[1]["must"]
        # RBAC folder allowlist is inside workspace branch, NOT global branch.
        self.assertTrue(any("should" in cond for cond in ws_branch_must))
        self.assertFalse(any("should" in cond for cond in global_branch_must))
        self.assertTrue(any(cond.get("key") == "owner_id" and cond["match"]["value"] == "member-2" for cond in global_branch_must))
        self.assertIn("must_not", spec)


class UnifiedChunkerTests(unittest.TestCase):
    def test_markdown_table_header_repeated_and_oversized_line_split(self) -> None:
        rows = [f"| ردیف {i} | شرکت نمونه {i} | {i * 1000} میلیون ریال | تایید شده در بررسی حسابرسی سالانه |" for i in range(1, 45)]
        table_md = "# گزارش مالی\n\n| شماره | شرکت | مبلغ | وضعیت |\n| --- | --- | --- | --- |\n" + "\n".join(rows)
        long_prose = "\n\n## توضیحات تکمیلی\n" + ("این یک جمله طولانی فارسی درباره الزامات کنترل داخلی و حسابرسی مالی است. " * 40)
        hierarchy = build_unified_hierarchy(
            doc_id="doc_test",
            raw_text=table_md + long_prose,
            parent_max_tokens=900,
            child_target_tokens=160,
            short_doc_collapse_tokens=50,
        )
        table_chunks = [c for c in hierarchy.chunks if c.is_table]
        self.assertGreaterEqual(len(table_chunks), 2)
        for tc in table_chunks:
            self.assertIn("| شماره | شرکت | مبلغ | وضعیت |", tc.text)
            self.assertIn("| --- | --- | --- | --- |", tc.text)

        # Oversized single line should be broken down into multiple bounded chunks.
        self.assertTrue(all(c.token_estimate <= 320 for c in hierarchy.chunks))

    def test_collect_semantic_boundary_candidates(self) -> None:
        raw = "\n".join(f"پاراگراف شماره {i} درباره موضوع تحلیلی و بررسی جزییات قرارداد و تعهدات اجرایی طرفین است." for i in range(1, 60))
        candidates = collect_semantic_boundary_candidates(raw, parent_max_tokens=200, max_candidates=20)
        self.assertGreater(len(candidates), 0)
        self.assertLessEqual(len(candidates), 20)


class BinaryParserMetadataTests(unittest.TestCase):
    def test_epub_spine_order_and_dublin_core_metadata(self) -> None:
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as zf:
            zf.writestr(
                "META-INF/container.xml",
                '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">'
                '<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
            )
            zf.writestr(
                "OEBPS/content.opf",
                '<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/">'
                '<metadata><dc:title>کتاب مرجع حقوقی</dc:title><dc:creator>دکتر رضایی</dc:creator><dc:language>fa</dc:language></metadata>'
                '<manifest><item id="c2" href="ch2.xhtml" media-type="application/xhtml+xml"/><item id="c1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest>'
                '<spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>',
            )
            zf.writestr("OEBPS/ch1.xhtml", "<html><body><h1>فصل اول</h1><p>مقدمه قرارداد</p></body></html>")
            zf.writestr("OEBPS/ch2.xhtml", "<html><body><h1>فصل دوم</h1><p>شرایط فسخ</p></body></html>")

        res = asyncio.run(parse_binary_document(filename="book.epub", data=buf.getvalue()))
        self.assertEqual(res.metadata.get("title"), "کتاب مرجع حقوقی")
        self.assertEqual(res.metadata.get("author"), "دکتر رضایی")
        self.assertEqual(res.metadata.get("language"), "fa")
        self.assertLess(res.raw_text.index("فصل اول"), res.raw_text.index("فصل دوم"))

    def test_pptx_tables_speaker_notes_and_core_metadata(self) -> None:
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as zf:
            zf.writestr(
                "docProps/core.xml",
                '<?xml version="1.0"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
                'xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>ارائه بودجه ۱۴۰۴</dc:title><dc:creator>تیم مالی</dc:creator></cp:coreProperties>',
            )
            zf.writestr(
                "ppt/slides/slide1.xml",
                '<?xml version="1.0"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
                'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree>'
                '<a:t>شاخص درآمد سالانه</a:t>'
                '<a:tbl><a:tr><a:tc><a:t>واحد</a:t></a:tc><a:tc><a:t>درآمد</a:t></a:tc></a:tr>'
                '<a:tr><a:tc><a:t>تهران</a:t></a:tc><a:tc><a:t>۵۰۰ میلیارد</a:t></a:tc></a:tr></a:tbl>'
                '</p:spTree></p:cSld></p:sld>',
            )
            zf.writestr(
                "ppt/notesSlides/notesSlide1.xml",
                '<?xml version="1.0"?><p:notes xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
                'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:t>رشد ۲۰ درصدی نسبت به پارسال</a:t></p:notes>',
            )

        res = asyncio.run(parse_binary_document(filename="deck.pptx", data=buf.getvalue()))
        self.assertEqual(res.metadata.get("title"), "ارائه بودجه ۱۴۰۴")
        self.assertEqual(res.metadata.get("author"), "تیم مالی")
        self.assertEqual(len(res.tables), 1)
        self.assertEqual(res.tables[0].headers, ["واحد", "درآمد"])
        self.assertIn("یادداشت ارائه‌دهنده", res.raw_text)
        self.assertIn("رشد ۲۰ درصدی", res.raw_text)

    def test_html_metadata_extraction(self) -> None:
        html_bytes = (
            '<html><head><title>آیین‌نامه امنیت</title>'
            '<meta name="author" content="مرکز راهبری"/>'
            '<meta name="description" content="الزامات حفاظت از داده"/></head>'
            '<body><h1>بند اول</h1><p>متن اصلی دستورالعمل</p></body></html>'
        ).encode("utf-8")
        res = asyncio.run(parse_binary_document(filename="policy.html", data=html_bytes))
        self.assertEqual(res.metadata.get("title"), "آیین‌نامه امنیت")
        self.assertEqual(res.metadata.get("author"), "مرکز راهبری")
        self.assertIn("متن اصلی دستورالعمل", res.raw_text)


if __name__ == "__main__":
    unittest.main()
