import { NextRequest, NextResponse } from "next/server";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

const DEFAULT_UPSTREAM_TIMEOUT_MS = 120_000;

export function getBackendBaseUrl(): string | null {
  const raw = process.env.LENZ_BACKEND_URL?.trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw) || !URL.canParse(raw)) return null;
  return raw.replace(/\/+$/, "");
}

/** A mistyped address still means "use the backend". Sample data there would look like a working system. */
export function isBackendProxyEnabled(): boolean {
  return Boolean(process.env.LENZ_BACKEND_URL?.trim());
}

export function sanitizeProxyPathSegments(segments: string[]): string | null {
  const cleaned: string[] = [];
  for (const seg of segments) {
    if (!seg || seg === "." || seg === ".." || seg.includes("..") || /[\r\n\0\\]/.test(seg)) {
      return null;
    }
    cleaned.push(encodeURIComponent(seg));
  }
  return "/" + cleaned.join("/");
}

/**
 * Pure thin pass-through proxy to FastAPI `/api/v2/*`.
 * Preserves Cookie, Set-Cookie (HttpOnly refresh tokens), Authorization, multipart uploads, and unbuffered SSE streams.
 */
export async function proxyRequestToBackend(
  request: NextRequest,
  backendPath: string,
  options?: { overrideMethod?: string; timeoutMs?: number }
): Promise<Response> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      {
        error: "LENZ_BACKEND_URL is not a valid http(s) address on the Next.js server.",
        code: "BACKEND_NOT_CONFIGURED",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const normalizedPath = backendPath.startsWith("/") ? backendPath : `/${backendPath}`;
  const query = request.nextUrl.search || "";
  const targetUrl = `${baseUrl}${normalizedPath}${query}`;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (!HOP_BY_HOP_HEADERS.has(lower)) {
      headers.set(key, value);
    }
  });
  headers.set("X-Forwarded-By", "lenz-nextjs-proxy");
  const requestId =
    headers.get("X-Request-ID") ||
    (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 16)
      : `req_${Date.now().toString(36)}`);
  headers.set("X-Request-ID", requestId);

  const method = (options?.overrideMethod || request.method || "GET").toUpperCase();
  const hasBody = !["GET", "HEAD"].includes(method);
  const expectsEventStream =
    normalizedPath.endsWith("/stream") ||
    (request.headers.get("accept") || "").includes("text/event-stream");

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body: hasBody ? request.body : undefined,
      // @ts-expect-error Node fetch requires duplex='half' when streaming request bodies.
      duplex: hasBody ? "half" : undefined,
      redirect: "manual",
      cache: "no-store",
      signal: expectsEventStream
        ? request.signal
        : AbortSignal.timeout(options?.timeoutMs ?? DEFAULT_UPSTREAM_TIMEOUT_MS),
    });

    const respHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (!HOP_BY_HOP_HEADERS.has(lower) && lower !== "set-cookie") {
        respHeaders.set(key, value);
      }
    });
    const setCookies =
      typeof upstream.headers.getSetCookie === "function"
        ? upstream.headers.getSetCookie()
        : [];
    for (const cookie of setCookies) {
      respHeaders.append("Set-Cookie", cookie);
    }

    respHeaders.set("X-Request-ID", upstream.headers.get("X-Request-ID") || requestId);
    const isSse = (upstream.headers.get("content-type") || "").includes("text/event-stream");
    if (isSse) {
      respHeaders.set("Cache-Control", "no-cache, no-store");
      respHeaders.set("X-Accel-Buffering", "no");
    } else {
      respHeaders.set("Cache-Control", "no-store");
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: respHeaders,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upstream backend unreachable";
    return NextResponse.json(
      {
        error: "Unable to reach Lenz Research backend.",
        detail: message.slice(0, 240),
        code: "BACKEND_UNREACHABLE",
        requestId,
      },
      { status: 502, headers: { "Cache-Control": "no-store", "X-Request-ID": requestId } }
    );
  }
}
