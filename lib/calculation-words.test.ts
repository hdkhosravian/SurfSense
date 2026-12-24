import assert from "node:assert/strict";
import test from "node:test";
import { sourcePlace, statusLabel, visibleChecks } from "@/components/workspace/calculation/calculation-words";
import type { CalculationSource } from "@/lib/types";

const source: CalculationSource = {
  factId: "f",
  documentId: "d",
  documentTitle: "گزارش ۱۴۰۲",
  format: "xlsx",
  chunkId: null,
  sheet: "ترازنامه",
  cell: "C14",
  page: 1,
  row: "موجودی کالا",
  column: "۱۴۰۲",
  printed: "5",
  scale: "1000000",
  check: "tied",
};

test("a source names its document, sheet and cell", () => {
  assert.equal(sourcePlace(source), "گزارش ۱۴۰۲، ترازنامه، خانه‌ی C14");
  assert.equal(sourcePlace({ ...source, format: "pdf", sheet: "PDF_Page_3_Table_1", cell: "", page: 3 }), "گزارش ۱۴۰۲، صفحه‌ی ۳");
});

test("warnings come first and a check without words is left out", () => {
  const shown = visibleChecks([
    { name: "recomputed", passed: true, detail: "" },
    { name: "new_check", passed: true, detail: "" },
    { name: "complete", passed: false, detail: "2 رقم پیدا نشد." },
  ]);
  assert.deepEqual(shown.map((c) => c.name), ["complete", "recomputed"]);
  assert.equal(shown[0].text, "2 رقم پیدا نشد.");
  assert.equal(statusLabel("verified"), "تأییدشده");
});
