"""Unit tests verifying Python V2 backend audit remediation fixes (pure stdlib)."""

from __future__ import annotations

import asyncio
import io
import unittest
import zipfile

from rag_core.binary_parser import parse_binary_document
from rag_core.fact_math import _period_sort_key, audit_numeric_grounding


class TestAuditRemediationV2(unittest.TestCase):
    def test_period_sort_key_chronological_jalali(self) -> None:
        months = ["اسفند ۱۴۰۳", "فروردین ۱۴۰۳", "بهمن ۱۴۰۳", "اردیبهشت ۱۴۰۳", "فروردین ۱۴۰۴"]
        ordered = sorted(months, key=_period_sort_key)
        self.assertEqual(
            ordered,
            ["فروردین ۱۴۰۳", "اردیبهشت ۱۴۰۳", "بهمن ۱۴۰۳", "اسفند ۱۴۰۳", "فروردین ۱۴۰۴"],
        )

        quarters = ["زمستان ۱۴۰۳", "پاییز ۱۴۰۳", "بهار ۱۴۰۳", "تابستان ۱۴۰۳"]
        self.assertEqual(
            sorted(quarters, key=_period_sort_key),
            ["بهار ۱۴۰۳", "تابستان ۱۴۰۳", "پاییز ۱۴۰۳", "زمستان ۱۴۰۳"],
        )

    def test_numeric_token_extractor_strips_citations_without_hiding_small_numbers(self) -> None:
        tokens = audit_numeric_grounding(
            answer_text="تعداد کارمندان ۵ نفر و نرخ سود ۱۲ درصد است [1] [۲].", evidence_texts=[]
        ).checked_numbers
        self.assertIn("5", tokens)
        self.assertIn("12", tokens)
        self.assertNotIn("1", tokens)
        self.assertNotIn("2", tokens)

    def test_binary_parser_pptx_epub_html_and_unsupported_rejection(self) -> None:
        async def _run() -> None:
            # PPTX
            pptx_buf = io.BytesIO()
            with zipfile.ZipFile(pptx_buf, "w") as zf:
                zf.writestr(
                    "ppt/slides/slide1.xml",
                    '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
                    'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
                    "<p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>اسلاید گزارش مالی</a:t></a:r></a:p>"
                    "</p:txBody></p:sp></p:spTree></p:cSld></p:sld>",
                )
            pptx_res = await parse_binary_document(filename="deck.pptx", data=pptx_buf.getvalue())
            self.assertIn("اسلاید گزارش مالی", pptx_res.raw_text)

            # EPUB
            epub_buf = io.BytesIO()
            with zipfile.ZipFile(epub_buf, "w") as zf:
                zf.writestr("OEBPS/c1.xhtml", "<html><body><h1>فصل یک</h1><p>متن کتاب آزمایشی</p></body></html>")
            epub_res = await parse_binary_document(filename="book.epub", data=epub_buf.getvalue())
            self.assertIn("متن کتاب آزمایشی", epub_res.raw_text)

            # HTML
            html_res = await parse_binary_document(
                filename="page.html",
                data="<html><head><script>alert(1)</script></head><body><p>گزارش وب سالم</p></body></html>".encode("utf-8"),
            )
            self.assertIn("گزارش وب سالم", html_res.raw_text)
            self.assertNotIn("alert(1)", html_res.raw_text)

            # Unsupported binary must raise ValueError cleanly
            with self.assertRaises(ValueError):
                await parse_binary_document(
                    filename="old.doc",
                    data=b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1\x00\x00",
                )

        asyncio.run(_run())


if __name__ == "__main__":
    unittest.main()
