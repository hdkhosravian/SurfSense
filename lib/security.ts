/**
 * Security utilities for input validation, URL/SSRF protection,
 * HTML/CSV export escaping, and bounded API payload sanitization.
 */

export const API_LIMITS = {
  maxQueryLength: 4000,
  maxTitleLength: 250,
  maxUrlLength: 2048,
  maxDocumentsPerRequest: 250,
  maxChunksPerDocument: 250,
  maxChunkTextLength: 12000,
  maxQuestionnaireRows: 100,
  maxUploadFileBytes: 20 * 1024 * 1024,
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
/** Parses a single inet_aton IPv4 part (0x hex, leading-0 octal, or decimal). */
function parseIpv4Part(part: string): number | null {
  if (!part) return null;
  if (/^0x[0-9a-f]+$/i.test(part)) {
    const v = parseInt(part.slice(2), 16);
    return Number.isSafeInteger(v) ? v : null;
  }
  if (/^0[0-7]+$/.test(part)) {
    const v = parseInt(part, 8);
    return Number.isSafeInteger(v) ? v : null;
  }
  if (/^\d+$/.test(part)) {
    const v = Number(part);
    return Number.isSafeInteger(v) ? v : null;
  }
  return null;
}

/** Parses standard, octal/hex, shorthand inet_aton IPv4, or IPv6-embedded IPv4 into 4 octets. */
function extractIpv4Octets(rawHost: string): [number, number, number, number] | null {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "");

  // IPv6-embedded IPv4 in dotted form (::ffff:a.b.c.d, ::a.b.c.d, ::ffff:0:a.b.c.d, 64:ff9b::a.b.c.d)
  const embeddedDotted = host.match(
    /^(?:(?:0*:)*:(?:ffff:(?:0:)?)?|64:ff9b::)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/
  );
  if (embeddedDotted) {
    const octets = embeddedDotted.slice(1).map(Number);
    if (octets.every((o) => Number.isInteger(o) && o >= 0 && o <= 255)) {
      return octets as [number, number, number, number];
    }
    return null;
  }

  // IPv6-embedded IPv4 in normalized hex form (::ffff:a9fe:a9fe, ::a9fe:a9fe, 64:ff9b::a9fe:a9fe)
  const embeddedHex = host.match(
    /^(?:(?:0*:)*:(?:ffff:(?:0:)?)?|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/
  );
  if (embeddedHex) {
    const hi = parseInt(embeddedHex[1], 16);
    const lo = parseInt(embeddedHex[2], 16);
    return [(hi >> 8) & 0xff, hi & 0xff, (lo >> 8) & 0xff, lo & 0xff];
  }

  // Dotted or single-integer inet_aton IPv4 (1..4 parts, supporting decimal, octal 0251, hex 0xa9)
  if (!host.includes(":")) {
    const parts = host.split(".");
    if (parts.length >= 1 && parts.length <= 4) {
      const nums = parts.map(parseIpv4Part);
      if (nums.every((n): n is number => n !== null && n >= 0)) {
        if (nums.length === 1 && nums[0] <= 0xffffffff) {
          const n = nums[0];
          return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
        }
        if (nums.length === 2 && nums[0] <= 0xff && nums[1] <= 0xffffff) {
          return [
            nums[0],
            (nums[1] >>> 16) & 0xff,
            (nums[1] >>> 8) & 0xff,
            nums[1] & 0xff,
          ];
        }
        if (nums.length === 3 && nums[0] <= 0xff && nums[1] <= 0xff && nums[2] <= 0xffff) {
          return [nums[0], nums[1], (nums[2] >>> 8) & 0xff, nums[2] & 0xff];
        }
        if (nums.length === 4 && nums.every((n) => n <= 0xff)) {
          return nums as [number, number, number, number];
        }
      }
    }
  }

  return null;
}

/**
 * Checks whether a hostname targets cloud instance metadata services
 * (AWS/GCP/Azure 169.254.0.0/16, IPv6-mapped ::ffff:a9fe:*, AWS IMDSv2 IPv6, Alibaba 100.100.100.200).
 * Always blocked even when local loopback hosts are allowed.
 */
export function isCloudMetadataHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host) return true;

  if (
    host === "metadata.google.internal" ||
    host === "metadata.goog" ||
    host === "metadata" ||
    host === "instance-data" ||
    host === "fd00:ec2::254" ||
    host === "100.100.100.200"
  ) {
    return true;
  }

  const ipv4 = extractIpv4Octets(host);
  if (ipv4) {
    const [a, b, c, d] = ipv4;
    if (a === 169 && b === 254) return true;
    if (a === 100 && b === 100 && c === 100 && d === 200) return true;
  }

  return false;
}

/** Returns true if a property key could trigger JavaScript prototype pollution. */
export function isDangerousObjectKey(key: string): boolean {
  return key === "__proto__" || key === "constructor" || key === "prototype";
}

/** Checks whether a hostname targets strictly local loopback (localhost, 127.0.0.0/8, ::1). */
export function isLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host) return false;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "::1" ||
    /^0{1,4}(?::0{1,4}){6}:0{0,3}1$/.test(host) ||
    /^0{1,4}::0{0,3}1$/.test(host)
  ) {
    return true;
  }
  const ipv4 = extractIpv4Octets(host);
  return Boolean(ipv4 && ipv4[0] === 127);
}

/**
 * Checks whether a hostname targets loopback, link-local metadata,
 * or private RFC1918 / IPv6 internal network ranges.
 */
export function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host) return true;
  if (
    isLoopbackHost(host) ||
    host === "0.0.0.0" ||
    host === "::" ||
    /^0{1,4}(?::0{1,4}){7}$/.test(host) ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa") ||
    isCloudMetadataHost(host)
  ) {
    return true;
  }

  const ipv4 = extractIpv4Octets(host);
  if (ipv4) {
    const [a, b] = ipv4;
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 10) return true; // 10.0.0.0/8 private
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 cloud metadata / link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // Multicast / reserved
  }

  // IPv6 private (ULA fc00::/7), link-local (fe80::/10), multicast (ff00::/8), or any ::ffff: mapped form
  if (
    /^f[cd][0-9a-f]{2}:/i.test(host) ||
    /^fe[89ab][0-9a-f]:/i.test(host) ||
    /^ff[0-9a-f]{2}:/i.test(host) ||
    host.includes("::ffff:") ||
    (host.startsWith("fc") && host.includes(":")) ||
    (host.startsWith("fd") && host.includes(":")) ||
    host.startsWith("fe80")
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

export interface UrlValidationOptions {
  allowPrivateHosts?: boolean;
  /** Permits strictly local loopback (localhost, 127.0.0.1, ::1) while blocking RFC1918 LAN/VPC & *.internal hosts. */
  allowLoopbackOnly?: boolean;
}

/**
 * Validates a user-supplied URL, restricting strictly to http/https schemes,
 * blocking credentials-in-URL, and optionally disallowing private/metadata hosts.
 */
export function validateSafeHttpUrl(
  rawUrl: string,
  options: UrlValidationOptions = {}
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

  // Always block cloud metadata & link-local 169.254.0.0/16 (including IPv6-mapped ::ffff:a9fe:*)
  if (isCloudMetadataHost(parsed.hostname)) {
    return {
      valid: false,
      error: "دسترسی به نشانی‌های متادیتای شبکه مسدود است.",
    };
  }

  const isLoopback = isLoopbackHost(parsed.hostname);
  const isInternal = isPrivateOrLoopbackHost(parsed.hostname);
  if (!options.allowPrivateHosts && isInternal) {
    if (!(options.allowLoopbackOnly && isLoopback)) {
      return {
        valid: false,
        error: options.allowLoopbackOnly
          ? "دسترسی به نشانی‌های شبکه داخلی سازمان (RFC1918/Internal) بدون مجوز صریح سرور مسدود است؛ تنها درگاه محلی (localhost) مجاز است."
          : "نشانی‌های شبکه داخلی یا لوکال برای دریافت مستقیم وب مجاز نیستند.",
      };
    }
  }

  return {
    valid: true,
    normalized: parsed.toString(),
    hostname: parsed.hostname,
    isInternal,
  };
}

/** Neutralizes XML prompt-delimiter tags inside untrusted document or history text. */
export function escapePromptBoundaryTags(input: string): string {
  return String(input).replace(
    /<\/?(retrieved_context|deterministic_math_results|recent_history|amendment_warnings|system|assistant|user)\b[^>]*>/gi,
    (match) => match.replace(/</g, "&lt;").replace(/>/g, "&gt;")
  );
}

/** Validates that a URL is strictly https:// (for safe image/avatar/external href usage). */
export function isSafeHttpsUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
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

const SAFE_RASTER_IMAGE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
]);

/** Allows only safe raster image MIME types (blocks image/svg+xml and active content). */
export function isSafeRasterImageMimeType(mimeType: unknown): mimeType is string {
  if (typeof mimeType !== "string") return false;
  return SAFE_RASTER_IMAGE_MIMES.has(mimeType.trim().toLowerCase());
}

/** Validates a base64 raster image data URL strictly against safe raster MIME types. */
export function isSafeRasterImageDataUrl(
  rawUrl: unknown,
  maxLength = 4_500_000
): rawUrl is string {
  if (typeof rawUrl !== "string" || rawUrl.length === 0 || rawUrl.length > maxLength) {
    return false;
  }
  const match = rawUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return false;
  return isSafeRasterImageMimeType(match[1]);
}
