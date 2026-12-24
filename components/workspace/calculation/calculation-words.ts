import { toPersianDigits } from "@/lib/research-engine";
import type { Calculation, CalculationCheck, CalculationSource } from "@/lib/types";

const STATUS: Record<Calculation["status"], string> = {
  verified: "تأییدشده",
  computed: "محاسبه‌شده، با هشدار",
  partial: "ناقص",
  needs_choice: "نیازمند انتخاب شما",
  not_found: "رقمی پیدا نشد",
  refused: "محاسبه نشد",
};

const PASSED: Record<string, string> = {
  recomputed: "محاسبه‌ی دوم با روشی دیگر به همین نتیجه رسید.",
  sources_tied: "رقم‌ها با جمع جدول یا رابطه‌ی حسابداری خود سند می‌خوانند.",
  complete: "همه‌ی رقم‌های لازم پیدا شد.",
  known_basis: "تلفیقی یا جداگانه بودن رقم‌ها روشن است.",
  whole_period: "رقم‌ها همه‌ی دوره را می‌پوشانند.",
  each_row_once: "هر ردیف یک بار شمرده شد.",
  documents_read: "همه‌ی سندهای این محدوده و همه‌ی خانه‌های جدول‌ها خوانده شده‌اند.",
};

export function statusLabel(status: Calculation["status"]): string {
  return STATUS[status];
}

/** The checks in words, the warnings first. A check without words of its own is left out. */
export function visibleChecks(checks: CalculationCheck[]): { name: string; passed: boolean; text: string }[] {
  return checks
    .map((check) => ({ name: check.name, passed: check.passed, text: check.passed ? (PASSED[check.name] ?? "") : check.detail }))
    .filter((check) => check.text)
    .sort((a, b) => Number(a.passed) - Number(b.passed));
}

/** «گزارش ۱۴۰۲، ترازنامه، خانه‌ی C14». The parser names a table without a title itself, and that name says nothing. */
export function sourcePlace(source: CalculationSource): string {
  const sheet = /^(?:PDF_Page|Table_|Slide_|HTML_|MD_|Text_|MarkdownTable|CSV)/.test(source.sheet) ? "" : source.sheet;
  const page = !source.cell && source.format === "pdf" && source.page ? `صفحه‌ی ${toPersianDigits(source.page)}` : "";
  return [source.documentTitle, sheet, source.cell && `خانه‌ی ${source.cell}`, page].filter(Boolean).join("، ");
}
