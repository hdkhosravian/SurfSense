import { fromJalali, toJalali } from "@/lib/jalali-date";
import type { DocumentRegister } from "@/lib/types";

export interface RegisterField {
  name: keyof DocumentRegister;
  label: string;
  kind: "text" | "date" | "month" | "yesNo";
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
];

/** The value as the person sees and types it. */
export function showField(field: RegisterField, register: DocumentRegister): string {
  const value = register[field.name];
  if (field.kind === "date") return toJalali(value as string | null);
  if (field.kind === "yesNo") return value === null ? "" : value ? "yes" : "no";
  return String(value ?? "");
}

/** What the person typed, as the API wants it. `undefined`: it cannot be read. */
export function readField(field: RegisterField, text: string): string | number | boolean | null | undefined {
  const typed = text.trim();
  if (field.kind === "date") return typed ? (fromJalali(typed) ?? undefined) : null;
  if (field.kind === "yesNo") return typed === "" ? null : typed === "yes";
  if (field.kind === "month") {
    const month = Number(typed.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))));
    return Number.isInteger(month) && month >= 1 && month <= 12 ? month : undefined;
  }
  return typed;
}
