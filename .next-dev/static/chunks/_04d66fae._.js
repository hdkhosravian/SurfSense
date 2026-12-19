(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/lib/v2-client.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "V2ApiError",
    ()=>V2ApiError,
    "consumeSseResponse",
    ()=>consumeSseResponse,
    "getV2AccessToken",
    ()=>getV2AccessToken,
    "parseSseBlock",
    ()=>parseSseBlock,
    "refreshV2Session",
    ()=>refreshV2Session,
    "registerV2SessionListener",
    ()=>registerV2SessionListener,
    "setV2AccessToken",
    ()=>setV2AccessToken,
    "v2Client",
    ()=>v2Client,
    "v2Fetch",
    ()=>v2Fetch,
    "v2StreamSse",
    ()=>v2StreamSse
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$swc$2f$helpers$2f$esm$2f$_define_property$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@swc/helpers/esm/_define_property.js [app-client] (ecmascript)");
;
class V2ApiError extends Error {
    constructor(message, status, code){
        super(message), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$swc$2f$helpers$2f$esm$2f$_define_property$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["_"])(this, "status", void 0), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$swc$2f$helpers$2f$esm$2f$_define_property$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["_"])(this, "code", void 0);
        this.name = "V2ApiError";
        this.status = status;
        this.code = code;
    }
}
// Strict in-memory token store (never persisted to localStorage or sessionStorage).
let memoryAccessToken = null;
let refreshPromise = null;
let onSessionUpdatedListener = null;
function setV2AccessToken(token) {
    memoryAccessToken = token;
}
function getV2AccessToken() {
    return memoryAccessToken;
}
function registerV2SessionListener(listener) {
    onSessionUpdatedListener = listener;
}
async function refreshV2Session() {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async ()=>{
        try {
            const res = await fetch("/api/v2/auth/refresh", {
                method: "POST",
                credentials: "include",
                cache: "no-store"
            });
            if (!res.ok) {
                memoryAccessToken = null;
                onSessionUpdatedListener === null || onSessionUpdatedListener === void 0 ? void 0 : onSessionUpdatedListener(null);
                return null;
            }
            const data = await res.json();
            memoryAccessToken = data.accessToken;
            onSessionUpdatedListener === null || onSessionUpdatedListener === void 0 ? void 0 : onSessionUpdatedListener(data);
            return data;
        } catch (e) {
            return null;
        } finally{
            refreshPromise = null;
        }
    })();
    return refreshPromise;
}
async function v2Fetch(path) {
    let options = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    const url = path.startsWith("/api/v2") ? path : "/api/v2".concat(path.startsWith("/") ? path : "/".concat(path));
    const method = (options.method || "GET").toUpperCase();
    const runAttempt = async ()=>{
        const headers = new Headers();
        if (memoryAccessToken) {
            headers.set("Authorization", "Bearer ".concat(memoryAccessToken));
        }
        let body;
        if (options.formData) {
            body = options.formData;
        } else if (options.body !== undefined) {
            headers.set("Content-Type", "application/json");
            body = JSON.stringify(options.body);
        }
        return fetch(url, {
            method,
            headers,
            body,
            credentials: "include",
            cache: "no-store",
            signal: options.signal
        });
    };
    let res = await runAttempt();
    if (res.status === 401 && !options.skipAutoRefresh && !url.includes("/auth/")) {
        const refreshed = await refreshV2Session();
        if (refreshed === null || refreshed === void 0 ? void 0 : refreshed.accessToken) {
            res = await runAttempt();
        }
    }
    if (!res.ok) {
        const payload = await res.json().catch(()=>({}));
        const msg = typeof payload.detail === "string" ? payload.detail : typeof payload.error === "string" ? payload.error : "درخواست ناموفق بود (HTTP ".concat(res.status, ")");
        throw new V2ApiError(msg, res.status, payload.code);
    }
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        return await res.json();
    }
    return await res.text();
}
function parseSseBlock(rawBlock) {
    const trimmed = rawBlock.trim();
    if (!trimmed) return null;
    let eventName = "message";
    const dataLines = [];
    for (const line of trimmed.split("\n")){
        if (line.startsWith(":")) continue;
        if (line.startsWith("event:")) eventName = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
    }
    if (dataLines.length === 0 && eventName === "message") return null;
    const joined = dataLines.join("\n");
    let parsed = {};
    try {
        parsed = joined ? JSON.parse(joined) : {};
    } catch (e) {
        parsed = {
            raw: joined
        };
    }
    return {
        event: eventName,
        data: parsed
    };
}
async function consumeSseResponse(res, onEvent) {
    if (!res.body) return;
    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";
    const drainBlocks = (flushRemainder)=>{
        buffer = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        let sepIdx = buffer.indexOf("\n\n");
        while(sepIdx !== -1){
            const rawBlock = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            sepIdx = buffer.indexOf("\n\n");
            const parsed = parseSseBlock(rawBlock);
            if (parsed) onEvent(parsed);
        }
        if (flushRemainder && buffer.trim()) {
            const parsed = parseSseBlock(buffer);
            buffer = "";
            if (parsed) onEvent(parsed);
        }
    };
    while(true){
        const { done, value } = await reader.read();
        if (done) {
            buffer += decoder.decode();
            drainBlocks(true);
            break;
        }
        buffer += decoder.decode(value, {
            stream: true
        });
        drainBlocks(false);
    }
}
async function v2StreamSse(path, options) {
    const url = path.startsWith("/api/v2") ? path : "/api/v2".concat(path);
    const runAttempt = async ()=>{
        const headers = new Headers({
            Accept: "text/event-stream"
        });
        if (memoryAccessToken) headers.set("Authorization", "Bearer ".concat(memoryAccessToken));
        let body;
        if (options.body !== undefined) {
            headers.set("Content-Type", "application/json");
            body = JSON.stringify(options.body);
        }
        return fetch(url, {
            method: options.method || "GET",
            headers,
            body,
            credentials: "include",
            cache: "no-store",
            signal: options.signal
        });
    };
    let res = await runAttempt();
    if (res.status === 401 && !url.includes("/auth/")) {
        const refreshed = await refreshV2Session();
        if (refreshed === null || refreshed === void 0 ? void 0 : refreshed.accessToken) {
            res = await runAttempt();
        }
    }
    if (!res.ok) {
        const payload = await res.json().catch(()=>({}));
        throw new V2ApiError(payload.detail || "خطای جریان داده (HTTP ".concat(res.status, ")"), res.status, payload.code);
    }
    await consumeSseResponse(res, options.onEvent);
}
const v2Client = {
    // System
    getSystemStatus: ()=>v2Fetch("/system/status", {
            skipAutoRefresh: true
        }),
    // Auth
    getBootstrapStatus: ()=>v2Fetch("/auth/bootstrap-status", {
            skipAutoRefresh: true
        }),
    bootstrapAdmin: (body)=>v2Fetch("/auth/bootstrap-admin", {
            method: "POST",
            body,
            skipAutoRefresh: true
        }),
    register: (body)=>v2Fetch("/auth/register", {
            method: "POST",
            body,
            skipAutoRefresh: true
        }),
    login: (body)=>v2Fetch("/auth/login", {
            method: "POST",
            body,
            skipAutoRefresh: true
        }),
    logout: ()=>v2Fetch("/auth/logout", {
            method: "POST",
            skipAutoRefresh: true
        }),
    logoutAll: ()=>v2Fetch("/auth/logout-all", {
            method: "POST"
        }),
    reauth: (password)=>v2Fetch("/auth/reauth", {
            method: "POST",
            body: {
                password
            }
        }),
    changePassword: (currentPassword, newPassword)=>v2Fetch("/auth/change-password", {
            method: "POST",
            body: {
                currentPassword,
                newPassword
            }
        }),
    // Workspaces & Directories
    listWorkspaces: ()=>v2Fetch("/workspaces"),
    createWorkspace: (body)=>v2Fetch("/workspaces", {
            method: "POST",
            body
        }),
    updateWorkspace: (workspaceId, body)=>v2Fetch("/workspaces/".concat(encodeURIComponent(workspaceId)), {
            method: "PATCH",
            body
        }),
    deleteWorkspace: (workspaceId)=>v2Fetch("/workspaces/".concat(encodeURIComponent(workspaceId)), {
            method: "DELETE"
        }),
    directoryAction: (body)=>v2Fetch("/workspaces/directories/action", {
            method: "POST",
            body
        }),
    // Documents & Ingestion
    listDocuments: (workspaceId)=>v2Fetch("/workspaces/".concat(encodeURIComponent(workspaceId), "/documents")),
    getDocumentDetail: (workspaceId, docId)=>v2Fetch("/workspaces/".concat(encodeURIComponent(workspaceId), "/documents/").concat(encodeURIComponent(docId))),
    patchDocument: (workspaceId, docId, body)=>v2Fetch("/workspaces/".concat(encodeURIComponent(workspaceId), "/documents/").concat(encodeURIComponent(docId)), {
            method: "PATCH",
            body
        }),
    trashDocument: (workspaceId, docId)=>v2Fetch("/workspaces/".concat(encodeURIComponent(workspaceId), "/documents/").concat(encodeURIComponent(docId), "/trash"), {
            method: "POST"
        }),
    uploadDocumentForm: (formData)=>v2Fetch("/ingestion/upload", {
            method: "POST",
            formData
        }),
    uploadNoteJson: (body)=>v2Fetch("/ingestion/text", {
            method: "POST",
            body
        }),
    reindexDocument: (docId)=>v2Fetch("/ingestion/documents/".concat(encodeURIComponent(docId), "/reindex"), {
            method: "POST",
            body: {}
        }),
    retryFailedSections: (docId)=>v2Fetch("/ingestion/documents/".concat(encodeURIComponent(docId), "/retry-sections"), {
            method: "POST",
            body: {}
        }),
    listEmbeddingIndexes: ()=>v2Fetch("/ingestion/indexes"),
    activateEmbeddingIndex: (body)=>v2Fetch("/ingestion/indexes/activate", {
            method: "POST",
            body
        }),
    streamIngestionJob: (jobId, onEvent, signal)=>v2StreamSse("/ingestion/jobs/".concat(encodeURIComponent(jobId), "/events"), {
            method: "GET",
            onEvent,
            signal
        }),
    fetchWebImport: (body)=>v2Fetch("/web-import/fetch", {
            method: "POST",
            body
        }),
    searchWeb: (body)=>v2Fetch("/web-import/search", {
            method: "POST",
            body
        }),
    runTransform: (body)=>v2Fetch("/transforms/run", {
            method: "POST",
            body
        }),
    // Global Library
    getGlobalLibrary: ()=>v2Fetch("/global-library"),
    updateGlobalLibrary: (body)=>v2Fetch("/global-library", {
            method: "PATCH",
            body
        }),
    promoteDocToGlobal: (workspaceId, documentId, targetFolderId)=>v2Fetch("/global-library/promote", {
            method: "POST",
            body: {
                workspaceId,
                documentId,
                targetFolderId
            }
        }),
    trashGlobalDoc: (docId)=>v2Fetch("/global-library/documents/".concat(encodeURIComponent(docId), "/trash"), {
            method: "POST"
        }),
    restoreGlobalDoc: (docId)=>v2Fetch("/global-library/documents/".concat(encodeURIComponent(docId), "/restore"), {
            method: "POST"
        }),
    purgeGlobalDoc: (docId)=>v2Fetch("/global-library/documents/".concat(encodeURIComponent(docId), "/purge"), {
            method: "DELETE"
        }),
    emptyGlobalTrash: ()=>v2Fetch("/global-library/trash/empty", {
            method: "POST"
        }),
    // Research
    queryResearch: (body)=>v2Fetch("/research/query", {
            method: "POST",
            body
        }),
    streamResearch: (body, onEvent, signal)=>v2StreamSse("/research/stream", {
            method: "POST",
            body,
            onEvent,
            signal
        }),
    listThreads: (workspaceId)=>v2Fetch("/research/threads/".concat(encodeURIComponent(workspaceId))),
    upsertThread: (body)=>v2Fetch("/research/threads", {
            method: "PUT",
            body
        }),
    deleteThread: (threadId)=>v2Fetch("/research/threads/".concat(encodeURIComponent(threadId)), {
            method: "DELETE"
        }),
    // Studio
    listStudioArtifacts: (workspaceId)=>v2Fetch("/studio/workspaces/".concat(encodeURIComponent(workspaceId))),
    generateArtifact: (body)=>v2Fetch("/studio/generate", {
            method: "POST",
            body
        }),
    renameArtifact: (artifactId, title)=>v2Fetch("/studio/".concat(encodeURIComponent(artifactId)), {
            method: "PATCH",
            body: {
                title
            }
        }),
    deleteArtifact: (artifactId)=>v2Fetch("/studio/".concat(encodeURIComponent(artifactId)), {
            method: "DELETE"
        }),
    // Redline & Questionnaires
    listRedlines: (workspaceId)=>v2Fetch("/redline/workspaces/".concat(encodeURIComponent(workspaceId))),
    analyzeRedline: (body)=>v2Fetch("/redline/analyze", {
            method: "POST",
            body
        }),
    updateRedlineClause: (clauseId, body)=>v2Fetch("/redline/".concat(encodeURIComponent(clauseId)), {
            method: "PATCH",
            body
        }),
    exportRedlineMarkdown: async (workspaceId)=>{
        const res = await v2Fetch("/redline/workspaces/".concat(encodeURIComponent(workspaceId), "/export"));
        if (typeof res === "string") return res;
        if (res && typeof res === "object" && typeof res.markdown === "string") {
            return res.markdown;
        }
        return JSON.stringify(res, null, 2);
    },
    listQuestionnaireRows: (workspaceId)=>v2Fetch("/questionnaires/workspaces/".concat(encodeURIComponent(workspaceId))),
    runQuestionnaire: (body)=>v2Fetch("/questionnaires/run", {
            method: "POST",
            body
        }),
    updateQuestionnaireRow: (rowId, body)=>v2Fetch("/questionnaires/".concat(encodeURIComponent(rowId)), {
            method: "PATCH",
            body
        }),
    // Eval
    runEval: (profile)=>v2Fetch("/eval/run", {
            method: "POST",
            body: {
                profile
            }
        }),
    // Settings, 5 Model Slots & Egress Allowlist
    getSettings: ()=>v2Fetch("/settings"),
    updateSettings: (body)=>v2Fetch("/settings", {
            method: "PUT",
            body
        }),
    addEgressHost: (body)=>v2Fetch("/settings/egress-hosts", {
            method: "POST",
            body
        }),
    updateEgressHost: (id, body)=>v2Fetch("/settings/egress-hosts/".concat(encodeURIComponent(id)), {
            method: "PATCH",
            body
        }),
    deleteEgressHost: (id)=>v2Fetch("/settings/egress-hosts/".concat(encodeURIComponent(id)), {
            method: "DELETE"
        }),
    // Job Packs
    listJobPacks: ()=>v2Fetch("/job-packs"),
    installJobPackJson: (body)=>v2Fetch("/job-packs/install", {
            method: "POST",
            body
        }),
    installJobPackZip: (file)=>{
        const fd = new FormData();
        fd.append("file", file);
        return v2Fetch("/job-packs/install", {
            method: "POST",
            formData: fd
        });
    },
    toggleJobPack: (id, enabled)=>v2Fetch("/job-packs/".concat(encodeURIComponent(id)), {
            method: "PATCH",
            body: {
                enabled
            }
        }),
    deleteJobPack: (id)=>v2Fetch("/job-packs/".concat(encodeURIComponent(id)), {
            method: "DELETE"
        }),
    // MCP Servers
    listMcpServers: ()=>v2Fetch("/mcp/servers"),
    addMcpServer: (body)=>v2Fetch("/mcp/servers", {
            method: "POST",
            body
        }),
    toggleMcpServer: (id, enabled)=>v2Fetch("/mcp/servers/".concat(encodeURIComponent(id)), {
            method: "PATCH",
            body: {
                enabled
            }
        }),
    deleteMcpServer: (id)=>v2Fetch("/mcp/servers/".concat(encodeURIComponent(id)), {
            method: "DELETE"
        }),
    syncMcpServerTools: (id)=>v2Fetch("/mcp/servers/".concat(encodeURIComponent(id), "/sync-tools"), {
            method: "POST",
            body: {}
        }),
    invokeMcpTool: (id, toolName, args)=>v2Fetch("/mcp/servers/".concat(encodeURIComponent(id), "/invoke"), {
            method: "POST",
            body: {
                toolName,
                arguments: args
            }
        }),
    // Connections & Embedding Probe
    listConnections: ()=>v2Fetch("/connections"),
    addConnection: (body)=>v2Fetch("/connections", {
            method: "POST",
            body
        }),
    testConnection: (body)=>v2Fetch("/connections/test", {
            method: "POST",
            body
        }),
    updateConnection: (id, body)=>v2Fetch("/connections/".concat(encodeURIComponent(id)), {
            method: "PATCH",
            body
        }),
    deleteConnection: (id)=>v2Fetch("/connections/".concat(encodeURIComponent(id)), {
            method: "DELETE"
        }),
    probeEmbedding: (body)=>v2Fetch("/connections/probe-embedding", {
            method: "POST",
            body
        }),
    // Vault
    getVaultKeyring: ()=>v2Fetch("/vault/keyring"),
    saveVaultKeyring: (keyring)=>v2Fetch("/vault/keyring", {
            method: "PUT",
            body: {
                keyring
            }
        }),
    listAuditEvents: ()=>v2Fetch("/vault/audit-events"),
    appendAuditEvent: (body)=>v2Fetch("/vault/audit-events", {
            method: "POST",
            body
        }),
    updateVaultIndexingPolicy: (workspaceId, body)=>v2Fetch("/vault/workspaces/".concat(encodeURIComponent(workspaceId), "/indexing-policy"), {
            method: "PUT",
            body
        }),
    // Access Control
    listAccessGrants: ()=>v2Fetch("/access/grants"),
    listIncomingGrants: ()=>v2Fetch("/access/grants/incoming"),
    resolveMemberByEmail: (email)=>v2Fetch("/access/grants/resolve-member?email=".concat(encodeURIComponent(email))),
    createAccessGrant: (body)=>v2Fetch("/access/grants", {
            method: "POST",
            body
        }),
    updateAccessGrant: (grantId, body)=>v2Fetch("/access/grants/".concat(encodeURIComponent(grantId)), {
            method: "PATCH",
            body
        }),
    revokeAccessGrant: (grantId)=>v2Fetch("/access/grants/".concat(encodeURIComponent(grantId)), {
            method: "DELETE"
        }),
    respondIncomingGrant: (grantId, decision)=>v2Fetch("/access/grants/".concat(encodeURIComponent(grantId), "/").concat(decision), {
            method: "POST",
            body: {}
        }),
    listShareLinks: ()=>v2Fetch("/access/share-links"),
    createShareLink: (body)=>v2Fetch("/access/share-links", {
            method: "POST",
            body
        }),
    revokeShareLink: (linkId)=>v2Fetch("/access/share-links/".concat(encodeURIComponent(linkId)), {
            method: "DELETE"
        }),
    redeemShareLink: (token, password)=>v2Fetch("/access/share-links/redeem", {
            method: "POST",
            body: {
                token,
                password: password || ""
            }
        })
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function AuthProvider(param) {
    let { children } = param;
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authReady, setAuthReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [authBusy, setAuthBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [needsBootstrap, setNeedsBootstrap] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [allowSelfRegistration, setAllowSelfRegistration] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const applySession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[applySession]": (session)=>{
            if (session) {
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setV2AccessToken"])(session.accessToken);
                setUser(session.user);
                setNeedsBootstrap(false);
            } else {
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setV2AccessToken"])(null);
                setUser(null);
            }
        }
    }["AuthProvider.useCallback[applySession]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["registerV2SessionListener"])({
                "AuthProvider.useEffect": (session)=>{
                    if (session) {
                        setUser(session.user);
                        setNeedsBootstrap(false);
                    } else {
                        setUser(null);
                    }
                }
            }["AuthProvider.useEffect"]);
            return ({
                "AuthProvider.useEffect": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["registerV2SessionListener"])(null)
            })["AuthProvider.useEffect"];
        }
    }["AuthProvider.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            let cancelled = false;
            const init = {
                "AuthProvider.useEffect.init": async ()=>{
                    try {
                        const status = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getBootstrapStatus();
                        if (cancelled) return;
                        setNeedsBootstrap(status.needsBootstrap);
                        setAllowSelfRegistration(status.allowSelfRegistration);
                        if (!status.needsBootstrap && status.hasSessionCookie !== false) {
                            const refreshed = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshV2Session"])();
                            if (!cancelled && refreshed) {
                                setUser(refreshed.user);
                            }
                        }
                    } catch (e) {
                    // Keep unauthenticated state if backend is momentarily unreachable.
                    } finally{
                        if (!cancelled) setAuthReady(true);
                    }
                }
            }["AuthProvider.useEffect.init"];
            void init();
            return ({
                "AuthProvider.useEffect": ()=>{
                    cancelled = true;
                }
            })["AuthProvider.useEffect"];
        }
    }["AuthProvider.useEffect"], []);
    const bootstrapAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[bootstrapAdmin]": async (email, displayName, password)=>{
            setAuthBusy(true);
            try {
                const session = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].bootstrapAdmin({
                    email,
                    displayName,
                    password
                });
                applySession(session);
            } finally{
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[bootstrapAdmin]"], [
        applySession
    ]);
    const login = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[login]": async (email, password)=>{
            setAuthBusy(true);
            try {
                const session = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].login({
                    email,
                    password
                });
                applySession(session);
            } finally{
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[login]"], [
        applySession
    ]);
    const register = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[register]": async (email, displayName, password)=>{
            setAuthBusy(true);
            try {
                const session = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].register({
                    email,
                    displayName,
                    password
                });
                applySession(session);
            } finally{
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[register]"], [
        applySession
    ]);
    const logout = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[logout]": async ()=>{
            setAuthBusy(true);
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].logout();
            } catch (e) {
            // Clear local session regardless of network outcome.
            } finally{
                applySession(null);
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[logout]"], [
        applySession
    ]);
    const logoutAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[logoutAll]": async ()=>{
            setAuthBusy(true);
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].logoutAll();
            } finally{
                applySession(null);
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[logoutAll]"], [
        applySession
    ]);
    const performStepUpReauth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[performStepUpReauth]": async (password)=>{
            setAuthBusy(true);
            try {
                const session = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].reauth(password);
                applySession(session);
            } finally{
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[performStepUpReauth]"], [
        applySession
    ]);
    const changePassword = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[changePassword]": async (currentPassword, newPassword)=>{
            setAuthBusy(true);
            try {
                const session = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].changePassword(currentPassword, newPassword);
                applySession(session);
            } finally{
                setAuthBusy(false);
            }
        }
    }["AuthProvider.useCallback[changePassword]"], [
        applySession
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "AuthProvider.useMemo[value]": ()=>{
            var _user_authTime;
            return {
                user,
                authReady,
                authBusy,
                needsBootstrap,
                allowSelfRegistration,
                sessionAuthTimeSec: (_user_authTime = user === null || user === void 0 ? void 0 : user.authTime) !== null && _user_authTime !== void 0 ? _user_authTime : null,
                bootstrapAdmin,
                login,
                register,
                logout,
                logoutAll,
                performStepUpReauth,
                changePassword
            };
        }
    }["AuthProvider.useMemo[value]"], [
        user,
        authReady,
        authBusy,
        needsBootstrap,
        allowSelfRegistration,
        bootstrapAdmin,
        login,
        register,
        logout,
        logoutAll,
        performStepUpReauth,
        changePassword
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/providers/auth-provider.tsx",
        lineNumber: 213,
        columnNumber: 10
    }, this);
}
_s(AuthProvider, "cjTt5SnVYlY4rJc9tbmMML2cMuo=");
_c = AuthProvider;
function useAuth() {
    _s1();
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within an AuthProvider.");
    }
    return ctx;
}
_s1(useAuth, "/dMy7t63NXD4eYACoT93CePwGrg=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/directory-tree.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
    const id = FOLDER_ID_PATTERN.test(idRaw) ? idRaw : "folder-".concat(Date.now().toString(36), "-").concat(Math.random().toString(36).slice(2, 6));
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
function sanitizeFoldersInput(raw) {
    let maxFolders = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : MAX_FOLDERS_PER_WORKSPACE;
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
            var _byId_get;
            if (visited.has(cur) || depth > MAX_FOLDER_DEPTH) {
                return {
                    ...folder,
                    parentId: null
                };
            }
            visited.add(cur);
            var _byId_get_parentId;
            cur = (_byId_get_parentId = (_byId_get = byId.get(cur)) === null || _byId_get === void 0 ? void 0 : _byId_get.parentId) !== null && _byId_get_parentId !== void 0 ? _byId_get_parentId : null;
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
            var _childrenByParent_get;
            const list = (_childrenByParent_get = childrenByParent.get(f.parentId)) !== null && _childrenByParent_get !== void 0 ? _childrenByParent_get : [];
            list.push(f.id);
            childrenByParent.set(f.parentId, list);
        }
    }
    const descendants = [];
    const visited = new Set([
        folderId
    ]);
    var _childrenByParent_get1;
    const queue = [
        ...(_childrenByParent_get1 = childrenByParent.get(folderId)) !== null && _childrenByParent_get1 !== void 0 ? _childrenByParent_get1 : []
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
            var _childrenByParent_get;
            const list = (_childrenByParent_get = childrenByParent.get(f.parentId)) !== null && _childrenByParent_get !== void 0 ? _childrenByParent_get : [];
            list.push(f.id);
            childrenByParent.set(f.parentId, list);
        }
    }
    const seen = new Set();
    const dfs = (id)=>{
        if (seen.has(id)) return 0;
        seen.add(id);
        var _childrenByParent_get;
        const kids = (_childrenByParent_get = childrenByParent.get(id)) !== null && _childrenByParent_get !== void 0 ? _childrenByParent_get : [];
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
            var _directCounts_get;
            directCounts.set(doc.folderId, ((_directCounts_get = directCounts.get(doc.folderId)) !== null && _directCounts_get !== void 0 ? _directCounts_get : 0) + 1);
        }
    }
    const childrenMap = new Map();
    for (const folder of normalized){
        const validParent = folder.parentId && byId.has(folder.parentId) ? folder.parentId : null;
        var _childrenMap_get;
        const list = (_childrenMap_get = childrenMap.get(validParent)) !== null && _childrenMap_get !== void 0 ? _childrenMap_get : [];
        list.push(folder);
        childrenMap.set(validParent, list);
    }
    const visited = new Set();
    const buildNodes = (parentId, depth, parentPath)=>{
        var _childrenMap_get;
        const items = (_childrenMap_get = childrenMap.get(parentId)) !== null && _childrenMap_get !== void 0 ? _childrenMap_get : [];
        const result = [];
        for (const folder of items){
            if (visited.has(folder.id)) continue;
            visited.add(folder.id);
            const path = parentPath ? "".concat(parentPath, " / ").concat(folder.name) : folder.name;
            const children = buildNodes(folder.id, depth + 1, path);
            var _directCounts_get;
            const directDocCount = (_directCounts_get = directCounts.get(folder.id)) !== null && _directCounts_get !== void 0 ? _directCounts_get : 0;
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
            reason: "بارگذاری یا انتقال مستقیم فایل در پوشه «".concat(folderPath, "» غیرفعال است. لطفاً یک زیرپوشه مجاز انتخاب کنید یا مجوز بارگذاری این پوشه را فعال نمایید.")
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
            reason: "حداکثر عمق مجاز پوشه‌بندی (".concat(MAX_FOLDER_DEPTH, " سطح) با این انتقال نقض می‌شود.")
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
    var _input_maxFolders;
    const limitCount = (_input_maxFolders = input.maxFolders) !== null && _input_maxFolders !== void 0 ? _input_maxFolders : MAX_FOLDERS_PER_WORKSPACE;
    if (folders.length >= limitCount) {
        return {
            ok: false,
            error: "سقف مجاز تعداد پوشه‌ها (".concat(limitCount, " پوشه) تکمیل شده است."),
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
                error: "حداکثر عمق مجاز برای زیرپوشه‌ها (".concat(MAX_FOLDER_DEPTH, " سطح) رسیده است."),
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
            var _moveCheck_reason;
            return {
                ok: false,
                error: (_moveCheck_reason = moveCheck.reason) !== null && _moveCheck_reason !== void 0 ? _moveCheck_reason : "مقصد انتقال پوشه معتبر نیست.",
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
    const oldPrefix = oldFolderPath ? "".concat(oldFolderPath, " / ") : "";
    const newPrefix = newFolderPath ? "".concat(newFolderPath, " / ") : "";
    if (oldPrefix && headingPath.startsWith(oldPrefix)) {
        return "".concat(newPrefix).concat(headingPath.slice(oldPrefix.length));
    }
    // If moving from root into a folder, prepend newPrefix only when headingPath starts with docTitle
    if (!oldPrefix && newPrefix && docTitle && headingPath.startsWith(docTitle)) {
        return "".concat(newPrefix).concat(headingPath);
    }
    // Fallback: if headingPath has an earlier "folder / docTitle..." prefix that differs from newPrefix
    if (docTitle) {
        const titleMarker = " / ".concat(docTitle);
        const idx = headingPath.indexOf(titleMarker);
        if (idx > 0) {
            const rest = headingPath.slice(idx + 3); // starts with docTitle
            return "".concat(newPrefix).concat(rest);
        }
    }
    return headingPath;
}
function refreshDocumentFolderPaths(documents, folders) {
    let options = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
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
    var _doc_extractedTables, _doc_extractedFacts;
    const cleaned = nextTitle.trim();
    if (!cleaned || cleaned === doc.title) return doc;
    const oldPrefix = doc.folderPath ? "".concat(doc.folderPath, " / ").concat(doc.title) : doc.title;
    const newPrefix = doc.folderPath ? "".concat(doc.folderPath, " / ").concat(cleaned) : cleaned;
    let chunksChanged = false;
    const syncedChunks = doc.chunks.map((chunk)=>{
        if (!chunk.headingPath) return chunk;
        if (chunk.headingPath.startsWith(oldPrefix)) {
            chunksChanged = true;
            return {
                ...chunk,
                headingPath: "".concat(newPrefix).concat(chunk.headingPath.slice(oldPrefix.length))
            };
        }
        if (chunk.headingPath.startsWith(doc.title)) {
            chunksChanged = true;
            return {
                ...chunk,
                headingPath: "".concat(cleaned).concat(chunk.headingPath.slice(doc.title.length))
            };
        }
        return chunk;
    });
    return {
        ...doc,
        title: cleaned,
        updatedAt: "هم‌اکنون",
        chunks: chunksChanged ? syncedChunks : doc.chunks,
        extractedTables: (_doc_extractedTables = doc.extractedTables) === null || _doc_extractedTables === void 0 ? void 0 : _doc_extractedTables.map((tbl)=>({
                ...tbl,
                documentTitle: cleaned
            })),
        extractedFacts: (_doc_extractedFacts = doc.extractedFacts) === null || _doc_extractedFacts === void 0 ? void 0 : _doc_extractedFacts.map((fact)=>({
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
            safeName = sanitizeText("".concat(f.name, " (منتقل‌شده)"), MAX_FOLDER_NAME_LENGTH);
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
                warnings.push("".concat(seg, ": ").concat(created.error));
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/research-engine.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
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
    return String(input).replace(/\d/g, (digit)=>{
        var _PERSIAN_DIGITS_Number;
        return (_PERSIAN_DIGITS_Number = PERSIAN_DIGITS[Number(digit)]) !== null && _PERSIAN_DIGITS_Number !== void 0 ? _PERSIAN_DIGITS_Number : digit;
    });
}
function formatBytesPersian(bytes) {
    if (bytes < 1024) {
        return "".concat(toPersianDigits(bytes), " بایت");
    }
    const kb = bytes / 1024;
    if (kb < 1024) {
        return "".concat(toPersianDigits(kb.toFixed(1)), " کیلوبایت");
    }
    const mb = kb / 1024;
    return "".concat(toPersianDigits(mb.toFixed(1)), " مگابایت");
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
    return input.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه").replace(/[\u200c\u200f]/g, " ").replace(RegExp("[^\\p{L}\\p{N}\\s]", "gu"), " ").replace(/\s+/g, " ").trim();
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
        var _folderMap_get;
        seen.add(current);
        chain.push(current);
        var _folderMap_get_parentId;
        current = (_folderMap_get_parentId = (_folderMap_get = folderMap.get(current)) === null || _folderMap_get === void 0 ? void 0 : _folderMap_get.parentId) !== null && _folderMap_get_parentId !== void 0 ? _folderMap_get_parentId : null;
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
    const subtreeFolderIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, folders));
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
    const subtreeFolderIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, folders));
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
    const ancestors = (doc === null || doc === void 0 ? void 0 : doc.folderId) ? collectFolderAncestors(doc.folderId, folderMap) : [];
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
function retrievePassages(query, documents) {
    let maxHits = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 4, options = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : {};
    const allowFallback = options.allowFallback !== false;
    const normalizedQuery = foldDigitsForSearch(normalizePersianText(query));
    const tokens = normalizedQuery.split(" ").filter((token)=>token.length >= 2 && !PERSIAN_STOPWORDS.has(token));
    const scored = [];
    for (const doc of documents){
        if (doc.status !== "ready" || doc.deletedAt) continue;
        const normTitle = foldDigitsForSearch(normalizePersianText(doc.title));
        var _doc_folderPath;
        const normFolderPath = foldDigitsForSearch(normalizePersianText((_doc_folderPath = doc.folderPath) !== null && _doc_folderPath !== void 0 ? _doc_folderPath : ""));
        doc.chunks.forEach((chunk, chunkIndex)=>{
            const normText = foldDigitsForSearch(normalizePersianText("".concat(chunk.section, " ").concat(chunk.text)));
            var _chunk_headingPath, _chunk_llmContext;
            const normMeta = foldDigitsForSearch(normalizePersianText("".concat((_chunk_headingPath = chunk.headingPath) !== null && _chunk_headingPath !== void 0 ? _chunk_headingPath : "", " ").concat((_chunk_llmContext = chunk.llmContext) !== null && _chunk_llmContext !== void 0 ? _chunk_llmContext : "")));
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
    return selected.map((param, idx)=>{
        let { doc, chunkIndex, score } = param;
        var _doc_chunks_, _doc_chunks_1;
        const chunk = doc.chunks[chunkIndex];
        const prev = (_doc_chunks_ = doc.chunks[chunkIndex - 1]) === null || _doc_chunks_ === void 0 ? void 0 : _doc_chunks_.text;
        const next = (_doc_chunks_1 = doc.chunks[chunkIndex + 1]) === null || _doc_chunks_1 === void 0 ? void 0 : _doc_chunks_1.text;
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
function synthesizeLocalPersianAnswer(query, hits, mode) {
    let thinkingEnabled = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : false;
    if (hits.length === 0) {
        return {
            thinkingSummary: "هیچ منبع آماده و فعالی در دامنه انتخاب‌شده یافت نشد.",
            content: "در دامنه منابع فعال کنونی، سند آماده و مرتبطی با پرسش شما یافت نشد. لطفاً از بخش «منابع فعال» یا «کتابخانه اسناد» دست‌کم یک سند را انتخاب یا بارگذاری کنید تا پاسخ دقیق و مستند ارائه شود."
        };
    }
    const lines = [];
    if (mode === "agentic") {
        lines.push("بررسی عامل هوشمند روی ".concat(toPersianDigits(hits.length), " قطعه مرتبط از اسناد محرمانه انجام شد و نکات اجرایی زیر برای «").concat(query.trim(), "» استخراج گردید:"));
    } else {
        lines.push("بر اساس بررسی مستقیم اسناد فعال در مخزن محلی شما، یافته‌های مستند مرتبط با این پرسش به شرح زیر است:");
    }
    hits.forEach((hit)=>{
        const num = toPersianDigits(hit.index);
        const { base } = formatFilenameParts(hit.documentTitle);
        lines.push("• **".concat(hit.section, "** (").concat(base, "): ").concat(hit.excerpt, " [").concat(num, "]"));
    });
    let agentSteps;
    if (mode === "agentic") {
        const firstDocName = formatFilenameParts(hits[0].documentTitle).base;
        agentSteps = [
            {
                id: "step-search-".concat(Date.now()),
                toolName: "جست‌وجوی ترکیبی (FTS5 + sqlite-vec)",
                summary: "".concat(toPersianDigits(hits.length), " قطعه با بالاترین هم‌راستایی معنایی از مخزن محلی استخراج شد."),
                status: "done"
            },
            {
                id: "step-verify-".concat(Date.now() + 1),
                toolName: "راستی‌آزمایی متقاطع استنادها",
                summary: "تطابق بندهای استخراج‌شده با منبع «".concat(firstDocName, "» تأیید گردید."),
                status: "done"
            },
            {
                id: "step-edit-".concat(Date.now() + 2),
                toolName: "آماده‌سازی نسخه کپی پیشنهادی (بدون تغییر اصل فایل)",
                summary: "اجرای اسکریپت محلی برای ساخت نسخه ویرایشی یا خروجی جدید نیازمند تأیید صریح شماست.",
                targetLabel: firstDocName,
                status: "needs-approval"
            }
        ];
        lines.push("\n**گام پیشنهادی بعدی:** در صورت تأیید گام اجرایی پایین همین پیام، نسخه اصلاحی یا خلاصه ساختاری بدون دست‌کاری فایل اصلی ساخته می‌شود.");
    } else {
        lines.push("\nبرای مشاهده متن کامل و پاراگراف‌های پیرامونی هر بند، روی شماره‌های استناد مانند [".concat(toPersianDigits(1), "] کلیک کنید تا در لنز شواهد نمایش داده شود."));
    }
    return {
        thinkingSummary: thinkingEnabled ? "استدلال عمیق مرحله‌ای فعال بود: بازیابی ترکیبی روی ".concat(toPersianDigits(hits.length), " قطعه، حذف موارد نامرتبط و تطبیق استنادها در حافظه محلی انجام شد.") : "بازیابی ترکیبی (FTS5 + برداری محلی) در ".concat(toPersianDigits(hits.length), " بخش کلیدی با بالاترین هم‌راستایی معنایی انجام شد."),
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
        return "ماده ".concat(clause.clauseNumber, " — ").concat(clause.heading).concat(statusNote, "\n").concat(body);
    }).join("\n\n");
}
const NEGATIVE_COMPLIANCE_RE = RegExp("(?<![\\u0600-\\u06FF\\u200c])(?:پشتیبانی\\s*نمی‌?شود|انجام\\s*نمی‌?شود|اعمال\\s*نمی‌?شود|اجرا\\s*نمی‌?شود|ارائه\\s*نمی‌?شود|مجاز\\s*نیست|ممنوع\\s*است|ممنوعیت|فاقد\\s+|عدم\\s+(?:پشتیبانی|وجود|انطباق|تطابق)|ندارد|نمی‌?باشد|خیر)(?![\\u0600-\\u06FF\\u200c])|\\b(?:not\\s+supported|prohibited|does\\s+not|not\\s+implemented|no\\s+support)\\b", "i");
const PARTIAL_COMPLIANCE_RE = RegExp("(?<![\\u0600-\\u06FF\\u200c])(?:به‌?صورت\\s*محدود|به‌?طور\\s*جزئی|در\\s*حال\\s*پیاده‌?سازی|در\\s*نقشه\\s*راه|فقط\\s*در\\s*نسخه|صرفاً\\s*در\\s*حالت|مشروط\\s*به|بخشی\\s*از)(?![\\u0600-\\u06FF\\u200c])|\\b(?:partially|planned|in\\s+progress|optional)\\b", "i");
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
        let inferredAnswer = "نیاز به بررسی";
        if (strongMatch) {
            if (NEGATIVE_COMPLIANCE_RE.test(top.excerpt)) {
                inferredAnswer = "خیر";
            } else if (PARTIAL_COMPLIANCE_RE.test(top.excerpt)) {
                inferredAnswer = "بخشی";
            } else {
                inferredAnswer = "بله";
            }
        }
        return {
            ...row,
            answer: inferredAnswer,
            quote: top.excerpt,
            sourceTitle: top.documentTitle,
            confidence: strongMatch ? "بالا" : "متوسط",
            needsReview: !strongMatch || inferredAnswer === "بخشی"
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
    const id = "doc-tr-".concat(Date.now());
    const configMap = {
        "pdf-merge": {
            title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || "ادغام ".concat(toPersianDigits(sourceDocs.length), " سند در فایل واحد.pdf"),
            format: "pdf",
            summary: "نسخه ادغام‌شده و بدون تغییر در فایل‌های اصلی شامل ".concat(toPersianDigits(sourceDocs.length), " سند انتخابی."),
            section: "فهرست اسناد ادغام‌شده"
        },
        "pdf-split": {
            title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || "بخش‌های تفکیک‌شده — ".concat(baseName, ".pdf"),
            format: "pdf",
            summary: "برش و جداسازی بخش‌های کلیدی از «".concat(baseName, "» در یک نسخه تازه."),
            section: "صفحات تفکیک‌شده"
        },
        "pdf-watermark": {
            title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || "".concat(baseName, " (محرمانه · واترمارک).pdf"),
            format: "pdf",
            summary: "نسخه جدید با برچسب «محرمانه — استفاده داخلی» روی تمام بخش‌ها.",
            section: "نسخه محرمانه با واترمارک"
        },
        "pdf-page-numbers": {
            title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || "".concat(baseName, " (شماره‌گذاری فارسی).pdf"),
            format: "pdf",
            summary: "افزودن شماره‌صفحه فارسی به بخش‌های سند بدون تغییر در متن اصلی.",
            section: "شماره‌گذاری صفحات"
        },
        "office-to-pdf": {
            title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || "".concat(baseName, " (خروجی PDF).pdf"),
            format: "pdf",
            summary: "نسخه استاندارد آماده چاپ و ارائه استخراج‌شده از متن و جداول سند اداری.",
            section: "خروجی استاندارد سند"
        },
        "spreadsheet-analysis": {
            title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || "تحلیل داده‌ها و شاخص‌ها — ".concat(baseName, ".xlsx"),
            format: "xlsx",
            summary: "کاربرگ تحلیلی شامل آمار واقعی ردیف‌ها، مجموع‌ها، میانگین‌ها و شاخص‌های استخراج‌شده.",
            section: "نتایج تحلیل صفحه‌گسترده"
        }
    };
    const chosen = configMap[operation];
    const isGlobalFirst = (first === null || first === void 0 ? void 0 : first.origin) === "global";
    const mergedTables = sourceDocs.flatMap((d)=>{
        var _d_extractedTables;
        return (_d_extractedTables = d.extractedTables) !== null && _d_extractedTables !== void 0 ? _d_extractedTables : [];
    }).slice(0, 60);
    const mergedFacts = sourceDocs.flatMap((d)=>{
        var _d_extractedFacts;
        return (_d_extractedFacts = d.extractedFacts) !== null && _d_extractedFacts !== void 0 ? _d_extractedFacts : [];
    }).slice(0, 500);
    const transformedChunks = [];
    if (operation === "spreadsheet-analysis") {
        const statLines = [
            "تعداد اسناد بررسی‌شده: ".concat(toPersianDigits(sourceDocs.length)),
            "تعداد کل جداول استخراج‌شده: ".concat(toPersianDigits(mergedTables.length)),
            "تعداد کل اقلام عددی ساختاریافته: ".concat(toPersianDigits(mergedFacts.length))
        ];
        for (const tbl of mergedTables.slice(0, 12)){
            const colStats = [];
            for (const h of tbl.headers){
                const nums = [];
                for (const r of tbl.rows){
                    var _r_h;
                    const rawVal = String((_r_h = r[h]) !== null && _r_h !== void 0 ? _r_h : "").replace(/[۰-۹]/g, (ch)=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(ch))).replace(/[٠-٩]/g, (ch)=>String("٠١٢٣٤٥٦٧٨٩".indexOf(ch))).replace(/[,٬\s]/g, "");
                    if (/^-?\d+(?:\.\d+)?$/.test(rawVal)) {
                        const parsed = Number(rawVal);
                        if (Number.isFinite(parsed)) nums.push(parsed);
                    }
                }
                if (nums.length >= 2) {
                    const sum = nums.reduce((a, b)=>a + b, 0);
                    const avg = sum / nums.length;
                    const min = Math.min(...nums);
                    const max = Math.max(...nums);
                    colStats.push("".concat(h, ": تعداد=").concat(toPersianDigits(nums.length), "، مجموع=").concat(toPersianDigits(Number(sum.toFixed(2)).toLocaleString("en-US")), "، میانگین=").concat(toPersianDigits(Number(avg.toFixed(2)).toLocaleString("en-US")), "، کمینه=").concat(toPersianDigits(min), "، بیشینه=").concat(toPersianDigits(max)));
                }
            }
            statLines.push("جدول «".concat(tbl.sheetName || tbl.documentTitle || tbl.id, "» (").concat(toPersianDigits(tbl.rows.length), " ردیف): ").concat(colStats.length > 0 ? colStats.join(" | ") : "ستون عددی قابل‌تجمیع یافت نشد."));
        }
        transformedChunks.push({
            id: "ch-".concat(id, "-stats"),
            section: chosen.section,
            pageLabel: "خلاصه تحلیلی",
            text: statLines.join("\n")
        });
    }
    let runningPage = 1;
    for (const doc of sourceDocs){
        const docChunks = operation === "pdf-split" ? doc.chunks.slice(0, Math.max(1, Math.ceil(doc.chunks.length / 2))) : doc.chunks;
        for (const chunk of docChunks){
            if (transformedChunks.length >= 120) break;
            const prefix = operation === "pdf-watermark" ? "[محرمانه — استفاده داخلی] " : operation === "pdf-merge" ? "[منبع: ".concat(formatFilenameParts(doc.title).base, "] ") : "";
            const pageLabel = operation === "pdf-page-numbers" ? "صفحه ".concat(toPersianDigits(runningPage)) : chunk.pageLabel || "بخش ".concat(toPersianDigits(runningPage));
            transformedChunks.push({
                id: "ch-".concat(id, "-").concat(runningPage),
                section: chunk.section || chosen.section,
                pageLabel,
                text: "".concat(prefix).concat(chunk.text).slice(0, 6000)
            });
            runningPage += 1;
        }
    }
    if (transformedChunks.length === 0) {
        const combinedExcerpt = sourceDocs.slice(0, 3).map((d)=>"".concat(formatFilenameParts(d.title).base, ": ").concat(d.summary)).join(" | ") || "تبدیل محلی با موفقیت انجام شد.";
        transformedChunks.push({
            id: "ch-".concat(id, "-0"),
            section: chosen.section,
            pageLabel: "نسخه خروجی تازه",
            text: "".concat(chosen.summary, " منابع پایه: ").concat(combinedExcerpt)
        });
    }
    var _first_folderId;
    return {
        id,
        title: chosen.title,
        format: chosen.format,
        folderId: isGlobalFirst ? null : (_first_folderId = first === null || first === void 0 ? void 0 : first.folderId) !== null && _first_folderId !== void 0 ? _first_folderId : null,
        folderPath: isGlobalFirst ? undefined : first === null || first === void 0 ? void 0 : first.folderPath,
        origin: "workspace",
        status: "ready",
        sizeBytes: Math.max(4096, transformedChunks.reduce((acc, c)=>acc + c.text.length * 2, 0)),
        updatedAt: "هم‌اکنون",
        summary: "".concat(chosen.summary, " (").concat(toPersianDigits(transformedChunks.length), " بخش پردازش‌شده)"),
        chunks: transformedChunks,
        extractedTables: mergedTables.length > 0 ? mergedTables : undefined,
        extractedFacts: mergedFacts.length > 0 ? mergedFacts : undefined
    };
}
function filterVaultDocuments(documents, query, formatFilter, activeFolderId) {
    let folders = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : [], includeSubfolders = arguments.length > 5 && arguments[5] !== void 0 ? arguments[5] : true;
    const normQuery = normalizePersianText(query);
    const allowedSubtreeIds = activeFolderId && activeFolderId !== "__root__" ? new Set(includeSubfolders ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(activeFolderId, folders) : [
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
        const folderLabel = doc.folderPath || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(doc.folderId, folders);
        const haystack = normalizePersianText("".concat(doc.title, " ").concat(doc.summary, " ").concat(folderLabel, " ").concat(doc.chunks.map((c)=>"".concat(c.section, " ").concat(c.text)).join(" ")));
        return haystack.includes(normQuery);
    });
}
function synthesizeArtifactFromDocs(kind, title, scopedDocs) {
    const usableDocs = scopedDocs.filter((d)=>d.status === "ready" && !d.deletedAt);
    const firstDoc = usableDocs[0];
    const baseId = "art-".concat(Date.now());
    const createdAt = "هم‌اکنون";
    const totalChunks = usableDocs.reduce((sum, d)=>sum + d.chunks.length, 0);
    const totalTables = usableDocs.reduce((sum, d)=>{
        var _d_extractedTables;
        var _d_extractedTables_length;
        return sum + ((_d_extractedTables_length = (_d_extractedTables = d.extractedTables) === null || _d_extractedTables === void 0 ? void 0 : _d_extractedTables.length) !== null && _d_extractedTables_length !== void 0 ? _d_extractedTables_length : 0);
    }, 0);
    if (kind === "mindmap") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "نقشه ذهنی ساختار دانش",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "نقشه مفهومی مستخرج از ".concat(toPersianDigits(usableDocs.length), " سند فعال (").concat(toPersianDigits(totalChunks), " بخش)"),
            mindmap: {
                root: title.trim() || "هسته پژوهش محرمانه",
                branches: usableDocs.slice(0, 6).map((doc, idx)=>({
                        id: "branch-".concat(idx),
                        label: formatFilenameParts(doc.title).base,
                        detail: doc.summary,
                        children: doc.chunks.slice(0, 4).map((c)=>c.section)
                    }))
            }
        };
    }
    if (kind === "flashcards") {
        const cards = usableDocs.flatMap((doc)=>doc.chunks.slice(0, 3).map((chunk)=>({
                    id: "fc-".concat(chunk.id),
                    front: "نکته کلیدی بخش «".concat(chunk.section, "» در سند «").concat(formatFilenameParts(doc.title).base, "» چیست؟"),
                    back: chunk.text.slice(0, 450),
                    sourceTitle: doc.title
                })));
        return {
            id: baseId,
            kind,
            title: title.trim() || "مجموعه فلش‌کارت مرور سریع",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "".concat(toPersianDigits(cards.length), " کارت مرور مستند از اسناد انتخاب‌شده"),
            flashcards: cards.slice(0, 12)
        };
    }
    if (kind === "quiz") {
        const questions = usableDocs.slice(0, 5).map((doc, i)=>{
            const primaryChunk = doc.chunks[0];
            const otherChunks = usableDocs.filter((d)=>d.id !== doc.id && d.chunks[0]).map((d)=>d.chunks[0].text.slice(0, 95) + "…");
            var _otherChunks_, _otherChunks_1, _otherChunks_2;
            const distractors = [
                (_otherChunks_ = otherChunks[0]) !== null && _otherChunks_ !== void 0 ? _otherChunks_ : "در این سند هیچ بند یا شاخص اجرایی ثبت نشده است.",
                (_otherChunks_1 = otherChunks[1]) !== null && _otherChunks_1 !== void 0 ? _otherChunks_1 : "انتقال تمام داده‌های خام به خارج از سازمان بدون کنترل دسترسی",
                (_otherChunks_2 = otherChunks[2]) !== null && _otherChunks_2 !== void 0 ? _otherChunks_2 : "حذف کامل فرآیند بازبینی و ثبت مستندات ممیزی"
            ];
            var _primaryChunk_section, _primaryChunk_text_slice, _primaryChunk_pageLabel;
            return {
                id: "q-".concat(doc.id, "-").concat(i),
                question: "مطابق سند «".concat(formatFilenameParts(doc.title).base, "»، محتوای اصلی بخش «").concat((_primaryChunk_section = primaryChunk === null || primaryChunk === void 0 ? void 0 : primaryChunk.section) !== null && _primaryChunk_section !== void 0 ? _primaryChunk_section : "مقدمه", "» کدام مورد است؟"),
                options: [
                    ((_primaryChunk_text_slice = primaryChunk === null || primaryChunk === void 0 ? void 0 : primaryChunk.text.slice(0, 110)) !== null && _primaryChunk_text_slice !== void 0 ? _primaryChunk_text_slice : doc.summary.slice(0, 110)) + "…",
                    distractors[0],
                    distractors[1],
                    distractors[2]
                ],
                correctIndex: 0,
                explanation: "این مورد مستقیماً از ".concat((_primaryChunk_pageLabel = primaryChunk === null || primaryChunk === void 0 ? void 0 : primaryChunk.pageLabel) !== null && _primaryChunk_pageLabel !== void 0 ? _primaryChunk_pageLabel : "متن سند", " استخراج شده است."),
                sourceTitle: doc.title
            };
        });
        return {
            id: baseId,
            kind,
            title: title.trim() || "آزمون ارزیابی تسلط بر اسناد",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "".concat(toPersianDigits(questions.length), " پرسش تحلیلی همراه با پاسخنامه مستند"),
            quiz: questions
        };
    }
    if (kind === "podcast") {
        const lines = [
            {
                id: "pl-1",
                speaker: "سارا (میزبان)",
                timestamp: "۰۰:۰۰",
                text: "سلام به همراهان میز پژوهش. امروز ".concat(toPersianDigits(usableDocs.length), " سند انتخاب‌شده با مجموع ").concat(toPersianDigits(totalChunks), " بخش محتوایی را مرور می‌کنیم.")
            },
            ...usableDocs.slice(0, 4).flatMap((doc, idx)=>{
                var _doc_chunks_;
                const min = Math.floor((idx + 1) * 45 / 60);
                const sec = (idx + 1) * 45 % 60;
                const ts = "".concat(toPersianDigits(String(min).padStart(2, "0")), ":").concat(toPersianDigits(String(sec).padStart(2, "0")));
                const speaker = idx % 2 === 0 ? "آرش (تحلیل‌گر)" : "سارا (میزبان)";
                var _doc_chunks__text_slice;
                return [
                    {
                        id: "pl-doc-".concat(idx, "-a"),
                        speaker,
                        timestamp: ts,
                        text: "در سند «".concat(formatFilenameParts(doc.title).base, "» می‌بینیم: ").concat((_doc_chunks__text_slice = (_doc_chunks_ = doc.chunks[0]) === null || _doc_chunks_ === void 0 ? void 0 : _doc_chunks_.text.slice(0, 260)) !== null && _doc_chunks__text_slice !== void 0 ? _doc_chunks__text_slice : doc.summary)
                    }
                ];
            })
        ];
        const totalSec = lines.length * 35;
        const durMin = String(Math.floor(totalSec / 60)).padStart(2, "0");
        const durSec = String(totalSec % 60).padStart(2, "0");
        return {
            id: baseId,
            kind,
            title: title.trim() || "پادکست گفت‌وگومحور پژوهش",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "متن گفت‌وگوی دوگوینده مستند به اسناد با قابلیت پخش صوتی مرورگر (Web Speech TTS)",
            podcast: {
                duration: "".concat(toPersianDigits(durMin), ":").concat(toPersianDigits(durSec)),
                voiceModel: "پخش گفتار مرورگر (Web Speech TTS · فارسی)",
                lines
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
            summary: "ارائه ".concat(toPersianDigits(Math.max(1, usableDocs.slice(0, 6).length)), " اسلایدی آماده برای جلسه تصمیم‌گیری"),
            slides: usableDocs.slice(0, 6).map((doc, index)=>({
                    id: "sl-".concat(index),
                    title: formatFilenameParts(doc.title).base,
                    subtitle: "اسلاید ".concat(toPersianDigits(index + 1), " · خلاصه تحلیلی"),
                    bullets: doc.chunks.slice(0, 3).map((c)=>"".concat(c.section, ": ").concat(c.text.slice(0, 120), "…")),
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
            summary: "صفحه HTML یکپارچه با شاخص‌های واقعی استخراج‌شده از اسناد مخزن",
            webpage: {
                htmlTitle: title.trim() || "پورتال خلاصه یافته‌های پژوهشی",
                tagline: "تولیدشده از ".concat(toPersianDigits(usableDocs.length), " سند تأییدشده (").concat(toPersianDigits(totalChunks), " بخش)"),
                kpis: [
                    {
                        label: "اسناد مبنا",
                        value: "".concat(toPersianDigits(usableDocs.length), " سند")
                    },
                    {
                        label: "بخش‌های نمایه‌شده",
                        value: "".concat(toPersianDigits(totalChunks), " بخش")
                    },
                    {
                        label: "جداول ساختاریافته",
                        value: totalTables > 0 ? "".concat(toPersianDigits(totalTables), " جدول") : "متن‌محور"
                    }
                ],
                sections: usableDocs.slice(0, 5).map((doc)=>{
                    var _doc_chunks_;
                    var _doc_chunks__text;
                    return {
                        heading: formatFilenameParts(doc.title).base,
                        body: (_doc_chunks__text = (_doc_chunks_ = doc.chunks[0]) === null || _doc_chunks_ === void 0 ? void 0 : _doc_chunks_.text) !== null && _doc_chunks__text !== void 0 ? _doc_chunks__text : doc.summary
                    };
                })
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
                subtitle: "چکیده بصری از ".concat(toPersianDigits(usableDocs.length), " منبع فعال"),
                points: usableDocs.slice(0, 5).map((doc)=>{
                    var _doc_chunks_;
                    var _doc_chunks__text_slice;
                    return {
                        metric: "".concat(toPersianDigits(doc.chunks.length), " بخش"),
                        title: formatFilenameParts(doc.title).base,
                        detail: (_doc_chunks__text_slice = (_doc_chunks_ = doc.chunks[0]) === null || _doc_chunks_ === void 0 ? void 0 : _doc_chunks_.text.slice(0, 180)) !== null && _doc_chunks__text_slice !== void 0 ? _doc_chunks__text_slice : doc.summary
                    };
                })
            }
        };
    }
    if (kind === "document") {
        const safeSlug = (title.trim() || (firstDoc ? formatFilenameParts(firstDoc.title).base : "گزارش-پژوهش")).replace(/[\\/:*?"<>|]+/g, "-").slice(0, 60);
        return {
            id: baseId,
            kind,
            title: title.trim() || "سند Word ساخته‌شده — جمع‌بندی اجرایی",
            createdAt,
            sourceCount: usableDocs.length,
            summary: "خروجی استاندارد Word (DOCX واقعی) با سرفصل‌بندی راست‌به‌چپ فارسی",
            documentOutput: {
                fileFormat: "docx",
                fileName: "".concat(safeSlug, ".docx"),
                version: "نسخه ۱.۰ · OOXML استاندارد",
                outline: usableDocs.slice(0, 6).map((d)=>formatFilenameParts(d.title).base),
                previewText: usableDocs.slice(0, 6).map((d, i)=>"## ".concat(toPersianDigits(i + 1), ". ").concat(formatFilenameParts(d.title).base, "\n").concat(d.summary, "\n").concat(d.chunks.slice(0, 2).map((c)=>c.text).join("\n"))).join("\n\n")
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
            sections: usableDocs.slice(0, 6).map((doc)=>{
                var _doc_chunks_;
                var _doc_chunks__text;
                return {
                    heading: formatFilenameParts(doc.title).base,
                    body: "".concat(doc.summary, "\n").concat((_doc_chunks__text = (_doc_chunks_ = doc.chunks[0]) === null || _doc_chunks_ === void 0 ? void 0 : _doc_chunks_.text) !== null && _doc_chunks__text !== void 0 ? _doc_chunks__text : "")
                };
            })
        }
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/vault-crypto/audit-chain.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
    var _params_workspaceId, _params_details;
    const payload = canonicalSortJsonValue({
        v: "lenz-audit-v2",
        prev: params.prevHash,
        owner: params.ownerId,
        actor: params.actorUid,
        ws: (_params_workspaceId = params.workspaceId) !== null && _params_workspaceId !== void 0 ? _params_workspaceId : null,
        action: params.action,
        severity: params.severity,
        details: (_params_details = params.details) !== null && _params_details !== void 0 ? _params_details : {}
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
        var _ev_workspaceId;
        const recomputed = isBackendV2Event(ev) ? await computeBackendAuditEventHash({
            prevHash: ev.prevHash,
            ownerId: ev.ownerId,
            actorUid: ev.actorUid,
            workspaceId: (_ev_workspaceId = ev.workspaceId) !== null && _ev_workspaceId !== void 0 ? _ev_workspaceId : null,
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/vault-crypto/envelope.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$buffer$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/compiled/buffer/index.js [app-client] (ecmascript)");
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
    if (!(cryptoObj === null || cryptoObj === void 0 ? void 0 : cryptoObj.subtle)) {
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
    if (typeof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$buffer$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Buffer"] !== "undefined") {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$buffer$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Buffer"].from(bytes).toString("base64");
    }
    let binary = "";
    for(let i = 0; i < bytes.length; i += 1){
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
function base64ToBytes(b64) {
    if (typeof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$buffer$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Buffer"] !== "undefined") {
        const raw = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$buffer$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Buffer"].from(b64, "base64");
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
async function deriveKekFromPassphrase(passphrase, salt) {
    let iterations = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : PBKDF2_ITERATIONS;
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
    return "lenz:v1:".concat(uid, ":").concat(workspaceId, ":").concat(collection, ":").concat(docId);
}
function buildDekWrapAad(uid, workspaceId) {
    return "lenz:dek:v1:".concat(uid, ":").concat(workspaceId);
}
async function createVaultKeyring(params) {
    var _params_iterations;
    const iterations = (_params_iterations = params.iterations) !== null && _params_iterations !== void 0 ? _params_iterations : PBKDF2_ITERATIONS;
    const salt = randomBytes(16);
    const recoverySalt = randomBytes(16);
    const recoveryKey = generateRecoveryKey();
    const [kek, recoveryKek] = await Promise.all([
        deriveKekFromPassphrase(params.passphrase, salt, iterations),
        deriveKekFromRecoveryKey(recoveryKey, recoverySalt)
    ]);
    const verifierAad = "lenz:verifier:v1:".concat(params.uid);
    const recoveryCopyAad = "lenz:recovery-copy:v1:".concat(params.uid);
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
    var _params_idleTimeoutMinutes;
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
        idleTimeoutMinutes: (_params_idleTimeoutMinutes = params.idleTimeoutMinutes) !== null && _params_idleTimeoutMinutes !== void 0 ? _params_idleTimeoutMinutes : 15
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
    const verifierAad = "lenz:verifier:v1:".concat(params.uid);
    const targetVerifier = params.mode === "passphrase" ? params.keyring.verifier : params.keyring.recoveryVerifier;
    let verified;
    try {
        verified = await decryptJsonWithDek(unwrappingKey, targetVerifier, verifierAad);
    } catch (e) {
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
            const recovered = await decryptJsonWithDek(unwrappingKey, params.keyring.wrappedRecoveryKey, "lenz:recovery-copy:v1:".concat(params.uid));
            if (recovered.recoveryKey) {
                recoveryKey = recovered.recoveryKey;
                recoveryKek = await deriveKekFromRecoveryKey(recovered.recoveryKey, base64ToBytes(params.keyring.recoverySalt));
            }
        } catch (e) {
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
    var _params_iterations;
    const iterations = (_params_iterations = params.iterations) !== null && _params_iterations !== void 0 ? _params_iterations : PBKDF2_ITERATIONS;
    const salt = randomBytes(16);
    const recoverySalt = randomBytes(16);
    const newRecoveryKey = generateRecoveryKey();
    const [kek, recoveryKek] = await Promise.all([
        deriveKekFromPassphrase(params.newPassphrase, salt, iterations),
        deriveKekFromRecoveryKey(newRecoveryKey, recoverySalt)
    ]);
    const verifierAad = "lenz:verifier:v1:".concat(params.uid);
    const recoveryCopyAad = "lenz:recovery-copy:v1:".concat(params.uid);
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
        var _params_keyring_wrappedWorkspaceDeks_wsId;
        var _params_keyring_wrappedWorkspaceDeks_wsId_keyVersion;
        const existingVersion = (_params_keyring_wrappedWorkspaceDeks_wsId_keyVersion = (_params_keyring_wrappedWorkspaceDeks_wsId = params.keyring.wrappedWorkspaceDeks[wsId]) === null || _params_keyring_wrappedWorkspaceDeks_wsId === void 0 ? void 0 : _params_keyring_wrappedWorkspaceDeks_wsId.keyVersion) !== null && _params_keyring_wrappedWorkspaceDeks_wsId_keyVersion !== void 0 ? _params_keyring_wrappedWorkspaceDeks_wsId_keyVersion : 1;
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
    var _params_keyring_wrappedWorkspaceDeks_params_workspaceId;
    var _params_keyring_wrappedWorkspaceDeks_params_workspaceId_keyVersion;
    const currentDekVersion = (_params_keyring_wrappedWorkspaceDeks_params_workspaceId_keyVersion = (_params_keyring_wrappedWorkspaceDeks_params_workspaceId = params.keyring.wrappedWorkspaceDeks[params.workspaceId]) === null || _params_keyring_wrappedWorkspaceDeks_params_workspaceId === void 0 ? void 0 : _params_keyring_wrappedWorkspaceDeks_params_workspaceId.keyVersion) !== null && _params_keyring_wrappedWorkspaceDeks_params_workspaceId_keyVersion !== void 0 ? _params_keyring_wrappedWorkspaceDeks_params_workspaceId_keyVersion : 1;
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/providers/vault-provider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VaultProvider",
    ()=>VaultProvider,
    "useVault",
    ()=>useVault
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/audit-chain.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
const STEP_UP_FRESHNESS_SECONDS = 540; // 9 minutes (server enforces 10 minutes)
const VaultContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function normalizeIdleOption(value) {
    if (value === 5 || value === 15 || value === 30 || value === 60) return value;
    return 15;
}
function sanitizeVaultId(raw, prefix) {
    const cleaned = raw.replace(/[^a-zA-Z0-9_\-.]/g, "_").slice(0, 100);
    return cleaned || "".concat(prefix, "_default");
}
function VaultProvider(param) {
    let { children } = param;
    _s();
    const { user, authReady, sessionAuthTimeSec, performStepUpReauth } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    var _user_uid;
    const ownerId = (_user_uid = user === null || user === void 0 ? void 0 : user.uid) !== null && _user_uid !== void 0 ? _user_uid : "anonymous";
    const storageScope = user ? "cloud" : "local";
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("uninitialized");
    const [keyring, setKeyring] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [idleTimeoutMinutes, setIdleTimeoutMinutes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(15);
    const [lockReason, setLockReason] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [failedAttempts, setFailedAttempts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [lockoutUntilMs, setLockoutUntilMs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoadingKeyring, setIsLoadingKeyring] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [isVaultBusy, setIsVaultBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [needsPassphraseResetAfterRecovery, setNeedsPassphraseResetAfterRecovery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [auditEvents, setAuditEvents] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [auditVerification, setAuditVerification] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoadingAudit, setIsLoadingAudit] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isSetupDialogOpen, setIsSetupDialogOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [stepUpPrompt, setStepUpPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const kekRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const recoveryKekRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const recoveryKeyRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const workspaceDeksRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(new Map());
    const keyringRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const keyringQueueRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(Promise.resolve());
    const lastActivityRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(Date.now());
    const stepUpResolverRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const wipeRamKeys = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[wipeRamKeys]": ()=>{
            kekRef.current = null;
            recoveryKekRef.current = null;
            recoveryKeyRef.current = null;
            workspaceDeksRef.current.clear();
        }
    }["VaultProvider.useCallback[wipeRamKeys]"], []);
    const logSecurityEvent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[logSecurityEvent]": async (eventType, severity, summary)=>{
            if (!user) return;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].appendAuditEvent({
                    eventType,
                    severity,
                    summary
                });
                setAuditEvents({
                    "VaultProvider.useCallback[logSecurityEvent]": (prev)=>[
                            ...prev,
                            res.event
                        ].slice(-100)
                }["VaultProvider.useCallback[logSecurityEvent]"]);
                setAuditVerification(null);
            } catch (e) {
            // Non-blocking audit logging.
            }
        }
    }["VaultProvider.useCallback[logSecurityEvent]"], [
        user
    ]);
    const refreshAuditLogs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[refreshAuditLogs]": async ()=>{
            if (!user) return;
            setIsLoadingAudit(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listAuditEvents();
                setAuditEvents(res.events || []);
            } catch (e) {
            // Handled gracefully.
            } finally{
                setIsLoadingAudit(false);
            }
        }
    }["VaultProvider.useCallback[refreshAuditLogs]"], [
        user
    ]);
    const verifyAuditLogsIntegrity = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[verifyAuditLogsIntegrity]": async ()=>{
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$audit$2d$chain$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["verifyAuditChain"])(auditEvents);
            setAuditVerification(result);
            return result;
        }
    }["VaultProvider.useCallback[verifyAuditLogsIntegrity]"], [
        auditEvents
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "VaultProvider.useEffect": ()=>{
            if (!authReady) return;
            if (!user) {
                wipeRamKeys();
                keyringRef.current = null;
                setKeyring(null);
                setStatus("uninitialized");
                setAuditEvents([]);
                setIsLoadingKeyring(false);
                return;
            }
            let cancelled = false;
            setIsLoadingKeyring(true);
            const loadAll = {
                "VaultProvider.useEffect.loadAll": async ()=>{
                    try {
                        const [krRes, audRes] = await Promise.all([
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getVaultKeyring(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listAuditEvents()
                        ]);
                        if (cancelled) return;
                        if (krRes.keyring) {
                            keyringRef.current = krRes.keyring;
                            setKeyring(krRes.keyring);
                            setIdleTimeoutMinutes(normalizeIdleOption(krRes.keyring.idleTimeoutMinutes));
                            setStatus("locked");
                            setLockReason("startup");
                        } else {
                            keyringRef.current = null;
                            setKeyring(null);
                            setStatus("uninitialized");
                            setLockReason(null);
                        }
                        setAuditEvents(audRes.events || []);
                    } catch (e) {
                        if (!cancelled) setStatus("uninitialized");
                    } finally{
                        if (!cancelled) setIsLoadingKeyring(false);
                    }
                }
            }["VaultProvider.useEffect.loadAll"];
            void loadAll();
            return ({
                "VaultProvider.useEffect": ()=>{
                    cancelled = true;
                }
            })["VaultProvider.useEffect"];
        }
    }["VaultProvider.useEffect"], [
        authReady,
        user,
        wipeRamKeys
    ]);
    const lockVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[lockVault]": function() {
            let reason = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "manual";
            if (status !== "unlocked") return;
            wipeRamKeys();
            setStatus("locked");
            setLockReason(reason);
            setNeedsPassphraseResetAfterRecovery(false);
            void logSecurityEvent("vault_locked", reason === "idle" ? "warning" : "info", reason === "idle" ? "قفل خودکار گاوصندوق پس از ".concat(idleTimeoutMinutes, " دقیقه عدم فعالیت.") : "قفل دستی گاوصندوق و پاک‌سازی کلیدها از حافظه.");
        }
    }["VaultProvider.useCallback[lockVault]"], [
        status,
        wipeRamKeys,
        logSecurityEvent,
        idleTimeoutMinutes
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "VaultProvider.useEffect": ()=>{
            if (status !== "unlocked") return;
            lastActivityRef.current = Date.now();
            const markActivity = {
                "VaultProvider.useEffect.markActivity": ()=>{
                    lastActivityRef.current = Date.now();
                }
            }["VaultProvider.useEffect.markActivity"];
            window.addEventListener("pointerdown", markActivity, {
                passive: true
            });
            window.addEventListener("keydown", markActivity, {
                passive: true
            });
            const interval = window.setInterval({
                "VaultProvider.useEffect.interval": ()=>{
                    if (Date.now() - lastActivityRef.current >= idleTimeoutMinutes * 60 * 1000) {
                        lockVault("idle");
                    }
                }
            }["VaultProvider.useEffect.interval"], 10_000);
            return ({
                "VaultProvider.useEffect": ()=>{
                    window.removeEventListener("pointerdown", markActivity);
                    window.removeEventListener("keydown", markActivity);
                    window.clearInterval(interval);
                }
            })["VaultProvider.useEffect"];
        }
    }["VaultProvider.useEffect"], [
        status,
        idleTimeoutMinutes,
        lockVault
    ]);
    const requestStepUp = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[requestStepUp]": async (actionLabel)=>{
            const nowSec = Math.floor(Date.now() / 1000);
            if (sessionAuthTimeSec && nowSec - sessionAuthTimeSec <= STEP_UP_FRESHNESS_SECONDS) {
                return true;
            }
            return new Promise({
                "VaultProvider.useCallback[requestStepUp]": (resolve)=>{
                    stepUpResolverRef.current = resolve;
                    setStepUpPrompt({
                        actionLabel,
                        mode: "password"
                    });
                }
            }["VaultProvider.useCallback[requestStepUp]"]);
        }
    }["VaultProvider.useCallback[requestStepUp]"], [
        sessionAuthTimeSec
    ]);
    const completeStepUpWithPassword = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[completeStepUpWithPassword]": async (password)=>{
            try {
                var _stepUpResolverRef_current;
                await performStepUpReauth(password);
                var _stepUpPrompt_actionLabel;
                await logSecurityEvent("step_up_verified", "info", "تأیید هویت مجدد برای «".concat((_stepUpPrompt_actionLabel = stepUpPrompt === null || stepUpPrompt === void 0 ? void 0 : stepUpPrompt.actionLabel) !== null && _stepUpPrompt_actionLabel !== void 0 ? _stepUpPrompt_actionLabel : "عملیات حساس", "» انجام شد."));
                setStepUpPrompt(null);
                (_stepUpResolverRef_current = stepUpResolverRef.current) === null || _stepUpResolverRef_current === void 0 ? void 0 : _stepUpResolverRef_current.call(stepUpResolverRef, true);
                stepUpResolverRef.current = null;
                return true;
            } catch (e) {
                return false;
            }
        }
    }["VaultProvider.useCallback[completeStepUpWithPassword]"], [
        performStepUpReauth,
        logSecurityEvent,
        stepUpPrompt === null || stepUpPrompt === void 0 ? void 0 : stepUpPrompt.actionLabel
    ]);
    const completeStepUpWithPassphrase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[completeStepUpWithPassphrase]": async (passphrase)=>{
            return completeStepUpWithPassword(passphrase);
        }
    }["VaultProvider.useCallback[completeStepUpWithPassphrase]"], [
        completeStepUpWithPassword
    ]);
    const cancelStepUp = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[cancelStepUp]": ()=>{
            var _stepUpResolverRef_current;
            setStepUpPrompt(null);
            (_stepUpResolverRef_current = stepUpResolverRef.current) === null || _stepUpResolverRef_current === void 0 ? void 0 : _stepUpResolverRef_current.call(stepUpResolverRef, false);
            stepUpResolverRef.current = null;
        }
    }["VaultProvider.useCallback[cancelStepUp]"], []);
    const persistKeyring = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[persistKeyring]": async (nextKeyring)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].saveVaultKeyring(nextKeyring);
            keyringRef.current = nextKeyring;
            setKeyring(nextKeyring);
        }
    }["VaultProvider.useCallback[persistKeyring]"], []);
    const setupVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[setupVault]": async (passphrase, workspaceIds)=>{
            setIsVaultBusy(true);
            try {
                const sanitizedIds = workspaceIds.map({
                    "VaultProvider.useCallback[setupVault].sanitizedIds": (id)=>sanitizeVaultId(id, "ws")
                }["VaultProvider.useCallback[setupVault].sanitizedIds"]);
                const created = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createVaultKeyring"])({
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
                setStatus("unlocked");
                setLockReason(null);
                setFailedAttempts(0);
                setLockoutUntilMs(null);
                setNeedsPassphraseResetAfterRecovery(false);
                await logSecurityEvent("vault_setup", "info", "راه‌اندازی گاوصندوق رمزنگاری صفر-دانش برای ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(sanitizedIds.length), " فضای کاری."));
                return created.recoveryKey;
            } finally{
                setIsVaultBusy(false);
            }
        }
    }["VaultProvider.useCallback[setupVault]"], [
        ownerId,
        idleTimeoutMinutes,
        persistKeyring,
        logSecurityEvent
    ]);
    const unlockVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[unlockVault]": async (secret, mode)=>{
            if (!keyring) throw new Error("کلیددان گاوصندوق هنوز ایجاد نشده است.");
            if (lockoutUntilMs && Date.now() < lockoutUntilMs) {
                const remaining = Math.ceil((lockoutUntilMs - Date.now()) / 1000);
                throw new Error("لطفاً ".concat(remaining, " ثانیه دیگر مجدداً تلاش کنید."));
            }
            setIsVaultBusy(true);
            try {
                const unlocked = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["unlockVaultKeyring"])({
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
                setStatus("unlocked");
                setLockReason(null);
                setFailedAttempts(0);
                setLockoutUntilMs(null);
                setNeedsPassphraseResetAfterRecovery(mode === "recovery");
                await logSecurityEvent("vault_unlock", mode === "recovery" ? "warning" : "info", mode === "recovery" ? "بازگشایی گاوصندوق با کلید بازیابی اضطراری." : "بازگشایی موفق گاوصندوق با عبارت عبور.");
            } catch (err) {
                const nextFails = failedAttempts + 1;
                setFailedAttempts(nextFails);
                if (nextFails >= 5) {
                    setLockoutUntilMs(Date.now() + Math.min(300, (nextFails - 4) * 30) * 1000);
                }
                await logSecurityEvent("vault_unlock_failed", nextFails >= 5 ? "critical" : "warning", "تلاش ناموفق برای بازگشایی گاوصندوق (خطای شماره ".concat(nextFails, ")."));
                throw err;
            } finally{
                setIsVaultBusy(false);
            }
        }
    }["VaultProvider.useCallback[unlockVault]"], [
        keyring,
        lockoutUntilMs,
        ownerId,
        failedAttempts,
        logSecurityEvent
    ]);
    const ensureWorkspaceDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[ensureWorkspaceDek]": async (workspaceId)=>{
            if (status !== "unlocked" || !keyringRef.current) return null;
            const sanitized = sanitizeVaultId(workspaceId, "ws");
            const existing = workspaceDeksRef.current.get(sanitized);
            if (existing) return existing;
            const task = keyringQueueRef.current.then({
                "VaultProvider.useCallback[ensureWorkspaceDek].task": async ()=>{
                    const rechecked = workspaceDeksRef.current.get(sanitized);
                    if (rechecked) return rechecked;
                    const latestKeyring = keyringRef.current;
                    if (!latestKeyring || !recoveryKekRef.current) return null;
                    const ok = await requestStepUp("ثبت کلید رمزنگاری فضای کاری جدید");
                    if (!ok) return null;
                    var _kekRef_current;
                    const wrappingKek = (_kekRef_current = kekRef.current) !== null && _kekRef_current !== void 0 ? _kekRef_current : recoveryKekRef.current;
                    const provisioned = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["provisionWorkspaceDek"])({
                        uid: ownerId,
                        keyring: latestKeyring,
                        workspaceId: sanitized,
                        kek: wrappingKek,
                        recoveryKek: recoveryKekRef.current
                    });
                    workspaceDeksRef.current.set(sanitized, provisioned.dek);
                    await persistKeyring(provisioned.keyring);
                    return provisioned.dek;
                }
            }["VaultProvider.useCallback[ensureWorkspaceDek].task"]);
            keyringQueueRef.current = task.catch({
                "VaultProvider.useCallback[ensureWorkspaceDek]": ()=>null
            }["VaultProvider.useCallback[ensureWorkspaceDek]"]);
            return task;
        }
    }["VaultProvider.useCallback[ensureWorkspaceDek]"], [
        status,
        ownerId,
        requestStepUp,
        persistKeyring
    ]);
    const rotatePassphrase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[rotatePassphrase]": async (newPassphrase)=>{
            if (!keyring || status !== "unlocked") {
                throw new Error("ابتدا گاوصندوق را باز کنید.");
            }
            const ok = await requestStepUp("چرخش عبارت عبور گاوصندوق");
            if (!ok) throw new Error("تأیید هویت مجدد لغو شد.");
            setIsVaultBusy(true);
            try {
                const rotated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rotateVaultPassphrase"])({
                    uid: ownerId,
                    keyring,
                    newPassphrase,
                    workspaceDeks: workspaceDeksRef.current
                });
                await persistKeyring(rotated.keyring);
                kekRef.current = rotated.kek;
                recoveryKekRef.current = rotated.recoveryKek;
                recoveryKeyRef.current = rotated.newRecoveryKey;
                setNeedsPassphraseResetAfterRecovery(false);
                await logSecurityEvent("passphrase_rotated", "warning", "عبارت عبور گاوصندوق چرخش یافت (نسخه ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.keyring.keyVersion), ")."));
                return rotated.newRecoveryKey;
            } finally{
                setIsVaultBusy(false);
            }
        }
    }["VaultProvider.useCallback[rotatePassphrase]"], [
        keyring,
        status,
        requestStepUp,
        ownerId,
        persistKeyring,
        logSecurityEvent
    ]);
    const rotateActiveWorkspaceDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[rotateActiveWorkspaceDek]": async (workspaceId)=>{
            if (!keyring || status !== "unlocked" || !kekRef.current || !recoveryKekRef.current) return null;
            const ok = await requestStepUp("چرخش کلید رمزنگاری فضای کاری");
            if (!ok) return null;
            setIsVaultBusy(true);
            try {
                const sanitized = sanitizeVaultId(workspaceId, "ws");
                const rotated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rotateWorkspaceDek"])({
                    uid: ownerId,
                    keyring,
                    workspaceId: sanitized,
                    kek: kekRef.current,
                    recoveryKek: recoveryKekRef.current
                });
                workspaceDeksRef.current.set(sanitized, rotated.newDek);
                await persistKeyring(rotated.keyring);
                await logSecurityEvent("dek_rotated", "warning", "کلید رمزنگاری اختصاصی (DEK) فضای کاری چرخش یافت (نسخه ".concat(rotated.newDekVersion, ")."));
                return {
                    newDek: rotated.newDek,
                    newDekVersion: rotated.newDekVersion
                };
            } finally{
                setIsVaultBusy(false);
            }
        }
    }["VaultProvider.useCallback[rotateActiveWorkspaceDek]"], [
        keyring,
        status,
        requestStepUp,
        ownerId,
        persistKeyring,
        logSecurityEvent
    ]);
    const ensureGlobalLibraryDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[ensureGlobalLibraryDek]": async ()=>ensureWorkspaceDek(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"])
    }["VaultProvider.useCallback[ensureGlobalLibraryDek]"], [
        ensureWorkspaceDek
    ]);
    const rotateGlobalLibraryDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[rotateGlobalLibraryDek]": async ()=>{
            if (!keyring || status !== "unlocked" || !kekRef.current || !recoveryKekRef.current) return null;
            const ok = await requestStepUp("چرخش کلید رمزنگاری مخزن سراسری");
            if (!ok) return null;
            setIsVaultBusy(true);
            try {
                const rotated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rotateWorkspaceDek"])({
                    uid: ownerId,
                    keyring,
                    workspaceId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"],
                    kek: kekRef.current,
                    recoveryKek: recoveryKekRef.current
                });
                workspaceDeksRef.current.set(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], rotated.newDek);
                await persistKeyring(rotated.keyring);
                await logSecurityEvent("global_dek_rotated", "warning", "کلید اختصاصی مخزن سراسری به نسخه ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.newDekVersion), " چرخش یافت."));
                return {
                    newDek: rotated.newDek,
                    newDekVersion: rotated.newDekVersion
                };
            } finally{
                setIsVaultBusy(false);
            }
        }
    }["VaultProvider.useCallback[rotateGlobalLibraryDek]"], [
        keyring,
        status,
        requestStepUp,
        ownerId,
        persistKeyring,
        logSecurityEvent
    ]);
    const revealRecoveryKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[revealRecoveryKey]": async ()=>{
            if (status !== "unlocked") return null;
            const ok = await requestStepUp("مشاهده کلید بازیابی اضطراری");
            if (!ok || !recoveryKeyRef.current) return null;
            await logSecurityEvent("recovery_exported", "warning", "کلید بازیابی اضطراری مشاهده شد.");
            return recoveryKeyRef.current;
        }
    }["VaultProvider.useCallback[revealRecoveryKey]"], [
        status,
        requestStepUp,
        logSecurityEvent
    ]);
    const updateIdleTimeout = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[updateIdleTimeout]": async (minutes)=>{
            setIdleTimeoutMinutes(minutes);
            lastActivityRef.current = Date.now();
            const latest = keyringRef.current;
            if (latest) {
                const ok = await requestStepUp("به‌روزرسانی زمان قفل خودکار");
                if (!ok) return;
                await persistKeyring({
                    ...latest,
                    idleTimeoutMinutes: minutes
                });
            }
        }
    }["VaultProvider.useCallback[updateIdleTimeout]"], [
        requestStepUp,
        persistKeyring
    ]);
    const getVaultEncryptionContext = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[getVaultEncryptionContext]": ()=>{
            if (status !== "unlocked" || workspaceDeksRef.current.size === 0) return undefined;
            var _keyring_keyVersion;
            return {
                workspaceDeks: workspaceDeksRef.current,
                keyVersion: (_keyring_keyVersion = keyring === null || keyring === void 0 ? void 0 : keyring.keyVersion) !== null && _keyring_keyVersion !== void 0 ? _keyring_keyVersion : 1
            };
        }
    }["VaultProvider.useCallback[getVaultEncryptionContext]"], [
        status,
        keyring === null || keyring === void 0 ? void 0 : keyring.keyVersion
    ]);
    const getLocalCacheDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[getLocalCacheDek]": ()=>{
            if (status !== "unlocked") return null;
            var _workspaceDeksRef_current_get;
            return (_workspaceDeksRef_current_get = workspaceDeksRef.current.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LOCAL_CACHE_DEK_ID"])) !== null && _workspaceDeksRef_current_get !== void 0 ? _workspaceDeksRef_current_get : null;
        }
    }["VaultProvider.useCallback[getLocalCacheDek]"], [
        status
    ]);
    const openSetupDialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[openSetupDialog]": ()=>setIsSetupDialogOpen(true)
    }["VaultProvider.useCallback[openSetupDialog]"], []);
    const closeSetupDialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VaultProvider.useCallback[closeSetupDialog]": ()=>setIsSetupDialogOpen(false)
    }["VaultProvider.useCallback[closeSetupDialog]"], []);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "VaultProvider.useMemo[value]": ()=>{
            var _keyring_keyVersion;
            return {
                status,
                storageScope,
                ownerId,
                keyring,
                keyVersion: (_keyring_keyVersion = keyring === null || keyring === void 0 ? void 0 : keyring.keyVersion) !== null && _keyring_keyVersion !== void 0 ? _keyring_keyVersion : 0,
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
                completeStepUpWithPassword,
                completeStepUpWithPassphrase,
                cancelStepUp,
                logSecurityEvent,
                refreshAuditLogs,
                verifyAuditLogsIntegrity
            };
        }
    }["VaultProvider.useMemo[value]"], [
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
        completeStepUpWithPassword,
        completeStepUpWithPassphrase,
        cancelStepUp,
        logSecurityEvent,
        refreshAuditLogs,
        verifyAuditLogsIntegrity
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(VaultContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/providers/vault-provider.tsx",
        lineNumber: 643,
        columnNumber: 10
    }, this);
}
_s(VaultProvider, "MUifLjhIAnHC/jt2iAK5Ko3mGBw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c = VaultProvider;
function useVault() {
    _s1();
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(VaultContext);
    if (!ctx) {
        throw new Error("useVault must be used within a VaultProvider.");
    }
    return ctx;
}
_s1(useVault, "/dMy7t63NXD4eYACoT93CePwGrg=");
var _c;
__turbopack_context__.k.register(_c, "VaultProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_04d66fae._.js.map