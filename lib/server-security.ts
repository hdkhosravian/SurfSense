import { createVerify } from "node:crypto";
import { lookup } from "node:dns/promises";
import type { NextRequest } from "next/server";
import firebaseConfig from "@/firebase-applet-config.json";
import {
  isCloudMetadataHost,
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
    // DNS failure for non-existent host in offline/mock environments should not bypass metadata checks
    if (!options.allowPrivateHosts) {
      return baseCheck;
    }
  }

  return baseCheck;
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
    });
    if (!res.ok) return null;
    const certs = (await res.json()) as Record<string, string>;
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
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

export interface VerifiedApiCaller {
  authenticated: boolean;
  uid?: string;
  email?: string;
  emailVerified?: boolean;
  error?: string;
}

/**
 * Verifies a Firebase Auth ID token (RS256 JWT) cryptographically against Google's public X.509
 * certificates without requiring Firebase Admin IAM credentials.
 */
export async function verifyFirebaseIdToken(token: string): Promise<VerifiedApiCaller> {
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
      email?: string;
      email_verified?: boolean;
    };

    const projectId = firebaseConfig.projectId;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      header.alg !== "RS256" ||
      !header.kid ||
      !payload.sub ||
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      typeof payload.exp !== "number" ||
      payload.exp <= nowSec
    ) {
      return { authenticated: false, error: "توکن احراز هویت منقضی یا نامعتبر است." };
    }

    const certs = await fetchFirebasePublicCerts();
    const cert = certs?.[header.kid];
    if (!cert) {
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
      email: payload.email,
      emailVerified: Boolean(payload.email_verified),
    };
  } catch {
    return { authenticated: false, error: "بررسی توکن احراز هویت با خطا مواجه شد." };
  }
}

/**
 * Enforces API caller authentication when:
 * - `REQUIRE_API_AUTH=true` is configured in the server environment (production multi-user mode), OR
 * - an `Authorization: Bearer ...` header is present (rejects forged/expired tokens immediately).
 * Allows local offline/air-gapped preview sessions when no token is sent and `REQUIRE_API_AUTH` is off.
 */
export async function authorizeApiRequest(
  req: NextRequest
): Promise<{ allowed: boolean; status?: number; error?: string; caller?: VerifiedApiCaller }> {
  const authHeader = req.headers.get("authorization") ?? "";
  const requireAuth = process.env.REQUIRE_API_AUTH === "true";

  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (!token) {
      return { allowed: false, status: 401, error: "توکن احراز هویت خالی است." };
    }
    const verified = await verifyFirebaseIdToken(token);
    if (!verified.authenticated) {
      return {
        allowed: false,
        status: 401,
        error: verified.error ?? "احراز هویت نامعتبر است.",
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
