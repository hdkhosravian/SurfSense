/**
 * Security utilities for input validation, URL/SSRF protection,
 * HTML/CSV export escaping, and bounded API payload sanitization.
 */

export const API_LIMITS = {
  maxQueryLength: 4000,
  maxTitleLength: 200,
  maxUrlLength: 2048,
  maxDocumentsPerRequest: 40,
  maxChunksPerDocument: 40,
  maxChunkTextLength: 6000,
  maxQuestionnaireRows: 100,
} as const;

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes dynamic text before embedding into downloadable HTML documents. */
export function escapeHtml(input: string): string {
  return String(input).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Escapes a CSV cell and neutralizes spreadsheet formula prefixes (=, +, -, @, tab, CR)
 * to prevent CSV formula injection when opened in Excel or LibreOffice Calc.
 */
export function escapeCsvCell(input: string | number): string {
  let value = String(input ?? "");
  if (/^[=+\-@\t\r]/.test(value)) {
    value = `'${value}`;
  }
  const doubled = value.replace(/"/g, '""');
  return `"${doubled}"`;
}

/**
 * Checks whether a hostname targets loopback, link-local metadata,
 * or private RFC1918 / IPv6 internal network ranges.
 */
export function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "::" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }

  // IPv4 dotted quad checks
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map(Number);
    if (octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) return true;
    const [a, b] = octets;
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 10) return true; // 10.0.0.0/8 private
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 cloud metadata / link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  }

  // IPv6 private / link-local prefixes
  if (
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80") ||
    host.startsWith("::ffff:127.") ||
    host.startsWith("::ffff:169.254.") ||
    host.startsWith("::ffff:10.")
  ) {
    return true;
  }

  return false;
}

export interface UrlValidationResult {
  valid: boolean;
  normalized?: string;
  hostname?: string;
  isInternal?: boolean;
  error?: string;
}

/**
 * Validates a user-supplied URL, restricting strictly to http/https schemes,
 * blocking credentials-in-URL, and optionally disallowing private/metadata hosts.
 */
export function validateSafeHttpUrl(
  rawUrl: string,
  options: { allowPrivateHosts?: boolean } = {}
): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: "نشانی اینترنتی نمی‌تواند خالی باشد." };
  }
  if (trimmed.length > API_LIMITS.maxUrlLength) {
    return { valid: false, error: "طول نشانی واردشده بیش از حد مجاز است." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: "قالب نشانی نامعتبر است؛ لطفاً نشانی کامل با https:// وارد کنید.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      valid: false,
      error: "تنها پروتکل‌های امن http و https مجاز هستند.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: "درج نام کاربری یا گذرواژه درون نشانی اینترنتی مجاز نیست.",
    };
  }

  const isInternal = isPrivateOrLoopbackHost(parsed.hostname);
  // Always block cloud metadata & link-local 169.254.0.0/16 range even when local loopback is permitted
  if (
    parsed.hostname === "169.254.169.254" ||
    parsed.hostname.startsWith("169.254.") ||
    parsed.hostname.toLowerCase() === "metadata.google.internal"
  ) {
    return {
      valid: false,
      error: "دسترسی به نشانی‌های متادیتای شبکه مسدود است.",
    };
  }

  if (!options.allowPrivateHosts && isInternal) {
    return {
      valid: false,
      error: "نشانی‌های شبکه داخلی یا لوکال برای دریافت مستقیم وب مجاز نیستند.",
    };
  }

  return {
    valid: true,
    normalized: parsed.toString(),
    hostname: parsed.hostname,
    isInternal,
  };
}

/** Clamps and trims plain text to safe bounded length. */
export function sanitizeBoundedText(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, maxLen)
    .trim();
}
