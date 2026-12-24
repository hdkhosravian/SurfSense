import assert from "node:assert/strict";
import test from "node:test";
import { coverageText, recallText, thresholdText } from "@/components/workspace/full-review/review-words";
import type { FullReview, FullReviewSummary } from "@/lib/types";

function review(status: FullReview["status"], change: Partial<FullReviewSummary> = {}) {
  const states = { found: 2, uncertain: 0, not_found: 8, failed: 0, unreadable: 0, pending: 0 };
  const summary: FullReviewSummary = {
    total: 10,
    states,
    relevant: 2,
    waiting: 0,
    sample: { size: 0, checked: 0, missed: 0 },
    everyDocumentRead: true,
    lowestRecall: null,
    ...change,
  };
  return { status, summary };
}

test("the text says that every document was read only when it is true", () => {
  assert.equal(coverageText(review("finished")), "همه‌ی ۱۰ سند خوانده شد.");
  const states = { found: 2, uncertain: 0, not_found: 5, failed: 2, unreadable: 1, pending: 0 };
  assert.equal(
    coverageText(review("finished", { states, everyDocumentRead: false })),
    "۷ از ۱۰ سند خوانده شد. نتیجه کامل نیست: ۳ سند خوانده نشده است."
  );
});

test("a share is shown only after every decision, and rounded down", () => {
  assert.match(recallText(review("finished", { waiting: 1 })), /۱ مورد/);
  assert.match(recallText(review("finished")), /نمونه‌ای تصادفی/);
  assert.match(recallText(review("finished", { sample: { size: 8, checked: 3, missed: 0 } })), /^۵ سند/);
  assert.match(recallText(review("finished", { lowestRecall: 0.8079 })), /دست‌کم ۸۰٪/);
  assert.match(recallText(review("finished", { lowestRecall: 1 })), /هیچ سند مرتبطی جا نمانده/);
  assert.equal(recallText(review("running")), "");
});

test("a condition in words", () => {
  assert.equal(thresholdText({ compare: ">", value: "10", unit: "percent" }), "بیش از ۱۰ درصد");
});
