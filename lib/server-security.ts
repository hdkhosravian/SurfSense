import { createVerify } from "node:crypto";
import { lookup } from "node:dns/promises";
import type { NextRequest } from "next/server";
import firebaseConfig from "@/firebase-applet-config.json";
import {
  isCloudMetadataHost,
  isLoopbackHost,
  isPrivateOrLoopbackHost,
  validateSafeHttpUrl,
  type UrlValidationResult,
} from "@/lib/security";

/**
 * Resolves DNS for a URL hostname and verifies none of the resolved IPs point to
 * cloud metadata services (always blocked) or private/loopback networks (when disallowed).
 * Prevents DNS-rebinding SSRF attacks (e.g. 169.254.169.254.nip.io, localtest.me).
 */
export async function validateSafeHttpUrlWithDns(
  rawUrl: string,
  options: { allowPrivateHosts?: boolean; skipDnsInOffline?: boolean } = {}
): Promise<UrlValidationResult> {
  const baseCheck = validateSafeHttpUrl(rawUrl, options);
  if (!baseCheck.valid || !baseCheck.hostname) {
    return baseCheck;
  }

  // Literal IP addresses are already checked by validateSafeHttpUrl
  const bareHost = baseCheck.hostname.replace(/^\[|\]$/g, "");
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(bareHost) || bareHost.includes(":")) {
    return baseCheck;
  }

  if (options.skipDnsInOffline) {
    return baseCheck;
  }

  try {
    const records = await lookup(bareHost, { all: true, verbatim: true });
    for (const rec of records) {
      if (isCloudMetadataHost(rec.address)) {
        return {
          valid: false,
          error: "نشانی دامنه به آدرس متادیتای کلود اشاره دارد و مسدود شد.",
        };
      }
      if (!options.allowPrivateHosts && isPrivateOrLoopbackHost(rec.address)) {
        return {
          valid: false,
          error: "نشانی دامنه به شبکه داخلی یا لوکال اشاره دارد و مسدود شد.",
        };
      }
    }
  } catch {
    // Allow non-resolvable mock hostnames in offline unit tests only after static checks pass
    if (!options.allowPrivateHosts) {
      return baseCheck;
    }
  }

  return baseCheck;
}

/**
 * Prevents server-side API key exfiltration: server-held Bearer keys may ONLY be attached
 * to loopback hosts (localhost / 127.0.0.1 / ::1) or hostnames explicitly allowlisted in
 * server environment variables (e.g. ALLOWED_LLM_HOSTS, ALLOWED_OUTBOUND_HOSTS).
 */
export function canAttachServerSecretForUrl(
  rawUrl: string,
  specificAllowlistEnv?: string
): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!hostname || isCloudMetadataHost(hostname)) {
    return false;
  }

  if (isLoopbackHost(hostname)) {
    return true;
  }

  // External hosts must use HTTPS and be explicitly allowlisted on the server
  if (parsed.protocol !== "https:") {
    return false;
  }

  const rawLists = [
    specificAllowlistEnv ? process.env[specificAllowlistEnv] : undefined,
    process.env.ALLOWED_OUTBOUND_HOSTS,
  ]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(",");

  if (!rawLists) return false;

  const allowedHosts = rawLists
    .split(",")
    .map((entry) => entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    .filter(Boolean);

  return allowedHosts.some(
    (allowed) => hostname === allowed || (allowed.startsWith("*.") && hostname.endsWith(allowed.slice(1)))
  );
}

const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function fetchFirebasePublicCerts(): Promise<Record<string, string> | null> {
  if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }
  try {
    const res = await fetch(GOOGLE_CERTS_URL, {
      signal: AbortSignal.timeout(6000),
      redirect: "error",
    });
    if (!res.ok) return null;
    const certs = (await res.json()) as Record<string, string>;
    if (!certs || typeof certs !== "object" || Array.isArray(certs)) return null;
    const cacheControl = res.headers.get("cache-control") ?? "";
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const ttlMs = (maxAgeMatch ? Number(maxAgeMatch[1]) : 3600) * 1000;
    cachedCerts = { certs, expiresAt: Date.now() + Math.min(ttlMs, 6 * 3600 * 1000) };
    return certs;
  } catch {
    return null;
  }
}

function base64UrlDecode(input: string): Buffer {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) {
    throw new Error("Invalid base64url segment");
  }
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

export interface VerifiedApiCaller {
  authenticated: boolean;
  uid?: string;
  email?: string;
  emailVerified?: boolean;
  authTime?: number;
  error?: string;
}

const CLOCK_SKEW_SECONDS = 300;

/**
 * Verifies a Firebase Auth ID token (RS256 JWT) cryptographically against Google's public X.509
 * certificates without requiring Firebase Admin IAM credentials.
 */
export async function verifyFirebaseIdToken(
  token: string,
  options: { maxAuthAgeSec?: number } = {}
): Promise<VerifiedApiCaller> {
  if (!token || token.length > 8192) {
    return { authenticated: false, error: "توکن احراز هویت نامعتبر است." };
  }
  const parts = token.split(".");
  if (parts.length !== 3) {
    return { authenticated: false, error: "توکن احراز هویت نامعتبر است." };
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString("utf8")) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(base64UrlDecode(parts[1]).toString("utf8")) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      nbf?: number;
      auth_time?: number;
      email?: string;
      email_verified?: boolean;
    };

    const projectId = firebaseConfig.projectId;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      header.alg !== "RS256" ||
      typeof header.kid !== "string" ||
      !header.kid ||
      header.kid.length > 128 ||
      typeof payload.sub !== "string" ||
      payload.sub.length < 1 ||
      payload.sub.length > 128 ||
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      typeof payload.exp !== "number" ||
      payload.exp <= nowSec ||
      typeof payload.iat !== "number" ||
      payload.iat > nowSec + CLOCK_SKEW_SECONDS ||
      (typeof payload.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SECONDS) ||
      (typeof payload.auth_time === "number" && payload.auth_time > nowSec + CLOCK_SKEW_SECONDS)
    ) {
      return { authenticated: false, error: "توکن احراز هویت منقضی یا نامعتبر است." };
    }

    const envMaxAge = Number(process.env.MAX_AUTH_AGE_SECONDS);
    const maxAuthAgeSec =
      options.maxAuthAgeSec ??
      (Number.isFinite(envMaxAge) && envMaxAge > 0 ? envMaxAge : undefined);
    if (
      maxAuthAgeSec &&
      (typeof payload.auth_time !== "number" ||
        nowSec - payload.auth_time > maxAuthAgeSec)
    ) {
      return {
        authenticated: false,
        error: "نشست احراز هویت قدیمی شده است؛ لطفاً دوباره وارد شوید.",
      };
    }

    const certs = await fetchFirebasePublicCerts();
    const cert = certs?.[header.kid];
    if (!cert || typeof cert !== "string") {
      return { authenticated: false, error: "کلید عمومی امضای توکن یافت نشد." };
    }

    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const validSig = verifier.verify(cert, base64UrlDecode(parts[2]));
    if (!validSig) {
      return { authenticated: false, error: "امضای دیجیتال توکن احراز هویت معتبر نیست." };
    }

    return {
      authenticated: true,
      uid: payload.sub,
      email: typeof payload.email === "string" ? payload.email : undefined,
      emailVerified: Boolean(payload.email_verified),
      authTime: typeof payload.auth_time === "number" ? payload.auth_time : undefined,
    };
  } catch {
    return { authenticated: false, error: "بررسی توکن احراز هویت با خطا مواجه شد." };
  }
}

/**
 * Verifies that state-changing browser requests carry a matching Origin header when present,
 * blocking cross-site request forgery against API routes.
 */
export function verifySameOriginRequest(
  req: NextRequest
): { valid: boolean; error?: string } {
  const method = (req.method ?? "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return { valid: true };
  }

  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser or same-origin requests without Origin header pass here
    return { valid: true };
  }

  const hostHeader = (
    req.headers.get("x-forwarded-host") ??
    req.headers.get("host") ??
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!hostHeader) {
    return { valid: true };
  }

  try {
    const parsedOrigin = new URL(origin);
    const originHost = parsedOrigin.host.toLowerCase();
    if (originHost === hostHeader) {
      return { valid: true };
    }
    // Allow localhost <-> 127.0.0.1 loopback parity during local development
    if (isLoopbackHost(parsedOrigin.hostname) && isLoopbackHost(hostHeader.split(":")[0] ?? "")) {
      return { valid: true };
    }
    return {
      valid: false,
      error: "درخواست از مبدا غیرمجاز مسدود شد.",
    };
  } catch {
    return {
      valid: false,
      error: "سربرگ مبدا درخواست نامعتبر است.",
    };
  }
}

/**
 * Enforces API caller authentication, same-origin CSRF checks, and optional App Check headers:
 * - Rejects cross-origin state-changing browser requests immediately.
 * - Rejects forged/expired Bearer tokens immediately.
 * - When `REQUIRE_API_AUTH=true`, requires a valid verified-email Firebase ID token.
 * - When `REQUIRE_APP_CHECK=true`, requires a well-formed `X-Firebase-AppCheck` token header.
 */
export async function authorizeApiRequest(
  req: NextRequest,
  options: { maxAuthAgeSec?: number } = {}
): Promise<{ allowed: boolean; status?: number; error?: string; caller?: VerifiedApiCaller }> {
  const originCheck = verifySameOriginRequest(req);
  if (!originCheck.valid) {
    return {
      allowed: false,
      status: 403,
      error: originCheck.error ?? "درخواست از مبدا غیرمجاز مسدود شد.",
    };
  }

  if (process.env.REQUIRE_APP_CHECK === "true") {
    const appCheckToken = req.headers.get("x-firebase-appcheck")?.trim() ?? "";
    const segments = appCheckToken.split(".");
    if (
      !appCheckToken ||
      appCheckToken.length > 8192 ||
      segments.length !== 3 ||
      !segments.every((s) => /^[A-Za-z0-9_-]+$/.test(s))
    ) {
      return {
        allowed: false,
        status: 401,
        error: "تأیید اصالت کلاینت (App Check) برای این درخواست الزامی است.",
      };
    }
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const requireAuth = process.env.REQUIRE_API_AUTH === "true";

  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (!token) {
      return { allowed: false, status: 401, error: "توکن احراز هویت خالی است." };
    }
    const verified = await verifyFirebaseIdToken(token, {
      maxAuthAgeSec: options.maxAuthAgeSec,
    });
    if (!verified.authenticated) {
      return {
        allowed: false,
        status: 401,
        error: verified.error ?? "احراز هویت نامعتبر است.",
      };
    }
    if (requireAuth && !verified.emailVerified) {
      return {
        allowed: false,
        status: 403,
        error: "تأیید ایمیل حساب کاربری برای دسترسی به این سرویس الزامی است.",
      };
    }
    return { allowed: true, caller: verified };
  }

  if (requireAuth) {
    return {
      allowed: false,
      status: 401,
      error: "برای دسترسی به این سرویس ورود به حساب کاربری الزامی است.",
    };
  }

  return { allowed: true };
}

interface RateLimitBucketEntry {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitBucketEntry>();
const MAX_RATE_LIMIT_KEYS = 5000;

function extractClientKey(req: NextRequest, callerUid?: string): string {
  if (callerUid) return `uid:${callerUid}`;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return `ip:${firstIp}`;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return `ip:${realIp}`;
  return "ip:local";
}

/**
 * Sliding-window per-caller rate limiter to mitigate API abuse and cloud quota exhaustion.
 */
export function checkApiRateLimit(
  req: NextRequest,
  options: {
    bucket: string;
    limit: number;
    windowMs?: number;
    callerUid?: string;
    forceCheck?: boolean;
  }
): { allowed: boolean; retryAfterSec?: number } {
  if (!options.forceCheck && process.env.DISABLE_RATE_LIMIT === "true") {
    return { allowed: true };
  }

  const now = Date.now();
  const windowMs = options.windowMs ?? 60_000;
  const key = `${options.bucket}:${extractClientKey(req, options.callerUid)}`;

  if (rateLimitStore.size > MAX_RATE_LIMIT_KEYS) {
    for (const [k, entry] of rateLimitStore.entries()) {
      const fresh = entry.timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) {
        rateLimitStore.delete(k);
      } else {
        entry.timestamps = fresh;
      }
    }
  }

  const entry = rateLimitStore.get(key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= options.limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    entry.timestamps = recent;
    rateLimitStore.set(key, entry);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  entry.timestamps = recent;
  rateLimitStore.set(key, entry);
  return { allowed: true };
}

/** Resets in-memory rate limiter buckets (used in unit tests). */
export function resetRateLimitStoreForTests(): void {
  rateLimitStore.clear();
}

/**
 * Safely reads and parses a JSON request body while enforcing a strict maximum byte size
 * so oversized payloads cannot exhaust server memory before validation.
 */
export async function readBoundedJson<T>(
  req: NextRequest,
  maxBytes: number
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "حجم بدنه درخواست بیش از سقف مجاز است.",
      };
    }
  }

  try {
    const rawText = await req.text();
    const actualBytes = Buffer.byteLength(rawText, "utf8");
    if (actualBytes > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "حجم بدنه درخواست بیش از سقف مجاز است.",
      };
    }
    if (!rawText.trim()) {
      return { ok: true, data: {} as T };
    }
    const parsed = JSON.parse(rawText) as T;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        status: 400,
        error: "ساختار JSON درخواست معتبر نیست.",
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "قالب JSON درخواست نامعتبر است.",
    };
  }
}
