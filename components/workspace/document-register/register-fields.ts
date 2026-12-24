import { fromJalali, toJalali } from "@/lib/jalali-date";
import type { DocumentRegister } from "@/lib/types";

export interface RegisterField {
  name: keyof DocumentRegister;
  label: string;
  kind: "text" | "date" | "month" | "yesNo" | "list" | "money";
  options?: Record<string, string>;
  /** The key of `evidence`, when it is not the name of the field. */
  evidence?: string;
}

export const REGISTER_FIELDS: RegisterField[] = [
  { name: "company", label: "شرکت", kind: "text" },
  {
    name: "basis",
    label: "مبنای صورت‌ها",
    kind: "text",
    options: { "": "نامشخص", consolidated: "تلفیقی", separate: "جداگانه" },
  },
  { name: "audited", label: "حسابرسی", kind: "yesNo", options: { "": "نامشخص", yes: "شده", no: "نشده" } },
  { name: "issuedOn", label: "تاریخ تأیید", kind: "date", evidence: "issued_on" },
  { name: "periodStart", label: "آغاز دوره", kind: "date", evidence: "period" },
  { name: "periodEnd", label: "پایان دوره", kind: "date", evidence: "period" },
  { name: "yearEndMonth", label: "ماه پایان سال مالی", kind: "month" },
  {
    name: "kind",
    label: "نوع سند",
    kind: "text",
    options: {
      "": "نامشخص",
      contract: "قرارداد",
      amendment: "الحاقیه یا اصلاحیه",
      law: "قانون",
      regulation: "آیین‌نامه یا بخشنامه",
      ruling: "رأی",
      letter: "نامه",
      report: "گزارش",
      other: "سایر",
    },
  },
  { name: "number", label: "شماره", kind: "text" },
  { name: "parties", label: "طرف‌ها (با ؛ جدا شود)", kind: "list" },
  { name: "signedOn", label: "تاریخ امضا", kind: "date", evidence: "signed_on" },
  { name: "startsOn", label: "تاریخ شروع", kind: "date", evidence: "starts_on" },
  { name: "endsOn", label: "تاریخ پایان", kind: "date", evidence: "ends_on" },
  { name: "amount", label: "مبلغ", kind: "money" },
  {
    name: "currency",
    label: "واحد پول",
    kind: "text",
    options: { "": "نامشخص", IRR: "ریال", IRT: "تومان", IRN: "ریال جدید", USD: "دلار", EUR: "یورو" },
  },
];

const toAscii = (text: string) => text.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

/** The value as the person sees and types it. */
export function showField(field: RegisterField, register: DocumentRegister): string {
  const value = register[field.name];
  if (field.kind === "date") return toJalali(value as string | null);
  if (field.kind === "yesNo") return value === null ? "" : value ? "yes" : "no";
  if (field.kind === "list") return (value as string[]).join("؛ ");
  if (field.kind === "money") {
    const [whole, part = ""] = String(value ?? "").split(".");
    const cents = part.replace(/0+$/, "");
    return whole.replace(/\B(?=(\d{3})+$)/g, "٬") + (cents && `.${cents}`);
  }
  return String(value ?? "");
}

/** What the person typed, as the API wants it. `undefined`: it cannot be read. */
export function readField(field: RegisterField, text: string): string | string[] | number | boolean | null | undefined {
  const typed = text.trim();
  if (field.kind === "date") return typed ? (fromJalali(typed) ?? undefined) : null;
  if (field.kind === "yesNo") return typed === "" ? null : typed === "yes";
  if (field.kind === "month") {
    const month = Number(toAscii(typed));
    return Number.isInteger(month) && month >= 1 && month <= 12 ? month : undefined;
  }
  if (field.kind === "list") {
    return typed
      .split(/[؛;]/)
      .map((name) => name.trim())
      .filter(Boolean);
  }
  if (field.kind === "money") {
    // Sent as text: a JavaScript number cannot hold every rial of a large amount.
    const digits = toAscii(typed).replace(/[٬,\s]/g, "").replace("٫", ".");
    return digits === "" ? null : /^\d{1,26}(\.\d{1,2})?$/.test(digits) ? digits : undefined;
  }
  return typed;
}
