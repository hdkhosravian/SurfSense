import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  chunkDocumentUnified,
  UNIFIED_CHUNKING_POLICY_VERSION,
} from "./unified-chunker";

describe("chunkDocumentUnified — Unified Adaptive Hierarchical Chunker", () => {
  it("collapses short documents into 1 parent section and 1 child chunk with zero character normalization", async () => {
    // Includes Arabic ي / ك, ZWNJ (\u200c), and Persian digits that MUST remain verbatim
    const rawText =
      "گزارش مختصر پزشكى: قند ناشتای بیمار در تاريخ ۱۴۰۳/۱۲/۱۰ برابر ۱۲۶ mg/dL بود و دوز متفورمين ۵۰۰ میلی‌گرم تجويز شد.";

    const res = await chunkDocumentUnified(rawText, {
      documentId: "doc-short-1",
      documentTitle: "یادداشت بالینی",
      parentMaxTokens: 1400,
      childMaxTokens: 340,
    });

    assert.equal(res.policyVersion, UNIFIED_CHUNKING_POLICY_VERSION);
    assert.equal(res.sections.length, 1);
    assert.equal(res.chunks.length, 1);
    assert.equal(res.chunks[0].parentSectionId, res.sections[0].id);
    assert.deepEqual(res.sections[0].childChunkIds, [res.chunks[0].id]);
    // Zero-normalization invariant: exact byte-for-byte preservation of raw text
    assert.equal(res.sections[0].text, rawText);
    assert.equal(res.chunks[0].text, rawText);
    assert.ok(res.chunks[0].text.includes("پزشكى"));
    assert.ok(res.chunks[0].text.includes("میلی\u200cگرم"));
    assert.ok(res.chunks[0].text.includes("۱۴۰۳/۱۲/۱۰"));
  });

  it("stitches cross-page Markdown tables and mid-sentence paragraph breaks across page markers", async () => {
    const rawText = [
      "## صفحه ۱",
      "# صورت سود و زیان تلفیقی",
      "| شرح | ۱۴۰۲ | ۱۴۰۳ |",
      "| --- | --- | --- |",
      "| درآمد عملیاتی | ۱۲۰ میلیارد ریال | ۱۸۵ میلیارد ریال |",
      "| بهای تمام‌شده | ۸۰ میلیارد ریال | ۱۱۰ میلیارد ریال |",
      "",
      "## صفحه ۲",
      "| شرح | ۱۴۰۲ | ۱۴۰۳ |",
      "| --- | --- | --- |",
      "| سود ناخالص | ۴۰ میلیارد ریال | ۷۵ میلیارد ریال |",
      "| سود خالص | ۲۵ میلیارد ریال | ۵۲ میلیارد ریال |",
      "",
      "براساس بررسی هیئت مدیره، افزایش فروش در سه‌ماهه چهارم به دلیل",
      "## صفحه ۳",
      "گسترش قراردادهای صادراتی و کاهش نرخ ضایعات خط تولید بوده است.",
    ].join("\n");

    const res = await chunkDocumentUnified(rawText, {
      documentId: "doc-stitch-1",
      documentTitle: "صورت مالی تلفیقی",
      parentMaxTokens: 1400,
      childMaxTokens: 340,
    });

    assert.ok(res.stitchedPageBreaks >= 1, "Expected at least one stitched page break");
    const combinedText = res.sections.map((s) => s.text).join("\n");
    assert.ok(combinedText.includes("درآمد عملیاتی"));
    assert.ok(combinedText.includes("سود خالص"));
    assert.ok(
      combinedText.includes("گسترش قراردادهای صادراتی"),
      "Expected continued paragraph across page 2 -> 3"
    );

    // Every child chunk must map to a valid parent section
    const sectionIds = new Set(res.sections.map((s) => s.id));
    for (const ch of res.chunks) {
      assert.ok(ch.parentSectionId && sectionIds.has(ch.parentSectionId));
    }
  });

  it("builds multi-section hierarchy for mixed multi-domain long documents", async () => {
    const financePart = Array.from(
      { length: 10 },
      (_, i) =>
        `بند مالی ${i + 1}: سود عملیاتی شرکت در فصل چهارم سال ۱۴۰۳ معادل ${150 + i} میلیارد ریال گزارش شده است و حاشیه سود خالص به ۲۸ درصد رسید.`
    ).join("\n\n");

    const legalPart = Array.from(
      { length: 10 },
      (_, i) =>
        `ماده قانونی ${i + 1}: وفق ماده ۷ قرارداد اصلی، هرگونه تأخیر در تحویل کالا مشمول وجه التزام روزانه معادل ۰.۲ درصد مبلغ کل قرارداد خواهد بود.`
    ).join("\n\n");

    const healthPart = Array.from(
      { length: 10 },
      (_, i) =>
        `گزارش بالینی ${i + 1}: میزان HbA1c بیمار ۶.۸ درصد و کراتینین سرم ۱.۱ mg/dL اندازه‌گیری شد و ادامه مصرف داروی لوزارتان ۲۵ میلی‌گرم توصیه گردید.`
    ).join("\n\n");

    const rawText = [
      "# بخش ۱: گزارش مالی سال ۱۴۰۳",
      financePart,
      "# بخش ۲: تعهدات حقوقی و ضمانت‌ها",
      legalPart,
      "# بخش ۳: پیوست سلامت و طب کار",
      healthPart,
    ].join("\n\n");

    const res = await chunkDocumentUnified(rawText, {
      documentId: "doc-multi-domain",
      documentTitle: "پرونده ترکیبی",
      parentMaxTokens: 600,
      childMaxTokens: 200,
    });

    assert.ok(res.sections.length >= 3, `Expected >=3 sections, got ${res.sections.length}`);
    assert.ok(res.chunks.length > res.sections.length, "Expected multiple child chunks per parent");

    for (const sec of res.sections) {
      assert.ok(sec.childChunkIds.length >= 1, `Section ${sec.id} must own >=1 child chunk`);
      assert.ok(sec.tokenEstimate > 0);
      assert.ok(sec.startLine <= sec.endLine);
    }
  });

  it("splits oversized heading-less prose at embedding semantic valleys", async () => {
    // 10 paragraphs (~600 tokens): first 5 about space/orbit ([1,0,0]), next 5 about baking ([0,1,0])
    const spacePara =
      "ماهواره تحقیقاتی جدید در مدار پایینی زمین قرار گرفت و حسگرهای طیف‌سنجی آن داده‌های دقیق اتمسفر فوقانی و میدان مغناطیسی سیاره را به ایستگاه زمینی مخابره می‌کنند تا مدل‌های اقلیمی به‌روزرسانی شوند و مهندسان مأموریت بتوانند مسیر حرکت مداری و مصرف انرژی پنل‌های خورشیدی را با دقت میلی‌متری پایش و تنظیم نمایند.";
    const bakingPara =
      "خمیر نان سنتی با آرد کامل گندم و خمیرترش طبیعی به مدت دوازده ساعت در دمای خنک استراحت می‌کند تا بافت متخلخل و عطر دلپذیر آن پس از پخت در تنور سنگی به‌خوبی شکل بگیرد و نانوایان باتجربه رطوبت بخار اولیه و دمای سنگ کف فر را برای دستیابی به پوسته‌ای طلایی و ترد کنترل می‌کنند.";

    const rawText = [
      `${spacePara} جزئیات فنی فاز اول مأموریت مداری و کالیبراسیون حسگرها.`,
      `${spacePara} کالیبراسیون آنتن‌های باند ایکس و پنل‌های خورشیدی فضایی.`,
      `${spacePara} تحلیل تله‌متری و پایش انحراف مداری روزانه در ایستگاه مرکزی.`,
      `${spacePara} ثبت داده‌های اشعه کیهانی و ارسال بسته‌های رمزنگاری‌شده.`,
      `${spacePara} ارزیابی پایداری حرارتی بدنه در عبور از سایه زمین.`,
      `${bakingPara} تنظیم رطوبت محیط تخمیر و دمای بخار اولیه در کارگاه.`,
      `${bakingPara} روش برش سطح خمیر با تیغ زاویه‌دار پیش از ورود به فر داغ.`,
      `${bakingPara} خنک‌کردن نان روی توری فلزی برای حفظ تردی پوسته و بافت داخلی.`,
      `${bakingPara} انتخاب نسبت آب به آرد برای افزایش ماندگاری طبیعی نان.`,
      `${bakingPara} نگهداری استارتر خمیرترش در دمای کنترل‌شده برای پخت روز بعد.`,
    ].join("\n\n");

    const res = await chunkDocumentUnified(rawText, {
      documentId: "doc-story-valley",
      documentTitle: "متن روایی بدون تیتر",
      parentMaxTokens: 400,
      childMaxTokens: 180,
      enableSemanticBoundarySplit: true,
      embedParagraphs: async (paragraphs) =>
        paragraphs.map((p) => (p.includes("ماهواره") ? [1, 0, 0] : [0, 1, 0])),
    });

    assert.ok(res.sections.length >= 2, `Expected semantic split into >=2 sections, got ${res.sections.length}`);
    assert.ok(res.semanticSplitsCount >= 1, "Expected semanticSplitsCount >= 1");
    assert.ok(res.sections[0].text.includes("ماهواره"));
    assert.ok(res.sections[res.sections.length - 1].text.includes("خمیر"));
  });
});
