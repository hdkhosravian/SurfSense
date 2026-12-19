import { lookup } from "node:dns/promises";
import {
  isCloudMetadataHost,
  isLoopbackHost,
  isPrivateOrLoopbackHost,
  validateSafeHttpUrl,
  type UrlValidationResult,
} from "@/lib/security";

function isHostInEnvAllowlist(
  hostname: string,
  specificAllowlistEnv?: string
): boolean {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  const rawLists = [
    specificAllowlistEnv ? process.env[specificAllowlistEnv] : undefined,
    process.env.ALLOWED_OUTBOUND_HOSTS,
  ]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(",");

  if (!rawLists) return false;

  const allowedHosts = rawLists
    .split(",")
    .map((entry) =>
      entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")
    )
    .filter(Boolean);

  return allowedHosts.some(
    (allowed) =>
      cleanHost === allowed ||
      (allowed.startsWith("*.") && cleanHost.endsWith(allowed.slice(1)))
  );
}

/**
 * Resolves DNS for a URL hostname and blocks cloud metadata services (always)
 * and private/loopback networks unless explicitly permitted.
 */
export async function validateSafeHttpUrlWithDns(
  rawUrl: string,
  options: {
    allowPrivateHosts?: boolean;
    allowLoopbackOnly?: boolean;
    specificAllowlistEnv?: string;
    skipDnsInOffline?: boolean;
  } = {}
): Promise<UrlValidationResult> {
  let effectiveAllowPrivate = Boolean(options.allowPrivateHosts);
  if (!effectiveAllowPrivate && options.allowLoopbackOnly) {
    if (process.env.ALLOW_PRIVATE_NETWORK_ENDPOINTS === "true") {
      effectiveAllowPrivate = true;
    } else {
      try {
        const parsedHost = new URL(rawUrl.trim()).hostname;
        if (isHostInEnvAllowlist(parsedHost, options.specificAllowlistEnv)) {
          effectiveAllowPrivate = true;
        }
      } catch {
        // Invalid URL handled by validateSafeHttpUrl below
      }
    }
  }

  const baseCheck = validateSafeHttpUrl(rawUrl, {
    allowPrivateHosts: effectiveAllowPrivate,
    allowLoopbackOnly: options.allowLoopbackOnly,
  });
  if (!baseCheck.valid || !baseCheck.hostname) {
    return baseCheck;
  }

  const bareHost = baseCheck.hostname.replace(/^\[|\]$/g, "");
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(bareHost) || bareHost.includes(":")) {
    return baseCheck;
  }

  if (options.skipDnsInOffline) {
    return baseCheck;
  }

  if ((effectiveAllowPrivate || options.allowLoopbackOnly) && isLoopbackHost(bareHost)) {
    return baseCheck;
  }

  try {
    const records = await lookup(bareHost, { all: true, verbatim: true });
    if (!records || records.length === 0) {
      return {
        valid: false,
        error: "امکان تفکیک DNS برای نشانی واردشده وجود ندارد.",
      };
    }
    for (const rec of records) {
      if (isCloudMetadataHost(rec.address)) {
        return {
          valid: false,
          error: "نشانی دامنه به آدرس متادیتای کلود اشاره دارد و مسدود شد.",
        };
      }
      if (!effectiveAllowPrivate && isPrivateOrLoopbackHost(rec.address)) {
        return {
          valid: false,
          error: "نشانی دامنه به شبکه داخلی یا لوکال اشاره دارد و مسدود شد.",
        };
      }
    }
  } catch {
    return {
      valid: false,
      error: "بررسی DNS نشانی واردشده ناموفق بود؛ از صحت دامنه مطمئن شوید.",
    };
  }

  return baseCheck;
}

/**
 * Server-held Bearer keys may only be attached to loopback hosts or
 * HTTPS hostnames explicitly allowlisted on the server.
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

  if (parsed.protocol !== "https:") {
    return false;
  }

  return isHostInEnvAllowlist(hostname, specificAllowlistEnv);
}
