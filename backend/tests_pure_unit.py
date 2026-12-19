"""Stdlib-only unit test suite verifying all pure-Python backend RAG, Qdrant, BlobStore, security, and Eval slices."""

from __future__ import annotations

import asyncio
import json
import sys
import tempfile
import unittest
from decimal import Decimal
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from blob_store.keys import blob_key_for_tenant, validate_blob_key  # noqa: E402
from blob_store.local import LocalBlobStore  # noqa: E402
from blob_store.protocol import BlobNotFoundError  # noqa: E402
from eval.suite import run_ten_slice_persian_eval  # noqa: E402
from qdrant_store.collections import (  # noqa: E402
    CHUNKS_ALIAS,
    COMMON_PAYLOAD_INDEXES,
    physical_collection_name,
)
from qdrant_store.filters import SearchScopeFilter, build_filter_spec  # noqa: E402
from qdrant_store.point_id import deterministic_point_id  # noqa: E402
from qdrant_store.protocol import (  # noqa: E402
    HybridHit,
    SparseVectorData,
    merge_dedup_hits,
    serialize_points_for_outbox,
)
from rag_core.fact_math import (  # noqa: E402
    FactRecord,
    audit_numeric_grounding,
    compute_fact_math,
)
from rag_core.hybrid_scorer import (  # noqa: E402
    CandidateChunk,
    build_superseding_document_map,
    evaluate_abstention_gate,
    rescore_hybrid_candidates,
)
from rag_core.persian_triage import triage_page  # noqa: E402
from rag_core.query_planner import plan_query  # noqa: E402
from rag_core.sparse_encoder import encode_six_field_sparse, encode_sparse_query  # noqa: E402
from rag_core.unified_chunker import build_unified_hierarchy  # noqa: E402
from rag_core.zero_norm import expand_query_variants, tokenize_zero_norm  # noqa: E402
from security_guard.rate_limit import RateLimiter  # noqa: E402
from security_guard.ssrf import validate_safe_http_url  # noqa: E402
from security_guard.validators import to_camel, validate_safe_id  # noqa: E402
from workspaces.policy import evaluate_upload_policy, folder_ancestors  # noqa: E402


class BackendPureUnitTests(unittest.TestCase):
    def test_zero_norm_preserves_and_expands_persian_arabic_zwnj_digits(self) -> None:
        raw = "گزارش مالی ۱۴۰۳ و می\u200cخواهیم كد"
        groups = expand_query_variants(raw)
        flat = {tok for grp in groups for tok in grp}
        self.assertIn("1403", flat)
        self.assertIn("کد", flat)
        self.assertIn("میخواهیم", flat)
        # Zero-norm preserves verbatim Persian digits during tokenization.
        self.assertIn("۱۴۰۳", tokenize_zero_norm("سال ۱۴۰۳"))

    def test_persian_triage_distinguishes_clean_vs_garbled_pages(self) -> None:
        clean = triage_page(1, "این سند رسمی شرکت در سال ۱۴۰۳ برای بررسی قراردادها تنظیم شده است.")
        bad = triage_page(2, "\ufffd\ufffd\ufffd ﮎﮌ ???")
        self.assertFalse(clean.needs_vlm)
        self.assertTrue(bad.needs_vlm)
        self.assertLess(bad.score, clean.score)

    def test_sparse_encoder_six_field_weighting(self) -> None:
        doc_vec = encode_six_field_sparse(
            text="گزارش مالی",
            heading="سود عملیاتی",
            llm_context="تحلیل سود سالانه",
            meta="مالی",
            folder_path="حسابداری",
            title="صورت سود و زیان",
        )
        q_vec = encode_sparse_query("سود عملیاتی گزارش مالی")
        self.assertTrue(len(doc_vec.indices) > 0)
        self.assertEqual(len(doc_vec.indices), len(doc_vec.values))
        self.assertTrue(set(doc_vec.indices) & set(q_vec.indices))

    def test_unified_chunker_cross_page_stitching_and_tables(self) -> None:
        raw = (
            "## صفحه 1\n"
            "# فصل اول\n\nپاراگراف اول در انتهای صفحه اول بدون نقطه تمام می‌شود\n"
            "## صفحه 2\n"
            "و در ابتدای صفحه دوم ادامه می‌یابد.\n\n"
            "| قلم | مبلغ |\n|---|---|\n| فروش | 500 |\n"
            "## صفحه 3\n"
            "| هزینه | 200 |\n"
        )
        res = build_unified_hierarchy(doc_id="doc_test", raw_text=raw)
        self.assertGreaterEqual(len(res.sections), 1)
        self.assertGreaterEqual(len(res.chunks), 1)
        table_chunks = [c for c in res.chunks if c.is_table]
        self.assertTrue(table_chunks)
        self.assertIn("500", table_chunks[0].text)
        self.assertIn("200", table_chunks[0].text)

    def test_query_planner_intents_and_jalali_year(self) -> None:
        exact = plan_query("متن دقیق ماده ۱۲ قانون مالیات چیست؟")
        self.assertEqual(exact.intent, "exact_lookup")
        self.assertLess(exact.semantic_weight, 0.5)

        math_plan = plan_query("مجموع درآمد سال ۱۴۰۳ چقدر بود؟")
        self.assertTrue(math_plan.needs_math_engine)
        self.assertEqual(math_plan.jalali_year, 1403)

        compare = plan_query("مقایسه بندهای قرارداد الف و قرارداد ب")
        self.assertEqual(compare.intent, "multi_hop_comparison")

    def test_hybrid_scorer_bitemporal_abstention_and_amendments(self) -> None:
        cands = [
            CandidateChunk("c1", "d1", "s1", "درآمد سال ۱۴۰۲ برابر ۵۰۰ بود.", heading="مالی ۱۴۰۲", dense_cosine=0.75, jalali_year=1402),
            CandidateChunk("c2", "d2", "s2", "درآمد سال ۱۴۰۳ برابر ۸۰۰ بود.", heading="مالی ۱۴۰۳", dense_cosine=0.75, jalali_year=1403),
        ]
        ranked = rescore_hybrid_candidates(
            query="درآمد سال ۱۴۰۳",
            candidates=cands,
            target_jalali_year=1403,
            cosine_floor=0.32,
        )
        self.assertEqual(ranked[0].candidate.chunk_id, "c2")
        self.assertEqual(ranked[0].bitemporal_multiplier, 1.15)
        self.assertFalse(evaluate_abstention_gate(ranked).abstain)

        empty_abst = evaluate_abstention_gate([])
        self.assertTrue(empty_abst.abstain)

        resolved = build_superseding_document_map([("B", "A"), ("C", "B")])
        self.assertEqual(resolved["A"], "C")
        self.assertEqual(resolved["B"], "C")

    def test_fact_math_and_numeric_grounding_audit(self) -> None:
        facts = [
            FactRecord("فروش", "شعبه ۱", "1403", Decimal("100.25"), "تومان", "IRR"),
            FactRecord("فروش", "شعبه ۲", "1403", Decimal("200.75"), "تومان", "IRR"),
        ]
        sums = compute_fact_math(facts, "sum")
        self.assertEqual(sums[0].result, Decimal("301.00"))
        ok = audit_numeric_grounding(
            answer_text="جمع فروش برابر 301 تومان است.",
            evidence_texts=["100.25 و 200.75"],
            math_results=sums,
        )
        bad = audit_numeric_grounding(
            answer_text="جمع فروش برابر 987654 تومان است.",
            evidence_texts=["100.25 و 200.75"],
            math_results=sums,
        )
        self.assertTrue(ok.passed)
        self.assertFalse(bad.passed)

    def test_blob_store_atomic_write_dedup_and_traversal_block(self) -> None:
        async def _run() -> None:
            with tempfile.TemporaryDirectory() as tmp:
                store = LocalBlobStore(tmp)
                meta1 = await store.put_bytes(owner_id="user_abc123", data=b"hello persian pdf", mime_type="application/pdf")
                meta2 = await store.put_bytes(owner_id="user_abc123", data=b"hello persian pdf", mime_type="application/pdf")
                self.assertEqual(meta1.storage_key, meta2.storage_key)
                self.assertEqual(await store.get_bytes(meta1.storage_key), b"hello persian pdf")
                await store.delete(meta1.storage_key)
                with self.assertRaises(BlobNotFoundError):
                    await store.get_bytes(meta1.storage_key)

                with self.assertRaises(ValueError):
                    validate_blob_key("tenants/../etc/passwd")

        asyncio.run(_run())
        key = blob_key_for_tenant("user_1", "a" * 64)
        self.assertEqual(key, f"tenants/user_1/blobs/aa/aa/{'a' * 64}")

    def test_qdrant_point_id_collections_and_rbac_filters(self) -> None:
        p1 = deterministic_point_id(
            owner_id="u1", container_type="workspace", container_id="ws1",
            tier="chunks", entity_id="chk_1", embedding_index_id="idx1",
        )
        p2 = deterministic_point_id(
            owner_id="u1", container_type="workspace", container_id="ws1",
            tier="chunks", entity_id="chk_1", embedding_index_id="idx1",
        )
        p3 = deterministic_point_id(
            owner_id="u1", container_type="workspace", container_id="ws1",
            tier="sections", entity_id="chk_1", embedding_index_id="idx1",
        )
        self.assertEqual(p1, p2)
        self.assertNotEqual(p1, p3)
        self.assertEqual(CHUNKS_ALIAS, "lenz_chunks_active")
        self.assertGreaterEqual(len(COMMON_PAYLOAD_INDEXES), 30)
        self.assertIn("idx1", physical_collection_name("chunks", "idx1", 768))

        flt = build_filter_spec(
            SearchScopeFilter(
                owner_id="uid_owner",
                workspace_id="ws_1",
                include_global_library=True,
                denied_folder_ids=("f_secret",),
                denied_doc_ids=("d_blocked",),
                jalali_year=1403,
            )
        )
        self.assertIn("must", flt)
        self.assertIn("must_not", flt)
        # Ensure owner_id tenant isolation is enforced in every container branch (workspace & global library).
        should_blocks = [c["should"] for c in flt["must"] if isinstance(c, dict) and "should" in c]
        self.assertTrue(should_blocks, "Expected container should-branch for workspace + global library")
        for branch in should_blocks[0]:
            branch_keys = [cond.get("key") for cond in branch.get("must", []) if isinstance(cond, dict)]
            self.assertIn("owner_id", branch_keys)
        # When global library is excluded, owner_id must appear directly in top-level must.
        ws_only = build_filter_spec(
            SearchScopeFilter(owner_id="uid_owner", workspace_id="ws_1", include_global_library=False)
        )
        ws_must_keys = [c.get("key") for c in ws_only["must"] if isinstance(c, dict)]
        self.assertIn("owner_id", ws_must_keys)
        must_not_keys = [c.get("key") for c in flt["must_not"] if isinstance(c, dict)]
        self.assertIn("folder_id", must_not_keys)
        self.assertIn("document_id", must_not_keys)

    def test_security_guard_ssrf_validators_and_rate_limiter(self) -> None:
        async def _run() -> None:
            meta = await validate_safe_http_url("http://169.254.169.254/latest/meta-data/")
            self.assertFalse(meta.valid)
            scheme = await validate_safe_http_url("file:///etc/passwd")
            self.assertFalse(scheme.valid)
            loopback = await validate_safe_http_url(
                "http://127.0.0.1:11434/v1",
                allow_loopback_only=True,
                skip_dns_in_offline=True,
            )
            self.assertTrue(loopback.valid)
            self.assertTrue(loopback.is_internal)

            rl = RateLimiter()
            r1 = await rl.check("test:k", limit=2, window_seconds=60)
            r2 = await rl.check("test:k", limit=2, window_seconds=60)
            r3 = await rl.check("test:k", limit=2, window_seconds=60)
            self.assertTrue(r1.allowed and r2.allowed)
            self.assertFalse(r3.allowed)

        asyncio.run(_run())
        self.assertEqual(validate_safe_id("ws_123-abc", "workspace_id"), "ws_123-abc")
        with self.assertRaises(ValueError):
            validate_safe_id("../escape", "workspace_id")

    def test_workspace_upload_policy_and_ancestors(self) -> None:
        folders = [
            {"id": "f_root", "name": "قوانین", "parentId": None, "allowUploads": True},
            {
                "id": "f_sub",
                "name": "مالیاتی",
                "parentId": "f_root",
                "allowUploads": True,
                "policy": {"allowedFormats": ["pdf"], "maxFileSizeMb": 5},
            },
        ]
        ancestors, path = folder_ancestors(folders, "f_sub")
        self.assertEqual(ancestors, ["f_root"])
        self.assertEqual(path, "قوانین / مالیاتی")

        ok = evaluate_upload_policy(folders=folders, folder_id="f_sub", file_name="tax.pdf", fmt="pdf", size_bytes=1024)
        self.assertTrue(ok.allowed)
        bad_fmt = evaluate_upload_policy(folders=folders, folder_id="f_sub", file_name="note.txt", fmt="txt", size_bytes=1024)
        self.assertFalse(bad_fmt.allowed)
        self.assertEqual(bad_fmt.code, "FORMAT_NOT_ALLOWED")

    def test_ten_slice_persian_eval_passes_above_threshold(self) -> None:
        report = run_ten_slice_persian_eval()
        self.assertEqual(report["sliceCount"], 10)
        self.assertTrue(report["passed"])
        self.assertGreaterEqual(report["overallScore"], 80.0)

    def test_outbox_serialization_handles_sparse_vector_dataclasses(self) -> None:
        raw_points = [
            {
                "id": "pt-1",
                "vectors": {
                    "dense": [0.1, 0.2, 0.3],
                    "sparse": SparseVectorData(indices=(11, 42), values=(1.5, 0.75)),
                },
                "payload": {"owner_id": "u1", "document_id": "d1"},
            }
        ]
        serialized = serialize_points_for_outbox(raw_points)
        dumped = json.dumps(serialized)
        reloaded = json.loads(dumped)
        self.assertEqual(reloaded[0]["vectors"]["sparse"], {"indices": [11, 42], "values": [1.5, 0.75]})
        self.assertEqual(reloaded[0]["vectors"]["dense"], [0.1, 0.2, 0.3])

    def test_merge_dedup_hits_keeps_highest_score_per_entity(self) -> None:
        h1 = HybridHit("p1", "chk_1", "d1", "chunks", 0.62, {"text": "a"})
        h2 = HybridHit("p1", "chk_1", "d1", "chunks", 0.91, {"text": "a"})
        h3 = HybridHit("p2", "chk_2", "d2", "chunks", 0.80, {"text": "b"})
        merged = merge_dedup_hits([[h1, h3], [h2]])
        self.assertEqual([h.entity_id for h in merged], ["chk_1", "chk_2"])
        self.assertAlmostEqual(merged[0].score, 0.91)

    def test_to_camel_generates_frontend_json_aliases(self) -> None:
        self.assertEqual(to_camel("workspace_id"), "workspaceId")
        self.assertEqual(to_camel("include_global_library"), "includeGlobalLibrary")
        self.assertEqual(to_camel("air_gapped"), "airGapped")
        self.assertEqual(to_camel("name"), "name")


if __name__ == "__main__":
    unittest.main()
