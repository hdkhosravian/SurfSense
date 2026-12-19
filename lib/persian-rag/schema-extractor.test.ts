import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { CitationHit, DocumentSection } from "../types";
import { auditNumericGrounding } from "./fact-math-engine";
import {
  applySectionMetadataToChildrenAndRollup,
  detectSensitivityFlags,
  extractAllSectionSchemas,
  redactSensitiveIdentifiersForCloud,
} from "./schema-extractor";
import { chunkDocumentUnified } from "./unified-chunker";

describe("schema-extractor & numeric grounding audit", () => {
  it("detects PHI/PII flags and redacts identifiers only for cloud payloads without mutating raw text", () => {
    const rawClinicalText =
      "بیمار علی رضایی با کد ملی 0012345678 و شماره تماس 09123456789 و ایمیل ali@example.com در بخش قلب با تشخیص آریتمی و داروی آمیودارون بستری شد. شبا: IR123456789012345678901234";

    const flags = detectSensitivityFlags(rawClinicalText);
    assert.ok(flags.includes("pii"), "Expected PII flag");
    assert.ok(flags.includes("phi"), "Expected PHI flag");

    const redacted = redactSensitiveIdentifiersForCloud(rawClinicalText);
    assert.ok(!redacted.includes("0012345678"), "National ID should be redacted");
    assert.ok(!redacted.includes("09123456789"), "Mobile phone should be redacted");
    assert.ok(!redacted.includes("ali@example.com"), "Email should be redacted");
    assert.ok(!redacted.includes("IR123456789012345678901234"), "IBAN should be redacted");
    // Original raw text remains untouched
    assert.ok(rawClinicalText.includes("0012345678"));
  });

  it("propagates parent section metadata, auto-binds glossary definitions to child chunks, and builds document rollup", async () => {
    const defBody =
      "«سقف جریمه» به معنای حداکثر ۱۰ درصد مبلغ کل قرارداد است که بابت تأخیر در تحویل مراحل فنی یا عدم انطباق با استانداردهای پذیرش دریافت می‌شود و تمام تعاریف این ماده بر کل قرارداد و پیوست‌های مالی و اجرایی آن حاکم خواهد بود. " +
      "طرفین توافق می‌کنند هرگونه ابهام در تفسیر اصطلاحات تخصصی صرفاً بر مبنای واژه‌نامه مندرج در این بخش و اسناد الحاقی امضاشده توسط نمایندگان مجاز حل‌وفصل گردد و هیچ توافق شفاهی جایگزین این تعاریف نمی‌شود.";
    const financeBody =
      "در صورت تأخیر بیش از ۱۵ روز کاری در تسویه صورت‌وضعیت یا تحویل فاز نهایی، سقف جریمه مطابق ماده ۱ در تاریخ ۱۴۰۳/۱۰/۰۱ به صورت خودکار از محل تضمین حسن انجام کار کسر و در گزارش مالی دوره ثبت خواهد شد. " +
      "واحد مالی کارفرما موظف است ظرف ۱۰ روز کاری پس از تأیید ناظر پروژه، خلاصه محاسبات کسورات و مانده قابل پرداخت را به‌صورت مکتوب و همراه با اسناد مثبته به پیمانکار ابلاغ نماید.";

    const rawText = [
      "# ماده ۱: تعاریف",
      defBody,
      defBody,
      "",
      "# ماده ۲: تسویه مالی",
      financeBody,
      financeBody,
    ].join("\n\n");

    const chunked = await chunkDocumentUnified(rawText, {
      documentId: "doc-glossary-1",
      documentTitle: "قرارداد نمونه",
      parentMaxTokens: 300,
      childMaxTokens: 150,
    });
    assert.ok(chunked.sections.length >= 2, `Expected >=2 parent sections, got ${chunked.sections.length}`);

    // Simulate LLM-extracted sections including an explicit definedTerm in Section 1
    const extractedSections: DocumentSection[] = chunked.sections.map((sec, idx) => ({
      ...sec,
      domains: idx === 0 ? ["legal"] : ["legal", "finance"],
      sectionSummary: `خلاصه بخش ${idx + 1}`,
      entities: [
        { name: idx === 0 ? "ماده ۱" : "واحد مالی", type: idx === 0 ? "clause" : "organization" },
      ],
      temporalSpans:
        idx === 1
          ? [
              {
                rawText: "۱۴۰۳/۱۰/۰۱",
                jalaliDate: "1403/10/01",
                isoDate: "2024-12-21",
                dateRole: "effective",
              },
            ]
          : undefined,
      definedTerms:
        idx === 0
          ? [
              {
                term: "سقف جریمه",
                definition: "حداکثر ۱۰ درصد مبلغ کل قرارداد بابت تأخیر",
              },
            ]
          : undefined,
      keyClaimsOrEvents: [`ادعای کلیدی بخش ${idx + 1}`],
      extractionSource: "llm",
    }));

    const rollup = applySectionMetadataToChildrenAndRollup({
      sections: extractedSections,
      chunks: chunked.chunks,
      documentTitle: "قرارداد نمونه",
    });

    assert.equal(rollup.extractionStatus, "complete");
    assert.ok(rollup.domains.includes("legal"));
    assert.ok(rollup.domains.includes("finance"));
    assert.equal(rollup.glossaryCount, 1);
    assert.equal(rollup.primaryJalaliDate, "1403/10/01");
    assert.equal(rollup.primaryIsoDate, "2024-12-21");

    // Any child chunk referencing "سقف جریمه" should have it auto-bound without mutating chunk.text
    const boundChunk = rollup.chunks.find((c) => c.text.includes("سقف جریمه"));
    assert.ok(boundChunk, "Expected child chunk containing defined term");
    assert.ok(
      boundChunk.boundDefinitions?.includes("سقف جریمه"),
      "Expected boundDefinitions to auto-bind 'سقف جریمه'"
    );
    assert.ok(
      boundChunk.llmContext?.includes("سقف جریمه"),
      "Expected llmContext to include bound glossary hint"
    );
  });

  it("falls back deterministically when utility LLM is disabled or air-gapped", async () => {
    const sections: DocumentSection[] = [
      {
        id: "doc-1-sec-1",
        documentId: "doc-1",
        position: 1,
        title: "فصل اول داستان",
        headingPath: "فصل اول داستان",
        text: "در شب بارانی پاییز، کارآگاه کاوه به ایستگاه قطار رسید و نامه مرموز را باز کرد.",
        startLine: 1,
        endLine: 3,
        childChunkIds: ["doc-1-ch-1"],
        tokenEstimate: 45,
        domains: [],
        sectionSummary: "",
        extractionSource: "deterministic_fallback",
      },
    ];

    const res = await extractAllSectionSchemas({
      documentTitle: "داستان کارآگاهی",
      sections,
      utilityLlm: {
        providerKind: "gemini",
        baseUrl: "",
        modelId: "gemini-3-flash-preview",
        enabled: true,
      },
      airGapped: true,
      enabled: true,
      privacyCloudGate: "warn",
    });

    assert.equal(res.sections.length, 1);
    assert.equal(res.llmExtractedCount, 0);
    assert.equal(res.sections[0].extractionSource, "deterministic_fallback");
    assert.ok(res.sections[0].domains.length >= 1);
    assert.ok(res.sections[0].sectionSummary.length > 0);
  });

  it("grounds numbers appearing in parentSectionText and boundDefinitions during auditNumericGrounding", () => {
    const citation: CitationHit = {
      index: 1,
      chunkId: "doc-1-ch-2",
      documentId: "doc-1",
      documentTitle: "قرارداد نمونه",
      format: "pdf",
      section: "ماده ۲",
      pageLabel: "صفحه ۲",
      excerpt: "در صورت تأخیر، سقف جریمه مطابق ماده ۱ اعمال خواهد شد.",
      parentSectionText: "توضیح تکمیلی: حداکثر دوره تنفس ۴۵ روز کاری تعیین شده است.",
      boundDefinitions: [
        {
          term: "سقف جریمه",
          definition: "حداکثر ۱۰ درصد مبلغ کل قرارداد",
        },
      ],
      score: 92,
    };

    const groundedAnswer =
      "بر اساس سند، دوره تنفس ۴۵ روز کاری و سقف جریمه برابر ۱۰ درصد مبلغ قرارداد است [۱].";
    const auditPass = auditNumericGrounding({
      answerText: groundedAnswer,
      citations: [citation],
      mathComputations: [],
    });
    assert.equal(auditPass.passed, true);
    assert.equal(auditPass.ungroundedIssues.length, 0);

    const hallucinatedAnswer =
      "سقف جریمه برابر ۷۵ درصد مبلغ کل قرارداد است [۱].";
    const auditFail = auditNumericGrounding({
      answerText: hallucinatedAnswer,
      citations: [citation],
      mathComputations: [],
    });
    assert.equal(auditFail.passed, false);
    assert.ok(auditFail.ungroundedIssues.some((issue) => issue.numberText.includes("75")));
  });
});
