/**
 * Client-side deterministic Persian/English PII & PHI redactor.
 * Runs strictly in the browser BEFORE opt-in Vault text is sent to server indexing.
 */

export type PiiCategory =
  | "iran_national_id"
  | "iran_sheba"
  | "bank_card"
  | "iran_mobile"
  | "iran_landline"
  | "email"
  | "medical_record_number"
  | "tagged_person_name";

export interface PiiRedactionResult {
  redactedText: string;
  replacementCount: number;
  categoriesDetected: PiiCategory[];
  tokenMap: Record<string, string>;
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigitsForValidation(input: string): string {
  let out = "";
  for (const ch of input) {
    const pIdx = PERSIAN_DIGITS.indexOf(ch);
    if (pIdx !== -1) {
      out += String(pIdx);
      continue;
    }
    const aIdx = ARABIC_DIGITS.indexOf(ch);
    if (aIdx !== -1) {
      out += String(aIdx);
      continue;
    }
    out += ch;
  }
  return out;
}

/** Validate 10-digit Iranian National ID (کد ملی) using official Mod-11 check digit. */
export function isValidIranNationalId(raw: string): boolean {
  const digits = normalizeDigitsForValidation(raw).replace(/\D/g, "");
  if (digits.length !== 10) return false;
  if (/^(\d)\1{9}$/.test(digits)) return false;
  // Round financial figures (e.g., 1500000000 Rials) are never real National IDs.
  if (/0{6,}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    sum += Number(digits[i]) * (10 - i);
  }
  const rem = sum % 11;
  const check = Number(digits[9]);
  return rem < 2 ? check === rem : check === 11 - rem;
}

/** Validate 16-digit payment card number using Luhn checksum. */
export function isValidLuhnCard(raw: string): boolean {
  const digits = normalizeDigitsForValidation(raw).replace(/\D/g, "");
  if (digits.length !== 16) return false;
  if (/^(\d)\1{15}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 16; i += 1) {
    let val = Number(digits[15 - i]);
    if (i % 2 === 1) {
      val *= 2;
      if (val > 9) val -= 9;
    }
    sum += val;
  }
  return sum % 10 === 0;
}

const DIGIT_CHAR = "[0-9۰-۹٠-٩]";

const PATTERNS: Array<{
  category: PiiCategory;
  label: string;
  regex: RegExp;
  validate?: (match: string) => boolean;
  preservePrefixGroup?: boolean;
}> = [
  {
    category: "iran_sheba",
    label: "شبا",
    regex: new RegExp(`(?<![A-Za-z0-9])IR[-\\s]?${DIGIT_CHAR}{2}(?:[-\\s]?${DIGIT_CHAR}{4}){5}[-\\s]?${DIGIT_CHAR}{2}(?!${DIGIT_CHAR})`, "gi"),
  },
  {
    category: "bank_card",
    label: "کارت-بانکی",
    regex: new RegExp(`(?<!${DIGIT_CHAR})(?:${DIGIT_CHAR}{4}[-\\s]?){3}${DIGIT_CHAR}{4}(?!${DIGIT_CHAR})`, "g"),
    validate: isValidLuhnCard,
  },
  {
    category: "iran_mobile",
    label: "موبایل",
    regex: new RegExp(`(?:(?:\\+|00)98|0|۰|٠)(?:9|۹|٩)${DIGIT_CHAR}{2}[-\\s]?${DIGIT_CHAR}{3}[-\\s]?${DIGIT_CHAR}{4}(?!${DIGIT_CHAR})`, "g"),
  },
  {
    category: "iran_landline",
    label: "تلفن-ثابت",
    regex: new RegExp(`(?<!${DIGIT_CHAR})(?:(?:\\+|00)98[-\\s]?|0|۰|٠)[1-8۱-۸١-٨]${DIGIT_CHAR}[-\\s]?${DIGIT_CHAR}{4}[-\\s]?${DIGIT_CHAR}{3,4}(?!${DIGIT_CHAR})`, "g"),
  },
  {
    category: "email",
    label: "ایمیل",
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    category: "medical_record_number",
    label: "پرونده-پزشکی",
    regex: new RegExp(`(?:MRN[-:\\s#]*${DIGIT_CHAR}{5,12}|(?:شماره\\s+پرونده(?:\\s+پزشکی)?\\s*[:：]\\s*)(${DIGIT_CHAR}{4,12}))`, "gi"),
  },
  {
    category: "iran_national_id",
    label: "کد-ملی",
    regex: new RegExp(`(?<!${DIGIT_CHAR})${DIGIT_CHAR}{3}[-]?${DIGIT_CHAR}{6}[-]?${DIGIT_CHAR}(?!${DIGIT_CHAR})`, "g"),
    validate: isValidIranNationalId,
  },
  {
    category: "tagged_person_name",
    label: "نام-شخص",
    regex: /((?:نام\s+و\s+نام\s+خانوادگی|نام\s+بیمار|بیمار|مراجع|Patient\s+Name|Patient)\s*[:：]\s*)([^\n،,؛;|·•–—:：]{3,60})/gi,
    preservePrefixGroup: true,
  },
];

export function redactPiiForServerIndexing(input: string): PiiRedactionResult {
  if (!input) {
    return {
      redactedText: "",
      replacementCount: 0,
      categoriesDetected: [],
      tokenMap: {},
    };
  }

  let text = input;
  const reverseMap = new Map<string, string>();
  const tokenMap: Record<string, string> = {};
  const counters = new Map<PiiCategory, number>();
  const detected = new Set<PiiCategory>();
  let replacementCount = 0;

  const getToken = (category: PiiCategory, label: string, rawValue: string): string => {
    const key = `${category}::${rawValue.trim()}`;
    const existing = reverseMap.get(key);
    if (existing) {
      replacementCount += 1;
      detected.add(category);
      return existing;
    }
    const nextIdx = (counters.get(category) ?? 0) + 1;
    counters.set(category, nextIdx);
    const token = `[${label}-${nextIdx}]`;
    reverseMap.set(key, token);
    tokenMap[token] = rawValue.trim();
    detected.add(category);
    replacementCount += 1;
    return token;
  };

  for (const rule of PATTERNS) {
    if (rule.preservePrefixGroup) {
      text = text.replace(rule.regex, (full, prefix: string, value: string) => {
        const cleanVal = value.trim();
        if (!cleanVal || cleanVal.startsWith("[")) return full;
        return `${prefix}${getToken(rule.category, rule.label, cleanVal)}`;
      });
      continue;
    }

    text = text.replace(rule.regex, (match) => {
      if (rule.validate && !rule.validate(match)) {
        return match;
      }
      return getToken(rule.category, rule.label, match);
    });
  }

  return {
    redactedText: text,
    replacementCount,
    categoriesDetected: Array.from(detected),
    tokenMap,
  };
}
