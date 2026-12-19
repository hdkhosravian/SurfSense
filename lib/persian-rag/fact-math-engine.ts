import type {
  CitationHit,
  DocumentCategory,
  ExtractedFact,
  ExtractedTable,
  MathBreakdownEntry,
  MathComputationOperation,
  MathComputationResult,
  NumericAuditIssue,
  NumericAuditReport,
  QueryDateRange,
  SourceDocument,
} from "../types";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/**
 * Converts Persian/Arabic digits to ASCII digits strictly for numeric parsing or query variants.
 * Never used to mutate stored document text.
 */
export function toAsciiDigitsOnly(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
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

/** Converts ASCII digits to Persian digits for bilingual/digit-variant query expansion only. */
export function toPersianDigitsOnly(input: string): string {
  return input.replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

const JALALI_MONTH_NAMES: Record<string, number> = {
  فروردین: 1,
  اردیبهشت: 2,
  خرداد: 3,
  تیر: 4,
  مرداد: 5,
  امرداد: 5,
  شهریور: 6,
  مهر: 7,
  آبان: 8,
  آذر: 9,
  دی: 10,
  بهمن: 11,
  اسفند: 12,
};

const ENGLISH_MONTH_NAMES: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

const JALALI_SEASON_MONTHS: Record<string, [number, number]> = {
  بهار: [1, 3],
  تابستان: [4, 6],
  پاییز: [7, 9],
  پائیز: [7, 9],
  زمستان: [10, 12],
};

const JALALI_LEAP_REMAINDERS_33 = new Set([1, 5, 9, 13, 17, 22, 26, 30]);

/** Exact Iranian Solar Hijri (Jalali) leap year check (e.g., 1395, 1399, 1403, 1408 are leap with 30 Esfand). */
export function isJalaliLeapYear(jy: number): boolean {
  const r = ((jy % 33) + 33) % 33;
  return JALALI_LEAP_REMAINDERS_33.has(r);
}

/** Exact length of a Jalali month (31 for 1..6, 30 for 7..11, 30 for leap Esfand else 29). */
export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaliLeapYear(jy) ? 30 : 29;
}

function gregorianMonthLength(gy: number, gm: number): number {
  const isLeap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  const days = [0, 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[gm] ?? 30;
}

function formatGregorianIso(gy: number, gm: number, gd: number): string | undefined {
  if (gy < 1900 || gy > 2199 || gm < 1 || gm > 12) return undefined;
  const maxDay = gregorianMonthLength(gy, gm);
  if (gd < 1 || gd > maxDay) return undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${gy}-${pad(gm)}-${pad(gd)}`;
}

/** Exact Jalali (Solar Hijri) to Gregorian ISO YYYY-MM-DD converter. */
export function jalaliToIsoDate(jy: number, jm: number, jd: number): string | undefined {
  if (jy < 1200 || jy > 1599 || jm < 1 || jm > 12) {
    return undefined;
  }
  const maxDay = jalaliMonthLength(jy, jm);
  if (jd < 1 || jd > maxDay) {
    return undefined;
  }
  let gy = jy <= 979 ? 621 : 1600;
  const jYear = jy <= 979 ? jy : jy - 979;
  let days =
    365 * jYear +
    Math.floor(jYear / 33) * 8 +
    Math.floor(((jYear % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);

  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days += 1;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const isLeap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  const monthDays = [0, 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 1;
  for (; gm <= 12 && gd > monthDays[gm]; gm += 1) {
    gd -= monthDays[gm];
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${gy}-${pad(gm)}-${pad(gd)}`;
}

export interface ParsedTemporalInfo {
  jalaliDate?: string;
  isoDate?: string;
  fiscalPeriod?: string;
}

/** Extracts the primary Jalali/Gregorian date and fiscal period from raw Persian/bilingual text. */
export function extractTemporalInfo(rawText: string): ParsedTemporalInfo {
  if (!rawText) return {};
  const ascii = toAsciiDigitsOnly(rawText);

  // 1. Numeric Jalali YYYY/MM/DD or YYYY-MM-DD (years 1300-1499)
  const numericJalali = ascii.match(
    /(?:^|[^\d])(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[^\d]|$)/
  );
  if (numericJalali) {
    const jy = Number(numericJalali[1]);
    const jm = Number(numericJalali[2]);
    const jd = Number(numericJalali[3]);
    const isoDate = jalaliToIsoDate(jy, jm, jd);
    if (isoDate) {
      const pad = (n: number) => String(n).padStart(2, "0");
      return {
        jalaliDate: `${jy}/${pad(jm)}/${pad(jd)}`,
        isoDate,
        fiscalPeriod: detectFiscalPeriod(ascii) ?? `سال ${jy}`,
      };
    }
  }

  // 2. Named Persian month: "15 آذر 1403" or "آذر 1403"
  const monthPattern = Object.keys(JALALI_MONTH_NAMES).join("|");
  const namedMonthRe = new RegExp(
    `(?:(\\d{1,2})\\s+)?(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`
  );
  const namedMatch = ascii.match(namedMonthRe);
  if (namedMatch) {
    const jd = namedMatch[1] ? Number(namedMatch[1]) : 1;
    const jm = JALALI_MONTH_NAMES[namedMatch[2]];
    const jy = Number(namedMatch[3]);
    const isoDate = jalaliToIsoDate(jy, jm, jd);
    if (isoDate) {
      const pad = (n: number) => String(n).padStart(2, "0");
      return {
        jalaliDate: `${jy}/${pad(jm)}/${pad(jd)}`,
        isoDate,
        fiscalPeriod: detectFiscalPeriod(ascii) ?? `${namedMatch[2]} ${jy}`,
      };
    }
  }

  // 3. Numeric Gregorian YYYY-MM-DD or YYYY/MM/DD (19xx-20xx)
  const isoMatch = ascii.match(
    /(?:^|[^\d])((?:19|20)\d{2})[\-\/](\d{1,2})[\-\/](\d{1,2})(?:[^\d]|$)/
  );
  if (isoMatch) {
    const isoDate = formatGregorianIso(
      Number(isoMatch[1]),
      Number(isoMatch[2]),
      Number(isoMatch[3])
    );
    if (isoDate) {
      return {
        isoDate,
        fiscalPeriod: detectFiscalPeriod(ascii),
      };
    }
  }

  // 4. Named English Gregorian date: "Dec 5, 2024", "5 December 2024", "December 2024"
  const enMonthPattern = Object.keys(ENGLISH_MONTH_NAMES).join("|");
  const mdyMatch = ascii.match(
    new RegExp(`\\b(${enMonthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,\\s*|\\s+)((?:19|20)\\d{2})\\b`, "i")
  );
  if (mdyMatch) {
    const gm = ENGLISH_MONTH_NAMES[mdyMatch[1].toLowerCase()];
    const isoDate = formatGregorianIso(Number(mdyMatch[3]), gm, Number(mdyMatch[2]));
    if (isoDate) {
      return { isoDate, fiscalPeriod: detectFiscalPeriod(ascii) };
    }
  }

  const dmyMatch = ascii.match(
    new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${enMonthPattern})\\.?(?:,\\s*|\\s+)((?:19|20)\\d{2})\\b`, "i")
  );
  if (dmyMatch) {
    const gm = ENGLISH_MONTH_NAMES[dmyMatch[2].toLowerCase()];
    const isoDate = formatGregorianIso(Number(dmyMatch[3]), gm, Number(dmyMatch[1]));
    if (isoDate) {
      return { isoDate, fiscalPeriod: detectFiscalPeriod(ascii) };
    }
  }

  const myMatch = ascii.match(
    new RegExp(`\\b(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "i")
  );
  if (myMatch) {
    const gm = ENGLISH_MONTH_NAMES[myMatch[1].toLowerCase()];
    const isoDate = formatGregorianIso(Number(myMatch[2]), gm, 1);
    if (isoDate) {
      return { isoDate, fiscalPeriod: detectFiscalPeriod(ascii) ?? `${myMatch[1]} ${myMatch[2]}` };
    }
  }

  const fiscalPeriod = detectFiscalPeriod(ascii);
  return fiscalPeriod ? { fiscalPeriod } : {};
}

function detectFiscalPeriod(asciiText: string): string | undefined {
  const quarterMatch = asciiText.match(
    /(?:سه‌ماهه|سه\s*ماهه|فصل)\s+(اول|دوم|سوم|چهارم|[1-4])\s+(1[34]\d{2})/
  );
  if (quarterMatch) return `سه‌ماهه ${quarterMatch[1]} ${quarterMatch[2]}`;

  const enQuarter = asciiText.match(/\bQ([1-4])\s+((?:19|20)\d{2})\b/i);
  if (enQuarter) return `Q${enQuarter[1]} ${enQuarter[2]}`;

  const seasonPattern = Object.keys(JALALI_SEASON_MONTHS).join("|");
  const seasonMatch = asciiText.match(new RegExp(`(${seasonPattern})\\s+(1[34]\\d{2})`));
  if (seasonMatch) return `${seasonMatch[1]} ${seasonMatch[2]}`;

  const fiscalYearMatch = asciiText.match(/(?:سال\s*مالی|دوره\s*مالی)\s+(1[34]\d{2})/);
  if (fiscalYearMatch) return `سال مالی ${fiscalYearMatch[1]}`;

  const enFy = asciiText.match(/\bFY\s*((?:19|20)\d{2})\b/i);
  if (enFy) return `FY ${enFy[1]}`;

  return undefined;
}

/** Extracts a Jalali or Gregorian date range from a bilingual user query with exact leap-year end days. */
export function extractQueryDateRange(query: string): QueryDateRange | undefined {
  const ascii = toAsciiDigitsOnly(query);

  // 1. Explicit range: two numeric Jalali dates
  const allJalali = Array.from(
    ascii.matchAll(/(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})/g)
  );
  if (allJalali.length >= 2) {
    const startIso = jalaliToIsoDate(
      Number(allJalali[0][1]),
      Number(allJalali[0][2]),
      Number(allJalali[0][3])
    );
    const endIso = jalaliToIsoDate(
      Number(allJalali[1][1]),
      Number(allJalali[1][2]),
      Number(allJalali[1][3])
    );
    if (startIso && endIso) {
      return {
        startJalali: `${allJalali[0][1]}/${allJalali[0][2].padStart(2, "0")}/${allJalali[0][3].padStart(2, "0")}`,
        endJalali: `${allJalali[1][1]}/${allJalali[1][2].padStart(2, "0")}/${allJalali[1][3].padStart(2, "0")}`,
        startIso,
        endIso,
      };
    }
  }

  // 2. Explicit range: two numeric Gregorian dates (YYYY-MM-DD or YYYY/MM/DD)
  const allGreg = Array.from(
    ascii.matchAll(/((?:19|20)\d{2})[\-\/](\d{1,2})[\-\/](\d{1,2})/g)
  );
  if (allGreg.length >= 2) {
    const startIso = formatGregorianIso(
      Number(allGreg[0][1]),
      Number(allGreg[0][2]),
      Number(allGreg[0][3])
    );
    const endIso = formatGregorianIso(
      Number(allGreg[1][1]),
      Number(allGreg[1][2]),
      Number(allGreg[1][3])
    );
    if (startIso && endIso) {
      return { startIso, endIso };
    }
  }

  // 3. Cross-year Jalali month range: "از دی ۱۴۰۳ تا خرداد ۱۴۰۴"
  const monthPattern = Object.keys(JALALI_MONTH_NAMES).join("|");
  const crossYearJalali = ascii.match(
    new RegExp(
      `(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})\\s+(?:تا|الی)\\s+(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`
    )
  );
  if (crossYearJalali) {
    const mStart = JALALI_MONTH_NAMES[crossYearJalali[1]];
    const yStart = Number(crossYearJalali[2]);
    const mEnd = JALALI_MONTH_NAMES[crossYearJalali[3]];
    const yEnd = Number(crossYearJalali[4]);
    const endDay = jalaliMonthLength(yEnd, mEnd);
    return {
      startJalali: `${yStart}/${String(mStart).padStart(2, "0")}/01`,
      endJalali: `${yEnd}/${String(mEnd).padStart(2, "0")}/${endDay}`,
      startIso: jalaliToIsoDate(yStart, mStart, 1),
      endIso: jalaliToIsoDate(yEnd, mEnd, endDay),
    };
  }

  // 4. Season + Jalali year (e.g. "پاییز ۱۴۰۳", "زمستان ۱۴۰۳")
  const seasonPattern = Object.keys(JALALI_SEASON_MONTHS).join("|");
  const seasonMatch = ascii.match(new RegExp(`(${seasonPattern})\\s+(1[34]\\d{2})`));
  if (seasonMatch) {
    const [mStart, mEnd] = JALALI_SEASON_MONTHS[seasonMatch[1]];
    const jy = Number(seasonMatch[2]);
    const endDay = jalaliMonthLength(jy, mEnd);
    return {
      startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
      endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
      startIso: jalaliToIsoDate(jy, mStart, 1),
      endIso: jalaliToIsoDate(jy, mEnd, endDay),
    };
  }

  // 5. Quarter + Jalali year (e.g. "سه‌ماهه سوم ۱۴۰۳")
  const quarterMatch = ascii.match(
    /(?:سه‌ماهه|سه\s*ماهه)\s+(اول|دوم|سوم|چهارم|[1-4])\s+(1[34]\d{2})/
  );
  if (quarterMatch) {
    const qMap: Record<string, [number, number]> = {
      اول: [1, 3],
      "1": [1, 3],
      دوم: [4, 6],
      "2": [4, 6],
      سوم: [7, 9],
      "3": [7, 9],
      چهارم: [10, 12],
      "4": [10, 12],
    };
    const [mStart, mEnd] = qMap[quarterMatch[1]] ?? [1, 12];
    const jy = Number(quarterMatch[2]);
    const endDay = jalaliMonthLength(jy, mEnd);
    return {
      startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
      endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
      startIso: jalaliToIsoDate(jy, mStart, 1),
      endIso: jalaliToIsoDate(jy, mEnd, endDay),
    };
  }

  // 6. Gregorian Quarter: "Q1 2024", "Q4 2025"
  const enQuarter = ascii.match(/\bQ([1-4])\s+((?:19|20)\d{2})\b/i);
  if (enQuarter) {
    const q = Number(enQuarter[1]);
    const gy = Number(enQuarter[2]);
    const mStart = (q - 1) * 3 + 1;
    const mEnd = q * 3;
    const endDay = gregorianMonthLength(gy, mEnd);
    return {
      startIso: formatGregorianIso(gy, mStart, 1),
      endIso: formatGregorianIso(gy, mEnd, endDay),
    };
  }

  // 7. Same-year named Persian month range: "از فروردین تا آذر ۱۴۰۳"
  const monthRange = ascii.match(
    new RegExp(`(${monthPattern})\\s+(?:تا|الی)\\s+(${monthPattern})\\s+(1[34]\\d{2})`)
  );
  if (monthRange) {
    const mStart = JALALI_MONTH_NAMES[monthRange[1]];
    const mEnd = JALALI_MONTH_NAMES[monthRange[2]];
    const jy = Number(monthRange[3]);
    const endDay = jalaliMonthLength(jy, mEnd);
    return {
      startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
      endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
      startIso: jalaliToIsoDate(jy, mStart, 1),
      endIso: jalaliToIsoDate(jy, mEnd, endDay),
    };
  }

  // 8. Named English month range: "Jan 2024 to Mar 2024" or "January to March 2024"
  const enMonthPattern = Object.keys(ENGLISH_MONTH_NAMES).join("|");
  const enMonthRange = ascii.match(
    new RegExp(
      `\\b(${enMonthPattern})\\.?(?:\\s+((?:19|20)\\d{2}))?\\s+(?:to|through|-)\\s+(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`,
      "i"
    )
  );
  if (enMonthRange) {
    const mStart = ENGLISH_MONTH_NAMES[enMonthRange[1].toLowerCase()];
    const yEnd = Number(enMonthRange[4]);
    const yStart = enMonthRange[2] ? Number(enMonthRange[2]) : yEnd;
    const mEnd = ENGLISH_MONTH_NAMES[enMonthRange[3].toLowerCase()];
    return {
      startIso: formatGregorianIso(yStart, mStart, 1),
      endIso: formatGregorianIso(yEnd, mEnd, gregorianMonthLength(yEnd, mEnd)),
    };
  }

  // 9. Named Persian month(s) + year: handles both multi-month comparisons ("آذر ۱۴۰۳ ... در مقایسه با بهمن ۱۴۰۳") and single month ("آذر ۱۴۰۳")
  const allPersianMonths = Array.from(
    ascii.matchAll(new RegExp(`(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`, "g"))
  )
    .map((m) => ({
      jy: Number(m[2]),
      jm: JALALI_MONTH_NAMES[m[1]],
    }))
    .filter((x) => Number.isFinite(x.jy) && Number.isFinite(x.jm))
    .sort((a, b) => a.jy - b.jy || a.jm - b.jm);

  if (allPersianMonths.length >= 1) {
    const first = allPersianMonths[0];
    const last = allPersianMonths[allPersianMonths.length - 1];
    const endDay = jalaliMonthLength(last.jy, last.jm);
    return {
      startJalali: `${first.jy}/${String(first.jm).padStart(2, "0")}/01`,
      endJalali: `${last.jy}/${String(last.jm).padStart(2, "0")}/${endDay}`,
      startIso: jalaliToIsoDate(first.jy, first.jm, 1),
      endIso: jalaliToIsoDate(last.jy, last.jm, endDay),
    };
  }

  // 10. Named English month(s) + year: handles both comparisons ("Jan 2024 vs Dec 2024") and single month ("December 2024")
  const allEnMonths = Array.from(
    ascii.matchAll(new RegExp(`\\b(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "gi"))
  )
    .map((m) => ({
      gy: Number(m[2]),
      gm: ENGLISH_MONTH_NAMES[m[1].toLowerCase()],
    }))
    .filter((x) => Number.isFinite(x.gy) && Number.isFinite(x.gm))
    .sort((a, b) => a.gy - b.gy || a.gm - b.gm);

  if (allEnMonths.length >= 1) {
    const first = allEnMonths[0];
    const last = allEnMonths[allEnMonths.length - 1];
    return {
      startIso: formatGregorianIso(first.gy, first.gm, 1),
      endIso: formatGregorianIso(last.gy, last.gm, gregorianMonthLength(last.gy, last.gm)),
    };
  }

  // 11. Whole Jalali year: "سال ۱۴۰۳"
  const yearMatch = ascii.match(/(?:سال\s*مالی|سال)\s+(1[34]\d{2})/);
  if (yearMatch) {
    const jy = Number(yearMatch[1]);
    const endDay = jalaliMonthLength(jy, 12);
    return {
      startJalali: `${jy}/01/01`,
      endJalali: `${jy}/12/${endDay}`,
      startIso: jalaliToIsoDate(jy, 1, 1),
      endIso: jalaliToIsoDate(jy, 12, endDay),
    };
  }

  // 12. Whole Gregorian year: "in 2024", "FY 2024", "year 2024", "سال 2024"
  const gregYearMatch = ascii.match(/(?:\bin\b|\byear\b|\bFY\b|سال(?:\s*مالی)?)\s*((?:19|20)\d{2})\b/i);
  if (gregYearMatch) {
    const gy = Number(gregYearMatch[1]);
    return {
      startIso: `${gy}-01-01`,
      endIso: `${gy}-12-31`,
    };
  }

  return undefined;
}

/** Classifies document domain category from title & text without mutating text. */
export function inferDocumentCategory(title: string, rawText: string): DocumentCategory {
  const sample = `${title}\n${rawText.slice(0, 1200)}`;
  if (
    /(?:HbA1c|FBS|mg\/dL|بیمار|آزمایش|دارو|نسخه|دوز|پاتولوژی|سونوگرافی|رادیولوژی|پزشک|کلیه|دیابت|pathology|clinical|laboratory)/i.test(
      sample
    )
  ) {
    return "medical";
  }
  if (
    /(?:ترازنامه|تراز آزمایشی|بدهکار|بستانکار|فاکتور|سند حسابداری|صورت سود و زیان|درآمد|هزینه|مالیات|ریال|تومان|balance\s*sheet|income\s*statement|invoice|ledger)/i.test(
      sample
    )
  ) {
    return "accounting";
  }
  if (
    /(?:ماده\s+[۰-۹0-9]|تبصره|قرارداد|الحاقیه|اصلاحیه|فسخ|داوری|خسارت|مسئولیت حقوقی|مبایعه‌نامه|\barticle\s+\d|\bclause\s+\d|agreement|amendment)/i.test(
      sample
    )
  ) {
    return "legal";
  }
  if (
    /(?:صورتجلسه|هیئت‌مدیره|هیئت مدیره|سهام|گزارش مدیریتی|بودجه|شرکت|board\s*minutes|shareholder|corporate)/i.test(
      sample
    )
  ) {
    return "corporate";
  }
  return "general";
}

export interface ParsedNumericValue {
  value: number;
  unit?: string;
  currency?: string;
}

const CLINICAL_RANGE_TEXT_RE =
  /^(?:[<>≤≥]\s*\d|\d+(?:\.\d+)?\s*(?:[-–—~]|تا|الی|\bto\b)\s*\d+(?:\.\d+)?|(?:کمتر\s*از|بیشتر\s*از|حداقل|حداکثر|زیر|بالای|less\s*than|greater\s*than|up\s*to|below|above|negative|normal)\s*(?:\(?\s*[<>≤≥]?\s*\d))/i;

/**
 * Parses a numeric value with optional Persian/Latin digits, thousands separators,
 * negative accounting parentheses `($25,000)` / `(25,000 ریال)`, trailing RTL minus `12,000-`,
 * Unicode minus `−12,000`, bilingual scale words (هزار/میلیون/میلیارد & thousand/million/billion),
 * currency, and medical/percentage units.
 */
export function parseNumericWithUnit(
  rawText: string,
  hintContext = ""
): ParsedNumericValue | null {
  if (!rawText) return null;
  const ascii = toAsciiDigitsOnly(rawText)
    .replace(/\u2212|\u2013/g, "-")
    .trim();

  // Ignore dates (1403/09/15, 2024-12-05) and clinical reference ranges (70 - 99, ۷۰ تا ۹۹, < 5.7, Up to 200)
  if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(ascii)) return null;
  if (CLINICAL_RANGE_TEXT_RE.test(ascii)) return null;

  const isParenNegative =
    /^\(\s*(?:[\$€£])?\s*[0-9,٬.٫\s]+(?:\s*(?:ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|million|billion|thousand|USD|EUR|IRR|IRT|M|B|K))?\s*\)(?:\s|$)/i.test(
      ascii
    );
  const isTrailingNegative =
    /^[0-9,٬.٫]+\s*-(?:\s|$|ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT)/i.test(ascii);

  const numMatch = ascii.match(/([-+]?\d[\d,٬]*(?:[.٫]\d+)?)/);
  if (!numMatch) return null;

  const cleaned = numMatch[1]
    .replace(/[,٬]/g, "")
    .replace(/٫/g, ".");
  let value = Number(cleaned);
  if (!Number.isFinite(value)) return null;
  if ((isParenNegative || isTrailingNegative) && value > 0) value = -value;

  const combined = `${ascii} ${toAsciiDigitsOnly(hintContext)}`;
  const hasCurrencyContext = /ریال|تومان|دلار|یورو|\bIRR\b|\bIRT\b|\bUSD\b|\bEUR\b|\$|€/i.test(
    combined
  );

  // Scale words: apply once from cell text OR from column/sheet financial scale headers (Persian + English)
  const cellHasBillion =
    /میلیارد|\bbillions?\b/i.test(ascii) ||
    (hasCurrencyContext && /(?:\$|€)\s*\d[\d,.]*\s*B\b|\d[\d,.]*\s*B\s*(?:USD|EUR)\b/i.test(ascii));
  const cellHasMillion =
    /میلیون|\bmillions?\b/i.test(ascii) ||
    (hasCurrencyContext && /(?:\$|€)\s*\d[\d,.]*\s*M\b|\d[\d,.]*\s*M\s*(?:USD|EUR)\b/i.test(ascii));
  const cellHasThousand =
    /هزار\s*(?:ریال|تومان|دلار|یورو)|\bthousands?\b/i.test(ascii) ||
    (hasCurrencyContext && /هزار(?:\s|$)/.test(ascii));

  // Detect non-monetary metrics (percentages, counts, ratios, clinical units) BEFORE applying
  // sheet/header currency scale multipliers so "نرخ رشد (%)" or "تعداد نفر" on a "میلیون ریال" sheet
  // is NEVER multiplied by 1,000,000.
  const isPercentOrCountCell =
    /%|٪|درصد|نفر|عدد|فقره|ساعت|روز|هفته|ماه|سال|قرص|کپسول|mg\/dL|g\/dL|mIU|IU\/L|mmHg|mmol|bpm/i.test(
      ascii
    );
  const isNonMonetaryHeader =
    /(?:%|٪|درصد|نرخ|ضریب|نسبت|سهم\s*بازار|تعداد|نفر|عدد|فقره|ساعت|روز|سن|امتیاز|رتبه|وزن|قد|mg\/dL|g\/dL|mIU|IU\/L|mmHg|mmol|bpm|\bratio\b|\brate\b|\bpercent|\bcount\b|\bqty\b|\bquantity\b|\bheadcount\b|\bage\b|\bscore\b|\brank\b|\bindex\b|\bbmi\b)/i.test(
      hintContext
    ) && !/ریال|تومان|دلار|یورو|\bIRR\b|\bIRT\b|\bUSD\b|\bEUR\b/i.test(ascii);

  const allowHeaderMultiplier = !isPercentOrCountCell && !isNonMonetaryHeader;

  const headerHasBillion =
    allowHeaderMultiplier &&
    /(?:\(|به\s+)میلیارد\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+billions|\(\$B\)|\(\s*billions?\s*(?:USD|EUR)?\s*\))/i.test(
      hintContext
    );
  const headerHasMillion =
    allowHeaderMultiplier &&
    /(?:\(|به\s+)میلیون\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+millions|\(\$M\)|\(\s*millions?\s*(?:USD|EUR)?\s*\))/i.test(
      hintContext
    );
  const headerHasThousand =
    allowHeaderMultiplier &&
    /(?:\(|به\s+)هزار\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+thousands|\(000s?\)|\(\$K\)|\(\s*thousands?\s*(?:USD|EUR)?\s*\))/i.test(
      hintContext
    );

  if (cellHasBillion || (!cellHasMillion && !cellHasThousand && headerHasBillion)) {
    value *= 1_000_000_000;
  } else if (cellHasMillion || (!cellHasThousand && headerHasMillion)) {
    value *= 1_000_000;
  } else if (cellHasThousand || headerHasThousand) {
    value *= 1_000;
  }

  value = roundExact(value);

  let currency: string | undefined;
  let unit: string | undefined;

  if (/ریال|\bIRR\b/i.test(combined)) {
    currency = "IRR";
    unit = "ریال";
  } else if (/تومان|\bIRT\b/i.test(combined)) {
    currency = "IRT";
    unit = "تومان";
  } else if (/دلار|\bUSD\b|\$/i.test(combined)) {
    currency = "USD";
    unit = "USD";
  } else if (/یورو|\bEUR\b|€/i.test(combined)) {
    currency = "EUR";
    unit = "EUR";
  }

  const medUnitMatch = combined.match(
    /(mL\/min\/1\.73m2|mg\/dL|g\/dL|g\/L|mEq\/L|µIU\/mL|uIU\/mL|mIU\/L|IU\/L|U\/L|ng\/mL|ng\/dL|pg\/mL|µg\/dL|ug\/dL|K\/µL|K\/uL|mmHg|mmol\/L|\bmcg\b|\bfL\b|\bbpm\b|\bmg\b|\bmL\b|%|٪|درصد)/i
  );
  if (medUnitMatch && (!currency || /%|٪|درصد/.test(ascii))) {
    const rawU = medUnitMatch[1];
    if (/%|٪|درصد/.test(ascii) || !currency) {
      unit = rawU === "٪" || rawU === "درصد" ? "%" : rawU;
      if (unit === "%") currency = undefined;
    }
  }

  return { value, unit, currency };
}

function roundExact(val: number): number {
  if (!Number.isFinite(val)) return 0;
  // Avoid exceeding Number.MAX_SAFE_INTEGER (9e15) when multiplying multi-trillion Rial values
  if (Math.abs(val) >= 1e11) {
    const scaledLarge = Math.round(val * 100) / 100;
    return Object.is(scaledLarge, -0) ? 0 : scaledLarge;
  }
  const scaled = Math.round(val * 10000) / 10000;
  return Object.is(scaled, -0) ? 0 : scaled;
}

/** Extracts Markdown pipe tables from raw text into format-agnostic ExtractedTable records. */
export function extractTablesFromMarkdown(
  rawText: string,
  documentId: string,
  documentTitle: string,
  temporal?: ParsedTemporalInfo
): ExtractedTable[] {
  const lines = rawText.split(/\r?\n/);
  const tables: ExtractedTable[] = [];
  let i = 0;
  let tableIdx = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2) {
      const start = i;
      const blockLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        (lines[i].trim().match(/\|/g)?.length ?? 0) >= 2
      ) {
        blockLines.push(lines[i].trim());
        i += 1;
      }

      if (blockLines.length >= 2) {
        const splitRow = (line: string) =>
          line
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());

        const seenHdr = new Map<string, number>();
        const headers = splitRow(blockLines[0]).map((h, idx) => {
          const base = h || `ستون_${idx + 1}`;
          const cnt = (seenHdr.get(base) ?? 0) + 1;
          seenHdr.set(base, cnt);
          return cnt === 1 ? base : `${base}_${cnt}`;
        });
        const hasDivider =
          blockLines.length >= 2 &&
          /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(blockLines[1]);
        const dataLines = hasDivider ? blockLines.slice(2) : blockLines.slice(1);

        if (dataLines.length > 0) {
          tableIdx += 1;
          const rows: Record<string, string>[] = dataLines.map((ln) => {
            const cells = splitRow(ln);
            const rec: Record<string, string> = {};
            headers.forEach((h, cIdx) => {
              rec[h] = cells[cIdx] ?? "";
            });
            return rec;
          });
          const prevLine = start > 0 ? lines[start - 1].trim() : "";
          const prevPrevLine = start > 1 ? lines[start - 2].trim() : "";
          const nearbyTitle = /^#{1,4}\s+/.test(prevLine)
            ? prevLine.replace(/^#{1,4}\s+/, "")
            : prevLine && prevLine.length <= 120 && /^#{1,4}\s+/.test(prevPrevLine)
              ? `${prevPrevLine.replace(/^#{1,4}\s+/, "")} — ${prevLine}`
              : prevLine && prevLine.length <= 100 && !prevLine.startsWith("|")
                ? prevLine
                : `جدول ${tableIdx}`;
          const sample = `${nearbyTitle} ${headers.join(" ")} ${rows
            .slice(0, 3)
            .map((r) => Object.values(r).join(" "))
            .join(" ")}`;
          const currencyUnit =
            /میلیارد\s*ریال|میلیون\s*ریال|هزار\s*ریال|ریال|\bIRR\b/i.test(sample)
              ? "ریال"
              : /میلیارد\s*تومان|میلیون\s*تومان|هزار\s*تومان|تومان|\bIRT\b/i.test(sample)
                ? "تومان"
                : /دلار|\bUSD\b|\$/i.test(sample)
                  ? "USD"
                  : /یورو|\bEUR\b|€/i.test(sample)
                    ? "EUR"
                    : undefined;

          tables.push({
            id: `${documentId}-mdtbl-${tableIdx}`,
            documentId,
            documentTitle,
            sheetName: nearbyTitle,
            headers,
            rows,
            rowCount: rows.length,
            currencyUnit,
            jalaliDate: temporal?.jalaliDate,
            isoDate: temporal?.isoDate,
          });
        }
      }
      continue;
    }
    i += 1;
  }

  return tables;
}

const TOTAL_SUMMARY_ROW_RE =
  /^(?:جمع\s*کل|جمع\s*نهایی|جمع\s*بخش|جمع\s*فصل|جمع\s*دوره|جمع\s*فروش|جمع\s*هزینه|جمع\s*درآمد|جمع|مجموع|مانده\s*کل|خالص\s*قابل\s*پرداخت|قابل\s*پرداخت|total|grand\s*total|subtotal|net\s*total)(?:$|\s*[:–—-]|\s+(?:فصل|سال|کل|دوره|فروش|هزینه|درآمد|مالی|q[1-4]|sales|revenue|expenses?|cost|amount|payable|net))/i;

const ID_COL_RE =
  /^(?:ردیف|شماره|شماره\s*فاکتور(?:\s*فروش)?|شماره\s*سند(?:\s*حسابداری)?|شماره\s*قرارداد|کد\s*ملی|کد\s*حساب|کد|شناسه|invoice\s*(?:no\.?|number|id)|account\s*(?:code|id)|doc(?:ument)?\s*(?:no\.?|id)|id|no\.?|code|row|#)$/i;
const DATE_COL_RE = /(?:تاریخ|date|ماه|دوره|فصل)/i;
const UNIT_COL_RE = /^(?:واحد|واحد\s*اندازه‌گیری|ارز|واحد\s*پول|unit|currency)$/i;
const REF_RANGE_COL_RE =
  /(?:بازه\s*مرجع|محدوده\s*مرجع|حد\s*طبیعی|دامنه\s*نرمال|محدوده\s*طبیعی|مقدار\s*نرمال|نرمال|reference|ref\.?\s*range|normal\s*range|^range$)/i;
const GENERIC_VALUE_HEADER_RE =
  /^(?:مقدار|مقدار\s*ثبت‌شده|مقدار\s*ثبت\s*شده|مقدار\s*اندازه‌گیری|نتیجه\s*آزمایش|نتیجه|عدد|مبلغ|مبلغ\s*کل|مبلغ\s*خالص|value|result|patient\s*result|lab\s*value|measured\s*value|reading|amount|net\s*amount|total\s*amount)$/i;

const STANDALONE_NUMERIC_CELL_RE =
  /^\s*(?:\(\s*)?(?:[-+]?\s*)?(?:[\$€£]\s*)?\d[\d,٬]*(?:[.٫]\d+)?(?:\s*[-])?(?:\s*(?:%|٪|ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|USD|EUR|IRR|IRT|M|B|K|million|billion|thousand|mg\/dL|g\/dL|IU\/L|mL|mg|mcg))*\s*(?:\))?\s*$/i;

/**
 * Extracts format-agnostic numeric facts from BOTH structured tables (Excel, CSV, DOCX, Markdown)
 * and unstructured prose chunks (PDF, Word, Medical reports, Legal contracts).
 *
 * CRITICAL ACCOUNTING GUARANTEES:
 * - Never drops duplicate amounts across distinct table rows (two 5M IRR invoices on the same day both count!).
 * - Never sums summary/total rows or invoice IDs or medical reference ranges.
 * - Links dedicated `واحد` (Unit) columns to measured values in medical/lab tables.
 * - Never mutates raw document text.
 */
export function extractFactsFromDocument(params: {
  documentId: string;
  documentTitle: string;
  chunks: SourceDocument["chunks"];
  tables: ExtractedTable[];
  temporal?: ParsedTemporalInfo;
  maxFacts?: number;
}): ExtractedFact[] {
  const { documentId, documentTitle, chunks, tables, temporal } = params;
  const maxFacts = params.maxFacts ?? 25_000;
  const facts: ExtractedFact[] = [];
  const seenProse = new Set<string>();
  let seq = 0;

  const appendFact = (fact: Omit<ExtractedFact, "id">) => {
    if (facts.length >= maxFacts) return;
    seq += 1;
    facts.push({
      id: `${documentId}-fact-${seq}`,
      ...fact,
    });
  };

  // 1. Extract facts from ALL structured table rows (100% lossless per row — never value-deduped!)
  for (const table of tables) {
    const dateCol = table.headers.find((h) => DATE_COL_RE.test(h));
    const unitCol = table.headers.find((h) => UNIT_COL_RE.test(h.trim()));

    const isMostlyNumericCol = (col: string): boolean => {
      let nonEmpty = 0;
      let numeric = 0;
      const sampleCap = Math.min(table.rows.length, 12);
      for (let i = 0; i < sampleCap; i += 1) {
        const v = String(table.rows[i]?.[col] ?? "").trim();
        if (!v) continue;
        nonEmpty += 1;
        const asciiCell = toAsciiDigitsOnly(v).replace(/\u2212|\u2013/g, "-");
        if (STANDALONE_NUMERIC_CELL_RE.test(asciiCell) && parseNumericWithUnit(v, col)) {
          numeric += 1;
        }
      }
      return nonEmpty > 0 && numeric / nonEmpty >= 0.6;
    };

    const labelCol = table.headers.find(
      (h) =>
        !ID_COL_RE.test(h.trim()) &&
        h !== dateCol &&
        h !== unitCol &&
        !REF_RANGE_COL_RE.test(h) &&
        !isMostlyNumericCol(h)
    );

    for (let rIdx = 0; rIdx < table.rows.length; rIdx += 1) {
      const row = table.rows[rIdx];
      const entityLabel = labelCol
        ? String(row[labelCol] ?? "").trim()
        : dateCol
          ? String(row[dateCol] ?? "").trim()
          : "";
      if (entityLabel && TOTAL_SUMMARY_ROW_RE.test(entityLabel)) continue;
      // Only check leading label/identifier columns for summary-row markers so descriptive notes
      // (e.g., "جمع‌آوری زباله" or "تایید مجموع") never drop legitimate data rows.
      const firstCellVal = String(row[table.headers[0] ?? ""] ?? "").trim();
      const secondCellVal = String(row[table.headers[1] ?? ""] ?? "").trim();
      if (
        (firstCellVal && TOTAL_SUMMARY_ROW_RE.test(firstCellVal)) ||
        (!labelCol && secondCellVal && TOTAL_SUMMARY_ROW_RE.test(secondCellVal))
      ) {
        continue;
      }

      const rowTemporal = dateCol ? extractTemporalInfo(row[dateCol] ?? "") : {};
      const effectiveJalali = rowTemporal.jalaliDate ?? table.jalaliDate ?? temporal?.jalaliDate;
      const effectiveIso = rowTemporal.isoDate ?? table.isoDate ?? temporal?.isoDate;
      const effectivePeriod = rowTemporal.fiscalPeriod ?? temporal?.fiscalPeriod;
      const rowUnitHint = unitCol ? String(row[unitCol] ?? "").trim() : "";

      const descriptorParts: string[] = [];
      if (entityLabel) descriptorParts.push(entityLabel);
      for (const h of table.headers) {
        if (
          h === labelCol ||
          h === dateCol ||
          h === unitCol ||
          ID_COL_RE.test(h.trim()) ||
          REF_RANGE_COL_RE.test(h)
        ) {
          continue;
        }
        const v = String(row[h] ?? "").trim();
        if (v && !parseNumericWithUnit(v, h) && v.length <= 60) {
          descriptorParts.push(v);
        }
      }
      const combinedEntity =
        descriptorParts.join(" · ").slice(0, 180) || table.sheetName;

      for (const header of table.headers) {
        if (header === labelCol || header === dateCol || header === unitCol) continue;
        if (ID_COL_RE.test(header.trim())) continue;
        if (REF_RANGE_COL_RE.test(header)) continue;

        const cellVal = String(row[header] ?? "").trim();
        if (!cellVal) continue;

        const isNonMonetaryCol =
          /(?:%|٪|درصد|نرخ|ضریب|نسبت|سهم|تعداد|نفر|عدد|فقره|ساعت|روز|سن|امتیاز|رتبه|mg\/dL|g\/dL|mIU|IU\/L|mmHg|mmol|bpm|\bratio\b|\brate\b|\bpercent|\bcount\b|\bqty\b|\bquantity\b|\bheadcount\b)/i.test(
            `${header} ${cellVal}`
          ) && !/ریال|تومان|دلار|یورو|\bIRR\b|\bIRT\b|\bUSD\b|\bEUR\b/i.test(`${header} ${cellVal}`);

        const hint = [
          header,
          rowUnitHint,
          rowUnitHint || isNonMonetaryCol ? "" : table.currencyUnit ?? "",
          isNonMonetaryCol ? "" : table.sheetName ?? "",
        ]
          .filter(Boolean)
          .join(" ");

        const parsed = parseNumericWithUnit(cellVal, hint);
        if (!parsed) continue;

        const strippedHeader = header
          .replace(/\([^)]*\)/g, " ")
          .replace(/(?:^|\s)(?:به|in)\s+(?:ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|USD|EUR|IRR|IRT|millions?|billions?|thousands?)\b/gi, " ")
          .replace(/\s+/g, " ")
          .trim();
        const effectiveMetric =
          GENERIC_VALUE_HEADER_RE.test(strippedHeader) && entityLabel
            ? `${entityLabel} (${header.trim()})`
            : header;

        appendFact({
          documentId,
          documentTitle,
          metric: effectiveMetric.slice(0, 180),
          entity: combinedEntity,
          numericValue: parsed.value,
          rawValueText: rowUnitHint
            ? `${cellVal} ${rowUnitHint}`.slice(0, 160)
            : cellVal.slice(0, 160),
          unit: parsed.unit ?? (rowUnitHint || undefined),
          currency: parsed.currency,
          jalaliDate: effectiveJalali,
          isoDate: effectiveIso,
          fiscalPeriod: effectivePeriod,
          confidence: 0.96,
        });
      }
    }
  }

  // 2. Extract structured key:value / metric=value facts from narrative prose chunks
  const proseLineRe =
    /^[\s•\-–*]*([^\n:|]{2,64}?)(?:\s*[:=]\s*|\s+(?:برابر|معادل|به\s*مبلغ|به\s*میزان)\s+)([^\n]{1,84})$/;

  for (const chunk of chunks) {
    if (chunk.isTable) continue;
    const chunkTemporal = extractTemporalInfo(chunk.text);
    const effectiveJalali = chunkTemporal.jalaliDate ?? temporal?.jalaliDate;
    const effectiveIso = chunkTemporal.isoDate ?? temporal?.isoDate;
    const effectivePeriod = chunkTemporal.fiscalPeriod ?? temporal?.fiscalPeriod;

    const lines = chunk.text.split(/\r?\n/);
    for (let lIdx = 0; lIdx < lines.length; lIdx += 1) {
      const m = lines[lIdx].trim().match(proseLineRe);
      if (!m) continue;
      const metric = m[1].trim();
      const rawVal = m[2].trim();
      if (
        /^(?:تاریخ|شماره\s*سند|شماره\s*فاکتور|کد\s*ملی|تلفن|شماره\s*قرارداد|صفحه|date|invoice\s*no|page)/i.test(
          metric
        )
      ) {
        continue;
      }
      const parsed = parseNumericWithUnit(rawVal, `${metric} ${chunk.section} ${documentTitle}`);
      if (!parsed) continue;

      const proseKey = `${chunk.id}|${lIdx}|${metric}|${parsed.value}`;
      if (seenProse.has(proseKey)) continue;
      seenProse.add(proseKey);

      appendFact({
        documentId,
        documentTitle,
        chunkId: chunk.id,
        metric: metric.slice(0, 180),
        entity: chunk.section.slice(0, 180),
        numericValue: parsed.value,
        rawValueText: rawVal.slice(0, 160),
        unit: parsed.unit,
        currency: parsed.currency,
        jalaliDate: effectiveJalali,
        isoDate: effectiveIso,
        fiscalPeriod: effectivePeriod,
        confidence: 0.85,
      });
    }
  }

  return facts;
}

/** Detects whether a user query requests a deterministic math calculation and which operation. */
export function detectMathIntent(query: string): {
  needsMath: boolean;
  operation?: MathComputationOperation;
} {
  // Strip non-math Persian compound nouns ("جمع‌بندی", "جمع‌آوری") before testing for "جمع"
  const sanitized = query.replace(/جمع[\s\u200c]*(?:بندی|آوری|اوری)/g, "خلاصه");

  if (
    /(?:تعداد\s*(?:کل|ردیف|فاکتور|سند|موارد|بیماران|قرارداد)|چند\s*(?:فاکتور|ردیف|مورد|تراکنش|آزمایش)|\bcount\b|how\s+many\s+(?:invoices?|rows?|records?|items?|patients?|transactions?|contracts?))/i.test(
      sanitized
    )
  ) {
    return { needsMath: true, operation: "count" };
  }
  if (
    /(?:درصد\s*تغییر|چند\s*درصد\s*(?:رشد|کاهش|افزایش|افت)|رشد\s*درصدی|تغییر\s*درصدی|درصد\s*رشد|روند\s*تغییر|percentage\s*change|percent\s*change|%\s*change|growth\s*rate)/i.test(
      sanitized
    )
  ) {
    return { needsMath: true, operation: "pct_change" };
  }
  if (
    /(?:تراز|مانده\s*(?:حساب|خالص|نهایی)|سود\s*خالص|اختلاف\s*(?:بدهکار|درآمد)|\bnet\s*(?:balance|profit|income|cash\s*flow)\b|\bdebit\s*(?:vs\.?|minus|and)\s*credit\b)/i.test(
      sanitized
    )
  ) {
    return { needsMath: true, operation: "balance" };
  }
  if (
    /(?:جمع\s*کل|مجموع|جمع\s*بزن|چقدر\s*شد|جمع\s+[^\s]{2,}|کل\s+(?:فروش|درآمد|هزینه|مبلغ|بدهی|پرداختی|فاکتور)|\bsum\b|\btotal\b)/i.test(
      sanitized
    )
  ) {
    return { needsMath: true, operation: "sum" };
  }
  if (/(?:میانگین|متوسط|\baverage\b|\bmean\b|\bavg\b)/i.test(sanitized)) {
    return { needsMath: true, operation: "avg" };
  }
  if (/(?:بیشترین|حداکثر|بالاترین|\bmax\b|\bmaximum\b)/i.test(sanitized)) {
    return { needsMath: true, operation: "max" };
  }
  if (/(?:کمترین|حداقل|پایین‌ترین|\bmin\b|\bminimum\b)/i.test(sanitized)) {
    return { needsMath: true, operation: "min" };
  }
  return { needsMath: false };
}

export interface PostMathModifier {
  kind: "subtract_pct" | "add_pct";
  percent: number;
  label: string;
}

/**
 * Extracts ALL sequential percentage tax/VAT/discount modifiers in order of appearance
 * (supports chained Persian & English clauses like "با کسر ۱۰٪ تخفیف و احتساب ۹٪ مالیات"
 * or "less 10% discount plus 9% VAT").
 */
export function extractPostMathModifiers(query: string): PostMathModifier[] {
  const ascii = toAsciiDigitsOnly(query);
  const found: Array<{ index: number; mod: PostMathModifier }> = [];

  const subRe =
    /(?:منهای|با\s*کسر|پس\s*از\s*کسر|کسر|\bless\b|\bminus\b|after\s*(?:deducting|a)?\s*(?:discount\s*of)?)\s*(\d+(?:\.\d+)?)\s*(?:%|٪|درصد)\s*(مالیات|ارزش\s*افزوده|تخفیف|کارمزد|کسورات|discount|tax|vat|fee)?/gi;
  let m: RegExpExecArray | null;
  while ((m = subRe.exec(ascii)) !== null) {
    const pct = Number(m[1]);
    if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
      found.push({
        index: m.index,
        mod: {
          kind: "subtract_pct",
          percent: pct,
          label: m[2]?.trim() ? `کسر ${pct}% ${m[2].trim()}` : `کسر ${pct}%`,
        },
      });
    }
  }

  const addRe =
    /(?:به\s*اضافه|با\s*احتساب|و\s*احتساب|به\s*علاوه|بعلاوه|\bplus\b|\bincluding\b|\badd\b|\+)\s*(\d+(?:\.\d+)?)\s*(?:%|٪|درصد)\s*(مالیات(?:\s*بر\s*ارزش\s*افزوده)?|ارزش\s*افزوده|جریمه|کارمزد|سود|vat|tax|fee|penalty)?/gi;
  while ((m = addRe.exec(ascii)) !== null) {
    const pct = Number(m[1]);
    if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
      found.push({
        index: m.index,
        mod: {
          kind: "add_pct",
          percent: pct,
          label: m[2]?.trim() ? `افزودن ${pct}% ${m[2].trim()}` : `افزودن ${pct}%`,
        },
      });
    }
  }

  found.sort((a, b) => a.index - b.index);
  return found.map((f) => f.mod);
}

/** Backward-compatible single modifier helper returning the first modifier if present. */
export function extractPostMathModifier(query: string): PostMathModifier | undefined {
  return extractPostMathModifiers(query)[0];
}

const SINGLE_LETTER_ENTITY_RE =
  /(شرکت|بیمار|شعبه|فاز|گروه|واحد|بخش|پروژه|طرف|company|branch|phase|group|patient|unit|client)\s+([\p{L}\p{N}])(?=$|[\s،؛.؟!()\-:·])/giu;

function tokenizeSimple(text: string): string[] {
  const ascii = toAsciiDigitsOnly(text);
  const baseTokens = (ascii.match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((t) => t.toLowerCase())
    .filter((t) => t.length >= 2);

  // Preserve single-letter entity qualifiers (`شرکت ب`, `فاز A`, `بیمار ج`) as atomic compound tokens
  const compounds: string[] = [];
  let m: RegExpExecArray | null;
  SINGLE_LETTER_ENTITY_RE.lastIndex = 0;
  while ((m = SINGLE_LETTER_ENTITY_RE.exec(ascii)) !== null) {
    compounds.push(`${m[1].toLowerCase()}_${m[2].toLowerCase()}`);
  }
  return Array.from(new Set([...baseTokens, ...compounds]));
}

const MATH_STOPWORDS = new Set([
  "جمع", "کل", "مجموع", "میانگین", "متوسط", "تعداد", "بیشترین", "کمترین", "حداکثر", "حداقل",
  "درصد", "تغییر", "رشد", "افت", "چند", "چقدر", "است", "هست", "بود", "باشد", "های", "برای",
  "در", "از", "به", "با", "تا", "این", "آن", "همه", "تمام", "تراز", "مانده", "سال", "ماه",
  "منهای", "کسر", "احتساب", "اضافه", "مالیات", "تخفیف", "ارزش", "افزوده", "ریال", "تومان",
  "بهار", "تابستان", "پاییز", "پائیز", "زمستان", "فصل", "سه‌ماهه", "سه", "ماهه",
  "حساب", "خالص", "نهایی", "پس", "میشود", "شود",
  "sum", "total", "avg", "average", "count", "min", "max", "the", "and", "for", "all",
  "less", "plus", "minus", "discount", "tax", "vat", "net", "balance", "in", "of", "from", "to",
]);

function isWithinDateRange(isoDate: string | undefined, range: QueryDateRange | undefined): boolean {
  if (!range || (!range.startIso && !range.endIso)) return true;
  if (!isoDate) return false;
  if (range.startIso && isoDate < range.startIso) return false;
  if (range.endIso && isoDate > range.endIso) return false;
  return true;
}

function formatNumberClean(val: number): string {
  const rounded =
    Math.abs(val) >= 1000
      ? Math.round(val * 100) / 100
      : Math.round(val * 10000) / 10000;
  return rounded.toLocaleString("en-US");
}

function detectRequestedCurrency(query: string): string | undefined {
  const hasUsd = /دلار|\bUSD\b|\$/i.test(query);
  const hasEur = /یورو|\bEUR\b|€/i.test(query);
  const hasIrr = /ریال|\bIRR\b/i.test(query);
  const hasIrt = /تومان|\bIRT\b/i.test(query);
  const count = [hasUsd, hasEur, hasIrr || hasIrt].filter(Boolean).length;
  if (count !== 1) return undefined;
  if (hasUsd) return "USD";
  if (hasEur) return "EUR";
  if (hasIrr || hasIrt) return "IRAN_CURRENCY";
  return undefined;
}

function detectRequestedIranUnit(query: string): "IRR" | "IRT" | undefined {
  const explicitIrr = /(?:به|بر\s*حسب|برحسب|واحد)\s*ریال|\bin\s+(?:IRR|rials?)\b/i.test(query);
  const explicitIrt = /(?:به|بر\s*حسب|برحسب|واحد)\s*تومان|\bin\s+(?:IRT|tomans?)\b/i.test(query);
  if (explicitIrr && !explicitIrt) return "IRR";
  if (explicitIrt && !explicitIrr) return "IRT";
  const hasIrr = /ریال|\bIRR\b/i.test(query);
  const hasIrt = /تومان|\bIRT\b/i.test(query);
  if (hasIrr && !hasIrt) return "IRR";
  if (hasIrt && !hasIrr) return "IRT";
  return undefined;
}

function resolveChronologicalIso(fact: ExtractedFact): string {
  if (fact.isoDate) return fact.isoDate;
  if (fact.jalaliDate) {
    const parsed = extractTemporalInfo(fact.jalaliDate);
    if (parsed.isoDate) return parsed.isoDate;
  }
  return "";
}

/**
 * Deterministic math engine operating across 100% of extracted tables & prose facts in active documents.
 * Guarantees:
 * - Zero Top-K truncation (scans up to 25,000 rows per table + warns loudly if any table was truncated)
 * - Exact Rial/Toman 10x auto-unification with explicit warning
 * - Never blindly mixes incompatible currencies (e.g., USD + IRR)
 * - Respects entity filters (including single-letter entities like "شرکت ب" and single-token names like "سپهر") across ALL operations including `balance`
 * - Supports Jalali & Gregorian date ranges (including leap 1403/12/30 and cross-year ranges)
 * - Supports chained sequential percentage modifiers ("با کسر ۱۰٪ تخفیف و احتساب ۹٪ مالیات" / "less 10% discount plus 9% VAT")
 */
export function executeDeterministicMath(params: {
  query: string;
  docs: SourceDocument[];
  operation?: MathComputationOperation;
  dateRange?: QueryDateRange;
}): MathComputationResult[] {
  const readyDocs = params.docs.filter((d) => d.status === "ready" && !d.deletedAt);
  if (readyDocs.length === 0) return [];

  const detected = detectMathIntent(params.query);
  const operation = params.operation ?? detected.operation;
  if (!operation) return [];

  const dateRange = params.dateRange ?? extractQueryDateRange(params.query);
  const postModifiers = extractPostMathModifiers(params.query);
  const requestedCurGroup = detectRequestedCurrency(params.query);
  const requestedIranUnit = detectRequestedIranUnit(params.query);

  const cleanedQueryForTerms = toAsciiDigitsOnly(params.query)
    .replace(/\b(?:1[34]|19|20)\d{2}(?:[\/\-]\d{1,2}[\/\-]\d{1,2})?\b/g, " ")
    .replace(/\d+(?:\.\d+)?\s*(?:%|٪|درصد)/g, " ");
  const queryTerms = tokenizeSimple(cleanedQueryForTerms).filter(
    (t) =>
      !MATH_STOPWORDS.has(t) &&
      !Object.keys(JALALI_MONTH_NAMES).includes(t) &&
      !Object.keys(ENGLISH_MONTH_NAMES).includes(t)
  );

  let totalTruncatedRows = 0;
  const allFacts: ExtractedFact[] = [];
  for (const doc of readyDocs) {
    const temporal = {
      jalaliDate: doc.jalaliDate,
      isoDate: doc.isoDate,
      fiscalPeriod: doc.fiscalPeriod,
    };

    const hasTables = Boolean(doc.extractedTables && doc.extractedTables.length > 0);
    if (hasTables) {
      for (const tbl of doc.extractedTables!) {
        if (tbl.truncatedRows && tbl.truncatedRows > 0) {
          totalTruncatedRows += tbl.truncatedRows;
        }
      }
      const tableFacts = extractFactsFromDocument({
        documentId: doc.id,
        documentTitle: doc.title,
        chunks: [],
        tables: doc.extractedTables!,
        temporal,
        maxFacts: 25_000,
      });
      allFacts.push(...tableFacts);

      const proseFacts = (doc.extractedFacts ?? []).filter((f) => Boolean(f.chunkId));
      if (proseFacts.length > 0) {
        allFacts.push(...proseFacts);
      } else {
        const derivedProse = extractFactsFromDocument({
          documentId: doc.id,
          documentTitle: doc.title,
          chunks: doc.chunks,
          tables: [],
          temporal,
        });
        allFacts.push(...derivedProse);
      }
    } else if (doc.extractedFacts && doc.extractedFacts.length > 0) {
      allFacts.push(...doc.extractedFacts);
    } else {
      const rawCombined = doc.chunks.map((c) => c.text).join("\n\n");
      const tables = extractTablesFromMarkdown(rawCombined, doc.id, doc.title, temporal);
      const onFly = extractFactsFromDocument({
        documentId: doc.id,
        documentTitle: doc.title,
        chunks: doc.chunks,
        tables,
        temporal,
        maxFacts: 25_000,
      });
      allFacts.push(...onFly);
    }
  }

  if (allFacts.length === 0) return [];

  const inRangeFacts = allFacts.filter((f) => isWithinDateRange(f.isoDate, dateRange));
  if (inRangeFacts.length === 0) return [];

  const truncationNotice =
    totalTruncatedRows > 0
      ? `هشدار: ${totalTruncatedRows.toLocaleString("en-US")} ردیف مازاد بر سقف جدول هنگام پارس کوتاه شده و در این محاسبه لحاظ نشده است.`
      : undefined;

  const isMonetaryAggregateQuery =
    (operation === "sum" || operation === "avg" || operation === "balance") &&
    /(?:مبلغ|فروش|درآمد|هزینه|فاکتور|صورت‌وضعیت|صورت\s*وضعیت|بدهی|پرداخت(?:ی|ها)?|قسط|اقساط|اجاره|حقوق|حق‌الزحمه|حق\s*الزحمه|کارمزد|مالیات|سود|زیان|ریال|تومان|دلار|یورو|تراز|مانده|sales|revenue|expense|cost|invoice|amount|profit|income|balance|payment|installment|fee|salary|rent|tax)/i.test(
      params.query
    );

  // Score each fact separately on metric match vs entity/document match
  const scoredFacts = inRangeFacts.map((fact) => {
    const metricTokens = tokenizeSimple(fact.metric);
    const titleTokens = new Set(tokenizeSimple(fact.documentTitle));
    const entityTokens = tokenizeSimple(
      `${fact.entity ?? ""} ${fact.documentTitle} ${fact.fiscalPeriod ?? ""}`
    );
    const isProseFact = (fact.confidence ?? 0.96) < 0.9;
    let metricScore = 0;
    let entityScore = 0;
    for (const q of queryTerms) {
      const matchesMetric = metricTokens.some(
        (m) => m === q || (q.length >= 3 && m.includes(q))
      );
      const isTitleEchoOnly = isProseFact && titleTokens.has(q);
      if (matchesMetric && !isTitleEchoOnly) {
        metricScore += 3;
      } else if (
        entityTokens.some((e) => e === q || (q.length >= 3 && !q.includes("_") && e.includes(q)))
      ) {
        entityScore += q.includes("_") ? 3.5 : 1.8;
      }
    }
    const currencyBonus =
      isMonetaryAggregateQuery && metricScore > 0
        ? fact.currency
          ? 2.8
          : fact.unit === "%"
            ? -2.5
            : 0
        : 0;
    return {
      fact,
      metricScore,
      entityScore,
      score: Math.max(0, metricScore + entityScore + currencyBonus),
    };
  });

  // Special handling for `balance` (بدهکار vs بستانکار OR درآمد vs هزینه) WITH entity isolation
  if (operation === "balance") {
    let balanceScored = scoredFacts;
    const maxBalEntity = Math.max(0, ...balanceScored.map((s) => s.entityScore));
    if (maxBalEntity >= 1.8) {
      const entityMatched = balanceScored.filter((s) => s.entityScore >= maxBalEntity * 0.85);
      const hasBothSides =
        entityMatched.some((s) => /بستانکار|درآمد|فروش|واریز|credit|revenue|income/i.test(s.fact.metric)) &&
        entityMatched.some((s) => /بدهکار|هزینه|برداشت|پرداخت|debit|expense|cost/i.test(s.fact.metric));
      if (hasBothSides) {
        balanceScored = entityMatched;
      }
    }

    const creditCandidates = balanceScored
      .map((s) => s.fact)
      .filter((f) => /بستانکار|درآمد|فروش|واریز|credit|revenue|income/i.test(f.metric));
    const debitCandidates = balanceScored
      .map((s) => s.fact)
      .filter((f) => /بدهکار|هزینه|برداشت|پرداخت|debit|expense|cost/i.test(f.metric));

    if (creditCandidates.length > 0 && debitCandidates.length > 0) {
      const allBal = [...creditCandidates, ...debitCandidates];
      const targetGroup = requestedCurGroup
        ? requestedCurGroup === "IRAN_CURRENCY"
          ? "IRAN_CURRENCY"
          : `CUR:${requestedCurGroup}`
        : getDominantUnitGroup(allBal);
      const excludedCount = allBal.filter((f) => getUnitGroup(f) !== targetGroup).length;
      const creditFacts = creditCandidates.filter((f) => getUnitGroup(f) === targetGroup);
      const debitFacts = debitCandidates.filter((f) => getUnitGroup(f) === targetGroup);

      if (creditFacts.length > 0 && debitFacts.length > 0) {
        const unified = unifyCurrencies([...creditFacts, ...debitFacts], requestedIranUnit);
        const creditSum = roundExact(
          creditFacts.reduce((acc, f) => acc + (unified.valueMap.get(f.id) ?? f.numericValue), 0)
        );
        const debitSum = roundExact(
          debitFacts.reduce((acc, f) => acc + (unified.valueMap.get(f.id) ?? f.numericValue), 0)
        );
        let net = roundExact(creditSum - debitSum);
        let formulaSummary = `(${formatNumberClean(creditSum)}) - (${formatNumberClean(debitSum)}) = ${formatNumberClean(net)}`;

        if (postModifiers.length > 0) {
          const applied = applyPostModifiersSequential(net, postModifiers);
          net = applied.finalValue;
          formulaSummary = `${formulaSummary} ← ${applied.stepsLabel}: ${formatNumberClean(net)}`;
        }

        const warnings = [
          unified.warning,
          excludedCount > 0
            ? `${excludedCount} رکورد با ارز/واحد ناهمگن از محاسبه تراز کنار گذاشته شد تا ارزهای ناسازگار با هم جمع نشوند.`
            : undefined,
          truncationNotice,
        ]
          .filter(Boolean)
          .join(" ");

        return [
          {
            operation: "balance",
            metricLabel: "تراز / مانده خالص (بستانکار/درآمد منهای بدهکار/هزینه)",
            resultValue: net,
            formattedValue: `${formatNumberClean(net)}${unified.unit ? ` ${unified.unit}` : ""}`,
            unit: unified.unit,
            currency: unified.currency,
            matchedCount: creditFacts.length + debitFacts.length,
            totalScanned: allFacts.length,
            formulaSummary,
            currencyWarning: warnings || undefined,
            breakdown: [...creditFacts, ...debitFacts].slice(0, 15).map((f) => ({
              label: `${f.metric}${f.entity ? ` · ${f.entity}` : ""}`,
              value: unified.valueMap.get(f.id) ?? f.numericValue,
              rawText: f.rawValueText,
              unit: unified.unit ?? f.unit,
              currency: unified.currency ?? f.currency,
              documentTitle: f.documentTitle,
              jalaliDate: f.jalaliDate,
            })),
          },
        ];
      }
    }
  }

  let matched = scoredFacts
    .filter((s) => (queryTerms.length > 0 ? s.score >= 1.8 : true))
    .sort((a, b) => b.score - a.score);

  if (matched.length === 0) return [];

  // Never mix metric-matched facts (e.g. installment payments) with entity-only facts (e.g. contract ceiling)
  const metricMatched = matched.filter((m) => m.metricScore > 0);
  if (metricMatched.length > 0) {
    matched = metricMatched;
  }

  // In financial sum/avg queries, never let a legal percentage clause (%) hijack monetary rows
  if (isMonetaryAggregateQuery) {
    const monetaryOnly = matched.filter((m) => Boolean(m.fact.currency) && m.metricScore > 0);
    if (monetaryOnly.length > 0) {
      matched = monetaryOnly;
    }
  }

  // Entity Isolation: activate even for single-token proper names (`سپهر`, `Alpha`) or single-letter entities (`شرکت_ب`)
  const top = matched[0];
  const topScore = top.score;
  const hasStrongEntityFilter =
    top.entityScore >= 1.8 &&
    matched.some(
      (m) => m.metricScore >= top.metricScore * 0.8 && m.entityScore < top.entityScore
    );
  const threshold = hasStrongEntityFilter
    ? topScore * 0.92
    : topScore >= 3
      ? Math.max(2.5, topScore * 0.58)
      : 0;

  let selectedFacts = matched.filter((m) => m.score >= threshold).map((m) => m.fact);

  // Guard against mixing incompatible units/currencies while selecting dominant majority unit group
  const primaryUnitGroup = requestedCurGroup
    ? requestedCurGroup === "IRAN_CURRENCY"
      ? "IRAN_CURRENCY"
      : `CUR:${requestedCurGroup}`
    : getDominantUnitGroup(selectedFacts);
  const excludedIncompatible = selectedFacts.filter(
    (f) => getUnitGroup(f) !== primaryUnitGroup
  ).length;
  selectedFacts = selectedFacts.filter((f) => getUnitGroup(f) === primaryUnitGroup);
  if (selectedFacts.length === 0) return [];

  const unified = unifyCurrencies(selectedFacts, requestedIranUnit);
  const values = selectedFacts.map((f) => ({
    fact: f,
    val: unified.valueMap.get(f.id) ?? f.numericValue,
  }));

  const metricLabel = selectedFacts[0].metric;
  let resultValue = 0;
  let formulaSummary = "";
  let resultUnit = unified.unit ?? selectedFacts[0].unit;

  if (operation === "sum") {
    resultValue = roundExact(values.reduce((acc, v) => acc + v.val, 0));
    formulaSummary = `جمع دقیق ${values.length} ردیف/مقدار همسان = ${formatNumberClean(resultValue)}`;
    if (postModifiers.length > 0) {
      const baseVal = resultValue;
      const applied = applyPostModifiersSequential(baseVal, postModifiers);
      resultValue = applied.finalValue;
      formulaSummary = `جمع پایه ${values.length} ردیف (${formatNumberClean(baseVal)}) ← ${applied.stepsLabel} = ${formatNumberClean(resultValue)}`;
    }
  } else if (operation === "avg") {
    const sum = roundExact(values.reduce((acc, v) => acc + v.val, 0));
    resultValue = roundExact(sum / values.length);
    formulaSummary = `${formatNumberClean(sum)} ÷ ${values.length} = ${formatNumberClean(resultValue)}`;
    if (postModifiers.length > 0) {
      const applied = applyPostModifiersSequential(resultValue, postModifiers);
      resultValue = applied.finalValue;
      formulaSummary = `${formulaSummary} ← ${applied.stepsLabel} = ${formatNumberClean(resultValue)}`;
    }
  } else if (operation === "count") {
    resultValue = values.length;
    resultUnit = "مورد";
    formulaSummary = `شمارش دقیق ${values.length} رکورد منطبق از کل ${allFacts.length} فکت`;
  } else if (operation === "min") {
    const best = values.reduce((a, b) => (b.val < a.val ? b : a));
    resultValue = roundExact(best.val);
    formulaSummary = `کمترین مقدار در میان ${values.length} رکورد (${best.fact.entity ?? best.fact.documentTitle})`;
  } else if (operation === "max") {
    const best = values.reduce((a, b) => (b.val > a.val ? b : a));
    resultValue = roundExact(best.val);
    formulaSummary = `بیشترین مقدار در میان ${values.length} رکورد (${best.fact.entity ?? best.fact.documentTitle})`;
  } else if (operation === "pct_change") {
    const chronological = [...values].sort((a, b) =>
      resolveChronologicalIso(a.fact).localeCompare(resolveChronologicalIso(b.fact))
    );
    if (chronological.length < 2 || chronological[0].val === 0) {
      return [];
    }
    const first = chronological[0];
    const last = chronological[chronological.length - 1];
    resultValue = roundExact(((last.val - first.val) / Math.abs(first.val)) * 100);
    resultUnit = "%";
    formulaSummary = `((${formatNumberClean(last.val)} - ${formatNumberClean(first.val)}) ÷ ${formatNumberClean(Math.abs(first.val))}) × 100 = ${formatNumberClean(resultValue)}%`;
  }

  const warnings = [
    unified.warning,
    excludedIncompatible > 0
      ? `${excludedIncompatible} رکورد با واحد/ارز ناسازگار (مانند ارز خارجی یا درصد) از جمع کنار گذاشته شد.`
      : undefined,
    truncationNotice,
  ]
    .filter(Boolean)
    .join(" ");

  const breakdown: MathBreakdownEntry[] = values.slice(0, 15).map((v) => ({
    label: `${v.fact.metric}${v.fact.entity ? ` · ${v.fact.entity}` : ""}`,
    value: v.val,
    rawText: v.fact.rawValueText,
    unit: unified.unit ?? v.fact.unit,
    currency: unified.currency ?? v.fact.currency,
    documentTitle: v.fact.documentTitle,
    jalaliDate: v.fact.jalaliDate,
  }));

  return [
    {
      operation,
      metricLabel,
      resultValue,
      formattedValue: `${formatNumberClean(resultValue)}${resultUnit ? ` ${resultUnit}` : ""}`,
      unit: resultUnit,
      currency: unified.currency,
      matchedCount: values.length,
      totalScanned: allFacts.length,
      formulaSummary,
      currencyWarning: warnings || undefined,
      breakdown,
    },
  ];
}

function applyPostModifier(baseValue: number, modifier: PostMathModifier): number {
  const factor = modifier.percent / 100;
  return modifier.kind === "subtract_pct"
    ? roundExact(baseValue * (1 - factor))
    : roundExact(baseValue * (1 + factor));
}

function applyPostModifiersSequential(
  baseValue: number,
  modifiers: PostMathModifier[]
): { finalValue: number; stepsLabel: string } {
  let current = baseValue;
  const labels: string[] = [];
  for (const mod of modifiers) {
    current = applyPostModifier(current, mod);
    labels.push(`پس از ${mod.label}`);
  }
  return { finalValue: current, stepsLabel: labels.join(" ← ") };
}

function getUnitGroup(fact: ExtractedFact): string {
  if (fact.currency === "IRR" || fact.currency === "IRT") return "IRAN_CURRENCY";
  if (fact.currency) return `CUR:${fact.currency}`;
  if (fact.unit) return `UNIT:${fact.unit.toLowerCase()}`;
  return "PLAIN";
}

function getDominantUnitGroup(facts: ExtractedFact[]): string {
  const counts = new Map<string, number>();
  for (const f of facts) {
    const g = getUnitGroup(f);
    counts.set(g, (counts.get(g) ?? 0) + 1);
  }
  let bestGroup = "PLAIN";
  let bestCount = -1;
  for (const [g, c] of counts.entries()) {
    if (c > bestCount) {
      bestGroup = g;
      bestCount = c;
    }
  }
  return bestGroup;
}

function unifyCurrencies(
  facts: ExtractedFact[],
  preferredIranUnit?: "IRR" | "IRT"
): {
  valueMap: Map<string, number>;
  currency?: string;
  unit?: string;
  warning?: string;
} {
  const valueMap = new Map<string, number>();
  const hasIrr = facts.some((f) => f.currency === "IRR");
  const hasIrt = facts.some((f) => f.currency === "IRT");

  if (hasIrr && hasIrt) {
    if (preferredIranUnit === "IRT") {
      for (const f of facts) {
        const converted =
          f.currency === "IRR" ? roundExact(f.numericValue / 10) : f.numericValue;
        valueMap.set(f.id, converted);
      }
      return {
        valueMap,
        currency: "IRT",
        unit: "تومان",
        warning:
          "ترکیب «ریال» و «تومان» در اسناد شناسایی شد؛ تمام مبالغ طبق درخواست شما با نسبت ۱۰ ریال = ۱ تومان به «تومان» هم‌واحد شدند.",
      };
    }
    for (const f of facts) {
      const converted =
        f.currency === "IRT" ? roundExact(f.numericValue * 10) : f.numericValue;
      valueMap.set(f.id, converted);
    }
    return {
      valueMap,
      currency: "IRR",
      unit: "ریال",
      warning:
        "ترکیب «ریال» و «تومان» در اسناد شناسایی شد؛ تمام مبالغ برای جلوگیری از خطای ۱۰ برابری با نسبت ۱ تومان = ۱۰ ریال هم‌واحد شدند.",
    };
  }

  if (hasIrt && !hasIrr && preferredIranUnit === "IRR") {
    for (const f of facts) {
      valueMap.set(f.id, roundExact(f.numericValue * 10));
    }
    return {
      valueMap,
      currency: "IRR",
      unit: "ریال",
      warning:
        "مبالغ اسناد بر حسب «تومان» ثبت شده بودند و طبق درخواست شما با نسبت ۱ تومان = ۱۰ ریال به «ریال» تبدیل شدند.",
    };
  }

  if (hasIrr && !hasIrt && preferredIranUnit === "IRT") {
    for (const f of facts) {
      valueMap.set(f.id, roundExact(f.numericValue / 10));
    }
    return {
      valueMap,
      currency: "IRT",
      unit: "تومان",
      warning:
        "مبالغ اسناد بر حسب «ریال» ثبت شده بودند و طبق درخواست شما با نسبت ۱۰ ریال = ۱ تومان به «تومان» تبدیل شدند.",
    };
  }

  for (const f of facts) {
    valueMap.set(f.id, f.numericValue);
  }
  const firstCur = facts.find((f) => f.currency)?.currency;
  const firstUnit = facts.find((f) => f.unit)?.unit;
  return { valueMap, currency: firstCur, unit: firstUnit };
}

const SIGNIFICANT_SINGLE_DIGIT_AFTER_RE =
  /^\s*(?:%|٪|درصد|mg|mcg|mL|g\b|IU|U\/L|قرص|کپسول|واحد|میلی‌گرم|میلیگرم|میلی‌لیتر|میلیون|میلیارد|هزار|ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT|روز|هفته|ماه|سال|نوبت|بار|درجه|مرتبه|tablets?|capsules?|pills?|units?|days?|weeks?|months?|years?)/i;

const SIGNIFICANT_SINGLE_DIGIT_BEFORE_RE =
  /(?:دوز|مقدار|سقف|جریمه|ماده|تبصره|بند|فصل|شماره|بخش|مرحله|فاز|الحاقیه|مدت|حداقل|حداکثر|HbA1c|INR|Stage|Grade|درجه|روزانه|هر|تعداد\s*قرص|dose|dosage|article|clause|section|phase|tier|step)\s*[:=]?\s*$/i;

const NEGATIVE_SEMANTIC_CLAUSE_RE =
  /(?:زیان|کاهش|افت|کسری|منفی|loss|deficit|decrease|decline|drop)(?!.*(?:سود|درآمد|رشد|افزایش|مثبت|مازاد|profit|gain|increase|growth|surplus))/i;

const RIAL_TOMAN_CONTEXT_RE = /ریال|تومان|\bIRR\b|\bIRT\b/i;

/**
 * Post-Generation Numeric Grounding Audit:
 * Verifies that every significant numeric value in the generated answer is grounded
 * in at least one retrieved citation or deterministic MathComputationResult:
 * - Enforces sign preservation (catches `-20%` vs `+20%` or `-15M` loss flipped to `+15M` profit)
 * - Audits single-digit clinical/financial/legal numbers (`5 قرص`, `2 mg`, `ماده 3`, `Stage 4`, `8%`)
 * - Restricts 10x Rial<->Toman tolerance STRICTLY to tokens with explicit Rial/Toman currency context
 * - Supports Persian & English scale words (میلیون/میلیارد/هزار & million/billion/thousand)
 */
export function auditNumericGrounding(params: {
  answerText: string;
  citations: CitationHit[];
  mathComputations?: MathComputationResult[];
}): NumericAuditReport {
  const { answerText, citations, mathComputations = [] } = params;
  const asciiAnswer = toAsciiDigitsOnly(answerText).replace(/\u2212|\u2013/g, "-");

  // Strip ONLY bracketed citation markers [1], [2] and leading markdown list ordinals (1. / 2))
  // Keep years/dates auditable unless they appear verbatim in the cited evidence.
  const cleanedForScan = asciiAnswer
    .replace(/\[\d+\]/g, " ")
    .replace(/^\s*\d+[.)]\s+/gm, " ");

  const evidenceNumbers = new Set<number>();

  const addEvidenceValue = (n: number) => {
    if (!Number.isFinite(n)) return;
    evidenceNumbers.add(Object.is(n, -0) ? 0 : n);
  };

  const collectNumbers = (text: string) => {
    const ascii = toAsciiDigitsOnly(text).replace(/\u2212|\u2013/g, "-");
    // Mask matched accounting negatives before running stdRe so `(15,000,000)` NEVER leaks `+15000000`
    let remaining = ascii;

    // Capture parenthesized accounting negatives e.g. (25,000), ($25,000), (4.5 میلیون)
    const parenRe =
      /\(\s*(?:[\$€£])?\s*(\d[\d,٬]*(?:[.٫]\d+)?)\s*(میلیارد|میلیون|هزار|billion|million|thousand)?(?:\s*(?:ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT))?\s*\)/gi;
    remaining = remaining.replace(parenRe, (fullMatch, numPart: string, scalePart?: string) => {
      const base = Number(numPart.replace(/[,٬]/g, "").replace(/٫/g, "."));
      if (Number.isFinite(base)) {
        addEvidenceValue(-base);
        const mult = scaleWordToMultiplier(scalePart ?? "");
        if (mult > 1) addEvidenceValue(-base * mult);
      }
      return " ".repeat(fullMatch.length);
    });

    // Capture trailing minus e.g. 15,000- or 4.5 میلیون-
    const trailRe =
      /(\d[\d,٬]*(?:[.٫]\d+)?)(?:\s*(میلیارد|میلیون|هزار|billion|million|thousand))?\s*-(?=\s|$|ریال|تومان|دلار|یورو|[.,،;])/gi;
    remaining = remaining.replace(trailRe, (fullMatch, numPart: string, scalePart?: string) => {
      const base = Number(numPart.replace(/[,٬]/g, "").replace(/٫/g, "."));
      if (Number.isFinite(base)) {
        addEvidenceValue(-base);
        const mult = scaleWordToMultiplier(scalePart ?? "");
        if (mult > 1) addEvidenceValue(-base * mult);
      }
      return " ".repeat(fullMatch.length);
    });

    // Capture standard signed numbers + optional Persian/English scale words on remaining unmasked spans
    const stdRe =
      /(-?\d[\d,٬]*(?:[.٫]\d+)?)(\s*(?:میلیارد|میلیون|هزار|\bbillions?\b|\bmillions?\b|\bthousands?\b))?/gi;
    let sm: RegExpExecArray | null;
    while ((sm = stdRe.exec(remaining)) !== null) {
      const base = Number(sm[1].replace(/[,٬]/g, "").replace(/٫/g, "."));
      if (!Number.isFinite(base)) continue;
      addEvidenceValue(base);
      const mult = scaleWordToMultiplier((sm[2] ?? "").trim());
      if (mult > 1) addEvidenceValue(base * mult);
    }
  };

  for (const c of citations) {
    collectNumbers(c.documentTitle);
    collectNumbers(c.section);
    collectNumbers(c.excerpt);
    if (c.parentSectionText) collectNumbers(c.parentSectionText);
    if (c.boundDefinitions) {
      for (const bd of c.boundDefinitions) {
        collectNumbers(bd.definition);
      }
    }
    if (c.contextBefore) collectNumbers(c.contextBefore);
    if (c.contextAfter) collectNumbers(c.contextAfter);
  }

  for (const m of mathComputations) {
    addEvidenceValue(m.resultValue);
    addEvidenceValue(Math.round(m.resultValue * 100) / 100);
    addEvidenceValue(Math.round(m.resultValue));
    addEvidenceValue(m.matchedCount);
    addEvidenceValue(m.totalScanned);
    collectNumbers(m.formattedValue);
    collectNumbers(m.formulaSummary);
    for (const b of m.breakdown) {
      addEvidenceValue(b.value);
      if (b.rawText) collectNumbers(b.rawText);
    }
  }

  const answerNumRegex =
    /(-?\d[\d,٬]*(?:[.٫]\d+)?)(\s*(?:میلیارد|میلیون|هزار|\bbillions?\b|\bmillions?\b|\bthousands?\b))?/gi;
  let match: RegExpExecArray | null;
  let totalNumbersChecked = 0;
  let groundedCount = 0;
  const ungroundedIssues: NumericAuditIssue[] = [];
  const seenUngrounded = new Set<string>();
  const hasRialTomanConversion = mathComputations.some(
    (m) => m.currencyWarning && /ریال.*تومان|تومان.*ریال/.test(m.currencyWarning)
  );

  while ((match = answerNumRegex.exec(cleanedForScan)) !== null) {
    const token = match[1];
    const scaleWord = (match[2] ?? "").trim();
    const rawNum = Number(token.replace(/[,٬]/g, "").replace(/٫/g, "."));
    if (!Number.isFinite(rawNum)) continue;

    const beforeSlice = cleanedForScan.slice(Math.max(0, match.index - 36), match.index);
    const afterSlice = cleanedForScan.slice(
      match.index + match[0].length,
      Math.min(cleanedForScan.length, match.index + match[0].length + 28)
    );

    // Detect accounting negative formats inside the answer itself: `(15,000,000)` or `15,000-`
    const isParenNegative =
      rawNum > 0 &&
      /\(\s*(?:[\$€£])?\s*$/.test(beforeSlice) &&
      /^(?:\s*(?:ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT))?\s*\)/i.test(afterSlice);
    const isTrailingMinus =
      rawNum > 0 && /^\s*-(?=\s|$|ریال|تومان|دلار|یورو|[.,،;])/.test(afterSlice);
    const signedRawNum = isParenNegative || isTrailingMinus ? -rawNum : rawNum;

    // Only skip bare single-digit prose counters (e.g. "در 2 بخش زیر") when NOT attached to clinical/financial/legal units
    const isSingleDigitInt =
      !scaleWord && !token.includes(".") && !token.includes("٫") && Math.abs(signedRawNum) <= 9;
    const hasSignificantUnit =
      SIGNIFICANT_SINGLE_DIGIT_AFTER_RE.test(afterSlice) ||
      SIGNIFICANT_SINGLE_DIGIT_BEFORE_RE.test(beforeSlice);
    if (isSingleDigitInt && !hasSignificantUnit) {
      continue;
    }

    totalNumbersChecked += 1;
    const mult = scaleWordToMultiplier(scaleWord);
    const scaledNum = mult > 1 ? signedRawNum * mult : signedRawNum;

    // Clause-level semantic negative check: "زیان خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال" can match `-15000000`,
    // while "سود خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال" is STRICTLY rejected as a sign flip!
    const clauseBefore = beforeSlice.split(/[.،,;:\n()]/).pop() ?? beforeSlice;
    const hasSemanticNegation =
      signedRawNum > 0 && NEGATIVE_SEMANTIC_CLAUSE_RE.test(clauseBefore);

    const candidatesToMatch = scaleWord ? [signedRawNum, scaledNum] : [signedRawNum];
    if (hasSemanticNegation) {
      candidatesToMatch.push(-signedRawNum);
      if (mult > 1) candidatesToMatch.push(-scaledNum);
    }

    const tokenInRialTomanContext =
      hasRialTomanConversion &&
      (RIAL_TOMAN_CONTEXT_RE.test(afterSlice) || RIAL_TOMAN_CONTEXT_RE.test(beforeSlice));

    let isGrounded = false;
    for (const candidateVal of candidatesToMatch) {
      for (const ev of evidenceNumbers) {
        // Strict sign check: never match +X against -X (catches flipped profit/loss or +20% vs -20%)
        if ((ev < 0 && candidateVal > 0) || (ev > 0 && candidateVal < 0)) {
          continue;
        }
        const tol = Math.max(0.01, Math.abs(ev) * 0.001);
        if (Math.abs(ev - candidateVal) <= tol) {
          isGrounded = true;
          break;
        }
        // Restrict 10x Rial <-> Toman equivalence strictly to tokens explicitly in Rial/Toman currency context
        if (
          tokenInRialTomanContext &&
          (Math.abs(ev * 10 - candidateVal) <= tol * 10 ||
            Math.abs(ev / 10 - candidateVal) <= tol)
        ) {
          isGrounded = true;
          break;
        }
      }
      if (isGrounded) break;
    }

    if (isGrounded) {
      groundedCount += 1;
    } else if (!seenUngrounded.has(token)) {
      seenUngrounded.add(token);
      const start = Math.max(0, match.index - 28);
      const end = Math.min(cleanedForScan.length, match.index + match[0].length + 28);
      ungroundedIssues.push({
        numberText: scaleWord ? `${token} ${scaleWord}` : token,
        contextSnippet: cleanedForScan.slice(start, end).trim(),
        reason: "این عدد (یا علامت مثبت/منفی آن) در منابع بازیابی‌شده یا خروجی ماشین‌حساب دقیق یافت نشد.",
      });
    }
  }

  return {
    passed: ungroundedIssues.length === 0,
    totalNumbersChecked,
    groundedCount,
    ungroundedIssues: ungroundedIssues.slice(0, 8),
  };
}

function scaleWordToMultiplier(scaleWord: string): number {
  const lower = scaleWord.trim().toLowerCase();
  if (lower === "میلیارد" || lower === "billion" || lower === "billions") return 1_000_000_000;
  if (lower === "میلیون" || lower === "million" || lower === "millions") return 1_000_000;
  if (lower === "هزار" || lower === "thousand" || lower === "thousands") return 1_000;
  return 1;
}
