module.exports = [
"[project]/.next-internal/server/app/api/system/status/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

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
    "proxyFormDataToBackend",
    ()=>proxyFormDataToBackend,
    "proxyJsonPayloadToBackend",
    ()=>proxyJsonPayloadToBackend,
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
function buildForwardHeaders(request, includeContentType) {
    const headers = new Headers();
    request.headers.forEach((value, key)=>{
        const lower = key.toLowerCase();
        if (HOP_BY_HOP_HEADERS.has(lower)) return;
        if (!includeContentType && lower === "content-type") return;
        headers.set(key, value);
    });
    headers.set("X-Forwarded-By", "lenz-nextjs-proxy");
    const requestId = headers.get("X-Request-ID") || (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 16) : `req_${Date.now().toString(36)}`);
    headers.set("X-Request-ID", requestId);
    return {
        headers,
        requestId
    };
}
async function proxyJsonPayloadToBackend(request, backendPath, payload, options) {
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
    const targetUrl = `${baseUrl}${normalizedPath}`;
    const { headers, requestId } = buildForwardHeaders(request, false);
    const method = (options?.overrideMethod || "POST").toUpperCase();
    const bodyStr = payload !== undefined ? JSON.stringify(payload) : undefined;
    if (bodyStr !== undefined) {
        headers.set("Content-Type", "application/json");
    }
    try {
        const upstream = await fetch(targetUrl, {
            method,
            headers,
            body: bodyStr,
            redirect: "manual",
            cache: "no-store",
            signal: AbortSignal.timeout(options?.timeoutMs ?? DEFAULT_UPSTREAM_TIMEOUT_MS)
        });
        if (options?.transformResponse) {
            const parsed = await upstream.json().catch(()=>({}));
            const adapted = options.transformResponse(parsed, upstream.status);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(adapted, {
                status: upstream.status,
                headers: {
                    "Cache-Control": "no-store",
                    "X-Request-ID": upstream.headers.get("X-Request-ID") || requestId
                }
            });
        }
        const respHeaders = new Headers();
        upstream.headers.forEach((value, key)=>{
            const lower = key.toLowerCase();
            if (!HOP_BY_HOP_HEADERS.has(lower)) {
                respHeaders.set(key, value);
            }
        });
        respHeaders.set("X-Request-ID", upstream.headers.get("X-Request-ID") || requestId);
        respHeaders.set("Cache-Control", "no-store");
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
async function proxyFormDataToBackend(request, backendPath, formData, options) {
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
    const targetUrl = `${baseUrl}${normalizedPath}`;
    const { headers, requestId } = buildForwardHeaders(request, false);
    try {
        const upstream = await fetch(targetUrl, {
            method: "POST",
            headers,
            body: formData,
            redirect: "manual",
            cache: "no-store",
            signal: AbortSignal.timeout(options?.timeoutMs ?? DEFAULT_UPSTREAM_TIMEOUT_MS)
        });
        const respHeaders = new Headers();
        upstream.headers.forEach((value, key)=>{
            const lower = key.toLowerCase();
            if (!HOP_BY_HOP_HEADERS.has(lower)) {
                respHeaders.set(key, value);
            }
        });
        respHeaders.set("X-Request-ID", upstream.headers.get("X-Request-ID") || requestId);
        respHeaders.set("Cache-Control", "no-store");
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
"[project]/lib/backend-proxy-adapters.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Pure request/response adapters between legacy Next.js API routes (camelCase)
 * and the FastAPI v2 backend (strict snake_case `ApiModel` with extra="forbid"),
 * plus defensive snake_case/camelCase response normalizers for client consumers.
 */ __turbopack_context__.s([
    "adaptConnectionTestResponse",
    ()=>adaptConnectionTestResponse,
    "adaptLegacyArtifactRequest",
    ()=>adaptLegacyArtifactRequest,
    "adaptLegacyConnectionTestRequest",
    ()=>adaptLegacyConnectionTestRequest,
    "adaptLegacyDirectoryRequest",
    ()=>adaptLegacyDirectoryRequest,
    "adaptLegacyIngestFormData",
    ()=>adaptLegacyIngestFormData,
    "adaptLegacyIngestJsonRequest",
    ()=>adaptLegacyIngestJsonRequest,
    "adaptLegacyResearchRequest",
    ()=>adaptLegacyResearchRequest,
    "adaptLegacyTransformRequest",
    ()=>adaptLegacyTransformRequest,
    "normalizeIngestionProgress",
    ()=>normalizeIngestionProgress,
    "normalizeSystemStatus",
    ()=>normalizeSystemStatus,
    "normalizeUploadResult",
    ()=>normalizeUploadResult,
    "normalizeVaultPolicyResult",
    ()=>normalizeVaultPolicyResult
]);
const VALID_CONNECTION_KINDS = new Set([
    "llm",
    "embedding",
    "reranker",
    "ollama",
    "vllm",
    "openai_compatible"
]);
const LEGACY_TO_BACKEND_ARTIFACT_KIND = {
    executive_brief: "executive_brief",
    study_guide: "study_guide",
    faq: "faq",
    timeline: "timeline",
    audio_script: "audio_script",
    slides: "slides",
    flashcards: "flashcards",
    mind_map: "mind_map",
    comparison_matrix: "comparison_matrix",
    // Legacy frontend ArtifactKind mappings
    mindmap: "mind_map",
    summary: "executive_brief",
    podcast: "audio_script",
    quiz: "faq",
    document: "study_guide",
    webpage: "executive_brief",
    infographic: "comparison_matrix"
};
function asString(v, fallback = "") {
    return typeof v === "string" ? v.trim() : fallback;
}
function asOptionalString(v) {
    const s = asString(v);
    return s.length > 0 ? s : null;
}
function asStringArray(v) {
    if (!Array.isArray(v)) return [];
    return v.filter((x)=>typeof x === "string" && x.trim().length > 0).map((x)=>x.trim());
}
function asRecord(v) {
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function extractDocumentIds(raw) {
    const direct = asStringArray(raw.document_ids ?? raw.documentIds ?? raw.source_doc_ids ?? raw.sourceDocIds);
    if (direct.length > 0) return direct;
    if (Array.isArray(raw.documents)) {
        return raw.documents.map((item)=>item && typeof item === "object" ? asString(item.id) : "").filter(Boolean);
    }
    return [];
}
function adaptLegacyResearchRequest(raw) {
    const history = Array.isArray(raw.history) ? raw.history.filter((h)=>Boolean(h && typeof h === "object")).map((h)=>({
            role: asString(h.role, "user"),
            content: asString(h.content, "")
        })).filter((h)=>h.content.length > 0) : [];
    return {
        path: "/api/v2/research/query",
        body: {
            workspace_id: asString(raw.workspace_id ?? raw.workspaceId, "default"),
            thread_id: asOptionalString(raw.thread_id ?? raw.threadId),
            query: asString(raw.query),
            mode: asString(raw.mode, "grounded"),
            mentioned_doc_ids: asStringArray(raw.mentioned_doc_ids ?? raw.mentionedDocIds),
            mentioned_folder_ids: asStringArray(raw.mentioned_folder_ids ?? raw.mentionedFolderIds),
            include_global_library: raw.include_global_library !== undefined ? Boolean(raw.include_global_library) : raw.includeGlobalLibrary !== undefined ? Boolean(raw.includeGlobalLibrary) : true,
            rag_config: asRecord(raw.rag_config ?? raw.ragConfig),
            air_gapped: raw.air_gapped !== undefined ? raw.air_gapped !== false : raw.airGapped !== false,
            history
        }
    };
}
function adaptLegacyIngestJsonRequest(raw) {
    const action = asString(raw.action, "ingest_document");
    const airGapped = raw.air_gapped !== undefined ? raw.air_gapped !== false : raw.airGapped !== false;
    const ragConfig = asRecord(raw.rag_config ?? raw.ragConfig);
    if (action === "reindex_document") {
        const docObj = asRecord(raw.document);
        const docId = asString(raw.document_id ?? raw.documentId ?? docObj.id);
        if (!docId) {
            throw new Error("شناسه سند برای بازنمایه‌سازی ارسال نشده است.");
        }
        return {
            path: `/api/v2/ingestion/documents/${encodeURIComponent(docId)}/reindex`,
            method: "POST"
        };
    }
    if (action === "retry_failed_sections") {
        const docObj = asRecord(raw.document);
        const docId = asString(raw.document_id ?? raw.documentId ?? docObj.id);
        if (!docId) {
            throw new Error("شناسه سند برای استخراج مجدد بخش‌ها ارسال نشده است.");
        }
        const sectionIdsRaw = raw.section_ids ?? raw.sectionIds;
        return {
            path: `/api/v2/ingestion/documents/${encodeURIComponent(docId)}/retry-sections`,
            body: {
                section_ids: Array.isArray(sectionIdsRaw) ? asStringArray(sectionIdsRaw) : null,
                rag_config: ragConfig,
                air_gapped: airGapped
            }
        };
    }
    if (action === "reembed_workspace") {
        const idx = asRecord(raw.targetIndex ?? raw.target_index ?? raw);
        const indexId = asString(idx.id ?? idx.index_id ?? idx.indexId);
        const modelId = asString(idx.modelId ?? idx.model_id);
        const runnerKind = asString(idx.runnerKind ?? idx.runner_kind, "openai_compatible");
        const dimensions = Number(idx.dimensions ?? 768);
        if (!indexId || !modelId) {
            throw new Error("مشخصات ایندکس مقصد برای بازبرداری‌سازی کامل نیست.");
        }
        return {
            path: "/api/v2/ingestion/indexes/activate",
            body: {
                index_id: indexId,
                model_id: modelId,
                runner_kind: runnerKind,
                dimensions: Number.isFinite(dimensions) && dimensions > 0 ? Math.trunc(dimensions) : 768,
                cosine_floor: Number(idx.cosineFloor ?? idx.cosine_floor ?? 0.32),
                semantic_weight: Number(idx.semanticWeight ?? idx.semantic_weight ?? 0.58)
            }
        };
    }
    return {
        path: "/api/v2/ingestion/text",
        body: {
            workspace_id: asOptionalString(raw.workspace_id ?? raw.workspaceId),
            is_global: Boolean(raw.is_global ?? raw.isGlobal ?? false),
            folder_id: asOptionalString(raw.folder_id ?? raw.folderId),
            title: asString(raw.title, "سند جدید"),
            format: asString(raw.format, "md"),
            raw_text: typeof (raw.raw_text ?? raw.rawText) === "string" ? String(raw.raw_text ?? raw.rawText) : "",
            supersedes_doc_id: asOptionalString(raw.supersedes_doc_id ?? raw.supersedesDocId),
            rag_config: ragConfig,
            air_gapped: airGapped,
            is_redacted_for_server: Boolean(raw.is_redacted_for_server ?? raw.isRedactedForServer ?? false)
        }
    };
}
function adaptLegacyIngestFormData(incoming) {
    const out = new FormData();
    const file = incoming.get("file");
    if (file !== null) {
        out.append("file", file);
    }
    const workspaceId = asOptionalString(incoming.get("workspace_id") ?? incoming.get("workspaceId"));
    if (workspaceId) out.append("workspace_id", workspaceId);
    const isGlobal = incoming.get("is_global") ?? incoming.get("isGlobal");
    out.append("is_global", String(isGlobal === "true"));
    const folderId = asOptionalString(incoming.get("folder_id") ?? incoming.get("folderId"));
    if (folderId) out.append("folder_id", folderId);
    const supersedesId = asOptionalString(incoming.get("supersedes_doc_id") ?? incoming.get("supersedesDocId"));
    if (supersedesId) out.append("supersedes_doc_id", supersedesId);
    const airGapped = incoming.get("air_gapped") ?? incoming.get("airGapped");
    out.append("air_gapped", String(airGapped !== "false"));
    const isRedacted = incoming.get("is_redacted_for_server") ?? incoming.get("isRedactedForServer");
    out.append("is_redacted_for_server", String(isRedacted === "true"));
    const ragConfig = incoming.get("rag_config") ?? incoming.get("ragConfig");
    out.append("rag_config", typeof ragConfig === "string" && ragConfig.trim() ? ragConfig : "{}");
    return out;
}
function adaptLegacyTransformRequest(raw) {
    const pageStartNum = Number(raw.page_start ?? raw.pageStart ?? 1);
    const pageEndRaw = raw.page_end ?? raw.pageEnd;
    const pageEndNum = pageEndRaw !== undefined && pageEndRaw !== null ? Number(pageEndRaw) : null;
    return {
        path: "/api/v2/transforms/execute",
        body: {
            operation: asString(raw.operation),
            workspace_id: asOptionalString(raw.workspace_id ?? raw.workspaceId),
            document_ids: extractDocumentIds(raw),
            output_title: asOptionalString(raw.output_title ?? raw.outputTitle ?? raw.customTitle),
            watermark_text: asString(raw.watermark_text ?? raw.watermarkText, "CONFIDENTIAL — LENZ RESEARCH"),
            page_start: Number.isFinite(pageStartNum) && pageStartNum >= 1 ? Math.trunc(pageStartNum) : 1,
            page_end: pageEndNum !== null && Number.isFinite(pageEndNum) ? Math.trunc(pageEndNum) : null
        }
    };
}
function adaptLegacyConnectionTestRequest(raw) {
    const rawKind = asString(raw.kind, "openai_compatible").toLowerCase();
    const kind = VALID_CONNECTION_KINDS.has(rawKind) ? rawKind : "openai_compatible";
    return {
        path: "/api/v2/connections/test",
        body: {
            kind,
            base_url: asString(raw.base_url ?? raw.baseUrl),
            air_gapped: raw.air_gapped !== undefined ? raw.air_gapped !== false : raw.airGapped !== false
        }
    };
}
function adaptConnectionTestResponse(backendData, displayName = "اتصال API") {
    if (typeof backendData.status === "string") {
        return backendData;
    }
    const ok = Boolean(backendData.ok);
    const endpoint = asString(backendData.endpoint);
    const models = Array.isArray(backendData.models) ? backendData.models : [];
    const latencyMs = typeof backendData.latencyMs === "number" ? backendData.latencyMs : undefined;
    const errMsg = asString(backendData.error ?? backendData.detail);
    return {
        status: ok ? "connected" : "error",
        normalizedUrl: endpoint || undefined,
        models,
        latencyMs,
        message: ok ? `درگاه «${displayName}» متصل و پاسخ‌گو است (${models.length} مدل شناسایی شد).` : errMsg || `برقراری ارتباط با «${displayName}» ناموفق بود.`
    };
}
function adaptLegacyArtifactRequest(raw) {
    const rawKind = asString(raw.kind, "executive_brief").toLowerCase();
    const mappedKind = LEGACY_TO_BACKEND_ARTIFACT_KIND[rawKind] ?? "executive_brief";
    return {
        path: "/api/v2/studio/artifacts/generate",
        body: {
            workspace_id: asString(raw.workspace_id ?? raw.workspaceId, "default"),
            kind: mappedKind,
            title: asOptionalString(raw.title),
            source_doc_ids: extractDocumentIds(raw),
            instructions: asString(raw.instructions, ""),
            rag_config: asRecord(raw.rag_config ?? raw.ragConfig),
            air_gapped: raw.air_gapped !== undefined ? raw.air_gapped !== false : raw.airGapped !== false
        }
    };
}
function adaptLegacyDirectoryRequest(raw) {
    const sizeBytesNum = Number(raw.size_bytes ?? raw.sizeBytes ?? 0);
    const allowUploadsRaw = raw.allow_uploads ?? raw.allowUploads;
    return {
        path: "/api/v2/workspaces/directories/action",
        body: {
            action: asString(raw.action),
            workspace_id: asOptionalString(raw.workspace_id ?? raw.workspaceId),
            is_global: Boolean(raw.is_global ?? raw.isGlobal ?? false),
            folder_id: asOptionalString(raw.folder_id ?? raw.folderId),
            parent_id: asOptionalString(raw.parent_id ?? raw.parentId),
            name: asOptionalString(raw.name),
            description: typeof raw.description === "string" ? String(raw.description) : null,
            allow_uploads: typeof allowUploadsRaw === "boolean" ? allowUploadsRaw : null,
            policy: raw.policy && typeof raw.policy === "object" ? raw.policy : null,
            delete_mode: asString(raw.delete_mode ?? raw.deleteMode, "move_up"),
            file_name: asOptionalString(raw.file_name ?? raw.fileName),
            format: asString(raw.format, "txt"),
            size_bytes: Number.isFinite(sizeBytesNum) && sizeBytesNum >= 0 ? Math.trunc(sizeBytesNum) : 0
        }
    };
}
function normalizeUploadResult(raw) {
    const jobId = asString(raw.jobId ?? raw.job_id);
    const documentId = asString(raw.documentId ?? raw.document_id);
    const status = asString(raw.status, "queued");
    const progressUrl = asString(raw.progressUrl ?? raw.progress_url, jobId ? `/api/v2/ingestion/jobs/${encodeURIComponent(jobId)}/events` : "");
    return {
        jobId,
        documentId,
        status,
        progressUrl
    };
}
function normalizeIngestionProgress(raw) {
    const statusRaw = asString(raw.status, "queued");
    const status = statusRaw === "running" || statusRaw === "ready" || statusRaw === "failed" ? statusRaw : "queued";
    const pctNum = Number(raw.progressPct ?? raw.progress_pct ?? 0);
    return {
        jobId: asString(raw.jobId ?? raw.job_id),
        stage: asString(raw.stage, status),
        progressPct: Number.isFinite(pctNum) ? Math.max(0, Math.min(100, pctNum)) : 0,
        status,
        error: typeof raw.error === "string" ? raw.error : null
    };
}
function normalizeSystemStatus(raw) {
    return {
        status: raw.status === "ok" ? "ok" : "degraded",
        postgresConnected: Boolean(raw.postgresConnected ?? raw.postgres_connected),
        qdrantConnected: Boolean(raw.qdrantConnected ?? raw.qdrant_connected),
        redisConnected: Boolean(raw.redisConnected ?? raw.redis_connected),
        blobDriver: asString(raw.blobDriver ?? raw.blob_driver, "local"),
        geminiConfigured: Boolean(raw.geminiConfigured ?? raw.gemini_configured),
        requireApiAuth: Boolean(raw.requireApiAuth ?? raw.require_api_auth)
    };
}
function normalizeVaultPolicyResult(raw) {
    return {
        workspaceId: asString(raw.workspaceId ?? raw.workspace_id),
        vaultServerIndexingOptIn: Boolean(raw.vaultServerIndexingOptIn ?? raw.vault_server_indexing_opt_in),
        piiRedactionMode: asString(raw.piiRedactionMode ?? raw.pii_redaction_mode, "none"),
        qdrantPurged: Boolean(raw.qdrantPurged ?? raw.qdrant_purged)
    };
}
}),
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[externals]/node:dns/promises [external] (node:dns/promises, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:dns/promises", () => require("node:dns/promises"));

module.exports = mod;
}),
"[project]/firebase-applet-config.json (json)", ((__turbopack_context__) => {

__turbopack_context__.v(JSON.parse("{\"projectId\":\"ai-studio-applet-webapp-bd9ae\",\"appId\":\"1:497809236600:web:8ec8c7e90a7e4669cd438d\",\"apiKey\":\"AIzaSyCcbsCQh4jRF93gTcyR63oGD5zyq55k2ZQ\",\"authDomain\":\"ai-studio-applet-webapp-bd9ae.firebaseapp.com\",\"firestoreDatabaseId\":\"ai-studio-surfsense-8417ff0c-859f-40b8-b9fd-6d673f28dade\",\"storageBucket\":\"ai-studio-applet-webapp-bd9ae.firebasestorage.app\",\"messagingSenderId\":\"497809236600\",\"measurementId\":\"\",\"oAuthClientId\":\"497809236600-jbev2god0af38un9itel1thpnjdlcmk5.apps.googleusercontent.com\",\"recaptchaSiteKey\":\"\"}"));}),
"[project]/lib/security.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/lib/server-security.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authorizeApiRequest",
    ()=>authorizeApiRequest,
    "canAttachServerSecretForUrl",
    ()=>canAttachServerSecretForUrl,
    "checkApiRateLimit",
    ()=>checkApiRateLimit,
    "extractClientKey",
    ()=>extractClientKey,
    "readBoundedJson",
    ()=>readBoundedJson,
    "resetRateLimitStoreForTests",
    ()=>resetRateLimitStoreForTests,
    "setAppCheckPublicKeysForTests",
    ()=>setAppCheckPublicKeysForTests,
    "validateSafeHttpUrlWithDns",
    ()=>validateSafeHttpUrlWithDns,
    "verifyFirebaseAppCheckToken",
    ()=>verifyFirebaseAppCheckToken,
    "verifyFirebaseIdToken",
    ()=>verifyFirebaseIdToken,
    "verifySameOriginRequest",
    ()=>verifySameOriginRequest
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$dns$2f$promises__$5b$external$5d$__$28$node$3a$dns$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:dns/promises [external] (node:dns/promises, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__ = __turbopack_context__.i("[project]/firebase-applet-config.json (json)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
;
;
;
;
function isHostInEnvAllowlist(hostname, specificAllowlistEnv) {
    const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    const rawLists = [
        specificAllowlistEnv ? process.env[specificAllowlistEnv] : undefined,
        process.env.ALLOWED_OUTBOUND_HOSTS
    ].filter((v)=>typeof v === "string" && v.trim().length > 0).join(",");
    if (!rawLists) return false;
    const allowedHosts = rawLists.split(",").map((entry)=>entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean);
    return allowedHosts.some((allowed)=>cleanHost === allowed || allowed.startsWith("*.") && cleanHost.endsWith(allowed.slice(1)));
}
async function validateSafeHttpUrlWithDns(rawUrl, options = {}) {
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
            } catch  {
            // Invalid URL handled by validateSafeHttpUrl below
            }
        }
    }
    const baseCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrl"])(rawUrl, {
        allowPrivateHosts: effectiveAllowPrivate,
        allowLoopbackOnly: options.allowLoopbackOnly
    });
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
    // Loopback hostname (localhost) does not require external DNS check when loopback is permitted
    if ((effectiveAllowPrivate || options.allowLoopbackOnly) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(bareHost)) {
        return baseCheck;
    }
    try {
        const records = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$dns$2f$promises__$5b$external$5d$__$28$node$3a$dns$2f$promises$2c$__cjs$29$__["lookup"])(bareHost, {
            all: true,
            verbatim: true
        });
        if (!records || records.length === 0) {
            return {
                valid: false,
                error: "امکان تفکیک DNS برای نشانی واردشده وجود ندارد."
            };
        }
        for (const rec of records){
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudMetadataHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به آدرس متادیتای کلود اشاره دارد و مسدود شد."
                };
            }
            if (!effectiveAllowPrivate && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPrivateOrLoopbackHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به شبکه داخلی یا لوکال اشاره دارد و مسدود شد."
                };
            }
        }
    } catch  {
        // Fail closed when DNS resolution fails for non-offline external requests
        return {
            valid: false,
            error: "بررسی DNS نشانی واردشده ناموفق بود؛ از صحت دامنه مطمئن شوید."
        };
    }
    return baseCheck;
}
function canAttachServerSecretForUrl(rawUrl, specificAllowlistEnv) {
    let parsed;
    try {
        parsed = new URL(rawUrl);
    } catch  {
        return false;
    }
    const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!hostname || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudMetadataHost"])(hostname)) {
        return false;
    }
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(hostname)) {
        return true;
    }
    // External hosts must use HTTPS and be explicitly allowlisted on the server
    if (parsed.protocol !== "https:") {
        return false;
    }
    return isHostInEnvAllowlist(hostname, specificAllowlistEnv);
}
const GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const APP_CHECK_JWKS_URL = "https://firebaseappcheck.googleapis.com/v1/jwks";
const CERT_REFRESH_COOLDOWN_MS = 60_000;
let cachedCerts = null;
let cachedAppCheckKeys = null;
async function fetchFirebasePublicCerts(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedCerts && now < cachedCerts.expiresAt) {
        return cachedCerts.certs;
    }
    if (forceRefresh && cachedCerts && now - cachedCerts.fetchedAt < CERT_REFRESH_COOLDOWN_MS) {
        return cachedCerts.certs;
    }
    try {
        const res = await fetch(GOOGLE_CERTS_URL, {
            signal: AbortSignal.timeout(6000),
            redirect: "error"
        });
        if (!res.ok) return null;
        const certs = await res.json();
        if (!certs || typeof certs !== "object" || Array.isArray(certs)) return null;
        const cacheControl = res.headers.get("cache-control") ?? "";
        const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
        const ttlMs = (maxAgeMatch ? Number(maxAgeMatch[1]) : 3600) * 1000;
        cachedCerts = {
            certs,
            fetchedAt: now,
            expiresAt: now + Math.min(ttlMs, 6 * 3600 * 1000)
        };
        return certs;
    } catch  {
        return null;
    }
}
async function fetchAppCheckPublicKeys(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedAppCheckKeys && now < cachedAppCheckKeys.expiresAt) {
        return cachedAppCheckKeys.keysByKid;
    }
    if (forceRefresh && cachedAppCheckKeys && now - cachedAppCheckKeys.fetchedAt < CERT_REFRESH_COOLDOWN_MS) {
        return cachedAppCheckKeys.keysByKid;
    }
    try {
        const res = await fetch(APP_CHECK_JWKS_URL, {
            signal: AbortSignal.timeout(6000),
            redirect: "error"
        });
        if (!res.ok) return null;
        const body = await res.json();
        if (!body || !Array.isArray(body.keys)) return null;
        const keysByKid = new Map();
        for (const jwk of body.keys){
            if (typeof jwk.kid === "string" && jwk.kid && jwk.kty === "RSA") {
                try {
                    keysByKid.set(jwk.kid, (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createPublicKey"])({
                        key: jwk,
                        format: "jwk"
                    }));
                } catch  {
                // Skip malformed JWK entry
                }
            }
        }
        const cacheControl = res.headers.get("cache-control") ?? "";
        const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
        const ttlMs = (maxAgeMatch ? Number(maxAgeMatch[1]) : 3600) * 1000;
        cachedAppCheckKeys = {
            keysByKid,
            fetchedAt: now,
            expiresAt: now + Math.min(ttlMs, 6 * 3600 * 1000)
        };
        return keysByKid;
    } catch  {
        return null;
    }
}
function setAppCheckPublicKeysForTests(keys) {
    if (!keys) {
        cachedAppCheckKeys = null;
        return;
    }
    const now = Date.now();
    cachedAppCheckKeys = {
        keysByKid: keys,
        fetchedAt: now,
        expiresAt: now + 60_000
    };
}
function base64UrlDecode(input) {
    if (!/^[A-Za-z0-9_-]+$/.test(input)) {
        throw new Error("Invalid base64url segment");
    }
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - padded.length % 4) % 4;
    return Buffer.from(padded + "=".repeat(padLen), "base64");
}
const CLOCK_SKEW_SECONDS = 300;
const MAX_ID_TOKEN_LIFETIME_SECONDS = 7200;
async function verifyFirebaseIdToken(token, options = {}) {
    if (!token || token.length > 8192) {
        return {
            authenticated: false,
            error: "توکن احراز هویت نامعتبر است."
        };
    }
    const parts = token.split(".");
    if (parts.length !== 3) {
        return {
            authenticated: false,
            error: "توکن احراز هویت نامعتبر است."
        };
    }
    try {
        const header = JSON.parse(base64UrlDecode(parts[0]).toString("utf8"));
        const payload = JSON.parse(base64UrlDecode(parts[1]).toString("utf8"));
        const projectId = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].projectId;
        const nowSec = Math.floor(Date.now() / 1000);
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length > 128 || typeof payload.sub !== "string" || payload.sub.length < 1 || payload.sub.length > 128 || payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}` || typeof payload.exp !== "number" || payload.exp <= nowSec || typeof payload.iat !== "number" || payload.iat > nowSec + CLOCK_SKEW_SECONDS || payload.exp - payload.iat > MAX_ID_TOKEN_LIFETIME_SECONDS || typeof payload.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SECONDS || typeof payload.auth_time === "number" && payload.auth_time > nowSec + CLOCK_SKEW_SECONDS) {
            return {
                authenticated: false,
                error: "توکن احراز هویت منقضی یا نامعتبر است."
            };
        }
        const envMaxAge = Number(process.env.MAX_AUTH_AGE_SECONDS);
        const maxAuthAgeSec = options.maxAuthAgeSec ?? (Number.isFinite(envMaxAge) && envMaxAge > 0 ? envMaxAge : undefined);
        if (maxAuthAgeSec && (typeof payload.auth_time !== "number" || nowSec - payload.auth_time > maxAuthAgeSec)) {
            return {
                authenticated: false,
                error: "نشست احراز هویت قدیمی شده است؛ لطفاً دوباره وارد شوید."
            };
        }
        let certs = await fetchFirebasePublicCerts(false);
        let cert = certs && Object.prototype.hasOwnProperty.call(certs, header.kid) ? certs[header.kid] : undefined;
        if (!cert) {
            certs = await fetchFirebasePublicCerts(true);
            cert = certs && Object.prototype.hasOwnProperty.call(certs, header.kid) ? certs[header.kid] : undefined;
        }
        if (!cert || typeof cert !== "string") {
            return {
                authenticated: false,
                error: "کلید عمومی امضای توکن یافت نشد."
            };
        }
        const verifier = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createVerify"])("RSA-SHA256");
        verifier.update(`${parts[0]}.${parts[1]}`);
        verifier.end();
        const validSig = verifier.verify(cert, base64UrlDecode(parts[2]));
        if (!validSig) {
            return {
                authenticated: false,
                error: "امضای دیجیتال توکن احراز هویت معتبر نیست."
            };
        }
        return {
            authenticated: true,
            uid: payload.sub,
            email: typeof payload.email === "string" ? payload.email : undefined,
            emailVerified: Boolean(payload.email_verified),
            authTime: typeof payload.auth_time === "number" ? payload.auth_time : undefined
        };
    } catch  {
        return {
            authenticated: false,
            error: "بررسی توکن احراز هویت با خطا مواجه شد."
        };
    }
}
async function verifyFirebaseAppCheckToken(token) {
    if (!token || token.length > 8192) {
        return {
            valid: false,
            error: "توکن App Check نامعتبر است."
        };
    }
    const parts = token.split(".");
    if (parts.length !== 3) {
        return {
            valid: false,
            error: "قالب توکن App Check نامعتبر است."
        };
    }
    try {
        const header = JSON.parse(base64UrlDecode(parts[0]).toString("utf8"));
        const payload = JSON.parse(base64UrlDecode(parts[1]).toString("utf8"));
        const projectId = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].projectId;
        const projectNumber = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].messagingSenderId;
        const nowSec = Math.floor(Date.now() / 1000);
        const expectedIss = `https://firebaseappcheck.googleapis.com/${projectNumber}`;
        const audList = Array.isArray(payload.aud) ? payload.aud : typeof payload.aud === "string" ? [
            payload.aud
        ] : [];
        const expectedAudMatch = audList.includes(`projects/${projectNumber}`) || audList.includes(`projects/${projectId}`);
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length > 128 || payload.iss !== expectedIss || !expectedAudMatch || typeof payload.sub !== "string" || payload.sub.length < 1 || payload.sub.length > 256 || typeof payload.exp !== "number" || payload.exp <= nowSec || typeof payload.iat !== "number" || payload.iat > nowSec + CLOCK_SKEW_SECONDS) {
            return {
                valid: false,
                error: "ادعاهای امنیتی توکن App Check نامعتبر یا منقضی است."
            };
        }
        let keys = await fetchAppCheckPublicKeys(false);
        let pubKey = keys?.get(header.kid);
        if (!pubKey) {
            keys = await fetchAppCheckPublicKeys(true);
            pubKey = keys?.get(header.kid);
        }
        if (!pubKey) {
            return {
                valid: false,
                error: "کلید عمومی App Check یافت نشد."
            };
        }
        const verifier = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createVerify"])("RSA-SHA256");
        verifier.update(`${parts[0]}.${parts[1]}`);
        verifier.end();
        const validSig = verifier.verify(pubKey, base64UrlDecode(parts[2]));
        if (!validSig) {
            return {
                valid: false,
                error: "امضای دیجیتال توکن App Check معتبر نیست."
            };
        }
        return {
            valid: true,
            appId: payload.sub
        };
    } catch  {
        return {
            valid: false,
            error: "بررسی توکن App Check با خطا مواجه شد."
        };
    }
}
function verifySameOriginRequest(req) {
    const method = (req.method ?? "GET").toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
        return {
            valid: true
        };
    }
    const origin = req.headers.get("origin");
    if (!origin) {
        // Non-browser or same-origin requests without Origin header pass here
        return {
            valid: true
        };
    }
    const hostHeader = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0]?.trim().toLowerCase();
    if (!hostHeader) {
        return {
            valid: true
        };
    }
    try {
        const parsedOrigin = new URL(origin);
        const originHost = parsedOrigin.host.toLowerCase();
        if (originHost === hostHeader) {
            return {
                valid: true
            };
        }
        // Allow localhost <-> 127.0.0.1 loopback parity during local development
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(parsedOrigin.hostname) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(hostHeader.split(":")[0] ?? "")) {
            return {
                valid: true
            };
        }
        return {
            valid: false,
            error: "درخواست از مبدا غیرمجاز مسدود شد."
        };
    } catch  {
        return {
            valid: false,
            error: "سربرگ مبدا درخواست نامعتبر است."
        };
    }
}
async function authorizeApiRequest(req, options = {}) {
    const originCheck = verifySameOriginRequest(req);
    if (!originCheck.valid) {
        return {
            allowed: false,
            status: 403,
            error: originCheck.error ?? "درخواست از مبدا غیرمجاز مسدود شد."
        };
    }
    if (process.env.REQUIRE_APP_CHECK === "true") {
        const appCheckToken = req.headers.get("x-firebase-appcheck")?.trim() ?? "";
        const appCheckRes = await verifyFirebaseAppCheckToken(appCheckToken);
        if (!appCheckRes.valid) {
            return {
                allowed: false,
                status: 401,
                error: appCheckRes.error ?? "تأیید اصالت کلاینت (App Check) برای این درخواست الزامی است."
            };
        }
    }
    const authHeader = req.headers.get("authorization") ?? "";
    const requireAuth = process.env.REQUIRE_API_AUTH === "true";
    if (authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7).trim();
        if (!token) {
            return {
                allowed: false,
                status: 401,
                error: "توکن احراز هویت خالی است."
            };
        }
        const verified = await verifyFirebaseIdToken(token, {
            maxAuthAgeSec: options.maxAuthAgeSec
        });
        if (!verified.authenticated) {
            return {
                allowed: false,
                status: 401,
                error: verified.error ?? "احراز هویت نامعتبر است."
            };
        }
        if (requireAuth && !verified.emailVerified) {
            return {
                allowed: false,
                status: 403,
                error: "تأیید ایمیل حساب کاربری برای دسترسی به این سرویس الزامی است."
            };
        }
        return {
            allowed: true,
            caller: verified
        };
    }
    if (requireAuth) {
        return {
            allowed: false,
            status: 401,
            error: "برای دسترسی به این سرویس ورود به حساب کاربری الزامی است."
        };
    }
    return {
        allowed: true
    };
}
const rateLimitStore = new Map();
const MAX_RATE_LIMIT_KEYS = 5000;
function sanitizeIpSegment(raw) {
    return raw.trim().replace(/[^a-fA-F0-9.:]/g, "").slice(0, 64);
}
function extractClientKey(req, callerUid) {
    if (callerUid) return `uid:${callerUid.slice(0, 128)}`;
    const realIp = req.headers.get("x-real-ip");
    if (realIp) {
        const clean = sanitizeIpSegment(realIp);
        if (clean) return `ip:${clean}`;
    }
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        const parts = forwarded.split(",").map((p)=>sanitizeIpSegment(p)).filter(Boolean);
        const rightmostIp = parts[parts.length - 1];
        if (rightmostIp) return `ip:${rightmostIp}`;
    }
    return "ip:local";
}
function checkApiRateLimit(req, options) {
    if (!options.forceCheck && process.env.DISABLE_RATE_LIMIT === "true") {
        return {
            allowed: true
        };
    }
    const now = Date.now();
    const windowMs = options.windowMs ?? 60_000;
    const key = `${options.bucket}:${extractClientKey(req, options.callerUid)}`;
    if (rateLimitStore.size > MAX_RATE_LIMIT_KEYS) {
        for (const [k, entry] of rateLimitStore.entries()){
            const fresh = entry.timestamps.filter((t)=>now - t < windowMs);
            if (fresh.length === 0) {
                rateLimitStore.delete(k);
            } else {
                entry.timestamps = fresh;
            }
        }
    }
    const entry = rateLimitStore.get(key) ?? {
        timestamps: []
    };
    const recent = entry.timestamps.filter((t)=>now - t < windowMs);
    if (recent.length >= options.limit) {
        const oldest = recent[0] ?? now;
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        entry.timestamps = recent;
        rateLimitStore.set(key, entry);
        return {
            allowed: false,
            retryAfterSec
        };
    }
    recent.push(now);
    entry.timestamps = recent;
    rateLimitStore.set(key, entry);
    return {
        allowed: true
    };
}
function resetRateLimitStoreForTests() {
    rateLimitStore.clear();
}
async function readBoundedTextStream(req, maxBytes) {
    if (req.body && typeof req.body.getReader === "function") {
        const reader = req.body.getReader();
        const chunks = [];
        let totalBytes = 0;
        try {
            while(true){
                const { done, value } = await reader.read();
                if (done) break;
                if (value) {
                    totalBytes += value.byteLength;
                    if (totalBytes > maxBytes) {
                        await reader.cancel().catch(()=>{});
                        return {
                            ok: false,
                            status: 413,
                            error: "حجم بدنه درخواست بیش از سقف مجاز است."
                        };
                    }
                    chunks.push(value);
                }
            }
        } finally{
            reader.releaseLock();
        }
        const merged = Buffer.concat(chunks.map((c)=>Buffer.from(c)));
        return {
            ok: true,
            text: merged.toString("utf8")
        };
    }
    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
        return {
            ok: false,
            status: 413,
            error: "حجم بدنه درخواست بیش از سقف مجاز است."
        };
    }
    return {
        ok: true,
        text: rawText
    };
}
async function readBoundedJson(req, maxBytes) {
    const contentLengthHeader = req.headers.get("content-length");
    if (contentLengthHeader) {
        const declared = Number(contentLengthHeader);
        if (Number.isFinite(declared) && declared > maxBytes) {
            return {
                ok: false,
                status: 413,
                error: "حجم بدنه درخواست بیش از سقف مجاز است."
            };
        }
    }
    try {
        const streamed = await readBoundedTextStream(req, maxBytes);
        if (!streamed.ok) {
            return streamed;
        }
        const rawText = streamed.text;
        if (!rawText.trim()) {
            return {
                ok: true,
                data: {}
            };
        }
        const parsed = JSON.parse(rawText);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return {
                ok: false,
                status: 400,
                error: "ساختار JSON درخواست معتبر نیست."
            };
        }
        return {
            ok: true,
            data: parsed
        };
    } catch  {
        return {
            ok: false,
            status: 400,
            error: "قالب JSON درخواست نامعتبر است."
        };
    }
}
}),
"[project]/app/api/system/status/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/backend-proxy.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2d$adapters$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/backend-proxy-adapters.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
;
;
;
;
async function GET(req) {
    const rate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkApiRateLimit"])(req, {
        bucket: "system-status",
        limit: 60,
        windowMs: 60_000
    });
    if (!rate.allowed) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "تعداد درخواست‌های بررسی وضعیت بیش از حد مجاز است."
        }, {
            status: 429,
            headers: {
                "Retry-After": String(rate.retryAfterSec ?? 30)
            }
        });
    }
    let backendStatus = null;
    const backendUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getBackendBaseUrl"])();
    if (backendUrl) {
        try {
            const res = await fetch(`${backendUrl}/api/v2/system/status`, {
                cache: "no-store",
                signal: AbortSignal.timeout(3000)
            });
            if (res.ok) {
                const raw = await res.json();
                backendStatus = {
                    ...raw,
                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2d$adapters$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["normalizeSystemStatus"])(raw)
                };
            }
        } catch  {
            backendStatus = {
                status: "unreachable"
            };
        }
    }
    const remoteGeminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim() || backendStatus?.geminiConfigured || backendStatus?.gemini_configured);
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        appVersion: "۲.۵.۰",
        latestVersion: "۲.۵.۰",
        upToDate: true,
        remoteGeminiConfigured,
        serviceCount: backendStatus ? 13 : 10,
        backendConnected: backendStatus?.status === "ok",
        backendStatus
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__2dc25cfe._.js.map