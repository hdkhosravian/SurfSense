module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/process [external] (process, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("process", () => require("process"));

module.exports = mod;
}),
"[externals]/tls [external] (tls, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/net [external] (net, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[externals]/http2 [external] (http2, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http2", () => require("http2"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/dns [external] (dns, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("dns", () => require("dns"));

module.exports = mod;
}),
"[project]/firebase-applet-config.json (json)", ((__turbopack_context__) => {

__turbopack_context__.v(JSON.parse("{\"projectId\":\"ai-studio-applet-webapp-bd9ae\",\"appId\":\"1:497809236600:web:8ec8c7e90a7e4669cd438d\",\"apiKey\":\"AIzaSyCcbsCQh4jRF93gTcyR63oGD5zyq55k2ZQ\",\"authDomain\":\"ai-studio-applet-webapp-bd9ae.firebaseapp.com\",\"firestoreDatabaseId\":\"ai-studio-surfsense-8417ff0c-859f-40b8-b9fd-6d673f28dade\",\"storageBucket\":\"ai-studio-applet-webapp-bd9ae.firebasestorage.app\",\"messagingSenderId\":\"497809236600\",\"measurementId\":\"\",\"oAuthClientId\":\"497809236600-jbev2god0af38un9itel1thpnjdlcmk5.apps.googleusercontent.com\",\"recaptchaSiteKey\":\"\"}"));}),
"[project]/lib/firebase/client.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "auth",
    ()=>auth,
    "db",
    ()=>db,
    "getOptionalAppCheckToken",
    ()=>getOptionalAppCheckToken,
    "getSessionAuthTimeSeconds",
    ()=>getSessionAuthTimeSeconds,
    "googleProvider",
    ()=>googleProvider,
    "initOptionalAppCheck",
    ()=>initOptionalAppCheck,
    "logOut",
    ()=>logOut,
    "reauthenticateWithGoogle",
    ()=>reauthenticateWithGoogle,
    "signInWithGoogle",
    ()=>signInWithGoogle,
    "testConnection",
    ()=>testConnection
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/app/dist/esm/index.esm.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__ = __turbopack_context__.i("[project]/firebase-applet-config.json (json)");
"use client";
;
;
;
;
const app = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getApps"])().length ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getApp"])() : (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$app$2f$dist$2f$esm$2f$index$2e$esm$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["initializeApp"])(__TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"]);
// Always bind explicitly to the provisioned Enterprise Firestore database ID.
// In browsers, force HTTP long-polling (with a 20s timeout) so proxies, VPNs,
// antivirus TLS inspectors, and sandboxed iframes never stall the initial
// WebChannel stream for 10 seconds and falsely report "the client is offline".
// On Node.js SSR, use standard getFirestore since long-polling options are browser-only.
function initFirestoreDb() {
    if ("TURBOPACK compile-time truthy", 1) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFirestore"])(app, __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].firestoreDatabaseId);
    }
    //TURBOPACK unreachable
    ;
}
const db = initFirestoreDb();
const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getAuth"])(app);
const googleProvider = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GoogleAuthProvider"]();
let connectionChecked = false;
let appCheckInitialized = false;
let appCheckInstance = null;
function initOptionalAppCheck() {
    if ("TURBOPACK compile-time truthy", 1) return;
    //TURBOPACK unreachable
    ;
    const siteKey = undefined;
}
async function getOptionalAppCheckToken() {
    if ("TURBOPACK compile-time truthy", 1) return null;
    //TURBOPACK unreachable
    ;
}
function isOfflineFirestoreError(error) {
    if (!(error instanceof Error)) return false;
    const msg = error.message.toLowerCase();
    const code = "code" in error && typeof error.code === "string" ? error.code.toLowerCase() : "";
    return msg.includes("the client is offline") || msg.includes("client is offline") || code === "unavailable";
}
async function testConnection() {
    if ("TURBOPACK compile-time truthy", 1) return;
    //TURBOPACK unreachable
    ;
    const retryDelaysMs = undefined;
    let attempt;
}
if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
;
async function signInWithGoogle() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signInWithPopup"])(auth, googleProvider);
}
async function reauthenticateWithGoogle() {
    const current = auth.currentUser;
    if (!current) {
        throw new Error("کاربر وارد حساب کاربری نشده است.");
    }
    const freshProvider = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GoogleAuthProvider"]();
    freshProvider.setCustomParameters({
        prompt: "select_account"
    });
    const cred = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reauthenticateWithPopup"])(current, freshProvider);
    await cred.user.getIdToken(true);
    return cred;
}
async function getSessionAuthTimeSeconds() {
    const current = auth.currentUser;
    if (!current) return null;
    try {
        const result = await current.getIdTokenResult();
        const raw = result.authTime;
        const ms = Date.parse(raw);
        return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
    } catch  {
        return null;
    }
}
async function logOut() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signOut"])(auth);
}
}),
"[project]/lib/firebase/firestore-errors.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "OperationType",
    ()=>OperationType,
    "handleFirestoreError",
    ()=>handleFirestoreError
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-ssr] (ecmascript)");
"use client";
;
var OperationType = /*#__PURE__*/ function(OperationType) {
    OperationType["CREATE"] = "create";
    OperationType["UPDATE"] = "update";
    OperationType["DELETE"] = "delete";
    OperationType["LIST"] = "list";
    OperationType["GET"] = "get";
    OperationType["WRITE"] = "write";
    return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser?.uid,
            email: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser?.email,
            emailVerified: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser?.emailVerified,
            isAnonymous: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser?.isAnonymous,
            tenantId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser?.tenantId,
            providerInfo: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser?.providerData?.map((provider)=>({
                    providerId: provider.providerId,
                    email: provider.email
                })) || []
        },
        operationType,
        path
    };
    console.error("Firestore Error: ", JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
}
}),
"[project]/lib/security.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Security utilities for input validation, URL/SSRF protection,
 * HTML/CSV export escaping, and bounded API payload sanitization.
 */ __turbopack_context__.s([
    "API_LIMITS",
    ()=>API_LIMITS,
    "escapeCsvCell",
    ()=>escapeCsvCell,
    "escapeHtml",
    ()=>escapeHtml,
    "escapePromptBoundaryTags",
    ()=>escapePromptBoundaryTags,
    "isCloudMetadataHost",
    ()=>isCloudMetadataHost,
    "isDangerousObjectKey",
    ()=>isDangerousObjectKey,
    "isLoopbackHost",
    ()=>isLoopbackHost,
    "isPrivateOrLoopbackHost",
    ()=>isPrivateOrLoopbackHost,
    "isSafeHttpsUrl",
    ()=>isSafeHttpsUrl,
    "isSafeRasterImageDataUrl",
    ()=>isSafeRasterImageDataUrl,
    "isSafeRasterImageMimeType",
    ()=>isSafeRasterImageMimeType,
    "sanitizeBoundedText",
    ()=>sanitizeBoundedText,
    "validateSafeHttpUrl",
    ()=>validateSafeHttpUrl
]);
const API_LIMITS = {
    maxQueryLength: 4000,
    maxTitleLength: 250,
    maxUrlLength: 2048,
    maxDocumentsPerRequest: 250,
    maxChunksPerDocument: 250,
    maxChunkTextLength: 12000,
    maxQuestionnaireRows: 100,
    maxUploadFileBytes: 20 * 1024 * 1024
};
const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
};
function escapeHtml(input) {
    return String(input).replace(/[&<>"']/g, (ch)=>HTML_ESCAPE_MAP[ch] ?? ch);
}
function escapeCsvCell(input) {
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
 */ /** Parses a single inet_aton IPv4 part (0x hex, leading-0 octal, or decimal). */ function parseIpv4Part(part) {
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
/** Parses standard, octal/hex, shorthand inet_aton IPv4, or IPv6-embedded IPv4 into 4 octets. */ function extractIpv4Octets(rawHost) {
    const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "");
    // IPv6-embedded IPv4 in dotted form (::ffff:a.b.c.d, ::a.b.c.d, ::ffff:0:a.b.c.d, 64:ff9b::a.b.c.d)
    const embeddedDotted = host.match(/^(?:(?:0*:)*:(?:ffff:(?:0:)?)?|64:ff9b::)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (embeddedDotted) {
        const octets = embeddedDotted.slice(1).map(Number);
        if (octets.every((o)=>Number.isInteger(o) && o >= 0 && o <= 255)) {
            return octets;
        }
        return null;
    }
    // IPv6-embedded IPv4 in normalized hex form (::ffff:a9fe:a9fe, ::a9fe:a9fe, 64:ff9b::a9fe:a9fe)
    const embeddedHex = host.match(/^(?:(?:0*:)*:(?:ffff:(?:0:)?)?|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (embeddedHex) {
        const hi = parseInt(embeddedHex[1], 16);
        const lo = parseInt(embeddedHex[2], 16);
        return [
            hi >> 8 & 0xff,
            hi & 0xff,
            lo >> 8 & 0xff,
            lo & 0xff
        ];
    }
    // Dotted or single-integer inet_aton IPv4 (1..4 parts, supporting decimal, octal 0251, hex 0xa9)
    if (!host.includes(":")) {
        const parts = host.split(".");
        if (parts.length >= 1 && parts.length <= 4) {
            const nums = parts.map(parseIpv4Part);
            if (nums.every((n)=>n !== null && n >= 0)) {
                if (nums.length === 1 && nums[0] <= 0xffffffff) {
                    const n = nums[0];
                    return [
                        n >>> 24 & 0xff,
                        n >>> 16 & 0xff,
                        n >>> 8 & 0xff,
                        n & 0xff
                    ];
                }
                if (nums.length === 2 && nums[0] <= 0xff && nums[1] <= 0xffffff) {
                    return [
                        nums[0],
                        nums[1] >>> 16 & 0xff,
                        nums[1] >>> 8 & 0xff,
                        nums[1] & 0xff
                    ];
                }
                if (nums.length === 3 && nums[0] <= 0xff && nums[1] <= 0xff && nums[2] <= 0xffff) {
                    return [
                        nums[0],
                        nums[1],
                        nums[2] >>> 8 & 0xff,
                        nums[2] & 0xff
                    ];
                }
                if (nums.length === 4 && nums.every((n)=>n <= 0xff)) {
                    return nums;
                }
            }
        }
    }
    return null;
}
function isCloudMetadataHost(hostname) {
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!host) return true;
    if (host === "metadata.google.internal" || host === "metadata.goog" || host === "metadata" || host === "instance-data" || host === "fd00:ec2::254" || host === "100.100.100.200") {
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
function isDangerousObjectKey(key) {
    return key === "__proto__" || key === "constructor" || key === "prototype";
}
function isLoopbackHost(hostname) {
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!host) return false;
    if (host === "localhost" || host.endsWith(".localhost") || host === "::1" || /^0{1,4}(?::0{1,4}){6}:0{0,3}1$/.test(host) || /^0{1,4}::0{0,3}1$/.test(host)) {
        return true;
    }
    const ipv4 = extractIpv4Octets(host);
    return Boolean(ipv4 && ipv4[0] === 127);
}
function isPrivateOrLoopbackHost(hostname) {
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!host) return true;
    if (isLoopbackHost(host) || host === "0.0.0.0" || host === "::" || /^0{1,4}(?::0{1,4}){7}$/.test(host) || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".arpa") || isCloudMetadataHost(host)) {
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
    if (/^f[cd][0-9a-f]{2}:/i.test(host) || /^fe[89ab][0-9a-f]:/i.test(host) || /^ff[0-9a-f]{2}:/i.test(host) || host.includes("::ffff:") || host.startsWith("fc") && host.includes(":") || host.startsWith("fd") && host.includes(":") || host.startsWith("fe80")) {
        return true;
    }
    return false;
}
function validateSafeHttpUrl(rawUrl, options = {}) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return {
            valid: false,
            error: "نشانی اینترنتی نمی‌تواند خالی باشد."
        };
    }
    if (trimmed.length > API_LIMITS.maxUrlLength) {
        return {
            valid: false,
            error: "طول نشانی واردشده بیش از حد مجاز است."
        };
    }
    let parsed;
    try {
        parsed = new URL(trimmed);
    } catch  {
        return {
            valid: false,
            error: "قالب نشانی نامعتبر است؛ لطفاً نشانی کامل با https:// وارد کنید."
        };
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return {
            valid: false,
            error: "تنها پروتکل‌های امن http و https مجاز هستند."
        };
    }
    if (parsed.username || parsed.password) {
        return {
            valid: false,
            error: "درج نام کاربری یا گذرواژه درون نشانی اینترنتی مجاز نیست."
        };
    }
    // Always block cloud metadata & link-local 169.254.0.0/16 (including IPv6-mapped ::ffff:a9fe:*)
    if (isCloudMetadataHost(parsed.hostname)) {
        return {
            valid: false,
            error: "دسترسی به نشانی‌های متادیتای شبکه مسدود است."
        };
    }
    const isLoopback = isLoopbackHost(parsed.hostname);
    const isInternal = isPrivateOrLoopbackHost(parsed.hostname);
    if (!options.allowPrivateHosts && isInternal) {
        if (!(options.allowLoopbackOnly && isLoopback)) {
            return {
                valid: false,
                error: options.allowLoopbackOnly ? "دسترسی به نشانی‌های شبکه داخلی سازمان (RFC1918/Internal) بدون مجوز صریح سرور مسدود است؛ تنها درگاه محلی (localhost) مجاز است." : "نشانی‌های شبکه داخلی یا لوکال برای دریافت مستقیم وب مجاز نیستند."
            };
        }
    }
    return {
        valid: true,
        normalized: parsed.toString(),
        hostname: parsed.hostname,
        isInternal
    };
}
function escapePromptBoundaryTags(input) {
    return String(input).replace(/<\/?(retrieved_context|deterministic_math_results|recent_history|amendment_warnings|system|assistant|user)\b[^>]*>/gi, (match)=>match.replace(/</g, "&lt;").replace(/>/g, "&gt;"));
}
function isSafeHttpsUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
    try {
        const parsed = new URL(rawUrl.trim());
        return parsed.protocol === "https:" && !parsed.username && !parsed.password;
    } catch  {
        return false;
    }
}
function sanitizeBoundedText(input, maxLen) {
    if (typeof input !== "string") return "";
    return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, maxLen).trim();
}
const SAFE_RASTER_IMAGE_MIMES = new Set([
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/gif"
]);
function isSafeRasterImageMimeType(mimeType) {
    if (typeof mimeType !== "string") return false;
    return SAFE_RASTER_IMAGE_MIMES.has(mimeType.trim().toLowerCase());
}
function isSafeRasterImageDataUrl(rawUrl, maxLength = 4_500_000) {
    if (typeof rawUrl !== "string" || rawUrl.length === 0 || rawUrl.length > maxLength) {
        return false;
    }
    const match = rawUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return false;
    return isSafeRasterImageMimeType(match[1]);
}
}),
"[project]/components/providers/firebase-provider.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "FirebaseProvider",
    ()=>FirebaseProvider,
    "useFirebaseAuth",
    ()=>useFirebaseAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/auth/dist/node-esm/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/firestore-errors.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
const FirebaseAuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])({
    user: null,
    authReady: false,
    authBusy: false,
    sessionAuthTimeSec: null,
    signIn: async ()=>{},
    signOutUser: async ()=>{},
    refreshSessionAuthTime: async ()=>null,
    performStepUpReauth: async ()=>null
});
async function ensureUserProfile(user) {
    if (!user.emailVerified) return;
    const userPath = `users/${user.uid}`;
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", user.uid);
    try {
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(ref);
        const displayName = (user.displayName || user.email || "کاربر پژوهشگر").slice(0, 200);
        const mutablePayload = {
            displayName,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        };
        if (user.email) mutablePayload.email = user.email.slice(0, 254);
        if (user.photoURL && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isSafeHttpsUrl"])(user.photoURL)) {
            mutablePayload.photoURL = user.photoURL.slice(0, 1000);
        }
        if (!snap.exists()) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(ref, {
                uid: user.uid,
                ...mutablePayload,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(ref, mutablePayload, {
                merge: true
            });
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, userPath);
    }
}
function FirebaseProvider({ children }) {
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authReady, setAuthReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [authBusy, setAuthBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [sessionAuthTimeSec, setSessionAuthTimeSec] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const refreshSessionAuthTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const authTime = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSessionAuthTimeSeconds"])();
        setSessionAuthTimeSec(authTime);
        return authTime;
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const unsubscribe = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$auth$2f$dist$2f$node$2d$esm$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["onAuthStateChanged"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"], (nextUser)=>{
            setUser(nextUser);
            setAuthReady(true);
            if (nextUser) {
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSessionAuthTimeSeconds"])().then((t)=>setSessionAuthTimeSec(t));
                void ensureUserProfile(nextUser).catch(()=>{
                // Handled and logged via handleFirestoreError
                });
            } else {
                setSessionAuthTimeSec(null);
            }
        });
        return unsubscribe;
    }, []);
    const signIn = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setAuthBusy(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["signInWithGoogle"])();
            const authTime = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSessionAuthTimeSeconds"])();
            setSessionAuthTimeSec(authTime);
        } finally{
            setAuthBusy(false);
        }
    }, []);
    const signOutUser = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setAuthBusy(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["logOut"])();
            setSessionAuthTimeSec(null);
        } finally{
            setAuthBusy(false);
        }
    }, []);
    const performStepUpReauth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setAuthBusy(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reauthenticateWithGoogle"])();
            const authTime = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSessionAuthTimeSeconds"])();
            setSessionAuthTimeSec(authTime);
            return authTime;
        } finally{
            setAuthBusy(false);
        }
    }, []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(FirebaseAuthContext.Provider, {
        value: {
            user,
            authReady,
            authBusy,
            sessionAuthTimeSec,
            signIn,
            signOutUser,
            refreshSessionAuthTime,
            performStepUpReauth
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/components/providers/firebase-provider.tsx",
        lineNumber: 144,
        columnNumber: 5
    }, this);
}
function useFirebaseAuth() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(FirebaseAuthContext);
}
}),
"[project]/lib/vault-crypto/audit-chain.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AUDIT_GENESIS_HASH",
    ()=>AUDIT_GENESIS_HASH,
    "computeAuditEventHash",
    ()=>computeAuditEventHash,
    "computeBackendAuditEventHash",
    ()=>computeBackendAuditEventHash,
    "verifyAuditChain",
    ()=>verifyAuditChain
]);
const AUDIT_GENESIS_HASH = "0".repeat(64);
const encoder = new TextEncoder();
function bytesToHex(bytes) {
    let hex = "";
    for(let i = 0; i < bytes.length; i += 1){
        hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
}
function canonicalSortJsonValue(value) {
    if (Array.isArray(value)) {
        return value.map(canonicalSortJsonValue);
    }
    if (value !== null && typeof value === "object") {
        const sorted = {};
        for (const key of Object.keys(value).sort()){
            sorted[key] = canonicalSortJsonValue(value[key]);
        }
        return sorted;
    }
    return value;
}
async function computeBackendAuditEventHash(params) {
    const payload = canonicalSortJsonValue({
        v: "lenz-audit-v2",
        prev: params.prevHash,
        owner: params.ownerId,
        actor: params.actorUid,
        ws: params.workspaceId ?? null,
        action: params.action,
        severity: params.severity,
        details: params.details ?? {}
    });
    const canonical = JSON.stringify(payload);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoder.encode(canonical));
    return bytesToHex(new Uint8Array(digest));
}
async function computeAuditEventHash(params) {
    const canonical = [
        "lenz-audit-v1",
        params.ownerId,
        params.prevHash,
        params.eventType,
        params.severity,
        params.summary,
        params.clientTimestampIso
    ].join("|");
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoder.encode(canonical));
    return bytesToHex(new Uint8Array(digest));
}
function isBackendV2Event(ev) {
    return "entryHash" in ev && "action" in ev && "actorUid" in ev && typeof ev.entryHash === "string";
}
async function verifyAuditChain(chronologicalEvents) {
    if (chronologicalEvents.length === 0) {
        return {
            valid: true,
            checkedCount: 0
        };
    }
    for(let i = 0; i < chronologicalEvents.length; i += 1){
        const ev = chronologicalEvents[i];
        const currentHash = isBackendV2Event(ev) ? ev.entryHash : ev.eventHash;
        if (i > 0) {
            const previous = chronologicalEvents[i - 1];
            const previousHash = isBackendV2Event(previous) ? previous.entryHash : previous.eventHash;
            if (ev.prevHash !== previousHash) {
                return {
                    valid: false,
                    checkedCount: i + 1,
                    brokenAtIndex: i,
                    brokenEventId: ev.id,
                    reason: "گسستگی در پیوند هش بین دو رویداد متوالی شناسایی شد."
                };
            }
        }
        const recomputed = isBackendV2Event(ev) ? await computeBackendAuditEventHash({
            prevHash: ev.prevHash,
            ownerId: ev.ownerId,
            actorUid: ev.actorUid,
            workspaceId: ev.workspaceId ?? null,
            action: ev.action,
            severity: ev.severity,
            details: ev.details
        }) : await computeAuditEventHash({
            ownerId: ev.ownerId,
            prevHash: ev.prevHash,
            eventType: ev.eventType,
            severity: ev.severity,
            summary: ev.summary,
            clientTimestampIso: ev.clientTimestampIso
        });
        if (recomputed !== currentHash) {
            return {
                valid: false,
                checkedCount: i + 1,
                brokenAtIndex: i,
                brokenEventId: ev.id,
                reason: "تغییر غیرمجاز در محتوای رویداد ثبت‌شده شناسایی شد."
            };
        }
    }
    return {
        valid: true,
        checkedCount: chronologicalEvents.length
    };
}
}),
"[project]/lib/firebase/vault-repository.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "appendLocalAuditEvent",
    ()=>appendLocalAuditEvent,
    "appendSecurityAuditEvent",
    ()=>appendSecurityAuditEvent,
    "loadLocalAuditEvents",
    ()=>loadLocalAuditEvents,
    "loadLocalVaultKeyring",
    ()=>loadLocalVaultKeyring,
    "loadSecurityAuditEvents",
    ()=>loadSecurityAuditEvents,
    "loadVaultKeyringFromFirestore",
    ()=>loadVaultKeyringFromFirestore,
    "saveLocalVaultKeyring",
    ()=>saveLocalVaultKeyring,
    "saveVaultKeyringToFirestore",
    ()=>saveVaultKeyringToFirestore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/firestore-errors.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/audit-chain.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const LOCAL_KEYRING_STORAGE_KEY = "lenz-vault-keyring-local-v1";
const LOCAL_AUDIT_STORAGE_KEY = "lenz-audit-logs-local-v1";
function stripUndefined(obj) {
    const out = {};
    for (const [k, v] of Object.entries(obj)){
        if (v !== undefined) {
            out[k] = v;
        }
    }
    return out;
}
function generateEventId() {
    const bytes = new Uint8Array(6);
    if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
        globalThis.crypto.getRandomValues(bytes);
    }
    const suffix = Array.from(bytes).map((b)=>b.toString(16).padStart(2, "0")).join("");
    return `ev_${Date.now()}_${suffix}`;
}
async function loadVaultKeyringFromFirestore(uid) {
    const path = `users/${uid}/vault/keyring`;
    try {
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "vault", "keyring"));
        if (!snap.exists()) return null;
        const data = snap.data();
        return {
            kdf: "PBKDF2-SHA256",
            iterations: Number(data.iterations),
            salt: String(data.salt),
            recoverySalt: String(data.recoverySalt),
            keyVersion: Number(data.keyVersion ?? 1),
            verifier: data.verifier,
            recoveryVerifier: data.recoveryVerifier,
            wrappedRecoveryKey: data.wrappedRecoveryKey,
            wrappedWorkspaceDeks: data.wrappedWorkspaceDeks ?? {},
            idleTimeoutMinutes: Number(data.idleTimeoutMinutes ?? 15)
        };
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].GET, path);
    }
}
async function saveVaultKeyringToFirestore(uid, keyring, knownExists) {
    const path = `users/${uid}/vault/keyring`;
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "vault", "keyring");
    let exists = knownExists;
    if (!exists) {
        try {
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(ref);
            exists = snap.exists();
        } catch  {
            exists = false;
        }
    }
    const mutable = stripUndefined({
        kdf: keyring.kdf,
        iterations: keyring.iterations,
        salt: keyring.salt,
        recoverySalt: keyring.recoverySalt,
        keyVersion: keyring.keyVersion,
        verifier: keyring.verifier,
        recoveryVerifier: keyring.recoveryVerifier,
        wrappedRecoveryKey: keyring.wrappedRecoveryKey,
        wrappedWorkspaceDeks: keyring.wrappedWorkspaceDeks,
        idleTimeoutMinutes: keyring.idleTimeoutMinutes,
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    try {
        if (exists) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(ref, mutable, {
                merge: true
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(ref, {
                ownerId: uid,
                ...mutable,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, path);
    }
}
async function loadSecurityAuditEvents(uid, maxCount = 60) {
    const path = `users/${uid}/securityAuditLogs`;
    try {
        const q = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], path), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(Math.min(Math.max(1, maxCount), 100)));
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])(q);
        const events = snap.docs.map((d)=>{
            const data = d.data();
            return {
                id: String(data.id ?? d.id),
                ownerId: String(data.ownerId ?? uid),
                eventType: data.eventType,
                severity: data.severity ?? "info",
                summary: String(data.summary ?? ""),
                prevHash: String(data.prevHash ?? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AUDIT_GENESIS_HASH"]),
                eventHash: String(data.eventHash ?? ""),
                clientTimestampIso: String(data.clientTimestampIso ?? "")
            };
        });
        events.sort((a, b)=>a.clientTimestampIso.localeCompare(b.clientTimestampIso) || a.id.localeCompare(b.id));
        return events;
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, path);
    }
}
async function appendSecurityAuditEvent(uid, params) {
    const id = generateEventId();
    const path = `users/${uid}/securityAuditLogs/${id}`;
    let prevHash = params.lastHashHint;
    if (!prevHash) {
        try {
            const existing = await loadSecurityAuditEvents(uid, 60);
            prevHash = existing.length > 0 ? existing[existing.length - 1].eventHash : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AUDIT_GENESIS_HASH"];
        } catch  {
            prevHash = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AUDIT_GENESIS_HASH"];
        }
    }
    const summary = params.summary.trim().slice(0, 400) || params.eventType;
    const clientTimestampIso = new Date().toISOString();
    const eventHash = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeAuditEventHash"])({
        ownerId: uid,
        prevHash,
        eventType: params.eventType,
        severity: params.severity,
        summary,
        clientTimestampIso
    });
    const record = {
        id,
        ownerId: uid,
        eventType: params.eventType,
        severity: params.severity,
        summary,
        prevHash,
        eventHash,
        clientTimestampIso
    };
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "securityAuditLogs", id), {
            ...record,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        return record;
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, path);
    }
}
function loadLocalVaultKeyring() {
    if ("TURBOPACK compile-time truthy", 1) return null;
    //TURBOPACK unreachable
    ;
}
function saveLocalVaultKeyring(keyring) {
    if ("TURBOPACK compile-time truthy", 1) return;
    //TURBOPACK unreachable
    ;
}
function loadLocalAuditEvents() {
    if ("TURBOPACK compile-time truthy", 1) return [];
    //TURBOPACK unreachable
    ;
}
async function appendLocalAuditEvent(ownerId, params) {
    const existing = loadLocalAuditEvents();
    const prevHash = existing.length > 0 ? existing[existing.length - 1].eventHash : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AUDIT_GENESIS_HASH"];
    const id = generateEventId();
    const summary = params.summary.trim().slice(0, 400) || params.eventType;
    const clientTimestampIso = new Date().toISOString();
    const eventHash = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeAuditEventHash"])({
        ownerId,
        prevHash,
        eventType: params.eventType,
        severity: params.severity,
        summary,
        clientTimestampIso
    });
    const record = {
        id,
        ownerId,
        eventType: params.eventType,
        severity: params.severity,
        summary,
        prevHash,
        eventHash,
        clientTimestampIso
    };
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return record;
}
}),
"[project]/lib/directory-tree.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MAX_FOLDERS_PER_WORKSPACE",
    ()=>MAX_FOLDERS_PER_WORKSPACE,
    "MAX_FOLDER_DEPTH",
    ()=>MAX_FOLDER_DEPTH,
    "MAX_FOLDER_DESC_LENGTH",
    ()=>MAX_FOLDER_DESC_LENGTH,
    "MAX_FOLDER_NAME_LENGTH",
    ()=>MAX_FOLDER_NAME_LENGTH,
    "buildFolderTree",
    ()=>buildFolderTree,
    "canUploadToFolder",
    ()=>canUploadToFolder,
    "deleteFolderWithMode",
    ()=>deleteFolderWithMode,
    "filterMentionableFolders",
    ()=>filterMentionableFolders,
    "flattenFolderTree",
    ()=>flattenFolderTree,
    "getDescendantFolderIds",
    ()=>getDescendantFolderIds,
    "getFolderBreadcrumbs",
    ()=>getFolderBreadcrumbs,
    "getFolderDepth",
    ()=>getFolderDepth,
    "getFolderPath",
    ()=>getFolderPath,
    "getSubtreeDocuments",
    ()=>getSubtreeDocuments,
    "getSubtreeFolderIds",
    ()=>getSubtreeFolderIds,
    "getSubtreeMaxRelativeDepth",
    ()=>getSubtreeMaxRelativeDepth,
    "isInvalidMoveTarget",
    ()=>isInvalidMoveTarget,
    "normalizeFolderItem",
    ()=>normalizeFolderItem,
    "planRelativePathFolders",
    ()=>planRelativePathFolders,
    "refreshDocumentFolderPaths",
    ()=>refreshDocumentFolderPaths,
    "renameDocumentMetadata",
    ()=>renameDocumentMetadata,
    "sanitizeFoldersInput",
    ()=>sanitizeFoldersInput,
    "validateAndCreateFolder",
    ()=>validateAndCreateFolder,
    "validateAndUpdateFolder",
    ()=>validateAndUpdateFolder
]);
const MAX_FOLDERS_PER_WORKSPACE = 100;
const MAX_FOLDER_DEPTH = 6;
const MAX_FOLDER_NAME_LENGTH = 120;
const MAX_FOLDER_DESC_LENGTH = 400;
const FOLDER_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
function sanitizeText(raw, maxLen) {
    if (typeof raw !== "string") return "";
    return raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}
function normalizeNameForComparison(name) {
    return name.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه").replace(/[\u200c\u200f]/g, " ").replace(/\s+/g, " ").trim();
}
function normalizeFolderItem(raw) {
    const idRaw = typeof raw.id === "string" ? raw.id.trim() : "";
    const id = FOLDER_ID_PATTERN.test(idRaw) ? idRaw : `folder-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const parentRaw = typeof raw.parentId === "string" && raw.parentId.trim() ? raw.parentId.trim() : null;
    const parentId = parentRaw && FOLDER_ID_PATTERN.test(parentRaw) && parentRaw !== id ? parentRaw : null;
    const allowUploads = raw.policy && typeof raw.policy.allowUploads === "boolean" ? raw.policy.allowUploads : raw.allowUploads !== false;
    const normalized = {
        id,
        name: sanitizeText(raw.name, MAX_FOLDER_NAME_LENGTH) || "پوشه بدون نام",
        parentId,
        description: sanitizeText(raw.description, MAX_FOLDER_DESC_LENGTH),
        allowUploads,
        createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 64) : undefined,
        updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 64) : undefined
    };
    if (raw.policy && typeof raw.policy === "object") {
        normalized.policy = {
            ...raw.policy,
            allowUploads
        };
    }
    if (typeof raw.deletedAt === "string") {
        normalized.deletedAt = raw.deletedAt.slice(0, 64);
    }
    if (raw.originalParentId !== undefined) {
        normalized.originalParentId = typeof raw.originalParentId === "string" && FOLDER_ID_PATTERN.test(raw.originalParentId) ? raw.originalParentId : null;
    }
    if (typeof raw.originalPath === "string") {
        normalized.originalPath = sanitizeText(raw.originalPath, 400);
    }
    return normalized;
}
function sanitizeFoldersInput(raw, maxFolders = MAX_FOLDERS_PER_WORKSPACE) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const prelim = [];
    for (const item of raw.slice(0, maxFolders)){
        if (!item || typeof item !== "object") continue;
        const norm = normalizeFolderItem(item);
        if (seen.has(norm.id)) continue;
        seen.add(norm.id);
        prelim.push(norm);
    }
    const byId = new Map(prelim.map((f)=>[
            f.id,
            f
        ]));
    // Null out missing parents and break any cycles deterministically
    return prelim.map((folder)=>{
        if (!folder.parentId || !byId.has(folder.parentId)) {
            return {
                ...folder,
                parentId: null
            };
        }
        const visited = new Set([
            folder.id
        ]);
        let cur = folder.parentId;
        let depth = 1;
        while(cur){
            if (visited.has(cur) || depth > MAX_FOLDER_DEPTH) {
                return {
                    ...folder,
                    parentId: null
                };
            }
            visited.add(cur);
            cur = byId.get(cur)?.parentId ?? null;
            depth += 1;
        }
        return folder;
    });
}
function getFolderBreadcrumbs(folderId, folders) {
    if (!folderId) return [];
    const byId = new Map(folders.map((f)=>[
            f.id,
            f
        ]));
    const chain = [];
    const seen = new Set();
    let cur = folderId;
    while(cur && !seen.has(cur)){
        seen.add(cur);
        const node = byId.get(cur);
        if (!node) break;
        chain.unshift(node);
        cur = node.parentId;
    }
    return chain;
}
function getFolderPath(folderId, folders) {
    const crumbs = getFolderBreadcrumbs(folderId, folders);
    return crumbs.map((f)=>f.name).join(" / ");
}
function getFolderDepth(folderId, folders) {
    if (!folderId) return 0;
    return getFolderBreadcrumbs(folderId, folders).length;
}
function getDescendantFolderIds(folderId, folders) {
    const childrenByParent = new Map();
    for (const f of folders){
        if (f.parentId) {
            const list = childrenByParent.get(f.parentId) ?? [];
            list.push(f.id);
            childrenByParent.set(f.parentId, list);
        }
    }
    const descendants = [];
    const visited = new Set([
        folderId
    ]);
    const queue = [
        ...childrenByParent.get(folderId) ?? []
    ];
    while(queue.length > 0){
        const id = queue.shift();
        if (visited.has(id)) continue;
        visited.add(id);
        descendants.push(id);
        const kids = childrenByParent.get(id);
        if (kids) queue.push(...kids);
    }
    return descendants;
}
function getSubtreeFolderIds(folderId, folders) {
    return [
        folderId,
        ...getDescendantFolderIds(folderId, folders)
    ];
}
function getSubtreeMaxRelativeDepth(folderId, folders) {
    const childrenByParent = new Map();
    for (const f of folders){
        if (f.parentId) {
            const list = childrenByParent.get(f.parentId) ?? [];
            list.push(f.id);
            childrenByParent.set(f.parentId, list);
        }
    }
    const seen = new Set();
    const dfs = (id)=>{
        if (seen.has(id)) return 0;
        seen.add(id);
        const kids = childrenByParent.get(id) ?? [];
        if (kids.length === 0) return 0;
        return 1 + Math.max(...kids.map((k)=>dfs(k)));
    };
    return dfs(folderId);
}
function getSubtreeDocuments(folderId, documents, folders) {
    const allowedIds = new Set(getSubtreeFolderIds(folderId, folders));
    return documents.filter((doc)=>doc.folderId !== null && allowedIds.has(doc.folderId));
}
function buildFolderTree(folders, documents) {
    const normalized = folders.map(normalizeFolderItem);
    const byId = new Map(normalized.map((f)=>[
            f.id,
            f
        ]));
    const directCounts = new Map();
    for (const doc of documents){
        if (doc.folderId) {
            directCounts.set(doc.folderId, (directCounts.get(doc.folderId) ?? 0) + 1);
        }
    }
    const childrenMap = new Map();
    for (const folder of normalized){
        const validParent = folder.parentId && byId.has(folder.parentId) ? folder.parentId : null;
        const list = childrenMap.get(validParent) ?? [];
        list.push(folder);
        childrenMap.set(validParent, list);
    }
    const visited = new Set();
    const buildNodes = (parentId, depth, parentPath)=>{
        const items = childrenMap.get(parentId) ?? [];
        const result = [];
        for (const folder of items){
            if (visited.has(folder.id)) continue;
            visited.add(folder.id);
            const path = parentPath ? `${parentPath} / ${folder.name}` : folder.name;
            const children = buildNodes(folder.id, depth + 1, path);
            const directDocCount = directCounts.get(folder.id) ?? 0;
            const recursiveDocCount = directDocCount + children.reduce((acc, child)=>acc + child.recursiveDocCount, 0);
            result.push({
                folder,
                depth,
                path,
                directDocCount,
                recursiveDocCount,
                children
            });
        }
        return result;
    };
    return buildNodes(null, 1, "");
}
function flattenFolderTree(nodes) {
    const out = [];
    const walk = (items)=>{
        for (const item of items){
            out.push(item);
            if (item.children.length > 0) {
                walk(item.children);
            }
        }
    };
    walk(nodes);
    return out;
}
function canUploadToFolder(folderId, folders) {
    if (!folderId) {
        return {
            allowed: true,
            folderPath: "ریشه فضای کاری"
        };
    }
    const target = folders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            allowed: false,
            reason: "پوشه مقصد در این فضای کاری یافت نشد."
        };
    }
    const folderPath = getFolderPath(target.id, folders) || target.name;
    if (target.allowUploads === false) {
        return {
            allowed: false,
            folder: target,
            folderPath,
            reason: `بارگذاری یا انتقال مستقیم فایل در پوشه «${folderPath}» غیرفعال است. لطفاً یک زیرپوشه مجاز انتخاب کنید یا مجوز بارگذاری این پوشه را فعال نمایید.`
        };
    }
    return {
        allowed: true,
        folder: target,
        folderPath
    };
}
function isInvalidMoveTarget(folderId, candidateParentId, folders) {
    if (candidateParentId === null) {
        return {
            invalid: false
        };
    }
    if (candidateParentId === folderId) {
        return {
            invalid: true,
            reason: "پوشه نمی‌تواند زیرمجموعه خودش باشد."
        };
    }
    const targetExists = folders.some((f)=>f.id === candidateParentId);
    if (!targetExists) {
        return {
            invalid: true,
            reason: "پوشه والد انتخاب‌شده وجود ندارد."
        };
    }
    const descendants = new Set(getDescendantFolderIds(folderId, folders));
    if (descendants.has(candidateParentId)) {
        return {
            invalid: true,
            reason: "انتقال پوشه به داخل زیرپوشه‌های خودش باعث ایجاد حلقه می‌شود و مجاز نیست."
        };
    }
    const parentDepth = getFolderDepth(candidateParentId, folders);
    const subtreeHeight = getSubtreeMaxRelativeDepth(folderId, folders);
    if (parentDepth + 1 + subtreeHeight > MAX_FOLDER_DEPTH) {
        return {
            invalid: true,
            reason: `حداکثر عمق مجاز پوشه‌بندی (${MAX_FOLDER_DEPTH} سطح) با این انتقال نقض می‌شود.`
        };
    }
    return {
        invalid: false
    };
}
function hasDuplicateSiblingName(folders, name, parentId, excludeFolderId) {
    const norm = normalizeNameForComparison(name);
    return folders.some((f)=>f.id !== excludeFolderId && f.parentId === parentId && normalizeNameForComparison(f.name) === norm);
}
function validateAndCreateFolder(folders, input) {
    const cleanName = sanitizeText(input.name, MAX_FOLDER_NAME_LENGTH);
    if (!cleanName) {
        return {
            ok: false,
            error: "نام پوشه نمی‌تواند خالی باشد.",
            status: 400
        };
    }
    const limitCount = input.maxFolders ?? MAX_FOLDERS_PER_WORKSPACE;
    if (folders.length >= limitCount) {
        return {
            ok: false,
            error: `سقف مجاز تعداد پوشه‌ها (${limitCount} پوشه) تکمیل شده است.`,
            status: 400
        };
    }
    const parentId = typeof input.parentId === "string" && input.parentId.trim() ? input.parentId.trim() : null;
    if (parentId) {
        const parent = folders.find((f)=>f.id === parentId);
        if (!parent) {
            return {
                ok: false,
                error: "پوشه والد انتخاب‌شده یافت نشد.",
                status: 404
            };
        }
        const parentDepth = getFolderDepth(parentId, folders);
        if (parentDepth >= MAX_FOLDER_DEPTH) {
            return {
                ok: false,
                error: `حداکثر عمق مجاز برای زیرپوشه‌ها (${MAX_FOLDER_DEPTH} سطح) رسیده است.`,
                status: 400
            };
        }
    }
    if (hasDuplicateSiblingName(folders, cleanName, parentId)) {
        return {
            ok: false,
            error: "پوشه‌ای با این نام در همین سطح از قبل وجود دارد.",
            status: 409
        };
    }
    const nowIso = new Date().toISOString();
    const effectiveAllowUploads = input.policy && typeof input.policy.allowUploads === "boolean" ? input.policy.allowUploads : input.allowUploads !== false;
    const folder = normalizeFolderItem({
        id: input.id,
        name: cleanName,
        parentId,
        description: sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH),
        allowUploads: effectiveAllowUploads,
        policy: input.policy ? {
            ...input.policy,
            allowUploads: effectiveAllowUploads
        } : undefined,
        createdAt: nowIso,
        updatedAt: nowIso
    });
    return {
        ok: true,
        data: {
            folder,
            folders: [
                ...folders,
                folder
            ]
        }
    };
}
function validateAndUpdateFolder(folders, input) {
    const existing = folders.find((f)=>f.id === input.folderId);
    if (!existing) {
        return {
            ok: false,
            error: "پوشه مورد نظر یافت نشد.",
            status: 404
        };
    }
    const nextName = input.name !== undefined ? sanitizeText(input.name, MAX_FOLDER_NAME_LENGTH) : existing.name;
    if (!nextName) {
        return {
            ok: false,
            error: "نام پوشه نمی‌تواند خالی باشد.",
            status: 400
        };
    }
    const nextParentId = input.parentId !== undefined ? input.parentId : existing.parentId;
    if (nextParentId !== existing.parentId) {
        const moveCheck = isInvalidMoveTarget(existing.id, nextParentId, folders);
        if (moveCheck.invalid) {
            return {
                ok: false,
                error: moveCheck.reason ?? "مقصد انتقال پوشه معتبر نیست.",
                status: 400
            };
        }
    }
    if (hasDuplicateSiblingName(folders, nextName, nextParentId, existing.id)) {
        return {
            ok: false,
            error: "در پوشه مقصد، پوشه دیگری با همین نام وجود دارد.",
            status: 409
        };
    }
    const nextAllowUploads = input.policy && typeof input.policy.allowUploads === "boolean" ? input.policy.allowUploads : input.allowUploads !== undefined ? Boolean(input.allowUploads) : existing.allowUploads !== false;
    const nextPolicy = input.policy !== undefined ? {
        ...input.policy,
        allowUploads: nextAllowUploads
    } : existing.policy ? {
        ...existing.policy,
        allowUploads: nextAllowUploads
    } : undefined;
    const updated = {
        ...existing,
        name: nextName,
        parentId: nextParentId,
        description: input.description !== undefined ? sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH) : existing.description,
        allowUploads: nextAllowUploads,
        ...nextPolicy ? {
            policy: nextPolicy
        } : {},
        updatedAt: new Date().toISOString()
    };
    return {
        ok: true,
        data: {
            folder: updated,
            folders: folders.map((f)=>f.id === existing.id ? updated : f)
        }
    };
}
function syncChunkHeadingPathForFolderChange(headingPath, docTitle, oldFolderPath, newFolderPath) {
    if (!headingPath) return headingPath;
    const oldPrefix = oldFolderPath ? `${oldFolderPath} / ` : "";
    const newPrefix = newFolderPath ? `${newFolderPath} / ` : "";
    if (oldPrefix && headingPath.startsWith(oldPrefix)) {
        return `${newPrefix}${headingPath.slice(oldPrefix.length)}`;
    }
    // If moving from root into a folder, prepend newPrefix only when headingPath starts with docTitle
    if (!oldPrefix && newPrefix && docTitle && headingPath.startsWith(docTitle)) {
        return `${newPrefix}${headingPath}`;
    }
    // Fallback: if headingPath has an earlier "folder / docTitle..." prefix that differs from newPrefix
    if (docTitle) {
        const titleMarker = ` / ${docTitle}`;
        const idx = headingPath.indexOf(titleMarker);
        if (idx > 0) {
            const rest = headingPath.slice(idx + 3); // starts with docTitle
            return `${newPrefix}${rest}`;
        }
    }
    return headingPath;
}
function refreshDocumentFolderPaths(documents, folders, options = {}) {
    const byId = new Set(folders.map((f)=>f.id));
    const preserveMissing = options.preserveMissingFolders === true;
    return documents.map((doc)=>{
        const folderFound = Boolean(doc.folderId && byId.has(doc.folderId));
        if (!folderFound && preserveMissing && doc.folderId) {
            return doc;
        }
        const validFolderId = folderFound ? doc.folderId : null;
        const nextFolderPath = validFolderId ? getFolderPath(validFolderId, folders) || undefined : undefined;
        const folderChanged = doc.folderId !== validFolderId || doc.folderPath !== nextFolderPath;
        if (!folderChanged) {
            return doc;
        }
        // Keep chunk.headingPath synchronized with directory renames/moves without EVER touching chunk.text
        let chunksChanged = false;
        const syncedChunks = doc.chunks.map((chunk)=>{
            const nextHeading = syncChunkHeadingPathForFolderChange(chunk.headingPath, doc.title, doc.folderPath, nextFolderPath);
            if (nextHeading !== chunk.headingPath) {
                chunksChanged = true;
                return {
                    ...chunk,
                    headingPath: nextHeading
                };
            }
            return chunk;
        });
        return {
            ...doc,
            folderId: validFolderId,
            folderPath: nextFolderPath,
            chunks: chunksChanged ? syncedChunks : doc.chunks
        };
    });
}
function renameDocumentMetadata(doc, nextTitle) {
    const cleaned = nextTitle.trim();
    if (!cleaned || cleaned === doc.title) return doc;
    const oldPrefix = doc.folderPath ? `${doc.folderPath} / ${doc.title}` : doc.title;
    const newPrefix = doc.folderPath ? `${doc.folderPath} / ${cleaned}` : cleaned;
    let chunksChanged = false;
    const syncedChunks = doc.chunks.map((chunk)=>{
        if (!chunk.headingPath) return chunk;
        if (chunk.headingPath.startsWith(oldPrefix)) {
            chunksChanged = true;
            return {
                ...chunk,
                headingPath: `${newPrefix}${chunk.headingPath.slice(oldPrefix.length)}`
            };
        }
        if (chunk.headingPath.startsWith(doc.title)) {
            chunksChanged = true;
            return {
                ...chunk,
                headingPath: `${cleaned}${chunk.headingPath.slice(doc.title.length)}`
            };
        }
        return chunk;
    });
    return {
        ...doc,
        title: cleaned,
        updatedAt: "هم‌اکنون",
        chunks: chunksChanged ? syncedChunks : doc.chunks,
        extractedTables: doc.extractedTables?.map((tbl)=>({
                ...tbl,
                documentTitle: cleaned
            })),
        extractedFacts: doc.extractedFacts?.map((fact)=>({
                ...fact,
                documentTitle: cleaned
            }))
    };
}
function deleteFolderWithMode(folders, documents, scope, folderId, mode) {
    const target = folders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            ok: false,
            error: "پوشه مورد نظر برای حذف یافت نشد.",
            status: 404
        };
    }
    if (mode === "cascade") {
        const subtreeIds = new Set(getSubtreeFolderIds(folderId, folders));
        const removedDocs = documents.filter((d)=>d.folderId !== null && subtreeIds.has(d.folderId));
        const removedDocIdSet = new Set(removedDocs.map((d)=>d.id));
        const nextFolders = folders.filter((f)=>!subtreeIds.has(f.id));
        const nextDocuments = refreshDocumentFolderPaths(documents.filter((d)=>!removedDocIdSet.has(d.id)), nextFolders);
        const nextScope = {
            ...scope,
            folderIds: scope.folderIds.filter((id)=>!subtreeIds.has(id)),
            excludedFolderIds: scope.excludedFolderIds.filter((id)=>!subtreeIds.has(id)),
            documentIds: scope.documentIds.filter((id)=>!removedDocIdSet.has(id)),
            excludedDocumentIds: scope.excludedDocumentIds.filter((id)=>!removedDocIdSet.has(id))
        };
        return {
            ok: true,
            data: {
                folders: nextFolders,
                documents: nextDocuments,
                scope: nextScope,
                removedFolderIds: Array.from(subtreeIds),
                removedDocumentIds: Array.from(removedDocIdSet),
                movedSubfolderCount: 0,
                movedDocumentCount: 0
            }
        };
    }
    // Safe default: move_up (re-parent immediate child folders & documents to target.parentId)
    const fallbackParentId = target.parentId;
    let movedSubfolderCount = 0;
    let movedDocumentCount = 0;
    const remainingFolders = folders.filter((f)=>f.id !== folderId).map((f)=>{
        if (f.parentId !== folderId) return f;
        movedSubfolderCount += 1;
        // Avoid sibling name collision if parent already has a folder with the same name
        let safeName = f.name;
        if (hasDuplicateSiblingName(folders, safeName, fallbackParentId, f.id)) {
            safeName = sanitizeText(`${f.name} (منتقل‌شده)`, MAX_FOLDER_NAME_LENGTH);
        }
        return {
            ...f,
            name: safeName,
            parentId: fallbackParentId,
            updatedAt: new Date().toISOString()
        };
    });
    const nextDocsRaw = documents.map((d)=>{
        if (d.folderId !== folderId) return d;
        movedDocumentCount += 1;
        return {
            ...d,
            folderId: fallbackParentId
        };
    });
    const nextDocuments = refreshDocumentFolderPaths(nextDocsRaw, remainingFolders);
    const nextScope = {
        ...scope,
        folderIds: scope.folderIds.filter((id)=>id !== folderId),
        excludedFolderIds: scope.excludedFolderIds.filter((id)=>id !== folderId)
    };
    return {
        ok: true,
        data: {
            folders: remainingFolders,
            documents: nextDocuments,
            scope: nextScope,
            removedFolderIds: [
                folderId
            ],
            removedDocumentIds: [],
            movedSubfolderCount,
            movedDocumentCount
        }
    };
}
function planRelativePathFolders(existingFolders, baseParentId, relativePaths) {
    let workingFolders = [
        ...existingFolders
    ];
    const createdFolders = [];
    const pathToFolderId = new Map();
    const warnings = [];
    for (const rawRelPath of relativePaths){
        const cleanedSegments = rawRelPath.replace(/\\/g, "/").split("/").map((seg)=>sanitizeText(seg, MAX_FOLDER_NAME_LENGTH)).filter((seg)=>seg && seg !== "." && seg !== "..");
        // Drop the filename itself (last segment) to get directory path segments
        const dirSegments = cleanedSegments.slice(0, -1);
        let currentParentId = baseParentId;
        for (const seg of dirSegments){
            const existingSibling = workingFolders.find((f)=>f.parentId === currentParentId && normalizeNameForComparison(f.name) === normalizeNameForComparison(seg));
            if (existingSibling) {
                currentParentId = existingSibling.id;
                continue;
            }
            const created = validateAndCreateFolder(workingFolders, {
                name: seg,
                parentId: currentParentId,
                description: "ایجادشده خودکار هنگام بارگذاری پوشه محلی",
                allowUploads: true
            });
            if (!created.ok) {
                warnings.push(`${seg}: ${created.error}`);
                break;
            }
            workingFolders = created.data.folders;
            createdFolders.push(created.data.folder);
            currentParentId = created.data.folder.id;
        }
        pathToFolderId.set(rawRelPath, currentParentId);
    }
    return {
        folders: workingFolders,
        createdFolders,
        pathToFolderId,
        warnings: Array.from(new Set(warnings))
    };
}
function filterMentionableFolders(folders, documents, query) {
    const tree = flattenFolderTree(buildFolderTree(folders, documents));
    const norm = normalizeNameForComparison(query);
    const entries = tree.map((node)=>{
        const subtreeDocs = getSubtreeDocuments(node.folder.id, documents, folders);
        const readyDocCount = subtreeDocs.filter((d)=>d.status === "ready").length;
        return {
            folder: node.folder,
            path: node.path,
            depth: node.depth,
            readyDocCount,
            totalDocCount: subtreeDocs.length
        };
    });
    if (!norm) return entries.slice(0, 8);
    return entries.filter((entry)=>normalizeNameForComparison(entry.folder.name).includes(norm) || normalizeNameForComparison(entry.path).includes(norm)).slice(0, 8);
}
}),
"[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GLOBAL_LIBRARY_DEK_ID",
    ()=>GLOBAL_LIBRARY_DEK_ID,
    "LOCAL_CACHE_DEK_ID",
    ()=>LOCAL_CACHE_DEK_ID,
    "MIN_PASSPHRASE_LENGTH",
    ()=>MIN_PASSPHRASE_LENGTH,
    "MIN_PBKDF2_ITERATIONS",
    ()=>MIN_PBKDF2_ITERATIONS,
    "PBKDF2_ITERATIONS",
    ()=>PBKDF2_ITERATIONS,
    "base64ToBytes",
    ()=>base64ToBytes,
    "buildDekWrapAad",
    ()=>buildDekWrapAad,
    "buildRecordAad",
    ()=>buildRecordAad,
    "bytesToBase64",
    ()=>bytesToBase64,
    "createVaultKeyring",
    ()=>createVaultKeyring,
    "decryptJsonWithDek",
    ()=>decryptJsonWithDek,
    "deriveKekFromPassphrase",
    ()=>deriveKekFromPassphrase,
    "deriveKekFromRecoveryKey",
    ()=>deriveKekFromRecoveryKey,
    "encryptJsonWithDek",
    ()=>encryptJsonWithDek,
    "evaluatePassphraseStrength",
    ()=>evaluatePassphraseStrength,
    "generateRecoveryKey",
    ()=>generateRecoveryKey,
    "generateWorkspaceDek",
    ()=>generateWorkspaceDek,
    "isEncryptedEnvelope",
    ()=>isEncryptedEnvelope,
    "normalizeRecoveryKey",
    ()=>normalizeRecoveryKey,
    "provisionWorkspaceDek",
    ()=>provisionWorkspaceDek,
    "rotateVaultPassphrase",
    ()=>rotateVaultPassphrase,
    "rotateWorkspaceDek",
    ()=>rotateWorkspaceDek,
    "unlockVaultKeyring",
    ()=>unlockVaultKeyring,
    "unwrapWorkspaceDek",
    ()=>unwrapWorkspaceDek,
    "wrapWorkspaceDek",
    ()=>wrapWorkspaceDek
]);
const PBKDF2_ITERATIONS = 600_000;
const MIN_PBKDF2_ITERATIONS = 100_000;
const MIN_PASSPHRASE_LENGTH = 12;
const LOCAL_CACHE_DEK_ID = "__local_cache__";
const GLOBAL_LIBRARY_DEK_ID = "__global_library__";
const VAULT_VERIFIER_SENTINEL = "LENZ_ZERO_KNOWLEDGE_VAULT_OK_V1";
const encoder = new TextEncoder();
const decoder = new TextDecoder();
function getSubtle() {
    const cryptoObj = globalThis.crypto;
    if (!cryptoObj?.subtle) {
        throw new Error("Web Crypto API is unavailable in this runtime.");
    }
    return cryptoObj.subtle;
}
function randomBytes(length) {
    const buf = new ArrayBuffer(length);
    const out = new Uint8Array(buf);
    globalThis.crypto.getRandomValues(out);
    return out;
}
function toArrayBuffer(bytes) {
    const copy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(copy).set(bytes);
    return copy;
}
function bytesToBase64(bytes) {
    if (typeof Buffer !== "undefined") {
        return Buffer.from(bytes).toString("base64");
    }
    let binary = "";
    for(let i = 0; i < bytes.length; i += 1){
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
function base64ToBytes(b64) {
    if (typeof Buffer !== "undefined") {
        const raw = Buffer.from(b64, "base64");
        const copy = new ArrayBuffer(raw.byteLength);
        new Uint8Array(copy).set(raw);
        return new Uint8Array(copy);
    }
    const binary = atob(b64);
    const copy = new ArrayBuffer(binary.length);
    const out = new Uint8Array(copy);
    for(let i = 0; i < binary.length; i += 1){
        out[i] = binary.charCodeAt(i);
    }
    return out;
}
function evaluatePassphraseStrength(passphrase) {
    const issues = [];
    const trimmed = passphrase.trim();
    const len = passphrase.length;
    if (len < MIN_PASSPHRASE_LENGTH) {
        issues.push("حداقل ۱۲ کاراکتر لازم است.");
    }
    const hasLower = /[a-z]/.test(passphrase);
    const hasUpper = /[A-Z]/.test(passphrase);
    const hasDigit = /[0-9۰-۹]/.test(passphrase);
    const hasSymbol = /[^a-zA-Z0-9\u0600-\u06FF\s]/.test(passphrase);
    const hasPersian = /[\u0600-\u06FF]/.test(passphrase);
    const classes = [
        hasLower,
        hasUpper,
        hasDigit,
        hasSymbol,
        hasPersian
    ].filter(Boolean).length;
    if (classes < 2) {
        issues.push("ترکیبی از حروف، اعداد یا نشانه‌ها استفاده کنید.");
    }
    const lower = trimmed.toLowerCase();
    if (lower === "password1234" || lower === "123456789012" || /^(.)\1{7,}$/.test(passphrase)) {
        issues.push("عبارت عبور انتخابی بسیار قابل حدس است.");
    }
    let score = 0;
    if (len >= 8) score = 1;
    if (len >= MIN_PASSPHRASE_LENGTH && classes >= 2) score = 2;
    if (len >= 14 && classes >= 3) score = 3;
    if (len >= 18 && classes >= 3 && issues.length === 0) score = 4;
    const valid = issues.length === 0 && len >= MIN_PASSPHRASE_LENGTH && classes >= 2;
    const labels = {
        0: "بسیار ضعیف",
        1: "ضعیف",
        2: "مناسب",
        3: "قوی",
        4: "بسیار قوی"
    };
    return {
        score,
        valid,
        label: labels[score],
        issues
    };
}
// Unambiguous Crockford-like alphabet (no 0/O/I/1/L confusion when printed)
const RECOVERY_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function generateRecoveryKey() {
    const targetLen = 48;
    const alphabetLen = RECOVERY_ALPHABET.length;
    const maxUnbiasedByte = Math.floor(256 / alphabetLen) * alphabetLen;
    let chars = "";
    while(chars.length < targetLen){
        const batch = randomBytes(64);
        for(let i = 0; i < batch.length && chars.length < targetLen; i += 1){
            if (batch[i] < maxUnbiasedByte) {
                chars += RECOVERY_ALPHABET[batch[i] % alphabetLen];
            }
        }
    }
    const groups = [];
    for(let i = 0; i < chars.length; i += 6){
        groups.push(chars.slice(i, i + 6));
    }
    return groups.join("-");
}
function normalizeRecoveryKey(raw) {
    return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}
async function deriveKekFromPassphrase(passphrase, salt, iterations = PBKDF2_ITERATIONS) {
    if (iterations < MIN_PBKDF2_ITERATIONS) {
        throw new Error("PBKDF2 iteration count is below the minimum security floor.");
    }
    const subtle = getSubtle();
    const baseKey = await subtle.importKey("raw", encoder.encode(passphrase), {
        name: "PBKDF2"
    }, false, [
        "deriveKey"
    ]);
    return subtle.deriveKey({
        name: "PBKDF2",
        salt: toArrayBuffer(salt),
        iterations,
        hash: "SHA-256"
    }, baseKey, {
        name: "AES-GCM",
        length: 256
    }, false, [
        "wrapKey",
        "unwrapKey",
        "encrypt",
        "decrypt"
    ]);
}
async function deriveKekFromRecoveryKey(recoveryKey, recoverySalt) {
    const normalized = normalizeRecoveryKey(recoveryKey);
    if (normalized.length < 24) {
        throw new Error("کلید بازیابی واردشده کامل نیست.");
    }
    const subtle = getSubtle();
    const baseKey = await subtle.importKey("raw", encoder.encode(normalized), {
        name: "HKDF"
    }, false, [
        "deriveKey"
    ]);
    return subtle.deriveKey({
        name: "HKDF",
        hash: "SHA-256",
        salt: toArrayBuffer(recoverySalt),
        info: encoder.encode("lenz-vault-recovery-kek-v1")
    }, baseKey, {
        name: "AES-GCM",
        length: 256
    }, false, [
        "wrapKey",
        "unwrapKey",
        "encrypt",
        "decrypt"
    ]);
}
async function generateWorkspaceDek() {
    return getSubtle().generateKey({
        name: "AES-GCM",
        length: 256
    }, true, [
        "encrypt",
        "decrypt"
    ]);
}
async function wrapWorkspaceDek(dek, kek, recoveryKek, aad, keyVersion) {
    const subtle = getSubtle();
    const iv = randomBytes(12);
    const recoveryIv = randomBytes(12);
    const aadBytes = encoder.encode(aad);
    const [wrappedBuf, recoveryWrappedBuf] = await Promise.all([
        subtle.wrapKey("raw", dek, kek, {
            name: "AES-GCM",
            iv,
            additionalData: aadBytes
        }),
        subtle.wrapKey("raw", dek, recoveryKek, {
            name: "AES-GCM",
            iv: recoveryIv,
            additionalData: aadBytes
        })
    ]);
    return {
        iv: bytesToBase64(iv),
        wrappedKey: bytesToBase64(new Uint8Array(wrappedBuf)),
        recoveryIv: bytesToBase64(recoveryIv),
        recoveryWrappedKey: bytesToBase64(new Uint8Array(recoveryWrappedBuf)),
        keyVersion
    };
}
async function unwrapWorkspaceDek(wrapped, unwrappingKey, mode, aad) {
    const subtle = getSubtle();
    const iv = base64ToBytes(mode === "passphrase" ? wrapped.iv : wrapped.recoveryIv);
    const keyBytes = base64ToBytes(mode === "passphrase" ? wrapped.wrappedKey : wrapped.recoveryWrappedKey);
    if (iv.byteLength !== 12 || keyBytes.byteLength < 32) {
        throw new Error("پارامترهای بسته کلید فضای کاری نامعتبر است.");
    }
    return subtle.unwrapKey("raw", keyBytes, unwrappingKey, {
        name: "AES-GCM",
        iv,
        additionalData: encoder.encode(aad)
    }, {
        name: "AES-GCM",
        length: 256
    }, true, [
        "encrypt",
        "decrypt"
    ]);
}
async function encryptJsonWithDek(dek, data, aad, keyVersion) {
    const subtle = getSubtle();
    const iv = randomBytes(12);
    const plaintext = encoder.encode(JSON.stringify(data));
    const ctBuf = await subtle.encrypt({
        name: "AES-GCM",
        iv,
        additionalData: encoder.encode(aad)
    }, dek, plaintext);
    return {
        v: 1,
        iv: bytesToBase64(iv),
        ct: bytesToBase64(new Uint8Array(ctBuf)),
        keyVersion
    };
}
async function decryptJsonWithDek(dek, envelope, aad) {
    if (!envelope || envelope.v !== 1 || !envelope.iv || !envelope.ct) {
        throw new Error("ساختار بسته رمزنگاری‌شده نامعتبر است.");
    }
    const subtle = getSubtle();
    const iv = base64ToBytes(envelope.iv);
    const ct = base64ToBytes(envelope.ct);
    if (iv.byteLength !== 12 || ct.byteLength < 16) {
        throw new Error("بردار اولیه یا رمزینه بسته رمزنگاری‌شده نامعتبر است.");
    }
    const plainBuf = await subtle.decrypt({
        name: "AES-GCM",
        iv,
        additionalData: encoder.encode(aad)
    }, dek, ct);
    return JSON.parse(decoder.decode(plainBuf));
}
function isEncryptedEnvelope(value) {
    if (!value || typeof value !== "object") return false;
    const v = value;
    return v.v === 1 && typeof v.iv === "string" && v.iv.length >= 12 && typeof v.ct === "string" && v.ct.length >= 16 && typeof v.keyVersion === "number";
}
function buildRecordAad(uid, workspaceId, collection, docId) {
    return `lenz:v1:${uid}:${workspaceId}:${collection}:${docId}`;
}
function buildDekWrapAad(uid, workspaceId) {
    return `lenz:dek:v1:${uid}:${workspaceId}`;
}
async function createVaultKeyring(params) {
    const iterations = params.iterations ?? PBKDF2_ITERATIONS;
    const salt = randomBytes(16);
    const recoverySalt = randomBytes(16);
    const recoveryKey = generateRecoveryKey();
    const [kek, recoveryKek] = await Promise.all([
        deriveKekFromPassphrase(params.passphrase, salt, iterations),
        deriveKekFromRecoveryKey(recoveryKey, recoverySalt)
    ]);
    const verifierAad = `lenz:verifier:v1:${params.uid}`;
    const recoveryCopyAad = `lenz:recovery-copy:v1:${params.uid}`;
    const [verifier, recoveryVerifier, wrappedRecoveryKey] = await Promise.all([
        encryptJsonWithDek(kek, {
            sentinel: VAULT_VERIFIER_SENTINEL
        }, verifierAad, 1),
        encryptJsonWithDek(recoveryKek, {
            sentinel: VAULT_VERIFIER_SENTINEL
        }, verifierAad, 1),
        encryptJsonWithDek(kek, {
            recoveryKey
        }, recoveryCopyAad, 1)
    ]);
    const uniqueIds = Array.from(new Set([
        LOCAL_CACHE_DEK_ID,
        GLOBAL_LIBRARY_DEK_ID,
        ...params.workspaceIds
    ]));
    const workspaceDeks = new Map();
    const wrappedWorkspaceDeks = {};
    for (const wsId of uniqueIds){
        const dek = await generateWorkspaceDek();
        workspaceDeks.set(wsId, dek);
        wrappedWorkspaceDeks[wsId] = await wrapWorkspaceDek(dek, kek, recoveryKek, buildDekWrapAad(params.uid, wsId), 1);
    }
    const keyring = {
        kdf: "PBKDF2-SHA256",
        iterations,
        salt: bytesToBase64(salt),
        recoverySalt: bytesToBase64(recoverySalt),
        keyVersion: 1,
        verifier,
        recoveryVerifier,
        wrappedRecoveryKey,
        wrappedWorkspaceDeks,
        idleTimeoutMinutes: params.idleTimeoutMinutes ?? 15
    };
    return {
        keyring,
        recoveryKey,
        kek,
        recoveryKek,
        workspaceDeks
    };
}
async function unlockVaultKeyring(params) {
    const unwrappingKey = params.mode === "passphrase" ? await deriveKekFromPassphrase(params.secret, base64ToBytes(params.keyring.salt), params.keyring.iterations) : await deriveKekFromRecoveryKey(params.secret, base64ToBytes(params.keyring.recoverySalt));
    const verifierAad = `lenz:verifier:v1:${params.uid}`;
    const targetVerifier = params.mode === "passphrase" ? params.keyring.verifier : params.keyring.recoveryVerifier;
    let verified;
    try {
        verified = await decryptJsonWithDek(unwrappingKey, targetVerifier, verifierAad);
    } catch  {
        throw new Error(params.mode === "passphrase" ? "عبارت عبور گاوصندوق نادرست است." : "کلید بازیابی نامعتبر است.");
    }
    if (verified.sentinel !== VAULT_VERIFIER_SENTINEL) {
        throw new Error("تأیید هویت کلید گاوصندوق ناموفق بود.");
    }
    const workspaceDeks = new Map();
    for (const [wsId, wrapped] of Object.entries(params.keyring.wrappedWorkspaceDeks)){
        const dek = await unwrapWorkspaceDek(wrapped, unwrappingKey, params.mode, buildDekWrapAad(params.uid, wsId));
        workspaceDeks.set(wsId, dek);
    }
    let recoveryKey = null;
    let recoveryKek = params.mode === "recovery" ? unwrappingKey : null;
    const kek = params.mode === "passphrase" ? unwrappingKey : null;
    if (params.mode === "passphrase" && params.keyring.wrappedRecoveryKey) {
        try {
            const recovered = await decryptJsonWithDek(unwrappingKey, params.keyring.wrappedRecoveryKey, `lenz:recovery-copy:v1:${params.uid}`);
            if (recovered.recoveryKey) {
                recoveryKey = recovered.recoveryKey;
                recoveryKek = await deriveKekFromRecoveryKey(recovered.recoveryKey, base64ToBytes(params.keyring.recoverySalt));
            }
        } catch  {
        // Non-fatal for legacy keyrings without wrappedRecoveryKey
        }
    } else if (params.mode === "recovery") {
        recoveryKey = params.secret.trim().toUpperCase();
    }
    return {
        unwrappingKey,
        kek,
        recoveryKek,
        recoveryKey,
        workspaceDeks
    };
}
async function rotateVaultPassphrase(params) {
    const nextVersion = params.keyring.keyVersion + 1;
    const iterations = params.iterations ?? PBKDF2_ITERATIONS;
    const salt = randomBytes(16);
    const recoverySalt = randomBytes(16);
    const newRecoveryKey = generateRecoveryKey();
    const [kek, recoveryKek] = await Promise.all([
        deriveKekFromPassphrase(params.newPassphrase, salt, iterations),
        deriveKekFromRecoveryKey(newRecoveryKey, recoverySalt)
    ]);
    const verifierAad = `lenz:verifier:v1:${params.uid}`;
    const recoveryCopyAad = `lenz:recovery-copy:v1:${params.uid}`;
    const [verifier, recoveryVerifier, wrappedRecoveryKey] = await Promise.all([
        encryptJsonWithDek(kek, {
            sentinel: VAULT_VERIFIER_SENTINEL
        }, verifierAad, nextVersion),
        encryptJsonWithDek(recoveryKek, {
            sentinel: VAULT_VERIFIER_SENTINEL
        }, verifierAad, nextVersion),
        encryptJsonWithDek(kek, {
            recoveryKey: newRecoveryKey
        }, recoveryCopyAad, nextVersion)
    ]);
    const wrappedWorkspaceDeks = {};
    for (const [wsId, dek] of params.workspaceDeks.entries()){
        const existingVersion = params.keyring.wrappedWorkspaceDeks[wsId]?.keyVersion ?? 1;
        wrappedWorkspaceDeks[wsId] = await wrapWorkspaceDek(dek, kek, recoveryKek, buildDekWrapAad(params.uid, wsId), existingVersion);
    }
    return {
        keyring: {
            ...params.keyring,
            kdf: "PBKDF2-SHA256",
            iterations,
            salt: bytesToBase64(salt),
            recoverySalt: bytesToBase64(recoverySalt),
            keyVersion: nextVersion,
            verifier,
            recoveryVerifier,
            wrappedRecoveryKey,
            wrappedWorkspaceDeks
        },
        newRecoveryKey,
        kek,
        recoveryKek
    };
}
async function rotateWorkspaceDek(params) {
    const currentDekVersion = params.keyring.wrappedWorkspaceDeks[params.workspaceId]?.keyVersion ?? 1;
    const newDekVersion = currentDekVersion + 1;
    const newDek = await generateWorkspaceDek();
    const wrapped = await wrapWorkspaceDek(newDek, params.kek, params.recoveryKek, buildDekWrapAad(params.uid, params.workspaceId), newDekVersion);
    return {
        newDek,
        newDekVersion,
        keyring: {
            ...params.keyring,
            wrappedWorkspaceDeks: {
                ...params.keyring.wrappedWorkspaceDeks,
                [params.workspaceId]: wrapped
            }
        }
    };
}
async function provisionWorkspaceDek(params) {
    const dek = await generateWorkspaceDek();
    const wrapped = await wrapWorkspaceDek(dek, params.kek, params.recoveryKek, buildDekWrapAad(params.uid, params.workspaceId), 1);
    return {
        dek,
        keyring: {
            ...params.keyring,
            wrappedWorkspaceDeks: {
                ...params.keyring.wrappedWorkspaceDeks,
                [params.workspaceId]: wrapped
            }
        }
    };
}
}),
"[project]/lib/firebase/workspace-repository.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "clearKnownFirestoreDocPaths",
    ()=>clearKnownFirestoreDocPaths,
    "deleteDocumentFromFirestore",
    ()=>deleteDocumentFromFirestore,
    "deleteWorkspaceFromFirestore",
    ()=>deleteWorkspaceFromFirestore,
    "loadUserWorkspacesFromFirestore",
    ()=>loadUserWorkspacesFromFirestore,
    "sanitizeFirestoreId",
    ()=>sanitizeFirestoreId,
    "syncWorkspaceToFirestore",
    ()=>syncWorkspaceToFirestore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/firestore-errors.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
const TABLE_SHARD_SIZE = 500;
const MAX_TABLE_SHARDS = 20;
const ENCRYPTED_PLACEHOLDER = "[رمزنگاری‌شده]";
// Tracks document paths known to already exist in Firestore so updates omit `createdAt`
// and preserve `existing().createdAt` as enforced by firestore.rules.
const knownFirestoreDocPaths = new Set();
function clearKnownFirestoreDocPaths() {
    knownFirestoreDocPaths.clear();
}
function sanitizeFirestoreId(raw, fallbackPrefix) {
    const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 110);
    return cleaned || `${fallbackPrefix}_${Date.now()}`;
}
/** Recursively strips undefined keys so Firestore never rejects optional nested fields. */ function deepStripUndefined(value) {
    if (Array.isArray(value)) {
        return value.filter((item)=>item !== undefined).map((item)=>deepStripUndefined(item));
    }
    if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
        const out = {};
        for (const [k, v] of Object.entries(value)){
            if (v !== undefined) {
                out[k] = deepStripUndefined(v);
            }
        }
        return out;
    }
    return value;
}
async function tryDecryptEnvelope(dek, rawEnvelope, aad) {
    if (!dek || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(rawEnvelope)) return null;
    try {
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["decryptJsonWithDek"])(dek, rawEnvelope, aad);
    } catch  {
        return null;
    }
}
async function loadUserWorkspacesFromFirestore(uid, vaultContext) {
    const wsPath = `users/${uid}/workspaces`;
    let wsDocs;
    try {
        const wsQuery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], wsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(20));
        wsDocs = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])(wsQuery);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, wsPath);
    }
    if (wsDocs.empty) {
        return {
            workspaces: []
        };
    }
    let latestRagConfig;
    const workspaces = [];
    for (const wsSnap of wsDocs.docs){
        const wsData = wsSnap.data();
        const wsId = wsSnap.id;
        const dek = vaultContext?.workspaceDeks.get(wsId);
        knownFirestoreDocPaths.add(`${wsPath}/${wsId}`);
        if (wsData.ragConfig && !latestRagConfig) {
            latestRagConfig = wsData.ragConfig;
        }
        const decryptedWs = await tryDecryptEnvelope(dek, wsData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "workspaces", wsId));
        const docsPath = `${wsPath}/${wsId}/documents`;
        const sectionsPath = `${wsPath}/${wsId}/sections`;
        const chunksPath = `${wsPath}/${wsId}/chunks`;
        const tablesPath = `${wsPath}/${wsId}/tables`;
        const factsPath = `${wsPath}/${wsId}/facts`;
        const threadsPath = `${wsPath}/${wsId}/threads`;
        try {
            const [docsSnap, sectionsSnap, chunksSnap, tablesSnap, factsSnap, threadsSnap] = await Promise.all([
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(150))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], sectionsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(600))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], chunksPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(1000))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], tablesPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(250))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], factsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(1500))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], threadsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(50)))
            ]);
            const sectionsByDoc = new Map();
            for (const d of sectionsSnap.docs){
                knownFirestoreDocPaths.add(`${sectionsPath}/${d.id}`);
                const data = d.data();
                const sectionId = String(data.id ?? d.id);
                const docId = String(data.documentId ?? "");
                const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "sections", sectionId));
                const arr = sectionsByDoc.get(docId) ?? [];
                arr.push({
                    id: sectionId,
                    documentId: docId,
                    title: String(dec?.title ?? data.title ?? "بخش"),
                    headingPath: String(dec?.headingPath ?? data.headingPath ?? ""),
                    text: String(dec?.text ?? data.text ?? ""),
                    position: typeof data.position === "number" ? data.position : 0,
                    pageStart: typeof data.pageStart === "number" ? data.pageStart : undefined,
                    pageEnd: typeof data.pageEnd === "number" ? data.pageEnd : undefined,
                    startLine: typeof data.startLine === "number" ? data.startLine : 1,
                    endLine: typeof data.endLine === "number" ? data.endLine : 1,
                    childChunkIds: Array.isArray(data.childChunkIds) ? data.childChunkIds : [],
                    tokenEstimate: typeof data.tokenEstimate === "number" ? data.tokenEstimate : 0,
                    isTableSection: typeof data.isTableSection === "boolean" ? data.isTableSection : undefined,
                    domains: Array.isArray(dec?.domains) ? dec.domains : Array.isArray(data.domains) ? data.domains : [
                        "general"
                    ],
                    sectionSummary: typeof (dec?.sectionSummary ?? data.sectionSummary) === "string" ? String(dec?.sectionSummary ?? data.sectionSummary) : "",
                    entities: Array.isArray(dec?.entities) ? dec.entities : Array.isArray(data.entities) ? data.entities : undefined,
                    temporalSpans: Array.isArray(dec?.temporalSpans) ? dec.temporalSpans : Array.isArray(data.temporalSpans) ? data.temporalSpans : undefined,
                    definedTerms: Array.isArray(dec?.definedTerms) ? dec.definedTerms : Array.isArray(data.definedTerms) ? data.definedTerms : undefined,
                    keyClaimsOrEvents: Array.isArray(dec?.keyClaimsOrEvents) ? dec.keyClaimsOrEvents : Array.isArray(data.keyClaimsOrEvents) ? data.keyClaimsOrEvents : undefined,
                    crossReferences: Array.isArray(dec?.crossReferences) ? dec.crossReferences : Array.isArray(data.crossReferences) ? data.crossReferences : undefined,
                    adaptiveAttributes: Array.isArray(dec?.adaptiveAttributes) ? dec.adaptiveAttributes : Array.isArray(data.adaptiveAttributes) ? data.adaptiveAttributes : undefined,
                    sensitivityFlags: Array.isArray(dec?.sensitivityFlags) ? dec.sensitivityFlags : Array.isArray(data.sensitivityFlags) ? data.sensitivityFlags : undefined,
                    extractionSource: data.extractionSource === "llm" ? "llm" : "deterministic_fallback",
                    extractionError: typeof (dec?.extractionError ?? data.extractionError) === "string" ? dec?.extractionError ?? data.extractionError : undefined
                });
                sectionsByDoc.set(docId, arr);
            }
            const chunksByDoc = new Map();
            for (const d of chunksSnap.docs){
                knownFirestoreDocPaths.add(`${chunksPath}/${d.id}`);
                const data = d.data();
                const chunkId = String(data.id ?? d.id);
                const docId = String(data.documentId ?? "");
                const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "chunks", chunkId));
                const arr = chunksByDoc.get(docId) ?? [];
                arr.push({
                    id: chunkId,
                    section: String(dec?.section ?? data.section ?? ""),
                    pageLabel: String(dec?.pageLabel ?? data.pageLabel ?? ""),
                    text: String(dec?.text ?? data.text ?? ""),
                    position: typeof data.position === "number" ? data.position : undefined,
                    startLine: typeof data.startLine === "number" ? data.startLine : undefined,
                    endLine: typeof data.endLine === "number" ? data.endLine : undefined,
                    pageStart: typeof data.pageStart === "number" ? data.pageStart : undefined,
                    pageEnd: typeof data.pageEnd === "number" ? data.pageEnd : undefined,
                    parentSectionId: typeof data.parentSectionId === "string" ? data.parentSectionId : undefined,
                    headingPath: typeof (dec?.headingPath ?? data.headingPath) === "string" ? dec?.headingPath ?? data.headingPath : undefined,
                    llmContext: typeof (dec?.llmContext ?? data.llmContext) === "string" ? dec?.llmContext ?? data.llmContext : undefined,
                    embeddingIndexId: typeof data.embeddingIndexId === "string" ? data.embeddingIndexId : undefined,
                    embedding: Array.isArray(dec?.embedding) ? dec.embedding : Array.isArray(data.embedding) ? data.embedding : undefined,
                    isTable: typeof data.isTable === "boolean" ? data.isTable : undefined,
                    crossReferences: Array.isArray(dec?.crossReferences) ? dec.crossReferences : Array.isArray(data.crossReferences) ? data.crossReferences : undefined,
                    inheritedDomains: Array.isArray(dec?.inheritedDomains) ? dec.inheritedDomains : Array.isArray(data.inheritedDomains) ? data.inheritedDomains : undefined,
                    inheritedEntities: Array.isArray(dec?.inheritedEntities) ? dec.inheritedEntities : Array.isArray(data.inheritedEntities) ? data.inheritedEntities : undefined,
                    boundDefinitions: Array.isArray(dec?.boundDefinitions) ? dec.boundDefinitions : Array.isArray(data.boundDefinitions) ? data.boundDefinitions : undefined
                });
                chunksByDoc.set(docId, arr);
            }
            // Reassemble sharded tables cleanly sorted by shardIndex
            const shardsByParent = new Map();
            for (const d of tablesSnap.docs){
                knownFirestoreDocPaths.add(`${tablesPath}/${d.id}`);
                const data = d.data();
                const shardId = String(data.id ?? d.id);
                const docId = String(data.documentId ?? "");
                const parentTableId = typeof data.parentTableId === "string" && data.parentTableId ? data.parentTableId : shardId;
                const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "tables", shardId));
                const key = `${docId}::${parentTableId}`;
                const list = shardsByParent.get(key) ?? [];
                list.push({
                    id: shardId,
                    parentTableId,
                    shardIndex: typeof data.shardIndex === "number" ? data.shardIndex : 0,
                    documentId: docId,
                    documentTitle: String(dec?.documentTitle ?? data.documentTitle ?? ""),
                    sheetName: typeof (dec?.sheetName ?? data.sheetName) === "string" ? dec?.sheetName ?? data.sheetName : undefined,
                    headers: Array.isArray(dec?.headers) ? dec.headers : Array.isArray(data.headers) ? data.headers : [],
                    rows: Array.isArray(dec?.rows) ? dec.rows : Array.isArray(data.rows) ? data.rows : [],
                    rowCount: typeof data.rowCount === "number" ? data.rowCount : 0,
                    truncatedRows: typeof data.truncatedRows === "number" ? data.truncatedRows : undefined,
                    currencyUnit: typeof (dec?.currencyUnit ?? data.currencyUnit) === "string" ? dec?.currencyUnit ?? data.currencyUnit : undefined,
                    jalaliDate: typeof (dec?.jalaliDate ?? data.jalaliDate) === "string" ? dec?.jalaliDate ?? data.jalaliDate : undefined,
                    isoDate: typeof (dec?.isoDate ?? data.isoDate) === "string" ? dec?.isoDate ?? data.isoDate : undefined,
                    parentSectionId: typeof data.parentSectionId === "string" ? data.parentSectionId : undefined,
                    tablePurpose: typeof (dec?.tablePurpose ?? data.tablePurpose) === "string" ? dec?.tablePurpose ?? data.tablePurpose : undefined,
                    columnSemantics: Array.isArray(dec?.columnSemantics) ? dec.columnSemantics : Array.isArray(data.columnSemantics) ? data.columnSemantics : undefined,
                    footnotes: Array.isArray(dec?.footnotes) ? dec.footnotes : Array.isArray(data.footnotes) ? data.footnotes : undefined,
                    keyTakeaways: Array.isArray(dec?.keyTakeaways) ? dec.keyTakeaways : Array.isArray(data.keyTakeaways) ? data.keyTakeaways : undefined,
                    extractionSource: data.extractionSource === "llm" || data.extractionSource === "deterministic_fallback" ? data.extractionSource : undefined
                });
                shardsByParent.set(key, list);
            }
            const tablesByDoc = new Map();
            for (const shards of shardsByParent.values()){
                shards.sort((a, b)=>a.shardIndex - b.shardIndex);
                const first = shards[0];
                const mergedRows = shards.flatMap((s)=>s.rows);
                const arr = tablesByDoc.get(first.documentId) ?? [];
                arr.push({
                    id: first.parentTableId,
                    documentId: first.documentId,
                    documentTitle: first.documentTitle,
                    sheetName: first.sheetName,
                    headers: first.headers,
                    rows: mergedRows,
                    rowCount: Math.max(first.rowCount, mergedRows.length),
                    truncatedRows: first.truncatedRows,
                    currencyUnit: first.currencyUnit,
                    jalaliDate: first.jalaliDate,
                    isoDate: first.isoDate,
                    parentSectionId: first.parentSectionId,
                    tablePurpose: first.tablePurpose,
                    columnSemantics: first.columnSemantics,
                    footnotes: first.footnotes,
                    keyTakeaways: first.keyTakeaways,
                    extractionSource: first.extractionSource
                });
                tablesByDoc.set(first.documentId, arr);
            }
            const factsByDoc = new Map();
            for (const d of factsSnap.docs){
                knownFirestoreDocPaths.add(`${factsPath}/${d.id}`);
                const data = d.data();
                const factId = String(data.id ?? d.id);
                const docId = String(data.documentId ?? "");
                const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "facts", factId));
                const arr = factsByDoc.get(docId) ?? [];
                arr.push({
                    id: factId,
                    documentId: docId,
                    documentTitle: String(dec?.documentTitle ?? data.documentTitle ?? ""),
                    chunkId: typeof data.chunkId === "string" ? data.chunkId : undefined,
                    metric: String(dec?.metric ?? data.metric ?? ""),
                    entity: typeof (dec?.entity ?? data.entity) === "string" ? dec?.entity ?? data.entity : undefined,
                    numericValue: Number(dec?.numericValue ?? data.numericValue ?? 0),
                    rawValueText: String(dec?.rawValueText ?? data.rawValueText ?? ""),
                    unit: typeof (dec?.unit ?? data.unit) === "string" ? dec?.unit ?? data.unit : undefined,
                    currency: typeof (dec?.currency ?? data.currency) === "string" ? dec?.currency ?? data.currency : undefined,
                    jalaliDate: typeof (dec?.jalaliDate ?? data.jalaliDate) === "string" ? dec?.jalaliDate ?? data.jalaliDate : undefined,
                    isoDate: typeof (dec?.isoDate ?? data.isoDate) === "string" ? dec?.isoDate ?? data.isoDate : undefined,
                    fiscalPeriod: typeof (dec?.fiscalPeriod ?? data.fiscalPeriod) === "string" ? dec?.fiscalPeriod ?? data.fiscalPeriod : undefined,
                    confidence: typeof data.confidence === "number" ? data.confidence : undefined
                });
                factsByDoc.set(docId, arr);
            }
            const documents = [];
            for (const d of docsSnap.docs){
                knownFirestoreDocPaths.add(`${docsPath}/${d.id}`);
                const data = d.data();
                const id = String(data.id ?? d.id);
                const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "documents", id));
                const docChunks = (chunksByDoc.get(id) ?? []).sort((a, b)=>(a.position ?? 0) - (b.position ?? 0));
                const docSections = (sectionsByDoc.get(id) ?? []).sort((a, b)=>a.position - b.position);
                documents.push({
                    id,
                    title: String(dec?.title ?? data.title ?? "سند بدون عنوان"),
                    format: data.format,
                    folderId: typeof data.folderId === "string" ? data.folderId : null,
                    folderPath: typeof (dec?.folderPath ?? data.folderPath) === "string" ? dec?.folderPath ?? data.folderPath : undefined,
                    status: data.status ?? "ready",
                    sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : 0,
                    updatedAt: dek && data.encryptedPayload ? "رمزنگاری‌شده (E2E)" : "ذخیره‌شده در پایگاه داده",
                    summary: String(dec?.summary ?? data.summary ?? ""),
                    parseStrategy: data.parseStrategy,
                    chunkingPolicyVersion: data.chunkingPolicyVersion,
                    embeddingIndexId: data.embeddingIndexId,
                    bidiWarning: data.bidiWarning,
                    triageScore: data.triageScore,
                    jalaliDate: dec?.jalaliDate ?? data.jalaliDate,
                    isoDate: dec?.isoDate ?? data.isoDate,
                    fiscalPeriod: dec?.fiscalPeriod ?? data.fiscalPeriod,
                    documentCategory: dec?.documentCategory ?? data.documentCategory,
                    supersedesDocId: data.supersedesDocId,
                    domains: Array.isArray(dec?.domains) ? dec.domains : Array.isArray(data.domains) ? data.domains : undefined,
                    timelineSummary: dec?.timelineSummary ?? data.timelineSummary,
                    sectionCount: typeof data.sectionCount === "number" ? data.sectionCount : docSections.length > 0 ? docSections.length : undefined,
                    entityCount: typeof data.entityCount === "number" ? data.entityCount : undefined,
                    glossaryCount: typeof data.glossaryCount === "number" ? data.glossaryCount : undefined,
                    sensitivitySummary: Array.isArray(dec?.sensitivitySummary) ? dec.sensitivitySummary : Array.isArray(data.sensitivitySummary) ? data.sensitivitySummary : undefined,
                    extractionStatus: data.extractionStatus,
                    sections: docSections.length > 0 ? docSections : undefined,
                    extractedTables: tablesByDoc.get(id),
                    extractedFacts: factsByDoc.get(id),
                    chunks: docChunks
                });
            }
            const threads = [];
            for (const d of threadsSnap.docs){
                knownFirestoreDocPaths.add(`${threadsPath}/${d.id}`);
                const data = d.data();
                const threadId = String(data.id ?? d.id);
                const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "threads", threadId));
                const rawIncludeGlobal = typeof dec?.includeGlobalLibrary === "boolean" ? dec.includeGlobalLibrary : typeof data.includeGlobalLibrary === "boolean" ? data.includeGlobalLibrary : undefined;
                threads.push({
                    id: threadId,
                    title: String(dec?.title ?? data.title ?? "گفت‌وگوی پژوهشی"),
                    updatedAt: dek && data.encryptedPayload ? "رمزنگاری‌شده" : "ذخیره‌شده",
                    mode: data.mode === "agentic" ? "agentic" : "grounded",
                    includeGlobalLibrary: rawIncludeGlobal,
                    messages: Array.isArray(dec?.messages) ? dec.messages : Array.isArray(data.messages) ? data.messages : []
                });
            }
            const loadedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decryptedWs?.folders) ? decryptedWs.folders : Array.isArray(wsData.folders) ? wsData.folders : []);
            const syncedDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(documents, loadedFolders);
            workspaces.push({
                id: wsId,
                name: String(decryptedWs?.name ?? wsData.name ?? "فضای کاری"),
                description: String(decryptedWs?.description ?? wsData.description ?? ""),
                updatedAt: dek && wsData.encryptedPayload ? "همگام‌سازی رمزنگاری‌شده" : "همگام‌سازی‌شده",
                folders: loadedFolders,
                documents: syncedDocs,
                scope: decryptedWs?.scope ?? wsData.scope ?? {
                    all: true,
                    folderIds: [],
                    excludedFolderIds: [],
                    documentIds: [],
                    excludedDocumentIds: []
                },
                globalLibraryPolicy: decryptedWs?.globalLibraryPolicy ?? wsData.globalLibraryPolicy ?? {
                    enabled: true,
                    scope: {
                        all: true,
                        folderIds: [],
                        excludedFolderIds: [],
                        documentIds: [],
                        excludedDocumentIds: []
                    }
                },
                threads: threads.length > 0 ? threads : [
                    {
                        id: `thread-${wsId}`,
                        title: "پژوهش تازه",
                        updatedAt: "هم‌اکنون",
                        mode: "grounded",
                        messages: []
                    }
                ],
                artifacts: [],
                redlines: [],
                questionnaireRows: []
            });
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, docsPath);
        }
    }
    return {
        workspaces,
        ragConfig: latestRagConfig
    };
}
async function syncWorkspaceToFirestore(workspace, ragConfig, vaultContext) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const wsId = sanitizeFirestoreId(workspace.id, "ws");
    const wsDocPath = `users/${uid}/workspaces/${wsId}`;
    const wsRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId);
    const dek = vaultContext?.workspaceDeks.get(wsId) ?? vaultContext?.workspaceDeks.get(workspace.id);
    const keyVersion = vaultContext?.keyVersion ?? 1;
    // Verify whether workspace doc already exists if not yet cached, so `createdAt` stays immutable
    if (!knownFirestoreDocPaths.has(wsDocPath)) {
        try {
            const existingSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(wsRef);
            if (existingSnap.exists()) {
                knownFirestoreDocPaths.add(wsDocPath);
            }
        } catch  {
        // Proceed with create path
        }
    }
    const wsExists = knownFirestoreDocPaths.has(wsDocPath);
    const wsUpdatePayload = dek ? deepStripUndefined({
        name: ENCRYPTED_PLACEHOLDER,
        description: "",
        folders: [],
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        globalLibraryPolicy: {
            enabled: workspace.globalLibraryPolicy?.enabled !== false,
            scope: {
                all: true,
                folderIds: [],
                excludedFolderIds: [],
                documentIds: [],
                excludedDocumentIds: []
            }
        },
        ragConfig,
        encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
            name: (workspace.name || "فضای کاری").slice(0, 200),
            description: (workspace.description || "").slice(0, 1000),
            folders: workspace.folders.slice(0, 100),
            scope: workspace.scope,
            globalLibraryPolicy: workspace.globalLibraryPolicy
        }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "workspaces", wsId), keyVersion),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    }) : deepStripUndefined({
        name: (workspace.name || "فضای کاری").slice(0, 200),
        description: (workspace.description || "").slice(0, 1000),
        folders: workspace.folders.slice(0, 100),
        scope: workspace.scope,
        globalLibraryPolicy: workspace.globalLibraryPolicy,
        ragConfig,
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    try {
        if (wsExists) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(wsRef, wsUpdatePayload, {
                merge: true
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(wsRef, {
                id: wsId,
                ownerId: uid,
                ...wsUpdatePayload,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
            knownFirestoreDocPaths.add(wsDocPath);
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, wsDocPath);
    }
    // Batch write documents, chunks, sharded tables, facts, and threads in <= 350-op chunks
    let batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
    let batchCount = 0;
    let pendingNewPaths = [];
    const flushBatch = async (pathHint)=>{
        if (batchCount === 0) return;
        try {
            await batch.commit();
            for (const p of pendingNewPaths){
                knownFirestoreDocPaths.add(p);
            }
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, pathHint);
        }
        batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
        batchCount = 0;
        pendingNewPaths = [];
    };
    const enqueueUpsert = async (ref, fullPath, immutableFields, mutableFields)=>{
        const exists = knownFirestoreDocPaths.has(fullPath);
        const cleanedMutable = deepStripUndefined({
            ...mutableFields,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        if (exists) {
            batch.set(ref, cleanedMutable, {
                merge: true
            });
        } else {
            batch.set(ref, deepStripUndefined({
                ...immutableFields,
                ...cleanedMutable,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            }));
            pendingNewPaths.push(fullPath);
        }
        batchCount += 1;
        if (batchCount >= 350) {
            await flushBatch(fullPath);
        }
    };
    for (const d of workspace.documents.slice(0, 150)){
        const docId = sanitizeFirestoreId(d.id, "doc");
        const docPath = `${wsDocPath}/documents/${docId}`;
        const docMutable = dek ? {
            title: ENCRYPTED_PLACEHOLDER,
            folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
            status: d.status,
            sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
            summary: "",
            parseStrategy: d.parseStrategy?.slice(0, 64),
            chunkingPolicyVersion: d.chunkingPolicyVersion?.slice(0, 64),
            embeddingIndexId: d.embeddingIndexId?.slice(0, 128),
            bidiWarning: d.bidiWarning,
            triageScore: d.triageScore,
            supersedesDocId: d.supersedesDocId?.slice(0, 128),
            chunkCount: d.chunks.length,
            tableCount: d.extractedTables?.length ?? 0,
            factCount: d.extractedFacts?.length ?? 0,
            sectionCount: d.sectionCount ?? d.sections?.length,
            entityCount: d.entityCount,
            glossaryCount: d.glossaryCount,
            extractionStatus: d.extractionStatus,
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                title: (d.title || "سند").slice(0, 250),
                summary: (d.summary || "").slice(0, 4000),
                folderPath: d.folderPath?.slice(0, 400),
                jalaliDate: d.jalaliDate?.slice(0, 32),
                isoDate: d.isoDate?.slice(0, 32),
                fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
                documentCategory: d.documentCategory?.slice(0, 64),
                domains: d.domains?.slice(0, 12),
                timelineSummary: d.timelineSummary,
                sensitivitySummary: d.sensitivitySummary?.slice(0, 8)
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "documents", docId), keyVersion)
        } : {
            title: (d.title || "سند").slice(0, 250),
            folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
            folderPath: d.folderPath?.slice(0, 400),
            status: d.status,
            sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
            summary: (d.summary || "").slice(0, 4000),
            parseStrategy: d.parseStrategy?.slice(0, 64),
            chunkingPolicyVersion: d.chunkingPolicyVersion?.slice(0, 64),
            embeddingIndexId: d.embeddingIndexId?.slice(0, 128),
            bidiWarning: d.bidiWarning,
            triageScore: d.triageScore,
            jalaliDate: d.jalaliDate?.slice(0, 32),
            isoDate: d.isoDate?.slice(0, 32),
            fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
            documentCategory: d.documentCategory?.slice(0, 64),
            supersedesDocId: d.supersedesDocId?.slice(0, 128),
            chunkCount: d.chunks.length,
            tableCount: d.extractedTables?.length ?? 0,
            factCount: d.extractedFacts?.length ?? 0,
            domains: d.domains?.slice(0, 12),
            timelineSummary: d.timelineSummary,
            sectionCount: d.sectionCount ?? d.sections?.length,
            entityCount: d.entityCount,
            glossaryCount: d.glossaryCount,
            sensitivitySummary: d.sensitivitySummary?.slice(0, 8),
            extractionStatus: d.extractionStatus
        };
        await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "documents", docId), docPath, {
            id: docId,
            ownerId: uid,
            workspaceId: wsId,
            format: d.format
        }, docMutable);
        // Persist unified Parent Sections with structured LLM metadata
        for (const sec of (d.sections ?? []).slice(0, 120)){
            const sectionId = sanitizeFirestoreId(sec.id, "sec");
            const sectionPath = `${wsDocPath}/sections/${sectionId}`;
            const sectionMutable = dek ? {
                title: ENCRYPTED_PLACEHOLDER,
                headingPath: ENCRYPTED_PLACEHOLDER,
                text: ENCRYPTED_PLACEHOLDER,
                position: sec.position,
                pageStart: sec.pageStart,
                pageEnd: sec.pageEnd,
                startLine: sec.startLine,
                endLine: sec.endLine,
                tokenEstimate: sec.tokenEstimate,
                isTableSection: sec.isTableSection,
                domains: [
                    "general"
                ],
                extractionSource: sec.extractionSource,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    title: (sec.title || "بخش").slice(0, 300),
                    headingPath: (sec.headingPath || sec.title || "بخش").slice(0, 600),
                    text: (sec.text || " ").slice(0, 28000),
                    domains: sec.domains.slice(0, 8),
                    sectionSummary: sec.sectionSummary?.slice(0, 800),
                    entities: sec.entities?.slice(0, 24),
                    temporalSpans: sec.temporalSpans?.slice(0, 12),
                    definedTerms: sec.definedTerms?.slice(0, 16),
                    keyClaimsOrEvents: sec.keyClaimsOrEvents?.slice(0, 12),
                    crossReferences: sec.crossReferences?.slice(0, 24),
                    adaptiveAttributes: sec.adaptiveAttributes?.slice(0, 16),
                    sensitivityFlags: sec.sensitivityFlags?.slice(0, 8),
                    extractionError: sec.extractionError?.slice(0, 260)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "sections", sectionId), keyVersion)
            } : {
                title: (sec.title || "بخش").slice(0, 300),
                headingPath: (sec.headingPath || sec.title || "بخش").slice(0, 600),
                text: (sec.text || " ").slice(0, 28000),
                position: sec.position,
                pageStart: sec.pageStart,
                pageEnd: sec.pageEnd,
                startLine: sec.startLine,
                endLine: sec.endLine,
                tokenEstimate: sec.tokenEstimate,
                isTableSection: sec.isTableSection,
                domains: sec.domains.slice(0, 8),
                sectionSummary: sec.sectionSummary?.slice(0, 800),
                entities: sec.entities?.slice(0, 24),
                temporalSpans: sec.temporalSpans?.slice(0, 12),
                definedTerms: sec.definedTerms?.slice(0, 16),
                keyClaimsOrEvents: sec.keyClaimsOrEvents?.slice(0, 12),
                crossReferences: sec.crossReferences?.slice(0, 24),
                adaptiveAttributes: sec.adaptiveAttributes?.slice(0, 16),
                sensitivityFlags: sec.sensitivityFlags?.slice(0, 8),
                extractionSource: sec.extractionSource,
                extractionError: sec.extractionError?.slice(0, 260)
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "sections", sectionId), sectionPath, {
                id: sectionId,
                ownerId: uid,
                workspaceId: wsId,
                documentId: docId
            }, sectionMutable);
        }
        for (const ch of d.chunks.slice(0, 160)){
            const chunkId = sanitizeFirestoreId(ch.id, "ch");
            const chunkPath = `${wsDocPath}/chunks/${chunkId}`;
            const chunkMutable = dek ? {
                section: ENCRYPTED_PLACEHOLDER,
                pageLabel: "—",
                text: ENCRYPTED_PLACEHOLDER,
                position: ch.position,
                startLine: ch.startLine,
                endLine: ch.endLine,
                pageStart: ch.pageStart,
                pageEnd: ch.pageEnd,
                parentSectionId: ch.parentSectionId ? sanitizeFirestoreId(ch.parentSectionId, "sec") : undefined,
                embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
                isTable: ch.isTable,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    section: (ch.section || "بخش").slice(0, 300),
                    pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                    text: (ch.text || " ").slice(0, 12000),
                    headingPath: ch.headingPath?.slice(0, 600),
                    llmContext: ch.llmContext?.slice(0, 1200),
                    embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                    crossReferences: ch.crossReferences?.slice(0, 32),
                    inheritedDomains: ch.inheritedDomains?.slice(0, 8),
                    inheritedEntities: ch.inheritedEntities?.slice(0, 16),
                    boundDefinitions: ch.boundDefinitions?.slice(0, 12)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "chunks", chunkId), keyVersion)
            } : {
                section: (ch.section || "بخش").slice(0, 300),
                pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                text: (ch.text || " ").slice(0, 12000),
                position: ch.position,
                startLine: ch.startLine,
                endLine: ch.endLine,
                pageStart: ch.pageStart,
                pageEnd: ch.pageEnd,
                parentSectionId: ch.parentSectionId ? sanitizeFirestoreId(ch.parentSectionId, "sec") : undefined,
                headingPath: ch.headingPath?.slice(0, 600),
                llmContext: ch.llmContext?.slice(0, 1200),
                embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
                embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                isTable: ch.isTable,
                crossReferences: ch.crossReferences?.slice(0, 32),
                inheritedDomains: ch.inheritedDomains?.slice(0, 8),
                inheritedEntities: ch.inheritedEntities?.slice(0, 16),
                boundDefinitions: ch.boundDefinitions?.slice(0, 12)
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "chunks", chunkId), chunkPath, {
                id: chunkId,
                ownerId: uid,
                workspaceId: wsId,
                documentId: docId
            }, chunkMutable);
        }
        // Shard large tables (> 500 rows) into <= 500-row Firestore docs (up to 10,000 rows per table)
        for (const tbl of (d.extractedTables ?? []).slice(0, 20)){
            const baseTableId = sanitizeFirestoreId(tbl.id, "tbl");
            const effectiveShardSize = dek ? 250 : TABLE_SHARD_SIZE;
            const totalShards = Math.min(MAX_TABLE_SHARDS, Math.max(1, Math.ceil(tbl.rows.length / effectiveShardSize)));
            const persistTruncated = (tbl.truncatedRows ?? 0) + Math.max(0, tbl.rows.length - totalShards * effectiveShardSize);
            for(let shardIdx = 0; shardIdx < totalShards; shardIdx += 1){
                const shardId = totalShards === 1 ? baseTableId : `${baseTableId}_s${shardIdx}`;
                const shardRows = tbl.rows.slice(shardIdx * effectiveShardSize, (shardIdx + 1) * effectiveShardSize);
                const tablePath = `${wsDocPath}/tables/${shardId}`;
                const tableMutable = dek ? {
                    headers: [],
                    rows: [],
                    rowCount: tbl.rowCount,
                    truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
                    parentTableId: baseTableId,
                    shardIndex: shardIdx,
                    shardCount: totalShards,
                    parentSectionId: tbl.parentSectionId ? sanitizeFirestoreId(tbl.parentSectionId, "sec") : undefined,
                    extractionSource: tbl.extractionSource,
                    encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                        documentTitle: (tbl.documentTitle || d.title).slice(0, 250),
                        sheetName: tbl.sheetName?.slice(0, 200),
                        headers: tbl.headers.slice(0, 64),
                        rows: shardRows,
                        currencyUnit: tbl.currencyUnit?.slice(0, 64),
                        jalaliDate: tbl.jalaliDate?.slice(0, 32),
                        isoDate: tbl.isoDate?.slice(0, 32),
                        tablePurpose: shardIdx === 0 ? tbl.tablePurpose?.slice(0, 400) : undefined,
                        columnSemantics: shardIdx === 0 ? tbl.columnSemantics?.slice(0, 64) : undefined,
                        footnotes: shardIdx === 0 ? tbl.footnotes?.slice(0, 16) : undefined,
                        keyTakeaways: shardIdx === 0 ? tbl.keyTakeaways?.slice(0, 8) : undefined
                    }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "tables", shardId), keyVersion)
                } : {
                    sheetName: tbl.sheetName?.slice(0, 200),
                    headers: tbl.headers.slice(0, 64),
                    rows: shardRows,
                    rowCount: tbl.rowCount,
                    truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
                    parentTableId: baseTableId,
                    shardIndex: shardIdx,
                    shardCount: totalShards,
                    currencyUnit: tbl.currencyUnit?.slice(0, 64),
                    jalaliDate: tbl.jalaliDate?.slice(0, 32),
                    isoDate: tbl.isoDate?.slice(0, 32),
                    parentSectionId: tbl.parentSectionId ? sanitizeFirestoreId(tbl.parentSectionId, "sec") : undefined,
                    tablePurpose: shardIdx === 0 ? tbl.tablePurpose?.slice(0, 400) : undefined,
                    columnSemantics: shardIdx === 0 ? tbl.columnSemantics?.slice(0, 64) : undefined,
                    footnotes: shardIdx === 0 ? tbl.footnotes?.slice(0, 16) : undefined,
                    keyTakeaways: shardIdx === 0 ? tbl.keyTakeaways?.slice(0, 8) : undefined,
                    extractionSource: tbl.extractionSource
                };
                await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "tables", shardId), tablePath, {
                    id: shardId,
                    ownerId: uid,
                    workspaceId: wsId,
                    documentId: docId,
                    documentTitle: dek ? ENCRYPTED_PLACEHOLDER : (tbl.documentTitle || d.title).slice(0, 250)
                }, tableMutable);
            }
        }
        for (const f of (d.extractedFacts ?? []).slice(0, 250)){
            const factId = sanitizeFirestoreId(f.id, "fact");
            const factPath = `${wsDocPath}/facts/${factId}`;
            const factMutable = dek ? {
                metric: ENCRYPTED_PLACEHOLDER,
                numericValue: 0,
                confidence: f.confidence,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    documentTitle: (f.documentTitle || d.title).slice(0, 250),
                    metric: (f.metric || "شاخص").slice(0, 200),
                    entity: f.entity?.slice(0, 200),
                    numericValue: Number(f.numericValue) || 0,
                    rawValueText: f.rawValueText?.slice(0, 200),
                    unit: f.unit?.slice(0, 64),
                    currency: f.currency?.slice(0, 32),
                    jalaliDate: f.jalaliDate?.slice(0, 32),
                    isoDate: f.isoDate?.slice(0, 32),
                    fiscalPeriod: f.fiscalPeriod?.slice(0, 64)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "facts", factId), keyVersion)
            } : {
                metric: (f.metric || "شاخص").slice(0, 200),
                entity: f.entity?.slice(0, 200),
                numericValue: Number(f.numericValue) || 0,
                rawValueText: f.rawValueText?.slice(0, 200),
                unit: f.unit?.slice(0, 64),
                currency: f.currency?.slice(0, 32),
                jalaliDate: f.jalaliDate?.slice(0, 32),
                isoDate: f.isoDate?.slice(0, 32),
                fiscalPeriod: f.fiscalPeriod?.slice(0, 64),
                confidence: f.confidence
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "facts", factId), factPath, {
                id: factId,
                ownerId: uid,
                workspaceId: wsId,
                documentId: docId,
                documentTitle: dek ? ENCRYPTED_PLACEHOLDER : (f.documentTitle || d.title).slice(0, 250),
                chunkId: f.chunkId?.slice(0, 128)
            }, factMutable);
        }
    }
    for (const th of workspace.threads.slice(0, 40)){
        const threadId = sanitizeFirestoreId(th.id, "thread");
        const threadPath = `${wsDocPath}/threads/${threadId}`;
        const threadMutable = dek ? {
            title: ENCRYPTED_PLACEHOLDER,
            mode: th.mode === "agentic" ? "agentic" : "grounded",
            includeGlobalLibrary: typeof th.includeGlobalLibrary === "boolean" ? th.includeGlobalLibrary : undefined,
            messages: [],
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                title: (th.title || "گفت‌وگو").slice(0, 250),
                includeGlobalLibrary: th.includeGlobalLibrary,
                messages: th.messages.slice(-60)
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, wsId, "threads", threadId), keyVersion)
        } : {
            title: (th.title || "گفت‌وگو").slice(0, 250),
            mode: th.mode === "agentic" ? "agentic" : "grounded",
            includeGlobalLibrary: typeof th.includeGlobalLibrary === "boolean" ? th.includeGlobalLibrary : undefined,
            messages: th.messages.slice(-60)
        };
        await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "threads", threadId), threadPath, {
            id: threadId,
            ownerId: uid,
            workspaceId: wsId
        }, threadMutable);
    }
    await flushBatch(wsDocPath);
}
async function deleteDocumentFromFirestore(workspaceId, documentId) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const wsId = sanitizeFirestoreId(workspaceId, "ws");
    const docId = sanitizeFirestoreId(documentId, "doc");
    const wsPath = `users/${uid}/workspaces/${wsId}`;
    try {
        const subcollections = [
            "sections",
            "chunks",
            "tables",
            "facts"
        ];
        const refsToDelete = [
            {
                ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId, "documents", docId),
                path: `${wsPath}/documents/${docId}`
            }
        ];
        for (const sub of subcollections){
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], `${wsPath}/${sub}`), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(400)));
            snap.docs.forEach((d)=>{
                refsToDelete.push({
                    ref: d.ref,
                    path: `${wsPath}/${sub}/${d.id}`
                });
            });
        }
        for(let i = 0; i < refsToDelete.length; i += 350){
            const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
            const slice = refsToDelete.slice(i, i + 350);
            slice.forEach((entry)=>batch.delete(entry.ref));
            await batch.commit();
            slice.forEach((entry)=>knownFirestoreDocPaths.delete(entry.path));
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, `${wsPath}/documents/${docId}`);
    }
}
async function deleteWorkspaceFromFirestore(workspaceId) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const wsId = sanitizeFirestoreId(workspaceId, "ws");
    const wsPath = `users/${uid}/workspaces/${wsId}`;
    try {
        const subcollections = [
            "documents",
            "sections",
            "chunks",
            "tables",
            "facts",
            "threads"
        ];
        for (const sub of subcollections){
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], `${wsPath}/${sub}`), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(450)));
            for(let i = 0; i < snap.docs.length; i += 350){
                const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
                const slice = snap.docs.slice(i, i + 350);
                slice.forEach((d)=>{
                    batch.delete(d.ref);
                    knownFirestoreDocPaths.delete(`${wsPath}/${sub}/${d.id}`);
                });
                await batch.commit();
            }
        }
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "workspaces", wsId));
        knownFirestoreDocPaths.delete(wsPath);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, wsPath);
    }
}
}),
"[project]/lib/research-engine.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "applyRedlineDecision",
    ()=>applyRedlineDecision,
    "compileCleanDocument",
    ()=>compileCleanDocument,
    "confirmAllQuestionnaireSuggestions",
    ()=>confirmAllQuestionnaireSuggestions,
    "createTransformedDocument",
    ()=>createTransformedDocument,
    "filterMentionableDocuments",
    ()=>filterMentionableDocuments,
    "filterVaultDocuments",
    ()=>filterVaultDocuments,
    "formatBytesPersian",
    ()=>formatBytesPersian,
    "formatFilenameParts",
    ()=>formatFilenameParts,
    "getFolderScopeState",
    ()=>getFolderScopeState,
    "isDocumentInScope",
    ()=>isDocumentInScope,
    "normalizePersianText",
    ()=>normalizePersianText,
    "resolveScopedDocuments",
    ()=>resolveScopedDocuments,
    "retrievePassages",
    ()=>retrievePassages,
    "runSecurityQuestionnaire",
    ()=>runSecurityQuestionnaire,
    "synthesizeArtifactFromDocs",
    ()=>synthesizeArtifactFromDocs,
    "synthesizeLocalPersianAnswer",
    ()=>synthesizeLocalPersianAnswer,
    "toPersianDigits",
    ()=>toPersianDigits,
    "toggleDocumentInScope",
    ()=>toggleDocumentInScope,
    "toggleFolderInScope",
    ()=>toggleFolderInScope
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
;
const PERSIAN_DIGITS = [
    "۰",
    "۱",
    "۲",
    "۳",
    "۴",
    "۵",
    "۶",
    "۷",
    "۸",
    "۹"
];
function toPersianDigits(input) {
    return String(input).replace(/\d/g, (digit)=>PERSIAN_DIGITS[Number(digit)] ?? digit);
}
function formatBytesPersian(bytes) {
    if (bytes < 1024) {
        return `${toPersianDigits(bytes)} بایت`;
    }
    const kb = bytes / 1024;
    if (kb < 1024) {
        return `${toPersianDigits(kb.toFixed(1))} کیلوبایت`;
    }
    const mb = kb / 1024;
    return `${toPersianDigits(mb.toFixed(1))} مگابایت`;
}
const KNOWN_EXTENSIONS = new Set([
    "pdf",
    "docx",
    "doc",
    "xlsx",
    "xls",
    "pptx",
    "ppt",
    "csv",
    "mp3",
    "wav",
    "flac",
    "ogg",
    "m4a",
    "md",
    "txt",
    "html",
    "htm",
    "epub",
    "mobi",
    "png",
    "jpg",
    "jpeg",
    "webp",
    "zip"
]);
function formatFilenameParts(title) {
    const match = title.match(/^(.*)\.([a-zA-Z0-9]{2,5})$/);
    if (!match) {
        return {
            base: title,
            ext: null
        };
    }
    const ext = match[2].toLowerCase();
    if (!KNOWN_EXTENSIONS.has(ext)) {
        return {
            base: title,
            ext: null
        };
    }
    return {
        base: match[1].trim(),
        ext: ext.toUpperCase()
    };
}
function normalizePersianText(input) {
    return input.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه").replace(/[\u200c\u200f]/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
const PERSIAN_STOPWORDS = new Set([
    "و",
    "در",
    "به",
    "از",
    "که",
    "این",
    "آن",
    "را",
    "با",
    "برای",
    "است",
    "هست",
    "بود",
    "شد",
    "می",
    "های",
    "یک",
    "یا",
    "تا",
    "بر",
    "هم",
    "چه",
    "چیست",
    "چگونه",
    "کدام",
    "آیا",
    "روی",
    "دارد",
    "شود"
]);
function collectFolderAncestors(folderId, folderMap) {
    const chain = [];
    let current = folderId;
    const seen = new Set();
    while(current && !seen.has(current)){
        seen.add(current);
        chain.push(current);
        current = folderMap.get(current)?.parentId ?? null;
    }
    return chain;
}
function isDocumentInScope(doc, folders, scope) {
    const folderMap = new Map(folders.map((f)=>[
            f.id,
            f
        ]));
    if (scope.excludedDocumentIds.includes(doc.id)) {
        return false;
    }
    if (scope.documentIds.includes(doc.id)) {
        return true;
    }
    const ancestors = collectFolderAncestors(doc.folderId, folderMap);
    for (const ancestorId of ancestors){
        if (scope.excludedFolderIds.includes(ancestorId)) {
            return false;
        }
        if (scope.folderIds.includes(ancestorId)) {
            return true;
        }
    }
    return scope.all;
}
function resolveScopedDocuments(documents, folders, scope) {
    const selected = documents.filter((doc)=>isDocumentInScope(doc, folders, scope));
    const readyDocs = selected.filter((d)=>d.status === "ready");
    const indexing = selected.filter((d)=>d.status === "indexing" || d.status === "transcribing").length;
    const failed = selected.filter((d)=>d.status === "failed").length;
    return {
        readyDocs,
        counts: {
            ready: readyDocs.length,
            indexing,
            failed,
            total: selected.length
        }
    };
}
function getFolderScopeState(folderId, documents, folders, scope) {
    const subtreeFolderIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, folders));
    const folderDocs = documents.filter((d)=>d.folderId !== null && subtreeFolderIds.has(d.folderId));
    if (folderDocs.length === 0) {
        const folderMap = new Map(folders.map((f)=>[
                f.id,
                f
            ]));
        const ancestors = collectFolderAncestors(folderId, folderMap);
        for (const ancestorId of ancestors){
            if (scope.excludedFolderIds.includes(ancestorId)) return "unchecked";
            if (scope.folderIds.includes(ancestorId)) return "checked";
        }
        return scope.all ? "checked" : "unchecked";
    }
    let selectedCount = 0;
    for (const doc of folderDocs){
        if (isDocumentInScope(doc, folders, scope)) {
            selectedCount += 1;
        }
    }
    if (selectedCount === 0) return "unchecked";
    if (selectedCount === folderDocs.length) return "checked";
    return "indeterminate";
}
function toggleFolderInScope(scope, folderId, documents, folders) {
    const currentState = getFolderScopeState(folderId, documents, folders, scope);
    const subtreeFolderIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, folders));
    const folderDocIds = new Set(documents.filter((d)=>d.folderId !== null && subtreeFolderIds.has(d.folderId)).map((d)=>d.id));
    const shouldInclude = currentState !== "checked";
    const folderMap = new Map(folders.map((f)=>[
            f.id,
            f
        ]));
    const ancestors = collectFolderAncestors(folderId, folderMap).slice(1);
    const hasExcludedAncestor = ancestors.some((id)=>scope.excludedFolderIds.includes(id));
    if (shouldInclude) {
        const nextFolderIds = scope.all && !hasExcludedAncestor ? scope.folderIds.filter((id)=>!subtreeFolderIds.has(id)) : Array.from(new Set([
            ...scope.folderIds.filter((id)=>!subtreeFolderIds.has(id)),
            folderId
        ]));
        return {
            ...scope,
            folderIds: nextFolderIds,
            excludedFolderIds: scope.excludedFolderIds.filter((id)=>!subtreeFolderIds.has(id)),
            excludedDocumentIds: scope.excludedDocumentIds.filter((id)=>!folderDocIds.has(id))
        };
    }
    const hasIncludedAncestor = ancestors.some((id)=>scope.folderIds.includes(id));
    return {
        ...scope,
        folderIds: scope.folderIds.filter((id)=>!subtreeFolderIds.has(id)),
        excludedFolderIds: scope.all || hasIncludedAncestor ? Array.from(new Set([
            ...scope.excludedFolderIds.filter((id)=>!subtreeFolderIds.has(id)),
            folderId
        ])) : scope.excludedFolderIds.filter((id)=>!subtreeFolderIds.has(id)),
        documentIds: scope.documentIds.filter((id)=>!folderDocIds.has(id))
    };
}
function toggleDocumentInScope(scope, docId, documents, folders) {
    const doc = documents.find((d)=>d.id === docId);
    const currentlyIncluded = doc ? isDocumentInScope(doc, folders, scope) : scope.all ? !scope.excludedDocumentIds.includes(docId) : scope.documentIds.includes(docId);
    const folderMap = new Map(folders.map((f)=>[
            f.id,
            f
        ]));
    const ancestors = doc?.folderId ? collectFolderAncestors(doc.folderId, folderMap) : [];
    // Mirror exact nearest-ancestor precedence of isDocumentInScope (ignoring doc-level overrides)
    let includedByFolderRule = scope.all;
    for (const ancestorId of ancestors){
        if (scope.excludedFolderIds.includes(ancestorId)) {
            includedByFolderRule = false;
            break;
        }
        if (scope.folderIds.includes(ancestorId)) {
            includedByFolderRule = true;
            break;
        }
    }
    const withoutDocIncluded = scope.documentIds.filter((id)=>id !== docId);
    const withoutDocExcluded = scope.excludedDocumentIds.filter((id)=>id !== docId);
    if (currentlyIncluded) {
        // Transition to EXCLUDED
        return {
            ...scope,
            documentIds: withoutDocIncluded,
            excludedDocumentIds: includedByFolderRule ? [
                ...withoutDocExcluded,
                docId
            ] : withoutDocExcluded
        };
    }
    // Transition to INCLUDED
    return {
        ...scope,
        documentIds: includedByFolderRule ? withoutDocIncluded : [
            ...withoutDocIncluded,
            docId
        ],
        excludedDocumentIds: withoutDocExcluded
    };
}
function filterMentionableDocuments(documents, query) {
    const ready = documents.filter((d)=>d.status === "ready");
    const norm = normalizePersianText(query);
    if (!norm) return ready.slice(0, 6);
    return ready.filter((d)=>normalizePersianText(d.title).includes(norm)).slice(0, 6);
}
function foldDigitsForSearch(text) {
    return text.replace(/[۰-۹]/g, (d)=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d)=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}
function retrievePassages(query, documents, maxHits = 4, options = {}) {
    const allowFallback = options.allowFallback !== false;
    const normalizedQuery = foldDigitsForSearch(normalizePersianText(query));
    const tokens = normalizedQuery.split(" ").filter((token)=>token.length >= 2 && !PERSIAN_STOPWORDS.has(token));
    const scored = [];
    for (const doc of documents){
        if (doc.status !== "ready" || doc.deletedAt) continue;
        const normTitle = foldDigitsForSearch(normalizePersianText(doc.title));
        const normFolderPath = foldDigitsForSearch(normalizePersianText(doc.folderPath ?? ""));
        doc.chunks.forEach((chunk, chunkIndex)=>{
            const normText = foldDigitsForSearch(normalizePersianText(`${chunk.section} ${chunk.text}`));
            const normMeta = foldDigitsForSearch(normalizePersianText(`${chunk.headingPath ?? ""} ${chunk.llmContext ?? ""}`));
            let score = 0;
            if (normalizedQuery.length > 3 && normText.includes(normalizedQuery)) {
                score += 12;
            }
            for (const token of tokens){
                if (normText.includes(token)) {
                    score += 3;
                } else if (token.length >= 4 && normText.includes(token.slice(0, -1))) {
                    score += 1.5;
                }
                if (normMeta && normMeta.includes(token)) {
                    score += 1.5;
                }
                if (normTitle.includes(token)) {
                    score += 2;
                }
                if (normFolderPath && normFolderPath.includes(token)) {
                    score += 1.25;
                }
            }
            if (score > 0) {
                scored.push({
                    doc,
                    chunkIndex,
                    score
                });
            }
        });
    }
    scored.sort((a, b)=>b.score - a.score);
    const selected = scored.length > 0 ? scored.slice(0, maxHits) : allowFallback ? documents.filter((d)=>d.status === "ready" && !d.deletedAt && d.chunks.length > 0).slice(0, Math.min(2, maxHits)).map((doc)=>({
            doc,
            chunkIndex: 0,
            score: 1
        })) : [];
    return selected.map(({ doc, chunkIndex, score }, idx)=>{
        const chunk = doc.chunks[chunkIndex];
        const prev = doc.chunks[chunkIndex - 1]?.text;
        const next = doc.chunks[chunkIndex + 1]?.text;
        return {
            index: idx + 1,
            chunkId: chunk.id,
            documentId: doc.id,
            documentTitle: doc.title,
            folderId: doc.folderId,
            folderPath: doc.folderPath,
            sourceOrigin: doc.origin,
            sourceOriginLabel: doc.originLabel,
            format: doc.format,
            section: chunk.section,
            pageLabel: chunk.pageLabel,
            excerpt: chunk.text,
            contextBefore: prev,
            contextAfter: next,
            score
        };
    });
}
function synthesizeLocalPersianAnswer(query, hits, mode, thinkingEnabled = false) {
    if (hits.length === 0) {
        return {
            thinkingSummary: "هیچ منبع آماده و فعالی در دامنه انتخاب‌شده یافت نشد.",
            content: "در دامنه منابع فعال کنونی، سند آماده و مرتبطی با پرسش شما یافت نشد. لطفاً از بخش «منابع فعال» یا «کتابخانه اسناد» دست‌کم یک سند را انتخاب یا بارگذاری کنید تا پاسخ دقیق و مستند ارائه شود."
        };
    }
    const lines = [];
    if (mode === "agentic") {
        lines.push(`بررسی عامل هوشمند روی ${toPersianDigits(hits.length)} قطعه مرتبط از اسناد محرمانه انجام شد و نکات اجرایی زیر برای «${query.trim()}» استخراج گردید:`);
    } else {
        lines.push(`بر اساس بررسی مستقیم اسناد فعال در مخزن محلی شما، یافته‌های مستند مرتبط با این پرسش به شرح زیر است:`);
    }
    hits.forEach((hit)=>{
        const num = toPersianDigits(hit.index);
        const { base } = formatFilenameParts(hit.documentTitle);
        lines.push(`• **${hit.section}** (${base}): ${hit.excerpt} [${num}]`);
    });
    let agentSteps;
    if (mode === "agentic") {
        const firstDocName = formatFilenameParts(hits[0].documentTitle).base;
        agentSteps = [
            {
                id: `step-search-${Date.now()}`,
                toolName: "جست‌وجوی ترکیبی (FTS5 + sqlite-vec)",
                summary: `${toPersianDigits(hits.length)} قطعه با بالاترین هم‌راستایی معنایی از مخزن محلی استخراج شد.`,
                status: "done"
            },
            {
                id: `step-verify-${Date.now() + 1}`,
                toolName: "راستی‌آزمایی متقاطع استنادها",
                summary: `تطابق بندهای استخراج‌شده با منبع «${firstDocName}» تأیید گردید.`,
                status: "done"
            },
            {
                id: `step-edit-${Date.now() + 2}`,
                toolName: "آماده‌سازی نسخه کپی پیشنهادی (بدون تغییر اصل فایل)",
                summary: "اجرای اسکریپت محلی برای ساخت نسخه ویرایشی یا خروجی جدید نیازمند تأیید صریح شماست.",
                targetLabel: firstDocName,
                status: "needs-approval"
            }
        ];
        lines.push(`\n**گام پیشنهادی بعدی:** در صورت تأیید گام اجرایی پایین همین پیام، نسخه اصلاحی یا خلاصه ساختاری بدون دست‌کاری فایل اصلی ساخته می‌شود.`);
    } else {
        lines.push(`\nبرای مشاهده متن کامل و پاراگراف‌های پیرامونی هر بند، روی شماره‌های استناد مانند [${toPersianDigits(1)}] کلیک کنید تا در لنز شواهد نمایش داده شود.`);
    }
    return {
        thinkingSummary: thinkingEnabled ? `استدلال عمیق مرحله‌ای فعال بود: بازیابی ترکیبی روی ${toPersianDigits(hits.length)} قطعه، حذف موارد نامرتبط و تطبیق استنادها در حافظه محلی انجام شد.` : `بازیابی ترکیبی (FTS5 + برداری محلی) در ${toPersianDigits(hits.length)} بخش کلیدی با بالاترین هم‌راستایی معنایی انجام شد.`,
        content: lines.join("\n\n"),
        agentSteps
    };
}
function applyRedlineDecision(clauses, clauseId, decision) {
    return clauses.map((clause)=>clause.id === clauseId ? {
            ...clause,
            decision
        } : clause);
}
function compileCleanDocument(clauses) {
    return clauses.map((clause)=>{
        const body = clause.decision === "accepted" ? clause.proposedText : clause.originalText;
        const statusNote = clause.decision === "accepted" ? " (نسخه اصلاح‌شده تأیید شد)" : clause.decision === "rejected" ? " (متن اصلی حفظ شد)" : " (در انتظار تصمیم نهایی)";
        return `ماده ${clause.clauseNumber} — ${clause.heading}${statusNote}\n${body}`;
    }).join("\n\n");
}
function runSecurityQuestionnaire(rows, scopedDocs) {
    const readyDocs = scopedDocs.filter((d)=>d.status === "ready" && !d.deletedAt);
    return rows.map((row)=>{
        const hits = retrievePassages(row.question, readyDocs, 1, {
            allowFallback: false
        });
        if (hits.length === 0) {
            return {
                ...row,
                answer: "نیاز به بررسی",
                quote: "",
                sourceTitle: "",
                confidence: "نیاز به بازبینی",
                needsReview: true,
                confirmed: false
            };
        }
        const top = hits[0];
        const strongMatch = top.score >= 5;
        return {
            ...row,
            answer: strongMatch ? row.answer === "نیاز به بررسی" ? "بله" : row.answer : "نیاز به بررسی",
            quote: top.excerpt,
            sourceTitle: top.documentTitle,
            confidence: strongMatch ? "بالا" : "متوسط",
            needsReview: !strongMatch
        };
    });
}
function confirmAllQuestionnaireSuggestions(rows) {
    return rows.map((row)=>!row.needsReview && row.answer !== "نیاز به بررسی" ? {
            ...row,
            confirmed: true
        } : row);
}
function createTransformedDocument(operation, sourceDocs, customTitle) {
    const first = sourceDocs[0];
    const baseName = first ? formatFilenameParts(first.title).base : "سند منتخب";
    const id = `doc-tr-${Date.now()}`;
    const configMap = {
        "pdf-merge": {
            title: customTitle?.trim() || `ادغام ${toPersianDigits(sourceDocs.length)} سند در فایل واحد.pdf`,
            format: "pdf",
            summary: `نسخه ادغام‌شده و بدون تغییر در فایل‌های اصلی شامل ${toPersianDigits(sourceDocs.length)} سند انتخابی.`,
            section: "فهرست اسناد ادغام‌شده"
        },
        "pdf-split": {
            title: customTitle?.trim() || `بخش‌های تفکیک‌شده — ${baseName}.pdf`,
            format: "pdf",
            summary: `برش و جداسازی صفحات کلیدی از «${baseName}» در یک نسخه کپی تازه.`,
            section: "صفحات تفکیک‌شده"
        },
        "pdf-watermark": {
            title: customTitle?.trim() || `${baseName} (محرمانه · واترمارک).pdf`,
            format: "pdf",
            summary: "نسخه جدید با مهر «محرمانه — استفاده داخلی» روی تمام صفحات.",
            section: "اعمال مهر محرمانگی"
        },
        "pdf-page-numbers": {
            title: customTitle?.trim() || `${baseName} (شماره‌گذاری فارسی).pdf`,
            format: "pdf",
            summary: "افزودن شماره‌صفحه فارسی در پاورقی بدون تغییر در متن اصلی.",
            section: "شماره‌گذاری صفحات"
        },
        "office-to-pdf": {
            title: customTitle?.trim() || `${baseName} (خروجی PDF).pdf`,
            format: "pdf",
            summary: "تبدیل محلی سند اداری به PDF استاندارد از طریق موتور LibreOffice داخلی.",
            section: "تبدیل قالب اداری به PDF"
        },
        "spreadsheet-analysis": {
            title: customTitle?.trim() || `تحلیل داده‌ها و نمودار — ${baseName}.xlsx`,
            format: "xlsx",
            summary: "کاربرگ تحلیلی شامل جدول خلاصه، درصد رشد و شاخص‌های کلیدی استخراج‌شده.",
            section: "نتایج تحلیل صفحه‌گسترده"
        }
    };
    const chosen = configMap[operation];
    const combinedExcerpt = sourceDocs.slice(0, 3).map((d)=>`${formatFilenameParts(d.title).base}: ${d.summary}`).join(" | ") || "تبدیل محلی با موفقیت انجام شد.";
    const isGlobalFirst = first?.origin === "global";
    return {
        id,
        title: chosen.title,
        format: chosen.format,
        folderId: isGlobalFirst ? null : first?.folderId ?? null,
        folderPath: isGlobalFirst ? undefined : first?.folderPath,
        origin: "workspace",
        status: "ready",
        sizeBytes: Math.max(128_000, sourceDocs.reduce((acc, d)=>acc + d.sizeBytes, 0)),
        updatedAt: "هم‌اکنون",
        summary: chosen.summary,
        chunks: [
            {
                id: `ch-${id}`,
                section: chosen.section,
                pageLabel: "نسخه خروجی تازه",
                text: `${chosen.summary} منابع پایه: ${combinedExcerpt}`
            }
        ]
    };
}
function filterVaultDocuments(documents, query, formatFilter, activeFolderId, folders = [], includeSubfolders = true) {
    const normQuery = normalizePersianText(query);
    const allowedSubtreeIds = activeFolderId && activeFolderId !== "__root__" ? new Set(includeSubfolders ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(activeFolderId, folders) : [
        activeFolderId
    ]) : null;
    return documents.filter((doc)=>{
        if (activeFolderId === "__root__") {
            if (doc.folderId !== null) return false;
        } else if (allowedSubtreeIds !== null) {
            if (!doc.folderId || !allowedSubtreeIds.has(doc.folderId)) {
                return false;
            }
        }
        if (formatFilter !== "all" && doc.format !== formatFilter) {
            return false;
        }
        if (!normQuery) {
            return true;
        }
        const folderLabel = doc.folderPath || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(doc.folderId, folders);
        const haystack = normalizePersianText(`${doc.title} ${doc.summary} ${folderLabel} ${doc.chunks.map((c)=>`${c.section} ${c.text}`).join(" ")}`);
        return haystack.includes(normQuery);
    });
}
function synthesizeArtifactFromDocs(kind, title, scopedDocs) {
    const usableDocs = scopedDocs.filter((d)=>d.status === "ready");
    const firstDoc = usableDocs[0];
    const baseId = `art-${Date.now()}`;
    const createdAt = "هم‌اکنون";
    if (kind === "mindmap") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "نقشه ذهنی ساختار دانش",
            createdAt,
            sourceCount: usableDocs.length,
            summary: `نقشه مفهومی تولیدشده از ${toPersianDigits(usableDocs.length)} سند فعال مخزن`,
            mindmap: {
                root: title.trim() || "هسته پژوهش محرمانه",
                branches: usableDocs.slice(0, 4).map((doc, idx)=>({
                        id: `branch-${idx}`,
                        label: formatFilenameParts(doc.title).base,
                        detail: doc.summary,
                        children: doc.chunks.slice(0, 3).map((c)=>c.section)
                    }))
            }
        };
    }
    if (kind === "flashcards") {
        const cards = usableDocs.flatMap((doc)=>doc.chunks.slice(0, 2).map((chunk)=>({
                    id: `fc-${chunk.id}`,
                    front: `نکته کلیدی بخش «${chunk.section}» در سند «${formatFilenameParts(doc.title).base}» چیست؟`,
                    back: chunk.text,
                    sourceTitle: doc.title
                })));
        return {
            id: baseId,
            kind,
            title: title.trim() || "مجموعه فلش‌کارت مرور سریع",
            createdAt,
            sourceCount: usableDocs.length,
            summary: `${toPersianDigits(cards.length)} کارت مرور مستند از اسناد انتخاب‌شده`,
            flashcards: cards.slice(0, 8)
        };
    }
    if (kind === "quiz") {
        const questions = usableDocs.slice(0, 3).map((doc, i)=>{
            const primaryChunk = doc.chunks[0];
            return {
                id: `q-${doc.id}-${i}`,
                question: `مطابق سند «${formatFilenameParts(doc.title).base}»، محور اصلی بخش «${primaryChunk?.section ?? "مقدمه"}» کدام مورد است؟`,
                options: [
                    (primaryChunk?.text.slice(0, 95) ?? "پردازش محلی و حفظ مالکیت داده‌ها") + "…",
                    "انتقال تمام داده‌های خام کاربران به سرورهای ابری عمومی بدون رمزنگاری",
                    "حذف گزارش‌های ممیزی و غیرفعال‌سازی ردیابی تغییرات قرارداد",
                    "استفاده انحصاری از یک مدل بسته بدون امکان اجرای محلی"
                ],
                correctIndex: 0,
                explanation: `این مورد مستقیماً از ${primaryChunk?.pageLabel ?? "متن سند"} استخراج شده است.`,
                sourceTitle: doc.title
            };
        });
        return {
            id: baseId,
            kind,
            title: title.trim() || "آزمون ارزیابی تسلط بر اسناد",
            createdAt,
            sourceCount: usableDocs.length,
            summary: `${toPersianDigits(questions.length)} پرسش تحلیلی همراه با پاسخنامه مستند`,
            quiz: questions
        };
    }
    if (kind === "podcast") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "پادکست گفت‌وگومحور پژوهش",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "گفت‌وگوی دوگوینده تولیدشده به صورت محلی با متن کامل زمان‌بندی‌شده",
            podcast: {
                duration: "۰۴:۲۰",
                voiceModel: "Kokoro-82M محلی · دوگوینده",
                lines: [
                    {
                        id: "pl-1",
                        speaker: "سارا (میزبان)",
                        timestamp: "۰۰:۰۰",
                        text: `سلام به همراهان میز پژوهش. امروز ${toPersianDigits(usableDocs.length)} سند محرمانه انتخاب‌شده را مرور می‌کنیم تا تصویر روشنی از تصمیم‌های کلیدی به دست آوریم.`
                    },
                    {
                        id: "pl-2",
                        speaker: "آرش (تحلیل‌گر)",
                        timestamp: "۰۰:۳۵",
                        text: firstDoc ? `نقطه شروع مهم ما سند «${formatFilenameParts(firstDoc.title).base}» است. ${firstDoc.summary}` : "نکته کلیدی در این اسناد حفظ استقلال کامل داده‌ها روی سیستم محلی است."
                    },
                    {
                        id: "pl-3",
                        speaker: "سارا (میزبان)",
                        timestamp: "۰۱:۴۰",
                        text: firstDoc?.chunks[0]?.text ?? "تمامی استنادها به صورت مستقیم به پاراگراف اصلی متصل می‌مانند."
                    },
                    {
                        id: "pl-4",
                        speaker: "آرش (تحلیل‌گر)",
                        timestamp: "۰۳:۱۰",
                        text: "جمع‌بندی نهایی این است که می‌توانیم پیش‌نویس اصلاحات قراردادی و جدول بودجه را بدون ارسال داده به خارج از شبکه نهایی کنیم."
                    }
                ]
            }
        };
    }
    if (kind === "slides") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "ارائه مدیریتی یافته‌ها",
            createdAt,
            sourceCount: usableDocs.length,
            summary: `ارائه ${toPersianDigits(Math.max(2, usableDocs.length))} اسلایدی آماده برای جلسه تصمیم‌گیری`,
            slides: usableDocs.slice(0, 4).map((doc, index)=>({
                    id: `sl-${index}`,
                    title: formatFilenameParts(doc.title).base,
                    subtitle: `اسلاید ${toPersianDigits(index + 1)} · خلاصه تحلیلی`,
                    bullets: doc.chunks.slice(0, 3).map((c)=>`${c.section}: ${c.text.slice(0, 110)}…`),
                    takeaway: doc.summary
                }))
        };
    }
    if (kind === "webpage") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "صفحه وب تعاملی گزارش پژوهش",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "صفحه HTML یکپارچه و آماده اشتراک‌گذاری داخلی با شاخص‌های کلیدی",
            webpage: {
                htmlTitle: title.trim() || "پورتال خلاصه یافته‌های پژوهشی",
                tagline: `تولیدشده از ${toPersianDigits(usableDocs.length)} سند تأییدشده در مخزن محلی`,
                kpis: [
                    {
                        label: "اسناد مبنا",
                        value: `${toPersianDigits(usableDocs.length)} سند`
                    },
                    {
                        label: "صرفه‌جویی برآوردی",
                        value: "۶۴٪"
                    },
                    {
                        label: "سطح خروج داده",
                        value: "صفر (ایزوله)"
                    }
                ],
                sections: usableDocs.slice(0, 3).map((doc)=>({
                        heading: formatFilenameParts(doc.title).base,
                        body: doc.chunks[0]?.text ?? doc.summary
                    }))
            }
        };
    }
    if (kind === "infographic") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "اینفوگرافیک تصویری نکات کلیدی",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "کارت‌بندی داده‌محور و بصری آماده چاپ و درج در ارائه مدیریتی",
            infographic: {
                headline: title.trim() || "نقشه تصویری تصمیم‌گیری اسناد",
                subtitle: `چکیده بصری از ${toPersianDigits(usableDocs.length)} منبع فعال`,
                points: usableDocs.slice(0, 4).map((doc, idx)=>({
                        metric: `محور ${toPersianDigits(idx + 1)}`,
                        title: formatFilenameParts(doc.title).base,
                        detail: doc.summary
                    }))
            }
        };
    }
    if (kind === "document") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "سند Word ساخته‌شده — جمع‌بندی اجرایی",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "خروجی سند اداری آماده بارگیری (DOCX) با سرفصل‌بندی استاندارد",
            documentOutput: {
                fileFormat: "docx",
                fileName: "گزارش-جمع‌بندی-لنز.docx",
                version: "نسخه ۱.۰ · بدون دست‌کاری منابع",
                outline: usableDocs.slice(0, 4).map((d)=>formatFilenameParts(d.title).base),
                previewText: usableDocs.slice(0, 3).map((d, i)=>`${toPersianDigits(i + 1)}. ${formatFilenameParts(d.title).base}\n${d.summary}\n${d.chunks[0]?.text ?? ""}`).join("\n\n")
            }
        };
    }
    return {
        id: baseId,
        kind: "summary",
        title: title.trim() || "گزارش خلاصه مدیریتی",
        createdAt,
        sourceCount: usableDocs.length,
        summary: "چکیده ساختاری و آماده انتشار از اسناد منتخب",
        brief: {
            sections: usableDocs.slice(0, 4).map((doc)=>({
                    heading: formatFilenameParts(doc.title).base,
                    body: `${doc.summary}\n${doc.chunks[0]?.text ?? ""}`
                }))
        }
    };
}
}),
"[project]/components/providers/vault-provider.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VaultProvider",
    ()=>VaultProvider,
    "useVault",
    ()=>useVault
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/vault-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/workspace-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/audit-chain.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
const LOCAL_OWNER_ID = "local_researcher";
const STEP_UP_FRESHNESS_SECONDS = 300; // 5 minutes
const VaultContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
function normalizeIdleOption(value) {
    if (value === 5 || value === 15 || value === 30 || value === 60) return value;
    return 15;
}
function VaultProvider({ children }) {
    const { user, authReady, sessionAuthTimeSec, performStepUpReauth } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
    const isCloudVerified = Boolean(user && user.emailVerified);
    const storageScope = isCloudVerified ? "cloud" : "local";
    const ownerId = isCloudVerified && user ? user.uid : LOCAL_OWNER_ID;
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("uninitialized");
    const [keyring, setKeyring] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [idleTimeoutMinutes, setIdleTimeoutMinutes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(15);
    const [lockReason, setLockReason] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [failedAttempts, setFailedAttempts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [lockoutUntilMs, setLockoutUntilMs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoadingKeyring, setIsLoadingKeyring] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [isVaultBusy, setIsVaultBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [needsPassphraseResetAfterRecovery, setNeedsPassphraseResetAfterRecovery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [auditEvents, setAuditEvents] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [auditVerification, setAuditVerification] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoadingAudit, setIsLoadingAudit] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isSetupDialogOpen, setIsSetupDialogOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [stepUpPrompt, setStepUpPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    // Ephemeral RAM-only cryptographic material (strictly wiped on lock or sign-out)
    const kekRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const recoveryKekRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const recoveryKeyRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const workspaceDeksRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(new Map());
    const lastActivityRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(Date.now());
    const lastLocalStepUpRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const stepUpResolverRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const auditTailHashRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(undefined);
    const keyringExistsInCloudRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(false);
    const wipeRamKeys = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        kekRef.current = null;
        recoveryKekRef.current = null;
        recoveryKeyRef.current = null;
        workspaceDeksRef.current.clear();
        lastLocalStepUpRef.current = 0;
    }, []);
    const logSecurityEvent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (eventType, severity, summary)=>{
        try {
            const created = storageScope === "cloud" ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appendSecurityAuditEvent"])(ownerId, {
                eventType,
                severity,
                summary,
                lastHashHint: auditTailHashRef.current
            }) : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appendLocalAuditEvent"])(ownerId, {
                eventType,
                severity,
                summary
            });
            auditTailHashRef.current = created.eventHash;
            setAuditEvents((prev)=>[
                    ...prev,
                    created
                ].slice(-100));
            setAuditVerification(null);
        } catch  {
        // Non-blocking audit write
        }
    }, [
        ownerId,
        storageScope
    ]);
    const refreshAuditLogs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setIsLoadingAudit(true);
        try {
            const events = storageScope === "cloud" ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadSecurityAuditEvents"])(ownerId, 60) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadLocalAuditEvents"])();
            setAuditEvents(events);
            auditTailHashRef.current = events.length > 0 ? events[events.length - 1].eventHash : undefined;
        } catch  {
        // Handled via repository
        } finally{
            setIsLoadingAudit(false);
        }
    }, [
        ownerId,
        storageScope
    ]);
    const verifyAuditLogsIntegrity = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["verifyAuditChain"])(auditEvents);
        setAuditVerification(result);
        return result;
    }, [
        auditEvents
    ]);
    // Hydrate keyring & audit logs whenever auth state or identity changes
    const prevOwnerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authReady) return;
        let cancelled = false;
        const prevOwner = prevOwnerRef.current;
        prevOwnerRef.current = ownerId;
        if (prevOwner && prevOwner !== ownerId) {
            wipeRamKeys();
            setAuditVerification(null);
            setFailedAttempts(0);
            setLockoutUntilMs(null);
            setNeedsPassphraseResetAfterRecovery(false);
        }
        setIsLoadingKeyring(true);
        const loadAll = async ()=>{
            try {
                const loadedKeyring = storageScope === "cloud" ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadVaultKeyringFromFirestore"])(ownerId) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadLocalVaultKeyring"])();
                if (cancelled) return;
                if (loadedKeyring) {
                    keyringExistsInCloudRef.current = storageScope === "cloud";
                    setKeyring(loadedKeyring);
                    setIdleTimeoutMinutes(normalizeIdleOption(loadedKeyring.idleTimeoutMinutes));
                    setStatus("locked");
                    setLockReason("startup");
                } else {
                    keyringExistsInCloudRef.current = false;
                    setKeyring(null);
                    setStatus("uninitialized");
                    setLockReason(null);
                }
                const events = storageScope === "cloud" ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadSecurityAuditEvents"])(ownerId, 60) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadLocalAuditEvents"])();
                if (cancelled) return;
                setAuditEvents(events);
                auditTailHashRef.current = events.length > 0 ? events[events.length - 1].eventHash : undefined;
                if (storageScope === "cloud" && prevOwner !== ownerId) {
                    void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["appendSecurityAuditEvent"])(ownerId, {
                        eventType: "sign_in",
                        severity: "info",
                        summary: "ورود موفق با حساب گوگل تأییدشده.",
                        lastHashHint: events.length > 0 ? events[events.length - 1].eventHash : undefined
                    }).then((ev)=>{
                        if (!cancelled) {
                            auditTailHashRef.current = ev.eventHash;
                            setAuditEvents((prev)=>[
                                    ...prev,
                                    ev
                                ].slice(-100));
                        }
                    }).catch(()=>{});
                }
            } catch  {
                if (!cancelled) {
                    setStatus("uninitialized");
                }
            } finally{
                if (!cancelled) setIsLoadingKeyring(false);
            }
        };
        void loadAll();
        return ()=>{
            cancelled = true;
        };
    }, [
        authReady,
        ownerId,
        storageScope,
        wipeRamKeys
    ]);
    const lockVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((reason = "manual")=>{
        if (status !== "unlocked") return;
        wipeRamKeys();
        setStatus("locked");
        setLockReason(reason);
        setNeedsPassphraseResetAfterRecovery(false);
        void logSecurityEvent("vault_locked", reason === "idle" ? "warning" : "info", reason === "idle" ? `قفل خودکار گاوصندوق پس از ${idleTimeoutMinutes} دقیقه عدم فعالیت و پاک‌سازی کلیدها از حافظه.` : "قفل دستی گاوصندوق و پاک‌سازی کلیدهای رمزنگاری از حافظه موقت.");
    }, [
        status,
        wipeRamKeys,
        logSecurityEvent,
        idleTimeoutMinutes
    ]);
    // Idle inactivity watcher (only active when vault is unlocked)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (status !== "unlocked") return;
        lastActivityRef.current = Date.now();
        let lastMouseMark = 0;
        const markActivity = ()=>{
            lastActivityRef.current = Date.now();
        };
        const markMouseMove = ()=>{
            const now = Date.now();
            if (now - lastMouseMark > 5000) {
                lastMouseMark = now;
                lastActivityRef.current = now;
            }
        };
        window.addEventListener("pointerdown", markActivity, {
            passive: true
        });
        window.addEventListener("keydown", markActivity, {
            passive: true
        });
        window.addEventListener("touchstart", markActivity, {
            passive: true
        });
        window.addEventListener("mousemove", markMouseMove, {
            passive: true
        });
        const interval = window.setInterval(()=>{
            const idleMs = Date.now() - lastActivityRef.current;
            if (idleMs >= idleTimeoutMinutes * 60 * 1000) {
                lockVault("idle");
            }
        }, 10_000);
        return ()=>{
            window.removeEventListener("pointerdown", markActivity);
            window.removeEventListener("keydown", markActivity);
            window.removeEventListener("touchstart", markActivity);
            window.removeEventListener("mousemove", markMouseMove);
            window.clearInterval(interval);
        };
    }, [
        status,
        idleTimeoutMinutes,
        lockVault
    ]);
    const persistKeyring = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (nextKeyring)=>{
        if (storageScope === "cloud") {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveVaultKeyringToFirestore"])(ownerId, nextKeyring, keyringExistsInCloudRef.current);
            keyringExistsInCloudRef.current = true;
        } else {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$vault$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveLocalVaultKeyring"])(nextKeyring);
        }
        setKeyring(nextKeyring);
    }, [
        ownerId,
        storageScope
    ]);
    const setupVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (passphrase, workspaceIds)=>{
        setIsVaultBusy(true);
        try {
            const sanitizedIds = workspaceIds.map((id)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(id, "ws"));
            const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createVaultKeyring"])({
                uid: ownerId,
                passphrase,
                workspaceIds: sanitizedIds,
                idleTimeoutMinutes
            });
            await persistKeyring(created.keyring);
            kekRef.current = created.kek;
            recoveryKekRef.current = created.recoveryKek;
            recoveryKeyRef.current = created.recoveryKey;
            workspaceDeksRef.current = created.workspaceDeks;
            lastActivityRef.current = Date.now();
            lastLocalStepUpRef.current = Date.now();
            setStatus("unlocked");
            setLockReason(null);
            setFailedAttempts(0);
            setLockoutUntilMs(null);
            setNeedsPassphraseResetAfterRecovery(false);
            await logSecurityEvent("vault_setup", "info", `راه‌اندازی گاوصندوق رمزنگاری صفر-دانش (PBKDF2-SHA256 ۶۰۰٬۰۰۰ تکرار + AES-256-GCM) برای ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(sanitizedIds.length)} فضای کاری.`);
            return created.recoveryKey;
        } finally{
            setIsVaultBusy(false);
        }
    }, [
        ownerId,
        idleTimeoutMinutes,
        persistKeyring,
        logSecurityEvent
    ]);
    const unlockVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (secret, mode)=>{
        if (!keyring) {
            throw new Error("کلیددان گاوصندوق هنوز ایجاد نشده است.");
        }
        if (lockoutUntilMs && Date.now() < lockoutUntilMs) {
            const remaining = Math.ceil((lockoutUntilMs - Date.now()) / 1000);
            throw new Error(`به دلیل تلاش‌های ناموفق متوالی، لطفاً ${remaining} ثانیه دیگر تلاش کنید.`);
        }
        setIsVaultBusy(true);
        try {
            const unlocked = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["unlockVaultKeyring"])({
                uid: ownerId,
                keyring,
                secret,
                mode
            });
            kekRef.current = unlocked.kek;
            recoveryKekRef.current = unlocked.recoveryKek;
            recoveryKeyRef.current = unlocked.recoveryKey;
            workspaceDeksRef.current = unlocked.workspaceDeks;
            lastActivityRef.current = Date.now();
            if (mode === "passphrase") {
                lastLocalStepUpRef.current = Date.now();
            }
            setStatus("unlocked");
            setLockReason(null);
            setFailedAttempts(0);
            setLockoutUntilMs(null);
            setNeedsPassphraseResetAfterRecovery(mode === "recovery");
            await logSecurityEvent("vault_unlock", mode === "recovery" ? "warning" : "info", mode === "recovery" ? "بازگشایی گاوصندوق با کلید بازیابی اضطراری (نیاز به تنظیم عبارت عبور جدید)." : "بازگشایی موفق گاوصندوق با عبارت عبور کاربر.");
        } catch (err) {
            const nextFails = failedAttempts + 1;
            setFailedAttempts(nextFails);
            if (nextFails >= 5) {
                const cooldownSec = Math.min(300, (nextFails - 4) * 30);
                setLockoutUntilMs(Date.now() + cooldownSec * 1000);
            }
            await logSecurityEvent("vault_unlock_failed", nextFails >= 5 ? "critical" : "warning", `تلاش ناموفق برای بازگشایی گاوصندوق (تعداد خطا: ${nextFails}).`);
            throw err;
        } finally{
            setIsVaultBusy(false);
        }
    }, [
        keyring,
        lockoutUntilMs,
        ownerId,
        failedAttempts,
        logSecurityEvent
    ]);
    const ensureWorkspaceDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId)=>{
        if (status !== "unlocked" || !keyring) return null;
        const sanitized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(workspaceId, "ws");
        const existing = workspaceDeksRef.current.get(sanitized);
        if (existing) return existing;
        if (!kekRef.current || !recoveryKekRef.current) return null;
        const provisioned = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["provisionWorkspaceDek"])({
            uid: ownerId,
            keyring,
            workspaceId: sanitized,
            kek: kekRef.current,
            recoveryKek: recoveryKekRef.current
        });
        workspaceDeksRef.current.set(sanitized, provisioned.dek);
        await persistKeyring(provisioned.keyring);
        return provisioned.dek;
    }, [
        status,
        keyring,
        ownerId,
        persistKeyring
    ]);
    const requestStepUp = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (actionLabel)=>{
        if (storageScope === "cloud") {
            const nowSec = Math.floor(Date.now() / 1000);
            if (sessionAuthTimeSec && nowSec - sessionAuthTimeSec <= STEP_UP_FRESHNESS_SECONDS) {
                return true;
            }
            return new Promise((resolve)=>{
                stepUpResolverRef.current = resolve;
                setStepUpPrompt({
                    actionLabel,
                    mode: "google"
                });
            });
        }
        if (status !== "unlocked") {
            return true;
        }
        if (Date.now() - lastLocalStepUpRef.current <= STEP_UP_FRESHNESS_SECONDS * 1000) {
            return true;
        }
        return new Promise((resolve)=>{
            stepUpResolverRef.current = resolve;
            setStepUpPrompt({
                actionLabel,
                mode: "passphrase"
            });
        });
    }, [
        storageScope,
        sessionAuthTimeSec,
        status
    ]);
    const completeStepUpWithGoogle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            await performStepUpReauth();
            await logSecurityEvent("step_up_verified", "info", `تأیید هویت مجدد گوگل برای «${stepUpPrompt?.actionLabel ?? "عملیات حساس"}» انجام شد.`);
            setStepUpPrompt(null);
            stepUpResolverRef.current?.(true);
            stepUpResolverRef.current = null;
            return true;
        } catch  {
            return false;
        }
    }, [
        performStepUpReauth,
        logSecurityEvent,
        stepUpPrompt?.actionLabel
    ]);
    const completeStepUpWithPassphrase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (passphrase)=>{
        if (!keyring) return false;
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["unlockVaultKeyring"])({
                uid: ownerId,
                keyring,
                secret: passphrase,
                mode: "passphrase"
            });
            lastLocalStepUpRef.current = Date.now();
            await logSecurityEvent("step_up_verified", "info", `تأیید هویت مجدد عبارت عبور برای «${stepUpPrompt?.actionLabel ?? "عملیات حساس"}» انجام شد.`);
            setStepUpPrompt(null);
            stepUpResolverRef.current?.(true);
            stepUpResolverRef.current = null;
            return true;
        } catch  {
            return false;
        }
    }, [
        keyring,
        ownerId,
        logSecurityEvent,
        stepUpPrompt?.actionLabel
    ]);
    const cancelStepUp = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        setStepUpPrompt(null);
        stepUpResolverRef.current?.(false);
        stepUpResolverRef.current = null;
    }, []);
    const rotatePassphrase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (newPassphrase)=>{
        if (!keyring || status !== "unlocked") {
            throw new Error("برای تغییر عبارت عبور، ابتدا گاوصندوق را باز کنید.");
        }
        const authorized = await requestStepUp("چرخش عبارت عبور گاوصندوق");
        if (!authorized) {
            throw new Error("تأیید هویت مجدد لغو شد.");
        }
        setIsVaultBusy(true);
        try {
            const rotated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["rotateVaultPassphrase"])({
                uid: ownerId,
                keyring,
                newPassphrase,
                workspaceDeks: workspaceDeksRef.current
            });
            await persistKeyring(rotated.keyring);
            kekRef.current = rotated.kek;
            recoveryKekRef.current = rotated.recoveryKek;
            recoveryKeyRef.current = rotated.newRecoveryKey;
            lastLocalStepUpRef.current = Date.now();
            setNeedsPassphraseResetAfterRecovery(false);
            await logSecurityEvent("passphrase_rotated", "warning", `عبارت عبور گاوصندوق و کلید بازیابی چرخش یافتند (نسخه کلید ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.keyring.keyVersion)}).`);
            return rotated.newRecoveryKey;
        } finally{
            setIsVaultBusy(false);
        }
    }, [
        keyring,
        status,
        requestStepUp,
        ownerId,
        persistKeyring,
        logSecurityEvent
    ]);
    const rotateActiveWorkspaceDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceId)=>{
        if (!keyring || status !== "unlocked") return null;
        if (!kekRef.current || !recoveryKekRef.current) {
            throw new Error("برای چرخش کلید فضای کاری، ابتدا عبارت عبور جدید خود را تنظیم کنید.");
        }
        const authorized = await requestStepUp("چرخش کلید رمزنگاری فضای کاری");
        if (!authorized) return null;
        setIsVaultBusy(true);
        try {
            const sanitized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(workspaceId, "ws");
            const rotated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["rotateWorkspaceDek"])({
                uid: ownerId,
                keyring,
                workspaceId: sanitized,
                kek: kekRef.current,
                recoveryKek: recoveryKekRef.current
            });
            workspaceDeksRef.current.set(sanitized, rotated.newDek);
            await persistKeyring(rotated.keyring);
            await logSecurityEvent("dek_rotated", "warning", `کلید رمزنگاری اختصاصی (DEK) فضای کاری «${sanitized}» به نسخه ${rotated.newDekVersion} چرخش یافت.`);
            return {
                newDek: rotated.newDek,
                newDekVersion: rotated.newDekVersion
            };
        } finally{
            setIsVaultBusy(false);
        }
    }, [
        keyring,
        status,
        requestStepUp,
        ownerId,
        persistKeyring,
        logSecurityEvent
    ]);
    const ensureGlobalLibraryDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        return ensureWorkspaceDek(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"]);
    }, [
        ensureWorkspaceDek
    ]);
    const rotateGlobalLibraryDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if (!keyring || status !== "unlocked") return null;
        if (!kekRef.current || !recoveryKekRef.current) {
            throw new Error("برای چرخش کلید مخزن سراسری، ابتدا عبارت عبور جدید خود را تنظیم کنید.");
        }
        const authorized = await requestStepUp("چرخش کلید اختصاصی مخزن سراسری");
        if (!authorized) return null;
        setIsVaultBusy(true);
        try {
            const rotated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["rotateWorkspaceDek"])({
                uid: ownerId,
                keyring,
                workspaceId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"],
                kek: kekRef.current,
                recoveryKek: recoveryKekRef.current
            });
            workspaceDeksRef.current.set(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], rotated.newDek);
            await persistKeyring(rotated.keyring);
            await logSecurityEvent("global_dek_rotated", "warning", `کلید رمزنگاری اختصاصی مخزن سراسری (Global DEK) به نسخه ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.newDekVersion)} چرخش یافت.`);
            return {
                newDek: rotated.newDek,
                newDekVersion: rotated.newDekVersion
            };
        } finally{
            setIsVaultBusy(false);
        }
    }, [
        keyring,
        status,
        requestStepUp,
        ownerId,
        persistKeyring,
        logSecurityEvent
    ]);
    const revealRecoveryKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if (status !== "unlocked") return null;
        const authorized = await requestStepUp("مشاهده و پشتیبان‌گیری کلید بازیابی");
        if (!authorized) return null;
        if (!recoveryKeyRef.current) return null;
        await logSecurityEvent("recovery_exported", "warning", "کلید بازیابی اضطراری گاوصندوق پس از تأیید هویت مجدد مشاهده شد.");
        return recoveryKeyRef.current;
    }, [
        status,
        requestStepUp,
        logSecurityEvent
    ]);
    const updateIdleTimeout = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (minutes)=>{
        setIdleTimeoutMinutes(minutes);
        lastActivityRef.current = Date.now();
        if (keyring) {
            const updated = {
                ...keyring,
                idleTimeoutMinutes: minutes
            };
            await persistKeyring(updated);
        }
    }, [
        keyring,
        persistKeyring
    ]);
    const getVaultEncryptionContext = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        if (status !== "unlocked" || workspaceDeksRef.current.size === 0) {
            return undefined;
        }
        return {
            workspaceDeks: workspaceDeksRef.current,
            keyVersion: keyring?.keyVersion ?? 1
        };
    }, [
        status,
        keyring?.keyVersion
    ]);
    const getLocalCacheDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        if (status !== "unlocked") return null;
        return workspaceDeksRef.current.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["LOCAL_CACHE_DEK_ID"]) ?? null;
    }, [
        status
    ]);
    const openSetupDialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>setIsSetupDialogOpen(true), []);
    const closeSetupDialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>setIsSetupDialogOpen(false), []);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>({
            status,
            storageScope,
            ownerId,
            keyring,
            keyVersion: keyring?.keyVersion ?? 0,
            idleTimeoutMinutes,
            lockReason,
            failedAttempts,
            lockoutUntilMs,
            isLoadingKeyring,
            isVaultBusy,
            needsPassphraseResetAfterRecovery,
            auditEvents,
            auditVerification,
            isLoadingAudit,
            isSetupDialogOpen,
            stepUpPrompt,
            openSetupDialog,
            closeSetupDialog,
            getVaultEncryptionContext,
            getLocalCacheDek,
            setupVault,
            unlockVault,
            lockVault,
            ensureWorkspaceDek,
            ensureGlobalLibraryDek,
            rotatePassphrase,
            rotateActiveWorkspaceDek,
            rotateGlobalLibraryDek,
            revealRecoveryKey,
            updateIdleTimeout,
            requestStepUp,
            completeStepUpWithGoogle,
            completeStepUpWithPassphrase,
            cancelStepUp,
            logSecurityEvent,
            refreshAuditLogs,
            verifyAuditLogsIntegrity
        }), [
        status,
        storageScope,
        ownerId,
        keyring,
        idleTimeoutMinutes,
        lockReason,
        failedAttempts,
        lockoutUntilMs,
        isLoadingKeyring,
        isVaultBusy,
        needsPassphraseResetAfterRecovery,
        auditEvents,
        auditVerification,
        isLoadingAudit,
        isSetupDialogOpen,
        stepUpPrompt,
        openSetupDialog,
        closeSetupDialog,
        getVaultEncryptionContext,
        getLocalCacheDek,
        setupVault,
        unlockVault,
        lockVault,
        ensureWorkspaceDek,
        ensureGlobalLibraryDek,
        rotatePassphrase,
        rotateActiveWorkspaceDek,
        rotateGlobalLibraryDek,
        revealRecoveryKey,
        updateIdleTimeout,
        requestStepUp,
        completeStepUpWithGoogle,
        completeStepUpWithPassphrase,
        cancelStepUp,
        logSecurityEvent,
        refreshAuditLogs,
        verifyAuditLogsIntegrity
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(VaultContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/providers/vault-provider.tsx",
        lineNumber: 827,
        columnNumber: 5
    }, this);
}
function useVault() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(VaultContext);
    if (!ctx) {
        throw new Error("useVault must be used within a VaultProvider.");
    }
    return ctx;
}
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__73a93807._.js.map