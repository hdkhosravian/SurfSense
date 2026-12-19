module.exports = [
"[project]/.next-internal/server/app/api/v2/[...path]/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/backend-proxy.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getBackendBaseUrl",
    ()=>getBackendBaseUrl,
    "isBackendProxyEnabled",
    ()=>isBackendProxyEnabled,
    "proxyRequestToBackend",
    ()=>proxyRequestToBackend,
    "sanitizeProxyPathSegments",
    ()=>sanitizeProxyPathSegments
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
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
    "content-length"
]);
const DEFAULT_UPSTREAM_TIMEOUT_MS = 120_000;
function getBackendBaseUrl() {
    const raw = process.env.LENZ_BACKEND_URL?.trim();
    if (!raw) return null;
    if (!raw.startsWith("http://") && !raw.startsWith("https://")) {
        return null;
    }
    return raw.replace(/\/+$/, "");
}
function isBackendProxyEnabled() {
    return getBackendBaseUrl() !== null;
}
function sanitizeProxyPathSegments(segments) {
    const cleaned = [];
    for (const seg of segments){
        if (!seg || seg === "." || seg === ".." || seg.includes("..") || /[\r\n\0\\]/.test(seg)) {
            return null;
        }
        cleaned.push(encodeURIComponent(seg));
    }
    return "/" + cleaned.join("/");
}
async function proxyRequestToBackend(request, backendPath, options) {
    const baseUrl = getBackendBaseUrl();
    if (!baseUrl) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "LENZ_BACKEND_URL is not configured on the Next.js server.",
            code: "BACKEND_NOT_CONFIGURED"
        }, {
            status: 503,
            headers: {
                "Cache-Control": "no-store"
            }
        });
    }
    const normalizedPath = backendPath.startsWith("/") ? backendPath : `/${backendPath}`;
    const query = request.nextUrl.search || "";
    const targetUrl = `${baseUrl}${normalizedPath}${query}`;
    const headers = new Headers();
    request.headers.forEach((value, key)=>{
        const lower = key.toLowerCase();
        if (!HOP_BY_HOP_HEADERS.has(lower)) {
            headers.set(key, value);
        }
    });
    headers.set("X-Forwarded-By", "lenz-nextjs-proxy");
    const requestId = headers.get("X-Request-ID") || (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 16) : `req_${Date.now().toString(36)}`);
    headers.set("X-Request-ID", requestId);
    const method = (options?.overrideMethod || request.method || "GET").toUpperCase();
    const hasBody = ![
        "GET",
        "HEAD"
    ].includes(method);
    const expectsEventStream = normalizedPath.endsWith("/events") || normalizedPath.endsWith("/stream") || (request.headers.get("accept") || "").includes("text/event-stream");
    try {
        const upstream = await fetch(targetUrl, {
            method,
            headers,
            body: hasBody ? request.body : undefined,
            // @ts-expect-error Node fetch requires duplex='half' when streaming request bodies.
            duplex: hasBody ? "half" : undefined,
            redirect: "manual",
            cache: "no-store",
            signal: expectsEventStream ? request.signal : AbortSignal.timeout(options?.timeoutMs ?? DEFAULT_UPSTREAM_TIMEOUT_MS)
        });
        const respHeaders = new Headers();
        upstream.headers.forEach((value, key)=>{
            const lower = key.toLowerCase();
            if (!HOP_BY_HOP_HEADERS.has(lower)) {
                respHeaders.set(key, value);
            }
        });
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
            headers: respHeaders
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Upstream backend unreachable";
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Unable to reach Lenz Research backend.",
            detail: message.slice(0, 240),
            code: "BACKEND_UNREACHABLE",
            requestId
        }, {
            status: 502,
            headers: {
                "Cache-Control": "no-store",
                "X-Request-ID": requestId
            }
        });
    }
}
}),
"[project]/app/api/v2/[...path]/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DELETE",
    ()=>DELETE,
    "GET",
    ()=>GET,
    "PATCH",
    ()=>PATCH,
    "POST",
    ()=>POST,
    "PUT",
    ()=>PUT,
    "dynamic",
    ()=>dynamic,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/backend-proxy.ts [app-route] (ecmascript)");
;
;
const runtime = "nodejs";
const dynamic = "force-dynamic";
async function handleProxy(request, context) {
    const { path } = await context.params;
    const safeSubPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeProxyPathSegments"])(path || []);
    if (!safeSubPath) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Invalid backend path segment."
        }, {
            status: 400,
            headers: {
                "Cache-Control": "no-store"
            }
        });
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["proxyRequestToBackend"])(request, `/api/v2${safeSubPath}`);
}
const GET = handleProxy;
const POST = handleProxy;
const PUT = handleProxy;
const PATCH = handleProxy;
const DELETE = handleProxy;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__44e31c8c._.js.map