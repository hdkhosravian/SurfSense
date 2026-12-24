import { toPersianDigits } from "@/lib/research-engine";
import type { FullReview, FullReviewItemState, FullReviewThreshold } from "@/lib/types";

export const STATE_LABEL: Record<FullReviewItemState, string> = {
  found: "پیدا شد",
  uncertain: "نیازمند نظر شما",
  not_found: "موردی ندارد",
  failed: "خوانده نشد",
  unreadable: "متن خواندنی ندارد",
  pending: "در نوبت",
};
export const STATUS_LABEL: Record<FullReview["status"], string> = {
  running: "در حال خواندن",
  finished: "پایان یافت",
  stopped: "متوقف شد",
  failed: "به خطا خورد",
};
const COMPARE: Record<FullReviewThreshold["compare"], string> = {
  ">": "بیش از",
  ">=": "دست‌کم",
  "<": "کمتر از",
  "<=": "حداکثر",
};
const UNIT: Record<FullReviewThreshold["unit"], string> = { percent: "درصد", rial: "ریال", day: "روز" };

export function thresholdText(threshold: FullReviewThreshold): string {
  return `${COMPARE[threshold.compare]} ${toPersianDigits(String(threshold.value))} ${UNIT[threshold.unit]}`;
}

/** What the review has covered. It says "every document" only when that is true. */
export function coverageText({ status, summary }: Pick<FullReview, "status" | "summary">): string {
  const { states, total } = summary;
  const unread = states.pending + states.failed + states.unreadable;
  const read = `${toPersianDigits(total - unread)} از ${toPersianDigits(total)} سند خوانده شد`;
  if (status === "running") return `${read}.`;
  if (summary.everyDocumentRead) return `همه‌ی ${toPersianDigits(total)} سند خوانده شد.`;
  return `${read}. نتیجه کامل نیست: ${toPersianDigits(unread)} سند خوانده نشده است.`;
}

/** The next step towards a statement about what may be missing, or that statement. */
export function recallText({ status, summary }: Pick<FullReview, "status" | "summary">): string {
  if (status === "running") return "";
  if (summary.waiting) return `نخست درباره‌ی ${toPersianDigits(summary.waiting)} مورد پیداشده نظر بدهید.`;
  if (summary.lowestRecall === 1) return "بر پایه‌ی نظرهای شما، هیچ سند مرتبطی جا نمانده است.";
  if (summary.lowestRecall !== null) {
    const share = toPersianDigits(Math.floor(summary.lowestRecall * 100));
    return `با اطمینان ۹۵٪ و بر پایه‌ی نظرهای شما، این بررسی دست‌کم ${share}٪ سندهای مرتبط را پیدا کرده است.`;
  }
  if (summary.sample.size === 0) {
    return "برای دانستن اینکه چند مورد ممکن است جا مانده باشد، نمونه‌ای تصادفی از سندهای کنارگذاشته را بخوانید.";
  }
  const left = summary.sample.size - summary.sample.checked;
  return `${toPersianDigits(left)} سند از نمونه‌ی ${toPersianDigits(summary.sample.size)} تایی مانده است.`;
}
