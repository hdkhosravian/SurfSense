import test from "node:test";
import assert from "node:assert/strict";
import { consumeSseResponse, parseSseBlock, type SseEventMessage } from "@/lib/v2-client";
import { auditNumericGroundingPreview } from "@/lib/v2-preview-runtime/research-and-studio";
import { buildChunksFromText } from "@/lib/v2-preview-runtime/workspaces-and-docs";
import { formatPersianTimestamp } from "@/components/workspace/security-center-panel";

test("SSE parser normalizes CRLF and flushes trailing frame at EOF without blank line", async () => {
  const payload =
    'event: stage\r\ndata: {"stage":"planned"}\r\n\r\n' +
    'event: token\r\ndata: {"delta":"سلام "}\r\n\r\n' +
    'event: result\r\ndata: {"content":"سلام دنیا"}';

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      // Split across UTF-8 chunk boundaries to exercise streaming decoder flush
      const bytes = encoder.encode(payload);
      controller.enqueue(bytes.slice(0, 35));
      controller.enqueue(bytes.slice(35, 70));
      controller.enqueue(bytes.slice(70));
      controller.close();
    },
  });

  const events: SseEventMessage[] = [];
  await consumeSseResponse(new Response(stream), (ev) => events.push(ev));

  assert.equal(events.length, 3);
  assert.equal(events[0].event, "stage");
  assert.equal(events[1].event, "token");
  assert.equal(events[1].data.delta, "سلام ");
  assert.equal(events[2].event, "result");
  assert.equal(events[2].data.content, "سلام دنیا");
});

test("parseSseBlock ignores comment heartbeats", () => {
  assert.equal(parseSseBlock(": keep-alive\n\n"), null);
  const ev = parseSseBlock(': ping\nevent: progress\ndata: {"progressPct":75}');
  assert.deepEqual(ev, { event: "progress", data: { progressPct: 75 } });
});

test("auditNumericGroundingPreview detects real ungrounded numbers and passes grounded ones", () => {
  const citations = [{ excerpt: "درآمد سالانه ۴۵۰۰ میلیارد ریال و سود ۹۸۰ میلیارد ریال است." }];
  const okAudit = auditNumericGroundingPreview(
    "بر اساس سند [1]، درآمد ۴۵۰۰ و سود ۹۸۰ گزارش شده است.",
    citations
  );
  assert.equal(okAudit.passed, true);
  assert.equal(okAudit.totalNumbersChecked, 2);
  assert.equal(okAudit.groundedCount, 2);

  const badAudit = auditNumericGroundingPreview(
    "درآمد ۴۵۰۰ و سود ۹۹۹۹ میلیارد ریال بوده است.",
    citations
  );
  assert.equal(badAudit.passed, false);
  assert.equal(badAudit.ungroundedIssues.length, 1);
  assert.equal(badAudit.ungroundedIssues[0].numberText, "9999");
});

test("buildChunksFromText preserves headings and does not truncate at 60 chunks", () => {
  const blocks = Array.from({ length: 75 }, (_, i) => `ماده ${i + 1}\n\nمتن بند شماره ${i + 1} قرارداد.`);
  const chunks = buildChunksFromText("doc_long", "قرارداد کلان", blocks.join("\n\n"));
  assert.ok(chunks.length > 60, `Expected >60 chunks, got ${chunks.length}`);
  assert.equal(chunks[0].section, "ماده 1");
});

test("formatPersianTimestamp outputs Jalali year instead of Gregorian 202x", () => {
  const formatted = formatPersianTimestamp("2026-12-19T04:20:00Z");
  assert.ok(
    formatted.includes("۱۴۰۵") || formatted.includes("1405"),
    `Expected Jalali year 1405, got ${formatted}`
  );
  assert.ok(!formatted.includes("۲۰۲۶") && !formatted.includes("2026"));
});
