(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/workspace/use-workspace-store.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkspaceStore",
    ()=>useWorkspaceStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api-client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/workspace-repository.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/global-library-repository.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/corpus-resolver.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/seed.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/global-library/use-global-library-actions.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/document-id-rebinder.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/encrypted-local-cache.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
const STORAGE_KEY = "lenz-research-state-v1";
const LOCKED_PLACEHOLDER_WORKSPACE = {
    id: "ws-locked-placeholder",
    name: "گاوصندوق قفل است",
    description: "برای دسترسی به اسناد رمزنگاری‌شده، گاوصندوق را باز کنید.",
    updatedAt: "قفل‌شده",
    folders: [],
    documents: [],
    scope: {
        all: true,
        folderIds: [],
        excludedFolderIds: [],
        documentIds: [],
        excludedDocumentIds: []
    },
    threads: [
        {
            id: "thread-locked-placeholder",
            title: "گاوصندوق قفل است",
            updatedAt: "قفل‌شده",
            mode: "grounded",
            messages: []
        }
    ],
    artifacts: [],
    redlines: [],
    questionnaireRows: []
};
const LOCKED_PLACEHOLDER_GLOBAL_LIBRARY = {
    id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
    name: "مخزن سراسری (قفل‌شده)",
    description: "برای دسترسی به اسناد رمزنگاری‌شده مخزن سراسری، گاوصندوق را باز کنید.",
    updatedAt: "قفل‌شده",
    quotaLimitBytes: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
    folders: [],
    documents: [],
    trashedFolders: [],
    trashedDocuments: []
};
function guessFormat(filename) {
    const lower = filename.toLowerCase();
    if (lower.endsWith(".pdf")) return "pdf";
    if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "docx";
    if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
    if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "pptx";
    if (lower.endsWith(".csv")) return "csv";
    if (lower.endsWith(".epub") || lower.endsWith(".mobi")) return "epub";
    if (/\.(png|jpg|jpeg|webp)$/i.test(lower)) return "image";
    if (/\.(mp3|wav|ogg|flac|m4a)$/i.test(lower)) return "audio";
    if (lower.endsWith(".md") || lower.endsWith(".txt")) return "markdown";
    return "note";
}
function isValidWorkspaceRecord(item) {
    if (typeof item !== "object" || item === null) return false;
    const w = item;
    return typeof w.id === "string" && typeof w.name === "string" && Array.isArray(w.documents) && Array.isArray(w.folders) && Array.isArray(w.threads) && Array.isArray(w.artifacts) && typeof w.scope === "object" && w.scope !== null;
}
function useWorkspaceStore() {
    var _INITIAL_GLOBAL_LIBRARY_documents_, _INITIAL_WORKSPACES__documents_;
    _s();
    const { user, authReady } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
    const { status: vaultStatus, ownerId: vaultOwnerId, keyVersion: vaultKeyVersion, isLoadingKeyring: vaultIsLoadingKeyring, getLocalCacheDek, getVaultEncryptionContext, ensureWorkspaceDek, ensureGlobalLibraryDek, logSecurityEvent, requestStepUp, rotateActiveWorkspaceDek, rotateGlobalLibraryDek } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"])();
    const [darkMode, setDarkMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [cloudSyncedKey, setCloudSyncedKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [workspaces, setWorkspaces] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
    const [globalLibrary, setGlobalLibrary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
    var _INITIAL_GLOBAL_LIBRARY_documents__id;
    const [selectedGlobalDocId, setSelectedGlobalDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])((_INITIAL_GLOBAL_LIBRARY_documents__id = (_INITIAL_GLOBAL_LIBRARY_documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]) === null || _INITIAL_GLOBAL_LIBRARY_documents_ === void 0 ? void 0 : _INITIAL_GLOBAL_LIBRARY_documents_.id) !== null && _INITIAL_GLOBAL_LIBRARY_documents__id !== void 0 ? _INITIAL_GLOBAL_LIBRARY_documents__id : null);
    const [activeWorkspaceId, setActiveWorkspaceId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
    const [activeThreadId, setActiveThreadId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
    var _INITIAL_WORKSPACES__documents__id;
    const [selectedVaultDocId, setSelectedVaultDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])((_INITIAL_WORKSPACES__documents__id = (_INITIAL_WORKSPACES__documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]) === null || _INITIAL_WORKSPACES__documents_ === void 0 ? void 0 : _INITIAL_WORKSPACES__documents_.id) !== null && _INITIAL_WORKSPACES__documents__id !== void 0 ? _INITIAL_WORKSPACES__documents__id : null);
    // Async API pending flags
    const [isSending, setIsSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isGeneratingArtifact, setIsGeneratingArtifact] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isTransformingDoc, setIsTransformingDoc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningQuestionnaire, setIsRunningQuestionnaire] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [testingConnectionId, setTestingConnectionId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [systemStatus, setSystemStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const researchAbortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    // Global App Settings (across workspaces)
    const [airGapped, setAirGapped] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [selectedModelsBySlot, setSelectedModelsBySlot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        text_gen: "qwen3-8b-local",
        image_gen: "flux-schnell-local",
        audio_gen: "kokoro-82m-local",
        speech_to_text: "whisper-v3-turbo",
        embedder: "bge-m3-embedder"
    });
    const [connections, setConnections] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_CONNECTIONS"]);
    const [egressHosts, setEgressHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EGRESS_HOSTS"]);
    const [searxUrl, setSearxUrl] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("https://search.internal.local");
    const [officeSupportEnabled, setOfficeSupportEnabled] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [plugins, setPlugins] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PLUGINS"]);
    const [jobPacks, setJobPacks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_JOB_PACKS"]);
    const [reduceMotion, setReduceMotion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("system");
    const [ragConfig, setRagConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"]);
    const [lastEvalReport, setLastEvalReport] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isProbingEmbedding, setIsProbingEmbedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isReembedding, setIsReembedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [reindexingDocId, setReindexingDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isRunningEval, setIsRunningEval] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [hydrated, setHydrated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const applyParsedSnapshot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[applyParsedSnapshot]": (parsed)=>{
            if (Array.isArray(parsed.workspaces)) {
                const validList = parsed.workspaces.filter(isValidWorkspaceRecord).map({
                    "useWorkspaceStore.useCallback[applyParsedSnapshot].validList": (w)=>{
                        const normalizedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(w.folders);
                        return {
                            ...w,
                            folders: normalizedFolders,
                            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(w.documents, normalizedFolders)
                        };
                    }
                }["useWorkspaceStore.useCallback[applyParsedSnapshot].validList"]);
                if (validList.length > 0) {
                    var _targetWs_documents_;
                    setWorkspaces(validList);
                    var _validList_find;
                    const targetWs = (_validList_find = validList.find({
                        "useWorkspaceStore.useCallback[applyParsedSnapshot]": (w)=>w.id === parsed.activeWorkspaceId
                    }["useWorkspaceStore.useCallback[applyParsedSnapshot]"])) !== null && _validList_find !== void 0 ? _validList_find : validList[0];
                    setActiveWorkspaceId(targetWs.id);
                    if (targetWs.threads[0]) {
                        setActiveThreadId(targetWs.threads[0].id);
                    }
                    var _targetWs_documents__id;
                    setSelectedVaultDocId((_targetWs_documents__id = (_targetWs_documents_ = targetWs.documents[0]) === null || _targetWs_documents_ === void 0 ? void 0 : _targetWs_documents_.id) !== null && _targetWs_documents__id !== void 0 ? _targetWs_documents__id : null);
                }
            }
            if (parsed.globalLibrary && typeof parsed.globalLibrary === "object" && Array.isArray(parsed.globalLibrary.documents) && Array.isArray(parsed.globalLibrary.folders)) {
                var _hydratedGlobal_documents_;
                const normalizedGlobalFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(parsed.globalLibrary.folders, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
                const normalizedTrashedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(parsed.globalLibrary.trashedFolders) ? parsed.globalLibrary.trashedFolders : [], __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
                const hydratedGlobal = {
                    id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                    name: parsed.globalLibrary.name || "مخزن سراسری",
                    description: parsed.globalLibrary.description || "",
                    updatedAt: parsed.globalLibrary.updatedAt || "هم‌اکنون",
                    quotaLimitBytes: typeof parsed.globalLibrary.quotaLimitBytes === "number" && parsed.globalLibrary.quotaLimitBytes > 0 ? parsed.globalLibrary.quotaLimitBytes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
                    folders: normalizedGlobalFolders,
                    trashedFolders: normalizedTrashedFolders,
                    documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(parsed.globalLibrary.documents.map({
                        "useWorkspaceStore.useCallback[applyParsedSnapshot]": (d)=>({
                                ...d,
                                origin: "global",
                                originLabel: "مخزن سراسری"
                            })
                    }["useWorkspaceStore.useCallback[applyParsedSnapshot]"]), normalizedGlobalFolders),
                    trashedDocuments: Array.isArray(parsed.globalLibrary.trashedDocuments) ? parsed.globalLibrary.trashedDocuments.map({
                        "useWorkspaceStore.useCallback[applyParsedSnapshot]": (d)=>({
                                ...d,
                                origin: "global",
                                originLabel: "مخزن سراسری"
                            })
                    }["useWorkspaceStore.useCallback[applyParsedSnapshot]"]) : []
                };
                setGlobalLibrary(hydratedGlobal);
                var _hydratedGlobal_documents__id;
                setSelectedGlobalDocId((_hydratedGlobal_documents__id = (_hydratedGlobal_documents_ = hydratedGlobal.documents[0]) === null || _hydratedGlobal_documents_ === void 0 ? void 0 : _hydratedGlobal_documents_.id) !== null && _hydratedGlobal_documents__id !== void 0 ? _hydratedGlobal_documents__id : null);
            }
            if (typeof parsed.airGapped === "boolean") {
                setAirGapped(parsed.airGapped);
            }
            if (parsed.reduceMotion === "system" || parsed.reduceMotion === "on" || parsed.reduceMotion === "off") {
                setReduceMotion(parsed.reduceMotion);
            }
            if (typeof parsed.searxUrl === "string" && parsed.searxUrl.trim()) {
                setSearxUrl(parsed.searxUrl.trim());
            }
            if (parsed.ragConfig && typeof parsed.ragConfig === "object") {
                setRagConfig({
                    "useWorkspaceStore.useCallback[applyParsedSnapshot]": (prev)=>{
                        var _parsed_ragConfig, _parsed_ragConfig1, _parsed_ragConfig2, _parsed_ragConfig3;
                        var _parsed_ragConfig_utilityLlm, _parsed_ragConfig_visionParseLlm, _parsed_ragConfig_reranker;
                        return {
                            ...prev,
                            ...parsed.ragConfig,
                            embeddingIndexes: Array.isArray((_parsed_ragConfig = parsed.ragConfig) === null || _parsed_ragConfig === void 0 ? void 0 : _parsed_ragConfig.embeddingIndexes) && parsed.ragConfig.embeddingIndexes.length > 0 ? parsed.ragConfig.embeddingIndexes : prev.embeddingIndexes,
                            utilityLlm: (_parsed_ragConfig_utilityLlm = (_parsed_ragConfig1 = parsed.ragConfig) === null || _parsed_ragConfig1 === void 0 ? void 0 : _parsed_ragConfig1.utilityLlm) !== null && _parsed_ragConfig_utilityLlm !== void 0 ? _parsed_ragConfig_utilityLlm : prev.utilityLlm,
                            visionParseLlm: (_parsed_ragConfig_visionParseLlm = (_parsed_ragConfig2 = parsed.ragConfig) === null || _parsed_ragConfig2 === void 0 ? void 0 : _parsed_ragConfig2.visionParseLlm) !== null && _parsed_ragConfig_visionParseLlm !== void 0 ? _parsed_ragConfig_visionParseLlm : prev.visionParseLlm,
                            reranker: (_parsed_ragConfig_reranker = (_parsed_ragConfig3 = parsed.ragConfig) === null || _parsed_ragConfig3 === void 0 ? void 0 : _parsed_ragConfig3.reranker) !== null && _parsed_ragConfig_reranker !== void 0 ? _parsed_ragConfig_reranker : prev.reranker
                        };
                    }
                }["useWorkspaceStore.useCallback[applyParsedSnapshot]"]);
            }
        }
    }["useWorkspaceStore.useCallback[applyParsedSnapshot]"], []);
    // Hydrate persisted state safely + load server system status
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            try {
                const savedTheme = window.localStorage.getItem("lenz-theme");
                if (savedTheme === "dark") {
                    setDarkMode(true);
                    document.documentElement.classList.add("dark");
                }
                const raw = window.localStorage.getItem(STORAGE_KEY);
                if (raw && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isEncryptedLocalCacheString"])(raw)) {
                    const parsed = JSON.parse(raw);
                    applyParsedSnapshot(parsed);
                }
            } catch (e) {
            // Ignore malformed storage gracefully
            } finally{
                setHydrated(true);
            }
            let cancelled = false;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchSystemStatus"])().then({
                "useWorkspaceStore.useEffect": (status)=>{
                    if (!cancelled) setSystemStatus(status);
                }
            }["useWorkspaceStore.useEffect"]).catch({
                "useWorkspaceStore.useEffect": ()=>{
                // Non-blocking status check
                }
            }["useWorkspaceStore.useEffect"]);
            return ({
                "useWorkspaceStore.useEffect": ()=>{
                    cancelled = true;
                }
            })["useWorkspaceStore.useEffect"];
        }
    }["useWorkspaceStore.useEffect"], [
        applyParsedSnapshot
    ]);
    // Wipe sensitive plaintext workspaces from RAM whenever the Zero-Knowledge Vault is locked,
    // and decrypt localStorage cache automatically as soon as the Vault is unlocked.
    const prevVaultStatusRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(vaultStatus);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            const prevStatus = prevVaultStatusRef.current;
            prevVaultStatusRef.current = vaultStatus;
            if (vaultStatus === "locked") {
                var _researchAbortRef_current;
                (_researchAbortRef_current = researchAbortRef.current) === null || _researchAbortRef_current === void 0 ? void 0 : _researchAbortRef_current.abort();
                researchAbortRef.current = null;
                setCloudSyncedKey(null);
                setWorkspaces([
                    LOCKED_PLACEHOLDER_WORKSPACE
                ]);
                setActiveWorkspaceId(LOCKED_PLACEHOLDER_WORKSPACE.id);
                setActiveThreadId(LOCKED_PLACEHOLDER_WORKSPACE.threads[0].id);
                setSelectedVaultDocId(null);
                setGlobalLibrary(LOCKED_PLACEHOLDER_GLOBAL_LIBRARY);
                setSelectedGlobalDocId(null);
                return;
            }
            if (vaultStatus === "unlocked" && prevStatus === "locked") {
                const localCacheDek = getLocalCacheDek();
                let cancelled = false;
                const restoreEncryptedLocal = {
                    "useWorkspaceStore.useEffect.restoreEncryptedLocal": async ()=>{
                        try {
                            const raw = window.localStorage.getItem(STORAGE_KEY);
                            if (raw && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isEncryptedLocalCacheString"])(raw) && localCacheDek) {
                                const decrypted = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["decryptLocalCachePayload"])({
                                    cacheDek: localCacheDek,
                                    uid: vaultOwnerId,
                                    storageKey: STORAGE_KEY,
                                    raw
                                });
                                if (!cancelled && decrypted) {
                                    applyParsedSnapshot(decrypted);
                                    return;
                                }
                            }
                            if (!cancelled && !user) {
                                var _INITIAL_WORKSPACES__documents_, _INITIAL_GLOBAL_LIBRARY_documents_;
                                setWorkspaces(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
                                setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                                setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                                var _INITIAL_WORKSPACES__documents__id;
                                setSelectedVaultDocId((_INITIAL_WORKSPACES__documents__id = (_INITIAL_WORKSPACES__documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]) === null || _INITIAL_WORKSPACES__documents_ === void 0 ? void 0 : _INITIAL_WORKSPACES__documents_.id) !== null && _INITIAL_WORKSPACES__documents__id !== void 0 ? _INITIAL_WORKSPACES__documents__id : null);
                                setGlobalLibrary(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
                                var _INITIAL_GLOBAL_LIBRARY_documents__id;
                                setSelectedGlobalDocId((_INITIAL_GLOBAL_LIBRARY_documents__id = (_INITIAL_GLOBAL_LIBRARY_documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]) === null || _INITIAL_GLOBAL_LIBRARY_documents_ === void 0 ? void 0 : _INITIAL_GLOBAL_LIBRARY_documents_.id) !== null && _INITIAL_GLOBAL_LIBRARY_documents__id !== void 0 ? _INITIAL_GLOBAL_LIBRARY_documents__id : null);
                            }
                        } catch (e) {
                            if (!cancelled && !user) {
                                var _INITIAL_GLOBAL_LIBRARY_documents_1;
                                setWorkspaces(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
                                setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                                setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                                setGlobalLibrary(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
                                var _INITIAL_GLOBAL_LIBRARY_documents__id1;
                                setSelectedGlobalDocId((_INITIAL_GLOBAL_LIBRARY_documents__id1 = (_INITIAL_GLOBAL_LIBRARY_documents_1 = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]) === null || _INITIAL_GLOBAL_LIBRARY_documents_1 === void 0 ? void 0 : _INITIAL_GLOBAL_LIBRARY_documents_1.id) !== null && _INITIAL_GLOBAL_LIBRARY_documents__id1 !== void 0 ? _INITIAL_GLOBAL_LIBRARY_documents__id1 : null);
                            }
                        }
                    }
                }["useWorkspaceStore.useEffect.restoreEncryptedLocal"];
                void restoreEncryptedLocal();
                return ({
                    "useWorkspaceStore.useEffect": ()=>{
                        cancelled = true;
                    }
                })["useWorkspaceStore.useEffect"];
            }
        }
    }["useWorkspaceStore.useEffect"], [
        vaultStatus,
        vaultOwnerId,
        getLocalCacheDek,
        user,
        applyParsedSnapshot
    ]);
    // Debounced persistence to localStorage (AES-256-GCM encrypted when Zero-Knowledge Vault is unlocked)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            var _workspaces_;
            if (!hydrated || vaultStatus === "locked") return;
            if (((_workspaces_ = workspaces[0]) === null || _workspaces_ === void 0 ? void 0 : _workspaces_.id) === LOCKED_PLACEHOLDER_WORKSPACE.id) return;
            const timer = window.setTimeout({
                "useWorkspaceStore.useEffect.timer": ()=>{
                    const compactDoc = {
                        "useWorkspaceStore.useEffect.timer.compactDoc": (d)=>{
                            var _d_extractedTables, _d_extractedFacts;
                            return {
                                ...d,
                                chunks: d.chunks.map({
                                    "useWorkspaceStore.useEffect.timer.compactDoc": (c)=>{
                                        const copy = {
                                            ...c
                                        };
                                        delete copy.embedding;
                                        return copy;
                                    }
                                }["useWorkspaceStore.useEffect.timer.compactDoc"]),
                                extractedTables: (_d_extractedTables = d.extractedTables) === null || _d_extractedTables === void 0 ? void 0 : _d_extractedTables.map({
                                    "useWorkspaceStore.useEffect.timer.compactDoc": (t)=>({
                                            ...t,
                                            rows: t.rows.slice(0, 500)
                                        })
                                }["useWorkspaceStore.useEffect.timer.compactDoc"]),
                                extractedFacts: (_d_extractedFacts = d.extractedFacts) === null || _d_extractedFacts === void 0 ? void 0 : _d_extractedFacts.slice(0, 400)
                            };
                        }
                    }["useWorkspaceStore.useEffect.timer.compactDoc"];
                    const compactWorkspaces = workspaces.map({
                        "useWorkspaceStore.useEffect.timer.compactWorkspaces": (ws)=>({
                                ...ws,
                                documents: ws.documents.map(compactDoc)
                            })
                    }["useWorkspaceStore.useEffect.timer.compactWorkspaces"]);
                    const compactGlobalLibrary = {
                        ...globalLibrary,
                        documents: globalLibrary.documents.map(compactDoc),
                        trashedDocuments: globalLibrary.trashedDocuments.map(compactDoc)
                    };
                    const snapshot = {
                        workspaces: compactWorkspaces,
                        activeWorkspaceId,
                        globalLibrary: compactGlobalLibrary,
                        airGapped,
                        reduceMotion,
                        searxUrl,
                        ragConfig
                    };
                    const localDek = getLocalCacheDek();
                    if (vaultStatus === "unlocked" && localDek) {
                        void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptLocalCachePayload"])({
                            cacheDek: localDek,
                            uid: vaultOwnerId,
                            storageKey: STORAGE_KEY,
                            payload: snapshot,
                            keyVersion: vaultKeyVersion || 1
                        }).then({
                            "useWorkspaceStore.useEffect.timer": (ciphertext)=>{
                                window.localStorage.setItem(STORAGE_KEY, ciphertext);
                            }
                        }["useWorkspaceStore.useEffect.timer"]).catch({
                            "useWorkspaceStore.useEffect.timer": ()=>{
                            // Ignore quota or Web Crypto errors
                            }
                        }["useWorkspaceStore.useEffect.timer"]);
                    } else if (vaultStatus === "uninitialized") {
                        try {
                            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
                        } catch (e) {
                        // Ignore storage quota errors
                        }
                    }
                }
            }["useWorkspaceStore.useEffect.timer"], 350);
            return ({
                "useWorkspaceStore.useEffect": ()=>window.clearTimeout(timer)
            })["useWorkspaceStore.useEffect"];
        }
    }["useWorkspaceStore.useEffect"], [
        hydrated,
        vaultStatus,
        vaultOwnerId,
        vaultKeyVersion,
        getLocalCacheDek,
        workspaces,
        globalLibrary,
        activeWorkspaceId,
        airGapped,
        reduceMotion,
        searxUrl,
        ragConfig
    ]);
    const activeWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[activeWorkspace]": ()=>{
            var _workspaces_find;
            return (_workspaces_find = workspaces.find({
                "useWorkspaceStore.useMemo[activeWorkspace]": (w)=>w.id === activeWorkspaceId
            }["useWorkspaceStore.useMemo[activeWorkspace]"])) !== null && _workspaces_find !== void 0 ? _workspaces_find : workspaces[0];
        }
    }["useWorkspaceStore.useMemo[activeWorkspace]"], [
        workspaces,
        activeWorkspaceId
    ]);
    var _user_uid;
    // Hydrate workspaces from Firestore once authenticated user & vault state are ready,
    // and purge cached confidential data from localStorage & memory upon sign-out.
    const uid = (_user_uid = user === null || user === void 0 ? void 0 : user.uid) !== null && _user_uid !== void 0 ? _user_uid : null;
    const previousUidRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            if (!authReady || vaultIsLoadingKeyring) return;
            const prevUid = previousUidRef.current;
            previousUidRef.current = uid;
            if (prevUid && !uid) {
                var _researchAbortRef_current, _INITIAL_WORKSPACES__documents_, _INITIAL_GLOBAL_LIBRARY_documents_;
                (_researchAbortRef_current = researchAbortRef.current) === null || _researchAbortRef_current === void 0 ? void 0 : _researchAbortRef_current.abort();
                researchAbortRef.current = null;
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearKnownFirestoreDocPaths"])();
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearKnownGlobalDocPaths"])();
                setCloudSyncedKey(null);
                setWorkspaces(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
                setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                var _INITIAL_WORKSPACES__documents__id;
                setSelectedVaultDocId((_INITIAL_WORKSPACES__documents__id = (_INITIAL_WORKSPACES__documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]) === null || _INITIAL_WORKSPACES__documents_ === void 0 ? void 0 : _INITIAL_WORKSPACES__documents_.id) !== null && _INITIAL_WORKSPACES__documents__id !== void 0 ? _INITIAL_WORKSPACES__documents__id : null);
                setGlobalLibrary(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
                var _INITIAL_GLOBAL_LIBRARY_documents__id;
                setSelectedGlobalDocId((_INITIAL_GLOBAL_LIBRARY_documents__id = (_INITIAL_GLOBAL_LIBRARY_documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]) === null || _INITIAL_GLOBAL_LIBRARY_documents_ === void 0 ? void 0 : _INITIAL_GLOBAL_LIBRARY_documents_.id) !== null && _INITIAL_GLOBAL_LIBRARY_documents__id !== void 0 ? _INITIAL_GLOBAL_LIBRARY_documents__id : null);
                setRagConfig(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"]);
                try {
                    window.localStorage.removeItem(STORAGE_KEY);
                } catch (e) {
                // Ignore storage errors
                }
                return;
            }
            if (!uid) return;
            if (vaultStatus === "locked") return;
            const targetSyncKey = "".concat(uid, ":").concat(vaultStatus, ":").concat(vaultKeyVersion);
            if (cloudSyncedKey === targetSyncKey) return;
            let cancelled = false;
            const vaultCtx = getVaultEncryptionContext();
            Promise.all([
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadUserWorkspacesFromFirestore"])(uid, vaultCtx),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadGlobalLibraryFromFirestore"])(uid, vaultCtx).catch({
                    "useWorkspaceStore.useEffect": ()=>null
                }["useWorkspaceStore.useEffect"])
            ]).then({
                "useWorkspaceStore.useEffect": (param)=>{
                    let [res, loadedGlobal] = param;
                    if (cancelled) return;
                    setCloudSyncedKey(targetSyncKey);
                    if (res.workspaces.length > 0) {
                        var _res_workspaces__threads_, _res_workspaces__documents_;
                        setWorkspaces(res.workspaces);
                        setActiveWorkspaceId(res.workspaces[0].id);
                        var _res_workspaces__threads__id;
                        setActiveThreadId((_res_workspaces__threads__id = (_res_workspaces__threads_ = res.workspaces[0].threads[0]) === null || _res_workspaces__threads_ === void 0 ? void 0 : _res_workspaces__threads_.id) !== null && _res_workspaces__threads__id !== void 0 ? _res_workspaces__threads__id : "");
                        var _res_workspaces__documents__id;
                        setSelectedVaultDocId((_res_workspaces__documents__id = (_res_workspaces__documents_ = res.workspaces[0].documents[0]) === null || _res_workspaces__documents_ === void 0 ? void 0 : _res_workspaces__documents_.id) !== null && _res_workspaces__documents__id !== void 0 ? _res_workspaces__documents__id : null);
                        if (res.ragConfig) {
                            setRagConfig(res.ragConfig);
                        }
                    } else {
                        setWorkspaces({
                            "useWorkspaceStore.useEffect": (prev)=>{
                                var _prev_, _INITIAL_WORKSPACES__documents_;
                                if (((_prev_ = prev[0]) === null || _prev_ === void 0 ? void 0 : _prev_.id) !== LOCKED_PLACEHOLDER_WORKSPACE.id) return prev;
                                setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                                setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                                var _INITIAL_WORKSPACES__documents__id;
                                setSelectedVaultDocId((_INITIAL_WORKSPACES__documents__id = (_INITIAL_WORKSPACES__documents_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]) === null || _INITIAL_WORKSPACES__documents_ === void 0 ? void 0 : _INITIAL_WORKSPACES__documents_.id) !== null && _INITIAL_WORKSPACES__documents__id !== void 0 ? _INITIAL_WORKSPACES__documents__id : null);
                                return __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"];
                            }
                        }["useWorkspaceStore.useEffect"]);
                    }
                    if (loadedGlobal) {
                        var _loadedGlobal_documents_;
                        setGlobalLibrary(loadedGlobal);
                        var _loadedGlobal_documents__id;
                        setSelectedGlobalDocId((_loadedGlobal_documents__id = (_loadedGlobal_documents_ = loadedGlobal.documents[0]) === null || _loadedGlobal_documents_ === void 0 ? void 0 : _loadedGlobal_documents_.id) !== null && _loadedGlobal_documents__id !== void 0 ? _loadedGlobal_documents__id : null);
                    } else {
                        setGlobalLibrary({
                            "useWorkspaceStore.useEffect": (prev)=>prev.updatedAt === "قفل‌شده" ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"] : prev
                        }["useWorkspaceStore.useEffect"]);
                    }
                }
            }["useWorkspaceStore.useEffect"]).catch({
                "useWorkspaceStore.useEffect": ()=>{
                    if (!cancelled) setCloudSyncedKey(targetSyncKey);
                }
            }["useWorkspaceStore.useEffect"]);
            return ({
                "useWorkspaceStore.useEffect": ()=>{
                    cancelled = true;
                }
            })["useWorkspaceStore.useEffect"];
        }
    }["useWorkspaceStore.useEffect"], [
        authReady,
        uid,
        vaultIsLoadingKeyring,
        vaultStatus,
        vaultKeyVersion,
        getVaultEncryptionContext,
        cloudSyncedKey
    ]);
    // Debounced Firestore persistence for authenticated users (encrypted when vault is unlocked)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            if (!authReady || !uid || !hydrated || vaultStatus === "locked") return;
            if (activeWorkspace.id === LOCKED_PLACEHOLDER_WORKSPACE.id) return;
            const expectedKey = "".concat(uid, ":").concat(vaultStatus, ":").concat(vaultKeyVersion);
            if (cloudSyncedKey !== expectedKey) return;
            const timer = window.setTimeout({
                "useWorkspaceStore.useEffect.timer": ()=>{
                    const runSync = {
                        "useWorkspaceStore.useEffect.timer.runSync": async ()=>{
                            if (vaultStatus === "unlocked") {
                                await ensureWorkspaceDek(activeWorkspace.id);
                            }
                            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["syncWorkspaceToFirestore"])(activeWorkspace, ragConfig, getVaultEncryptionContext());
                        }
                    }["useWorkspaceStore.useEffect.timer.runSync"];
                    void runSync().catch({
                        "useWorkspaceStore.useEffect.timer": ()=>{
                        // Structured error already logged via handleFirestoreError
                        }
                    }["useWorkspaceStore.useEffect.timer"]);
                }
            }["useWorkspaceStore.useEffect.timer"], 1500);
            return ({
                "useWorkspaceStore.useEffect": ()=>window.clearTimeout(timer)
            })["useWorkspaceStore.useEffect"];
        }
    }["useWorkspaceStore.useEffect"], [
        authReady,
        uid,
        cloudSyncedKey,
        hydrated,
        vaultStatus,
        vaultKeyVersion,
        ensureWorkspaceDek,
        getVaultEncryptionContext,
        activeWorkspace,
        ragConfig
    ]);
    // Debounced Firestore persistence for Global Library using the dedicated `__global_library__` DEK
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            if (!authReady || !uid || !hydrated || vaultStatus === "locked") return;
            if (globalLibrary.updatedAt === "قفل‌شده") return;
            const expectedKey = "".concat(uid, ":").concat(vaultStatus, ":").concat(vaultKeyVersion);
            if (cloudSyncedKey !== expectedKey) return;
            const timer = window.setTimeout({
                "useWorkspaceStore.useEffect.timer": ()=>{
                    const runGlobalSync = {
                        "useWorkspaceStore.useEffect.timer.runGlobalSync": async ()=>{
                            if (vaultStatus === "unlocked") {
                                await ensureGlobalLibraryDek();
                            }
                            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["syncGlobalLibraryToFirestore"])(globalLibrary, getVaultEncryptionContext());
                        }
                    }["useWorkspaceStore.useEffect.timer.runGlobalSync"];
                    void runGlobalSync().catch({
                        "useWorkspaceStore.useEffect.timer": ()=>{
                        // Structured error already logged via handleFirestoreError
                        }
                    }["useWorkspaceStore.useEffect.timer"]);
                }
            }["useWorkspaceStore.useEffect.timer"], 1600);
            return ({
                "useWorkspaceStore.useEffect": ()=>window.clearTimeout(timer)
            })["useWorkspaceStore.useEffect"];
        }
    }["useWorkspaceStore.useEffect"], [
        authReady,
        uid,
        cloudSyncedKey,
        hydrated,
        vaultStatus,
        vaultKeyVersion,
        ensureGlobalLibraryDek,
        getVaultEncryptionContext,
        globalLibrary
    ]);
    const activeWorkspaceIdRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(activeWorkspace.id);
    activeWorkspaceIdRef.current = activeWorkspace.id;
    const updateActiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[updateActiveWorkspace]": (updater)=>{
            const targetId = activeWorkspaceIdRef.current;
            setWorkspaces({
                "useWorkspaceStore.useCallback[updateActiveWorkspace]": (prev)=>prev.map({
                        "useWorkspaceStore.useCallback[updateActiveWorkspace]": (ws)=>ws.id === targetId ? updater(ws) : ws
                    }["useWorkspaceStore.useCallback[updateActiveWorkspace]"])
            }["useWorkspaceStore.useCallback[updateActiveWorkspace]"]);
        }
    }["useWorkspaceStore.useCallback[updateActiveWorkspace]"], []);
    const effectiveThreadId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[effectiveThreadId]": ()=>{
            var _activeWorkspace_threads_;
            if (activeWorkspace.threads.some({
                "useWorkspaceStore.useMemo[effectiveThreadId]": (t)=>t.id === activeThreadId
            }["useWorkspaceStore.useMemo[effectiveThreadId]"])) {
                return activeThreadId;
            }
            var _activeWorkspace_threads__id;
            return (_activeWorkspace_threads__id = (_activeWorkspace_threads_ = activeWorkspace.threads[0]) === null || _activeWorkspace_threads_ === void 0 ? void 0 : _activeWorkspace_threads_.id) !== null && _activeWorkspace_threads__id !== void 0 ? _activeWorkspace_threads__id : "";
        }
    }["useWorkspaceStore.useMemo[effectiveThreadId]"], [
        activeWorkspace.threads,
        activeThreadId
    ]);
    const activeThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[activeThread]": ()=>{
            var _activeWorkspace_threads_find;
            return (_activeWorkspace_threads_find = activeWorkspace.threads.find({
                "useWorkspaceStore.useMemo[activeThread]": (t)=>t.id === effectiveThreadId
            }["useWorkspaceStore.useMemo[activeThread]"])) !== null && _activeWorkspace_threads_find !== void 0 ? _activeWorkspace_threads_find : activeWorkspace.threads[0];
        }
    }["useWorkspaceStore.useMemo[activeThread]"], [
        activeWorkspace.threads,
        effectiveThreadId
    ]);
    const effectiveCorpus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[effectiveCorpus]": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveEffectiveKnowledgeCorpus"])({
                workspace: activeWorkspace,
                globalLibrary,
                thread: activeThread
            })
    }["useWorkspaceStore.useMemo[effectiveCorpus]"], [
        activeWorkspace,
        globalLibrary,
        activeThread
    ]);
    const resolvedScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[resolvedScope]": ()=>{
            const excludedStagingCount = Math.max(0, globalLibrary.documents.filter({
                "useWorkspaceStore.useMemo[resolvedScope].excludedStagingCount": (d)=>!d.deletedAt
            }["useWorkspaceStore.useMemo[resolvedScope].excludedStagingCount"]).length - effectiveCorpus.allGlobalShareableDocs.length);
            return {
                docs: effectiveCorpus.readyDocs,
                readyDocs: effectiveCorpus.readyDocs,
                pendingCount: effectiveCorpus.counts.indexing,
                counts: effectiveCorpus.counts,
                workspaceDocs: effectiveCorpus.workspaceReadyDocs,
                workspaceReadyDocs: effectiveCorpus.workspaceReadyDocs,
                globalDocs: effectiveCorpus.globalReadyDocs,
                globalReadyDocs: effectiveCorpus.globalReadyDocs,
                globalEnabledInWorkspace: effectiveCorpus.globalEnabledForWorkspace,
                globalEnabledInThread: effectiveCorpus.globalEnabledForThread,
                excludedStagingCount
            };
        }
    }["useWorkspaceStore.useMemo[resolvedScope]"], [
        effectiveCorpus,
        globalLibrary.documents
    ]);
    const globalActions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlobalLibraryActions"])({
        globalLibrary,
        setGlobalLibrary,
        selectedGlobalDocId,
        setSelectedGlobalDocId,
        activeWorkspace,
        airGapped,
        ragConfig,
        uid,
        vaultStatus,
        getVaultEncryptionContext,
        logSecurityEvent,
        requestStepUp,
        rotateGlobalLibraryDek
    });
    const toggleTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleTheme]": ()=>{
            setDarkMode({
                "useWorkspaceStore.useCallback[toggleTheme]": (prev)=>{
                    const next = !prev;
                    document.documentElement.classList.toggle("dark", next);
                    try {
                        window.localStorage.setItem("lenz-theme", next ? "dark" : "light");
                    } catch (e) {
                    // Ignore
                    }
                    return next;
                }
            }["useWorkspaceStore.useCallback[toggleTheme]"]);
        }
    }["useWorkspaceStore.useCallback[toggleTheme]"], []);
    // Workspace management
    const selectWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[selectWorkspace]": (wsId)=>{
            var _target_threads_, _target_documents_;
            const target = workspaces.find({
                "useWorkspaceStore.useCallback[selectWorkspace].target": (w)=>w.id === wsId
            }["useWorkspaceStore.useCallback[selectWorkspace].target"]);
            if (!target) return;
            setActiveWorkspaceId(target.id);
            var _target_threads__id;
            setActiveThreadId((_target_threads__id = (_target_threads_ = target.threads[0]) === null || _target_threads_ === void 0 ? void 0 : _target_threads_.id) !== null && _target_threads__id !== void 0 ? _target_threads__id : "");
            var _target_documents__id;
            setSelectedVaultDocId((_target_documents__id = (_target_documents_ = target.documents[0]) === null || _target_documents_ === void 0 ? void 0 : _target_documents_.id) !== null && _target_documents__id !== void 0 ? _target_documents__id : null);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("فضای کاری به «".concat(target.name, "» تغییر یافت."));
        }
    }["useWorkspaceStore.useCallback[selectWorkspace]"], [
        workspaces
    ]);
    const createWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[createWorkspace]": (name, description)=>{
            const cleaned = name.trim();
            if (!cleaned) return;
            const freshThreadId = "thread-".concat(Date.now());
            const created = {
                id: "ws-".concat(Date.now()),
                name: cleaned,
                description: description.trim() || "فضای کاری پژوهشی مستقل",
                updatedAt: "هم‌اکنون",
                folders: [
                    {
                        id: "folder-".concat(Date.now()),
                        name: "اسناد عمومی",
                        parentId: null,
                        description: "پوشه پیش‌فرض فضای کاری تازه"
                    }
                ],
                documents: [],
                scope: {
                    all: true,
                    folderIds: [],
                    excludedFolderIds: [],
                    documentIds: [],
                    excludedDocumentIds: []
                },
                threads: [
                    {
                        id: freshThreadId,
                        title: "پژوهش تازه در این فضای کاری",
                        updatedAt: "هم‌اکنون",
                        mode: "grounded",
                        messages: []
                    }
                ],
                artifacts: [],
                redlines: [],
                questionnaireRows: []
            };
            setWorkspaces({
                "useWorkspaceStore.useCallback[createWorkspace]": (prev)=>[
                        created,
                        ...prev
                    ]
            }["useWorkspaceStore.useCallback[createWorkspace]"]);
            setActiveWorkspaceId(created.id);
            setActiveThreadId(freshThreadId);
            setSelectedVaultDocId(null);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("فضای کاری «".concat(cleaned, "» ایجاد شد."));
        }
    }["useWorkspaceStore.useCallback[createWorkspace]"], []);
    const renameActiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[renameActiveWorkspace]": (name, description)=>{
            const cleaned = name.trim();
            if (!cleaned) return;
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[renameActiveWorkspace]": (ws)=>({
                        ...ws,
                        name: cleaned,
                        description: description.trim() || ws.description
                    })
            }["useWorkspaceStore.useCallback[renameActiveWorkspace]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نام فضای کاری به‌روزرسانی شد.");
        }
    }["useWorkspaceStore.useCallback[renameActiveWorkspace]"], [
        updateActiveWorkspace
    ]);
    const deleteWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteWorkspace]": (wsId)=>{
            if (workspaces.length <= 1) return;
            const target = workspaces.find({
                "useWorkspaceStore.useCallback[deleteWorkspace].target": (w)=>w.id === wsId
            }["useWorkspaceStore.useCallback[deleteWorkspace].target"]);
            const executeDelete = {
                "useWorkspaceStore.useCallback[deleteWorkspace].executeDelete": ()=>{
                    setWorkspaces({
                        "useWorkspaceStore.useCallback[deleteWorkspace].executeDelete": (prev)=>{
                            if (prev.length <= 1) return prev;
                            const remaining = prev.filter({
                                "useWorkspaceStore.useCallback[deleteWorkspace].executeDelete.remaining": (w)=>w.id !== wsId
                            }["useWorkspaceStore.useCallback[deleteWorkspace].executeDelete.remaining"]);
                            if (activeWorkspaceId === wsId && remaining[0]) {
                                var _remaining__threads_, _remaining__documents_;
                                setActiveWorkspaceId(remaining[0].id);
                                var _remaining__threads__id;
                                setActiveThreadId((_remaining__threads__id = (_remaining__threads_ = remaining[0].threads[0]) === null || _remaining__threads_ === void 0 ? void 0 : _remaining__threads_.id) !== null && _remaining__threads__id !== void 0 ? _remaining__threads__id : "");
                                var _remaining__documents__id;
                                setSelectedVaultDocId((_remaining__documents__id = (_remaining__documents_ = remaining[0].documents[0]) === null || _remaining__documents_ === void 0 ? void 0 : _remaining__documents_.id) !== null && _remaining__documents__id !== void 0 ? _remaining__documents__id : null);
                            }
                            return remaining;
                        }
                    }["useWorkspaceStore.useCallback[deleteWorkspace].executeDelete"]);
                    void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteWorkspaceFromFirestore"])(wsId).catch({
                        "useWorkspaceStore.useCallback[deleteWorkspace].executeDelete": ()=>{
                        // Logged via handleFirestoreError
                        }
                    }["useWorkspaceStore.useCallback[deleteWorkspace].executeDelete"]);
                    var _target_name;
                    void logSecurityEvent("workspace_deleted", "warning", "فضای کاری «".concat((_target_name = target === null || target === void 0 ? void 0 : target.name) !== null && _target_name !== void 0 ? _target_name : wsId, "» به‌صورت دائمی حذف شد."));
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("فضای کاری انتخاب‌شده حذف شد.");
                }
            }["useWorkspaceStore.useCallback[deleteWorkspace].executeDelete"];
            if (uid || vaultStatus === "unlocked") {
                var _target_name;
                void requestStepUp("حذف دائمی فضای کاری «".concat((_target_name = target === null || target === void 0 ? void 0 : target.name) !== null && _target_name !== void 0 ? _target_name : wsId, "»")).then({
                    "useWorkspaceStore.useCallback[deleteWorkspace]": (approved)=>{
                        if (approved) executeDelete();
                    }
                }["useWorkspaceStore.useCallback[deleteWorkspace]"]);
            } else {
                executeDelete();
            }
        }
    }["useWorkspaceStore.useCallback[deleteWorkspace]"], [
        workspaces,
        activeWorkspaceId,
        uid,
        vaultStatus,
        logSecurityEvent,
        requestStepUp
    ]);
    const rotateActiveWorkspaceEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[rotateActiveWorkspaceEncryptionKey]": async (targetWorkspaceId)=>{
            if (vaultStatus !== "unlocked") {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("برای چرخش کلید فضای کاری، ابتدا گاوصندوق را فعال و باز کنید.");
                return false;
            }
            var _workspaces_find;
            const targetWs = targetWorkspaceId ? (_workspaces_find = workspaces.find({
                "useWorkspaceStore.useCallback[rotateActiveWorkspaceEncryptionKey]": (w)=>w.id === targetWorkspaceId
            }["useWorkspaceStore.useCallback[rotateActiveWorkspaceEncryptionKey]"])) !== null && _workspaces_find !== void 0 ? _workspaces_find : activeWorkspace : activeWorkspace;
            try {
                const rotated = await rotateActiveWorkspaceDek(targetWs.id);
                if (!rotated) return false;
                if (uid) {
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["syncWorkspaceToFirestore"])(targetWs, ragConfig, getVaultEncryptionContext());
                }
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("کلید رمزنگاری فضای کاری «".concat(targetWs.name, "» به نسخه ").concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.newDekVersion), " چرخش یافت و تمام اسناد با کلید تازه همگام شدند."));
                return true;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "چرخش کلید فضای کاری تکمیل نشد.");
                return false;
            }
        }
    }["useWorkspaceStore.useCallback[rotateActiveWorkspaceEncryptionKey]"], [
        vaultStatus,
        workspaces,
        rotateActiveWorkspaceDek,
        getVaultEncryptionContext,
        activeWorkspace,
        uid,
        ragConfig
    ]);
    const wipeEncryptedLocalCache = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[wipeEncryptedLocalCache]": async ()=>{
            try {
                window.localStorage.removeItem(STORAGE_KEY);
            } catch (e) {
            // Ignore storage errors
            }
            await logSecurityEvent("local_cache_wiped", "warning", "حافظه نهان محلی مرورگر به‌صورت دستی پاک‌سازی شد.");
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("حافظه نهان محلی مرورگر با موفقیت پاک‌سازی شد.");
        }
    }["useWorkspaceStore.useCallback[wipeEncryptedLocalCache]"], [
        logSecurityEvent
    ]);
    // Scope handlers
    const toggleDocumentScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleDocumentScope]": (docId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleDocumentScope]": (ws)=>({
                        ...ws,
                        scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleDocumentInScope"])(ws.scope, docId, ws.documents, ws.folders)
                    })
            }["useWorkspaceStore.useCallback[toggleDocumentScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleDocumentScope]"], [
        updateActiveWorkspace
    ]);
    const toggleFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleFolderScope]": (folderId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleFolderScope]": (ws)=>({
                        ...ws,
                        scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleFolderInScope"])(ws.scope, folderId, ws.documents, ws.folders)
                    })
            }["useWorkspaceStore.useCallback[toggleFolderScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleFolderScope]"], [
        updateActiveWorkspace
    ]);
    const toggleAllScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleAllScope]": ()=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleAllScope]": (ws)=>{
                    const prev = ws.scope;
                    const allActive = prev.all && prev.excludedDocumentIds.length === 0 && prev.excludedFolderIds.length === 0;
                    return {
                        ...ws,
                        scope: {
                            all: !allActive,
                            folderIds: [],
                            excludedFolderIds: [],
                            documentIds: [],
                            excludedDocumentIds: []
                        }
                    };
                }
            }["useWorkspaceStore.useCallback[toggleAllScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleAllScope]"], [
        updateActiveWorkspace
    ]);
    const focusScopeOnDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[focusScopeOnDocument]": (docId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[focusScopeOnDocument]": (ws)=>({
                        ...ws,
                        scope: {
                            all: false,
                            folderIds: [],
                            excludedFolderIds: [],
                            documentIds: [
                                docId
                            ],
                            excludedDocumentIds: []
                        }
                    })
            }["useWorkspaceStore.useCallback[focusScopeOnDocument]"]);
        }
    }["useWorkspaceStore.useCallback[focusScopeOnDocument]"], [
        updateActiveWorkspace
    ]);
    // Workspace & Thread Global Library Access Policies
    const toggleWorkspaceGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]": (enabled)=>{
            const wsName = activeWorkspace.name;
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
                    return {
                        ...ws,
                        globalLibraryPolicy: {
                            ...current,
                            enabled,
                            updatedAt: new Date().toISOString()
                        }
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]"]);
            void logSecurityEvent("workspace_global_toggle", "info", enabled ? "استفاده از مخزن سراسری در فضای کاری «".concat(wsName, "» فعال شد.") : "استفاده از مخزن سراسری در فضای کاری «".concat(wsName, "» غیرفعال شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info(enabled ? "مخزن سراسری برای فضای کاری «".concat(wsName, "» فعال شد.") : "مخزن سراسری برای فضای کاری «".concat(wsName, "» غیرفعال شد؛ چت‌ها و ابزارها فقط از اسناد این فضا استفاده می‌کنند."));
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]"], [
        activeWorkspace.name,
        logSecurityEvent,
        updateActiveWorkspace
    ]);
    const toggleWorkspaceGlobalScopeAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]": ()=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
                    const prev = current.scope;
                    const allActive = prev.all && prev.excludedDocumentIds.length === 0 && prev.excludedFolderIds.length === 0;
                    return {
                        ...ws,
                        globalLibraryPolicy: {
                            ...current,
                            enabled: true,
                            scope: {
                                all: !allActive,
                                folderIds: [],
                                excludedFolderIds: [],
                                documentIds: [],
                                excludedDocumentIds: []
                            },
                            updatedAt: new Date().toISOString()
                        }
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]"], [
        updateActiveWorkspace
    ]);
    const toggleWorkspaceGlobalFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]": (folderId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
                    return {
                        ...ws,
                        globalLibraryPolicy: {
                            ...current,
                            scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleFolderInScope"])(current.scope, folderId, globalLibrary.documents, globalLibrary.folders),
                            updatedAt: new Date().toISOString()
                        }
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]"], [
        globalLibrary.documents,
        globalLibrary.folders,
        updateActiveWorkspace
    ]);
    const toggleWorkspaceGlobalDocScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]": (docId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
                    return {
                        ...ws,
                        globalLibraryPolicy: {
                            ...current,
                            scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleDocumentInScope"])(current.scope, docId, globalLibrary.documents, globalLibrary.folders),
                            updatedAt: new Date().toISOString()
                        }
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]"], [
        globalLibrary.documents,
        globalLibrary.folders,
        updateActiveWorkspace
    ]);
    const toggleThreadGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleThreadGlobalLibrary]": (threadId, includeGlobal)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleThreadGlobalLibrary]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useWorkspaceStore.useCallback[toggleThreadGlobalLibrary]": (t)=>t.id === threadId ? {
                                    ...t,
                                    includeGlobalLibrary: includeGlobal
                                } : t
                        }["useWorkspaceStore.useCallback[toggleThreadGlobalLibrary]"])
                    })
            }["useWorkspaceStore.useCallback[toggleThreadGlobalLibrary]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info(includeGlobal ? "اسناد مخزن سراسری در این گفت‌وگو فعال شد." : "اسناد مخزن سراسری فقط در این گفت‌وگو غیرفعال شد.");
        }
    }["useWorkspaceStore.useCallback[toggleThreadGlobalLibrary]"], [
        updateActiveWorkspace
    ]);
    // Thread handlers
    const createThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[createThread]": ()=>{
            const newThread = {
                id: "thread-".concat(Date.now()),
                title: "پژوهش تازه در اسناد محرمانه",
                updatedAt: "هم‌اکنون",
                mode: "grounded",
                messages: []
            };
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[createThread]": (ws)=>({
                        ...ws,
                        threads: [
                            newThread,
                            ...ws.threads
                        ]
                    })
            }["useWorkspaceStore.useCallback[createThread]"]);
            setActiveThreadId(newThread.id);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("گفت‌وگوی پژوهشی تازه ایجاد شد.");
            return newThread.id;
        }
    }["useWorkspaceStore.useCallback[createThread]"], [
        updateActiveWorkspace
    ]);
    const renameThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[renameThread]": (threadId, newTitle)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[renameThread]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useWorkspaceStore.useCallback[renameThread]": (t)=>t.id === threadId ? {
                                    ...t,
                                    title: newTitle
                                } : t
                        }["useWorkspaceStore.useCallback[renameThread]"])
                    })
            }["useWorkspaceStore.useCallback[renameThread]"]);
        }
    }["useWorkspaceStore.useCallback[renameThread]"], [
        updateActiveWorkspace
    ]);
    const deleteThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteThread]": (threadId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[deleteThread]": (ws)=>{
                    if (ws.threads.length <= 1) return ws;
                    const nextThreads = ws.threads.filter({
                        "useWorkspaceStore.useCallback[deleteThread].nextThreads": (t)=>t.id !== threadId
                    }["useWorkspaceStore.useCallback[deleteThread].nextThreads"]);
                    if (effectiveThreadId === threadId) {
                        setActiveThreadId(nextThreads[0].id);
                    }
                    return {
                        ...ws,
                        threads: nextThreads
                    };
                }
            }["useWorkspaceStore.useCallback[deleteThread]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("گفت‌وگو حذف شد.");
        }
    }["useWorkspaceStore.useCallback[deleteThread]"], [
        updateActiveWorkspace,
        effectiveThreadId
    ]);
    // Research API-backed send message with real AbortController cancellation
    const sendMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[sendMessage]": async (query, options)=>{
            var _researchAbortRef_current, _activeWorkspace_threads_find;
            (_researchAbortRef_current = researchAbortRef.current) === null || _researchAbortRef_current === void 0 ? void 0 : _researchAbortRef_current.abort();
            const controller = new AbortController();
            researchAbortRef.current = controller;
            const nowTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(new Date().toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit"
            }));
            const targetThreadId = effectiveThreadId;
            var _activeWorkspace_threads_find_messages_slice_map;
            const priorMessages = (_activeWorkspace_threads_find_messages_slice_map = (_activeWorkspace_threads_find = activeWorkspace.threads.find({
                "useWorkspaceStore.useCallback[sendMessage]": (t)=>t.id === targetThreadId
            }["useWorkspaceStore.useCallback[sendMessage]"])) === null || _activeWorkspace_threads_find === void 0 ? void 0 : _activeWorkspace_threads_find.messages.slice(-4).map({
                "useWorkspaceStore.useCallback[sendMessage]": (m)=>({
                        role: m.role,
                        content: m.content.slice(0, 480)
                    })
            }["useWorkspaceStore.useCallback[sendMessage]"])) !== null && _activeWorkspace_threads_find_messages_slice_map !== void 0 ? _activeWorkspace_threads_find_messages_slice_map : [];
            const userMessage = {
                id: "u-".concat(Date.now()),
                role: "user",
                content: query,
                createdAt: nowTime,
                attachedImageName: options.attachedImageName,
                mentionedDocIds: options.mentionedDocIds,
                mentionedDocTitles: options.mentionedDocTitles,
                mentionedFolderIds: options.mentionedFolderIds,
                mentionedFolderPaths: options.mentionedFolderPaths
            };
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[sendMessage]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useWorkspaceStore.useCallback[sendMessage]": (t)=>{
                                if (t.id !== targetThreadId) return t;
                                const shouldRename = t.messages.length === 0;
                                return {
                                    ...t,
                                    title: shouldRename ? query.slice(0, 56) : t.title,
                                    updatedAt: "امروز · ".concat(nowTime),
                                    mode: options.mode,
                                    messages: [
                                        ...t.messages,
                                        userMessage
                                    ]
                                };
                            }
                        }["useWorkspaceStore.useCallback[sendMessage]"])
                    })
            }["useWorkspaceStore.useCallback[sendMessage]"]);
            setIsSending(true);
            try {
                const useRemoteModel = !airGapped && selectedModelsBySlot.text_gen === "gemini-4-hydrogen";
                const payload = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postResearchQuery"])({
                    query,
                    mode: options.mode,
                    thinkingEnabled: options.thinkingEnabled,
                    useRemoteModel,
                    airGapped,
                    attachedImageName: options.attachedImageName,
                    mentionedDocIds: options.mentionedDocIds,
                    mentionedDocTitles: options.mentionedDocTitles,
                    mentionedFolderIds: options.mentionedFolderIds,
                    folders: [
                        ...activeWorkspace.folders,
                        ...resolvedScope.globalEnabledInThread ? globalLibrary.folders : []
                    ],
                    documents: resolvedScope.readyDocs,
                    history: priorMessages,
                    ragConfig
                }, controller.signal);
                if (controller.signal.aborted) return;
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[sendMessage]": (ws)=>({
                            ...ws,
                            threads: ws.threads.map({
                                "useWorkspaceStore.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                        ...t,
                                        messages: [
                                            ...t.messages,
                                            {
                                                id: "a-".concat(Date.now()),
                                                role: "assistant",
                                                content: payload.content,
                                                thinkingEnabled: options.thinkingEnabled,
                                                thinkingSummary: payload.thinkingSummary,
                                                citations: payload.citations,
                                                agentSteps: payload.agentSteps,
                                                engineLabel: payload.engineLabel,
                                                ragProfile: payload.ragProfile,
                                                queryPlan: payload.queryPlan,
                                                abstained: payload.abstained,
                                                abstentionReason: payload.abstentionReason,
                                                mathComputations: payload.mathComputations,
                                                numericAudit: payload.numericAudit,
                                                multiHopTrace: payload.multiHopTrace,
                                                mode: options.mode,
                                                createdAt: nowTime
                                            }
                                        ]
                                    } : t
                            }["useWorkspaceStore.useCallback[sendMessage]"])
                        })
                }["useWorkspaceStore.useCallback[sendMessage]"]);
            } catch (err) {
                var _this;
                if (((_this = err) === null || _this === void 0 ? void 0 : _this.name) === "AbortError") {
                    return;
                }
                const message = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "ارتباط با سرویس پژوهش برقرار نشد؛ لطفاً دوباره تلاش کنید.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(message);
            } finally{
                if (researchAbortRef.current === controller) {
                    researchAbortRef.current = null;
                }
                setIsSending(false);
            }
        }
    }["useWorkspaceStore.useCallback[sendMessage]"], [
        activeWorkspace.threads,
        activeWorkspace.folders,
        globalLibrary.folders,
        effectiveThreadId,
        airGapped,
        selectedModelsBySlot.text_gen,
        resolvedScope.readyDocs,
        resolvedScope.globalEnabledInThread,
        ragConfig,
        updateActiveWorkspace
    ]);
    const stopGenerating = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[stopGenerating]": ()=>{
            var _researchAbortRef_current;
            (_researchAbortRef_current = researchAbortRef.current) === null || _researchAbortRef_current === void 0 ? void 0 : _researchAbortRef_current.abort();
            researchAbortRef.current = null;
            setIsSending(false);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("تولید پاسخ متوقف شد.");
        }
    }["useWorkspaceStore.useCallback[stopGenerating]"], []);
    const retryLastMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[retryLastMessage]": async ()=>{
            const thread = activeWorkspace.threads.find({
                "useWorkspaceStore.useCallback[retryLastMessage].thread": (t)=>t.id === effectiveThreadId
            }["useWorkspaceStore.useCallback[retryLastMessage].thread"]);
            if (!thread) return;
            const lastUser = [
                ...thread.messages
            ].reverse().find({
                "useWorkspaceStore.useCallback[retryLastMessage].lastUser": (m)=>m.role === "user"
            }["useWorkspaceStore.useCallback[retryLastMessage].lastUser"]);
            if (!lastUser) return;
            await sendMessage(lastUser.content, {
                mode: thread.mode,
                thinkingEnabled: true,
                attachedImageName: lastUser.attachedImageName,
                mentionedDocIds: lastUser.mentionedDocIds,
                mentionedDocTitles: lastUser.mentionedDocTitles,
                mentionedFolderIds: lastUser.mentionedFolderIds,
                mentionedFolderPaths: lastUser.mentionedFolderPaths
            });
        }
    }["useWorkspaceStore.useCallback[retryLastMessage]"], [
        activeWorkspace.threads,
        effectiveThreadId,
        sendMessage
    ]);
    const decideAgentStep = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[decideAgentStep]": (messageId, stepId, decision)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[decideAgentStep]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useWorkspaceStore.useCallback[decideAgentStep]": (t)=>t.id === effectiveThreadId ? {
                                    ...t,
                                    messages: t.messages.map({
                                        "useWorkspaceStore.useCallback[decideAgentStep]": (m)=>m.id === messageId && m.agentSteps ? {
                                                ...m,
                                                agentSteps: m.agentSteps.map({
                                                    "useWorkspaceStore.useCallback[decideAgentStep]": (s)=>s.id === stepId ? {
                                                            ...s,
                                                            status: decision
                                                        } : s
                                                }["useWorkspaceStore.useCallback[decideAgentStep]"])
                                            } : m
                                    }["useWorkspaceStore.useCallback[decideAgentStep]"])
                                } : t
                        }["useWorkspaceStore.useCallback[decideAgentStep]"])
                    })
            }["useWorkspaceStore.useCallback[decideAgentStep]"]);
        }
    }["useWorkspaceStore.useCallback[decideAgentStep]"], [
        updateActiveWorkspace,
        effectiveThreadId
    ]);
    // Vault handlers (Zero-Normalization Structure-Aware Chunking + Async Contextual Enrichment)
    const addNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[addNote]": (title, content, folderId)=>{
            const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canUploadToFolder"])(targetFolderId, activeWorkspace.folders);
            if (!policy.allowed) {
                var _policy_reason;
                const reason = (_policy_reason = policy.reason) !== null && _policy_reason !== void 0 ? _policy_reason : "بارگذاری یا ثبت سند در این پوشه غیرفعال است.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(reason);
                return {
                    ok: false,
                    error: reason
                };
            }
            const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, activeWorkspace.folders) || undefined;
            const docId = "doc-note-".concat(Date.now());
            const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(content, {
                documentId: docId,
                documentTitle: title
            });
            const newDoc = {
                id: docId,
                title,
                format: "note",
                folderId: targetFolderId,
                folderPath,
                status: "ready",
                sizeBytes: new Blob([
                    content
                ]).size,
                updatedAt: "هم‌اکنون",
                summary: content.slice(0, 140),
                parseStrategy: "text_layer",
                chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                chunks: structuredChunks.length > 0 ? structuredChunks : [
                    {
                        id: "ch-note-".concat(Date.now()),
                        position: 0,
                        section: "متن کامل یادداشت",
                        pageLabel: "یادداشت داخلی",
                        text: content
                    }
                ]
            };
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[addNote]": (ws)=>({
                        ...ws,
                        documents: [
                            newDoc,
                            ...ws.documents
                        ]
                    })
            }["useWorkspaceStore.useCallback[addNote]"]);
            setSelectedVaultDocId(newDoc.id);
            // Run background server ingest (LLM Contextual Enrichment + Active Index Embedding)
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                title,
                format: "note",
                rawText: content,
                folderId: targetFolderId,
                folders: activeWorkspace.folders,
                ragConfig,
                airGapped
            }).then({
                "useWorkspaceStore.useCallback[addNote]": (res)=>{
                    updateActiveWorkspace({
                        "useWorkspaceStore.useCallback[addNote]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useWorkspaceStore.useCallback[addNote]": (d)=>{
                                        var _res_document_folderPath;
                                        return d.id === docId ? {
                                            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(res.document, docId),
                                            folderPath: (_res_document_folderPath = res.document.folderPath) !== null && _res_document_folderPath !== void 0 ? _res_document_folderPath : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(d.folderId, ws.folders) || undefined
                                        } : d;
                                    }
                                }["useWorkspaceStore.useCallback[addNote]"])
                            })
                    }["useWorkspaceStore.useCallback[addNote]"]);
                }
            }["useWorkspaceStore.useCallback[addNote]"]).catch({
                "useWorkspaceStore.useCallback[addNote]": ()=>{
                // Local structured chunks are already indexed & ready
                }
            }["useWorkspaceStore.useCallback[addNote]"]);
            return {
                ok: true
            };
        }
    }["useWorkspaceStore.useCallback[addNote]"], [
        activeWorkspace.folders,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    const editNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[editNote]": (docId, title, content)=>{
            const editStamp = "هم‌اکنون · ویرایش‌شده";
            const existing = activeWorkspace.documents.find({
                "useWorkspaceStore.useCallback[editNote].existing": (d)=>d.id === docId
            }["useWorkspaceStore.useCallback[editNote].existing"]);
            const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(content, {
                documentId: docId,
                documentTitle: title
            });
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[editNote]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useWorkspaceStore.useCallback[editNote]": (d)=>d.id === docId ? {
                                    ...d,
                                    title,
                                    updatedAt: editStamp,
                                    sizeBytes: new Blob([
                                        content
                                    ]).size,
                                    summary: content.slice(0, 140),
                                    chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                                    chunks: structuredChunks.length > 0 ? structuredChunks : [
                                        {
                                            id: "ch-note-ed-".concat(Date.now()),
                                            position: 0,
                                            section: "متن کامل یادداشت",
                                            pageLabel: "یادداشت داخلی",
                                            text: content
                                        }
                                    ]
                                } : d
                        }["useWorkspaceStore.useCallback[editNote]"])
                    })
            }["useWorkspaceStore.useCallback[editNote]"]);
            var _existing_folderId;
            // Refresh LLM contextual enrichment and active index embeddings for the edited note
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                title,
                format: "note",
                rawText: content,
                folderId: (_existing_folderId = existing === null || existing === void 0 ? void 0 : existing.folderId) !== null && _existing_folderId !== void 0 ? _existing_folderId : null,
                folders: activeWorkspace.folders,
                ragConfig,
                airGapped
            }).then({
                "useWorkspaceStore.useCallback[editNote]": (res)=>{
                    updateActiveWorkspace({
                        "useWorkspaceStore.useCallback[editNote]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useWorkspaceStore.useCallback[editNote]": (d)=>d.id === docId && d.title === title ? {
                                            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(res.document, docId, {
                                                titleOverride: title
                                            }),
                                            folderId: d.folderId,
                                            folderPath: d.folderPath,
                                            updatedAt: editStamp
                                        } : d
                                }["useWorkspaceStore.useCallback[editNote]"])
                            })
                    }["useWorkspaceStore.useCallback[editNote]"]);
                }
            }["useWorkspaceStore.useCallback[editNote]"]).catch({
                "useWorkspaceStore.useCallback[editNote]": ()=>{
                // Local structured chunks are already applied
                }
            }["useWorkspaceStore.useCallback[editNote]"]);
        }
    }["useWorkspaceStore.useCallback[editNote]"], [
        activeWorkspace.documents,
        activeWorkspace.folders,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    const renameDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[renameDocument]": (docId, newTitle)=>{
            const cleaned = newTitle.trim();
            if (!cleaned) return;
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[renameDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useWorkspaceStore.useCallback[renameDocument]": (d)=>d.id === docId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["renameDocumentMetadata"])(d, cleaned) : d
                        }["useWorkspaceStore.useCallback[renameDocument]"])
                    })
            }["useWorkspaceStore.useCallback[renameDocument]"]);
        }
    }["useWorkspaceStore.useCallback[renameDocument]"], [
        updateActiveWorkspace
    ]);
    const moveDocumentToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[moveDocumentToFolder]": (docId, folderId)=>{
            const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canUploadToFolder"])(targetFolderId, activeWorkspace.folders);
            if (!policy.allowed) {
                var _policy_reason;
                const reason = (_policy_reason = policy.reason) !== null && _policy_reason !== void 0 ? _policy_reason : "انتقال سند به این پوشه مجاز نیست زیرا بارگذاری در آن غیرفعال است.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(reason);
                return {
                    ok: false,
                    error: reason
                };
            }
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[moveDocumentToFolder]": (ws)=>({
                        ...ws,
                        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents.map({
                            "useWorkspaceStore.useCallback[moveDocumentToFolder]": (d)=>d.id === docId ? {
                                    ...d,
                                    folderId: targetFolderId
                                } : d
                        }["useWorkspaceStore.useCallback[moveDocumentToFolder]"]), ws.folders)
                    })
            }["useWorkspaceStore.useCallback[moveDocumentToFolder]"]);
            return {
                ok: true
            };
        }
    }["useWorkspaceStore.useCallback[moveDocumentToFolder]"], [
        activeWorkspace.folders,
        updateActiveWorkspace
    ]);
    const retryOrCompleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[retryOrCompleteDocument]": (docId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[retryOrCompleteDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useWorkspaceStore.useCallback[retryOrCompleteDocument]": (d)=>d.id === docId ? {
                                    ...d,
                                    status: "ready",
                                    progressPercent: 100,
                                    updatedAt: "هم‌اکنون · تکمیل‌شده"
                                } : d
                        }["useWorkspaceStore.useCallback[retryOrCompleteDocument]"])
                    })
            }["useWorkspaceStore.useCallback[retryOrCompleteDocument]"]);
        }
    }["useWorkspaceStore.useCallback[retryOrCompleteDocument]"], [
        updateActiveWorkspace
    ]);
    const importWebLinkViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[importWebLinkViaApi]": async function(url, customTitle) {
            let folderId = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : null;
            const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canUploadToFolder"])(targetFolderId, activeWorkspace.folders);
            if (!policy.allowed) {
                var _policy_reason;
                const reason = (_policy_reason = policy.reason) !== null && _policy_reason !== void 0 ? _policy_reason : "بارگذاری منبع وب در این پوشه غیرفعال است.";
                return {
                    ok: false,
                    error: reason
                };
            }
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postImportWebLink"])({
                    url,
                    title: customTitle,
                    airGapped,
                    folderId: targetFolderId,
                    folders: activeWorkspace.folders
                });
                const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, activeWorkspace.folders) || undefined;
                const docId = "doc-web-".concat(Date.now());
                const rawBody = "".concat(res.title, "\nنشانی منبع: ").concat(res.url, "\n\n").concat(res.summary);
                const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(rawBody, {
                    documentId: docId,
                    documentTitle: folderPath ? "".concat(folderPath, " / ").concat(res.title) : res.title
                });
                const newDoc = {
                    id: docId,
                    title: res.title,
                    format: "web",
                    folderId: targetFolderId,
                    folderPath,
                    status: "ready",
                    sizeBytes: Math.max(4096, new Blob([
                        rawBody
                    ]).size),
                    updatedAt: "هم‌اکنون",
                    sourceUrl: res.url,
                    summary: res.summary,
                    parseStrategy: "text_layer",
                    chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                    chunks: structuredChunks.length > 0 ? structuredChunks : [
                        {
                            id: "ch-web-".concat(Date.now()),
                            position: 0,
                            section: res.isYouTube ? "رونوشت استخراج‌شده ویدیو" : "بخش اصلی منبع وب",
                            pageLabel: "منبع وب",
                            text: rawBody
                        }
                    ]
                };
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[importWebLinkViaApi]": (ws)=>({
                            ...ws,
                            documents: [
                                newDoc,
                                ...ws.documents
                            ]
                        })
                }["useWorkspaceStore.useCallback[importWebLinkViaApi]"]);
                setSelectedVaultDocId(newDoc.id);
                // Background contextual enrichment + active-index vector embedding for the imported web page
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                    title: res.title,
                    format: "web",
                    rawText: rawBody,
                    folderId: targetFolderId,
                    folders: activeWorkspace.folders,
                    ragConfig,
                    airGapped
                }).then({
                    "useWorkspaceStore.useCallback[importWebLinkViaApi]": (ingestRes)=>{
                        updateActiveWorkspace({
                            "useWorkspaceStore.useCallback[importWebLinkViaApi]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useWorkspaceStore.useCallback[importWebLinkViaApi]": (d)=>d.id === docId ? {
                                                ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(ingestRes.document, docId),
                                                sourceUrl: res.url,
                                                folderId: d.folderId,
                                                folderPath: d.folderPath
                                            } : d
                                    }["useWorkspaceStore.useCallback[importWebLinkViaApi]"])
                                })
                        }["useWorkspaceStore.useCallback[importWebLinkViaApi]"]);
                    }
                }["useWorkspaceStore.useCallback[importWebLinkViaApi]"]).catch({
                    "useWorkspaceStore.useCallback[importWebLinkViaApi]": ()=>{
                    // Structured local chunks remain ready immediately
                    }
                }["useWorkspaceStore.useCallback[importWebLinkViaApi]"]);
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "خطا در افزودن نشانی وب.";
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useWorkspaceStore.useCallback[importWebLinkViaApi]"], [
        airGapped,
        activeWorkspace.folders,
        ragConfig,
        updateActiveWorkspace
    ]);
    const searchSearxViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[searchSearxViaApi]": async (query)=>{
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postSearchSearx"])({
                query,
                searxUrl,
                airGapped
            });
        }
    }["useWorkspaceStore.useCallback[searchSearxViaApi]"], [
        searxUrl,
        airGapped
    ]);
    const addFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[addFolder]": async (input)=>{
            const parentId = input.parentId && input.parentId !== "__root__" ? input.parentId : null;
            var _input_allowUploads;
            const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["validateAndCreateFolder"])(activeWorkspace.folders, {
                name: input.name,
                parentId,
                description: input.description,
                allowUploads: (_input_allowUploads = input.allowUploads) !== null && _input_allowUploads !== void 0 ? _input_allowUploads : true
            });
            if (!localCheck.ok) {
                return {
                    ok: false,
                    error: localCheck.error
                };
            }
            try {
                var _input_description, _input_allowUploads1;
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                    action: "create",
                    folders: activeWorkspace.folders,
                    name: input.name,
                    parentId,
                    description: (_input_description = input.description) !== null && _input_description !== void 0 ? _input_description : "",
                    allowUploads: (_input_allowUploads1 = input.allowUploads) !== null && _input_allowUploads1 !== void 0 ? _input_allowUploads1 : true
                });
                var _res_folders;
                const nextFolders = (_res_folders = res.folders) !== null && _res_folders !== void 0 ? _res_folders : localCheck.data.folders;
                var _res_folder;
                const created = (_res_folder = res.folder) !== null && _res_folder !== void 0 ? _res_folder : localCheck.data.folder;
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[addFolder]": (ws)=>({
                            ...ws,
                            folders: nextFolders,
                            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, nextFolders)
                        })
                }["useWorkspaceStore.useCallback[addFolder]"]);
                return {
                    ok: true,
                    folder: created
                };
            } catch (err) {
                if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                    return {
                        ok: false,
                        error: err.message
                    };
                }
                // Fallback cleanly to locally validated state when offline
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[addFolder]": (ws)=>({
                            ...ws,
                            folders: localCheck.data.folders,
                            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, localCheck.data.folders)
                        })
                }["useWorkspaceStore.useCallback[addFolder]"]);
                return {
                    ok: true,
                    folder: localCheck.data.folder
                };
            }
        }
    }["useWorkspaceStore.useCallback[addFolder]"], [
        activeWorkspace.folders,
        updateActiveWorkspace
    ]);
    const updateFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[updateFolder]": async (input)=>{
            const normalizedParent = input.parentId === undefined ? undefined : input.parentId && input.parentId !== "__root__" ? input.parentId : null;
            const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["validateAndUpdateFolder"])(activeWorkspace.folders, {
                folderId: input.folderId,
                name: input.name,
                description: input.description,
                parentId: normalizedParent,
                allowUploads: input.allowUploads
            });
            if (!localCheck.ok) {
                return {
                    ok: false,
                    error: localCheck.error
                };
            }
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                    action: "update",
                    folders: activeWorkspace.folders,
                    folderId: input.folderId,
                    name: input.name,
                    description: input.description,
                    parentId: normalizedParent,
                    allowUploads: input.allowUploads
                });
                var _res_folders;
                const nextFolders = (_res_folders = res.folders) !== null && _res_folders !== void 0 ? _res_folders : localCheck.data.folders;
                var _res_folder;
                const updated = (_res_folder = res.folder) !== null && _res_folder !== void 0 ? _res_folder : localCheck.data.folder;
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[updateFolder]": (ws)=>({
                            ...ws,
                            folders: nextFolders,
                            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, nextFolders)
                        })
                }["useWorkspaceStore.useCallback[updateFolder]"]);
                return {
                    ok: true,
                    folder: updated
                };
            } catch (err) {
                if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                    return {
                        ok: false,
                        error: err.message
                    };
                }
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[updateFolder]": (ws)=>({
                            ...ws,
                            folders: localCheck.data.folders,
                            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, localCheck.data.folders)
                        })
                }["useWorkspaceStore.useCallback[updateFolder]"]);
                return {
                    ok: true,
                    folder: localCheck.data.folder
                };
            }
        }
    }["useWorkspaceStore.useCallback[updateFolder]"], [
        activeWorkspace.folders,
        updateActiveWorkspace
    ]);
    const toggleFolderUploadPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleFolderUploadPolicy]": async (folderId)=>{
            const target = activeWorkspace.folders.find({
                "useWorkspaceStore.useCallback[toggleFolderUploadPolicy].target": (f)=>f.id === folderId
            }["useWorkspaceStore.useCallback[toggleFolderUploadPolicy].target"]);
            if (!target) {
                return {
                    ok: false,
                    error: "پوشه مورد نظر یافت نشد."
                };
            }
            const nextAllow = target.allowUploads === false ? true : false;
            const res = await updateFolder({
                folderId,
                allowUploads: nextAllow
            });
            if (res.ok) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(nextAllow ? "بارگذاری فایل در پوشه «".concat(target.name, "» فعال شد.") : "بارگذاری فایل در پوشه «".concat(target.name, "» قفل شد (ایجاد زیرپوشه همچنان مجاز است)."));
            } else if (res.error) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(res.error);
            }
            return res;
        }
    }["useWorkspaceStore.useCallback[toggleFolderUploadPolicy]"], [
        activeWorkspace.folders,
        updateFolder
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteFolder]": async (folderId, mode)=>{
            const localRes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteFolderWithMode"])(activeWorkspace.folders, activeWorkspace.documents, activeWorkspace.scope, folderId, mode);
            if (!localRes.ok) {
                return {
                    ok: false,
                    error: localRes.error
                };
            }
            try {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                    action: "delete",
                    folders: activeWorkspace.folders,
                    documents: activeWorkspace.documents,
                    scope: activeWorkspace.scope,
                    folderId,
                    deleteMode: mode
                });
            } catch (err) {
                if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                    return {
                        ok: false,
                        error: err.message
                    };
                }
            }
            const { folders: nextFolders, documents: nextDocuments, scope: nextScope, removedFolderIds, removedDocumentIds } = localRes.data;
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[deleteFolder]": (ws)=>({
                        ...ws,
                        folders: nextFolders,
                        documents: nextDocuments,
                        scope: nextScope
                    })
            }["useWorkspaceStore.useCallback[deleteFolder]"]);
            if (selectedVaultDocId && removedDocumentIds.includes(selectedVaultDocId)) {
                var _nextDocuments_;
                var _nextDocuments__id;
                setSelectedVaultDocId((_nextDocuments__id = (_nextDocuments_ = nextDocuments[0]) === null || _nextDocuments_ === void 0 ? void 0 : _nextDocuments_.id) !== null && _nextDocuments__id !== void 0 ? _nextDocuments__id : null);
            }
            if (user && removedDocumentIds.length > 0) {
                removedDocumentIds.forEach({
                    "useWorkspaceStore.useCallback[deleteFolder]": (docId)=>{
                        void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteDocumentFromFirestore"])(activeWorkspace.id, docId).catch({
                            "useWorkspaceStore.useCallback[deleteFolder]": ()=>{
                            // Non-fatal cleanup
                            }
                        }["useWorkspaceStore.useCallback[deleteFolder]"]);
                    }
                }["useWorkspaceStore.useCallback[deleteFolder]"]);
            }
            return {
                ok: true,
                removedFolderIds,
                removedDocumentIds
            };
        }
    }["useWorkspaceStore.useCallback[deleteFolder]"], [
        activeWorkspace.documents,
        activeWorkspace.folders,
        activeWorkspace.id,
        activeWorkspace.scope,
        selectedVaultDocId,
        updateActiveWorkspace,
        user
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[uploadFiles]": function(files) {
            let targetFolderId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : null;
            const fileArray = Array.from(files);
            if (fileArray.length === 0) return;
            const normalizedTarget = targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
            // Detect OS directory import (webkitRelativePath with nested segments)
            const relativePaths = fileArray.map({
                "useWorkspaceStore.useCallback[uploadFiles].relativePaths": (f)=>{
                    var _webkitRelativePath;
                    return (_webkitRelativePath = f.webkitRelativePath) !== null && _webkitRelativePath !== void 0 ? _webkitRelativePath : "";
                }
            }["useWorkspaceStore.useCallback[uploadFiles].relativePaths"]);
            const hasRelativeHierarchy = relativePaths.some({
                "useWorkspaceStore.useCallback[uploadFiles].hasRelativeHierarchy": (p)=>p.includes("/") && p.split("/").filter(Boolean).length > 1
            }["useWorkspaceStore.useCallback[uploadFiles].hasRelativeHierarchy"]);
            let workingFolders = activeWorkspace.folders;
            let folderIdPerFile = fileArray.map({
                "useWorkspaceStore.useCallback[uploadFiles].folderIdPerFile": ()=>normalizedTarget
            }["useWorkspaceStore.useCallback[uploadFiles].folderIdPerFile"]);
            if (hasRelativeHierarchy) {
                const planned = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["planRelativePathFolders"])(activeWorkspace.folders, normalizedTarget, relativePaths);
                workingFolders = planned.folders;
                folderIdPerFile = relativePaths.map({
                    "useWorkspaceStore.useCallback[uploadFiles]": (rel)=>{
                        var _planned_pathToFolderId_get;
                        return (_planned_pathToFolderId_get = planned.pathToFolderId.get(rel)) !== null && _planned_pathToFolderId_get !== void 0 ? _planned_pathToFolderId_get : normalizedTarget;
                    }
                }["useWorkspaceStore.useCallback[uploadFiles]"]);
                if (planned.createdFolders.length > 0) {
                    updateActiveWorkspace({
                        "useWorkspaceStore.useCallback[uploadFiles]": (ws)=>({
                                ...ws,
                                folders: workingFolders,
                                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, workingFolders)
                            })
                    }["useWorkspaceStore.useCallback[uploadFiles]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(planned.createdFolders.length), " زیرپوشه مطابق ساختار پوشه محلی ساخته شد."));
                }
                if (planned.warnings.length > 0) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warning(planned.warnings[0]);
                }
            } else {
                // Direct file upload into normalizedTarget: check upload policy before inserting placeholders
                const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canUploadToFolder"])(normalizedTarget, workingFolders);
                if (!policy.allowed) {
                    var _policy_reason;
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_policy_reason = policy.reason) !== null && _policy_reason !== void 0 ? _policy_reason : "بارگذاری فایل در این پوشه غیرفعال است؛ زیرپوشه‌ای مجاز انتخاب کنید.");
                    return;
                }
            }
            let blockedCount = 0;
            fileArray.forEach({
                "useWorkspaceStore.useCallback[uploadFiles]": (file, index)=>{
                    var _folderIdPerFile_index;
                    const destFolderId = (_folderIdPerFile_index = folderIdPerFile[index]) !== null && _folderIdPerFile_index !== void 0 ? _folderIdPerFile_index : null;
                    const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canUploadToFolder"])(destFolderId, workingFolders);
                    if (!policy.allowed) {
                        blockedCount += 1;
                        return;
                    }
                    const format = guessFormat(file.name);
                    const placeholderId = "doc-up-".concat(Date.now(), "-").concat(index, "-").concat(Math.random().toString(36).slice(2, 6));
                    const destFolderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(destFolderId, workingFolders) || undefined;
                    // Insert immediate indexing indicator while server parses binary Excel/CSV/DOCX/PDF/Image natively
                    const pendingDoc = {
                        id: placeholderId,
                        title: file.name,
                        format,
                        folderId: destFolderId,
                        folderPath: destFolderPath,
                        status: "indexing",
                        progressPercent: 35,
                        sizeBytes: file.size || 1024,
                        updatedAt: "در حال پارس و استخراج…",
                        chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                        summary: "در حال پارس واقعی قالب ".concat(format.toUpperCase(), " و استخراج جداول و فکت‌های عددی…"),
                        chunks: []
                    };
                    updateActiveWorkspace({
                        "useWorkspaceStore.useCallback[uploadFiles]": (ws)=>({
                                ...ws,
                                documents: [
                                    pendingDoc,
                                    ...ws.documents
                                ]
                            })
                    }["useWorkspaceStore.useCallback[uploadFiles]"]);
                    setSelectedVaultDocId(placeholderId);
                    void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postUploadBinaryFile"])({
                        file,
                        folderId: destFolderId,
                        folders: workingFolders,
                        ragConfig,
                        airGapped
                    }).then({
                        "useWorkspaceStore.useCallback[uploadFiles]": (res)=>{
                            updateActiveWorkspace({
                                "useWorkspaceStore.useCallback[uploadFiles]": (ws)=>({
                                        ...ws,
                                        documents: ws.documents.map({
                                            "useWorkspaceStore.useCallback[uploadFiles]": (d)=>{
                                                var _res_document_folderPath;
                                                return d.id === placeholderId ? {
                                                    ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(res.document, placeholderId),
                                                    folderId: destFolderId,
                                                    folderPath: (_res_document_folderPath = res.document.folderPath) !== null && _res_document_folderPath !== void 0 ? _res_document_folderPath : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(destFolderId, ws.folders) || undefined
                                                } : d;
                                            }
                                        }["useWorkspaceStore.useCallback[uploadFiles]"])
                                    })
                            }["useWorkspaceStore.useCallback[uploadFiles]"]);
                            const extraBits = [
                                res.sectionCount ? "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.sectionCount), " بخش") : "",
                                res.tableCount ? "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.tableCount), " جدول") : "",
                                res.factCount ? "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.factCount), " فکت عددی") : "",
                                res.pageCount ? "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.pageCount), " صفحه") : ""
                            ].filter(Boolean).join(" · ");
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(file.name, "» با موفقیت پارس و نمایه شد").concat(extraBits ? " (".concat(extraBits, ")") : "", "."));
                        }
                    }["useWorkspaceStore.useCallback[uploadFiles]"]).catch({
                        "useWorkspaceStore.useCallback[uploadFiles]": (err)=>{
                            const msg = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "خطا در پارس فایل «".concat(file.name, "».");
                            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status === 403) {
                                // Remove rejected placeholder if server blocked upload policy
                                updateActiveWorkspace({
                                    "useWorkspaceStore.useCallback[uploadFiles]": (ws)=>({
                                            ...ws,
                                            documents: ws.documents.filter({
                                                "useWorkspaceStore.useCallback[uploadFiles]": (d)=>d.id !== placeholderId
                                            }["useWorkspaceStore.useCallback[uploadFiles]"])
                                        })
                                }["useWorkspaceStore.useCallback[uploadFiles]"]);
                                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                                return;
                            }
                            updateActiveWorkspace({
                                "useWorkspaceStore.useCallback[uploadFiles]": (ws)=>({
                                        ...ws,
                                        documents: ws.documents.map({
                                            "useWorkspaceStore.useCallback[uploadFiles]": (d)=>d.id === placeholderId ? {
                                                    ...d,
                                                    status: "failed",
                                                    errorReason: msg,
                                                    updatedAt: "خطا در پردازش"
                                                } : d
                                        }["useWorkspaceStore.useCallback[uploadFiles]"])
                                    })
                            }["useWorkspaceStore.useCallback[uploadFiles]"]);
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                        }
                    }["useWorkspaceStore.useCallback[uploadFiles]"]);
                }
            }["useWorkspaceStore.useCallback[uploadFiles]"]);
            if (blockedCount > 0) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(blockedCount), " فایل به دلیل قفل بودن بارگذاری در پوشه مقصد رد شد."));
            }
        }
    }["useWorkspaceStore.useCallback[uploadFiles]"], [
        activeWorkspace.folders,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    // API-backed PDF / Office Transform
    const runTransform = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[runTransform]": async (operation, docIds, customTitle)=>{
            const sourceDocs = activeWorkspace.documents.filter({
                "useWorkspaceStore.useCallback[runTransform].sourceDocs": (d)=>docIds.includes(d.id)
            }["useWorkspaceStore.useCallback[runTransform].sourceDocs"]);
            const targetDocs = sourceDocs.length > 0 ? sourceDocs : activeWorkspace.documents.slice(0, 2);
            if (targetDocs.length === 0) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("سندی برای اجرای تبدیل در این فضای کاری موجود نیست.");
                return false;
            }
            const normalizeTransformedDoc = {
                "useWorkspaceStore.useCallback[runTransform].normalizeTransformedDoc": (doc, wsFolders)=>{
                    const safeFolderId = doc.folderId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["canUploadToFolder"])(doc.folderId, wsFolders).allowed ? doc.folderId : null;
                    const [refreshed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
                        {
                            ...doc,
                            folderId: safeFolderId,
                            origin: "workspace"
                        }
                    ], wsFolders);
                    return refreshed;
                }
            }["useWorkspaceStore.useCallback[runTransform].normalizeTransformedDoc"];
            setIsTransformingDoc(true);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postTransformDocuments"])({
                    operation,
                    customTitle,
                    documents: targetDocs
                });
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[runTransform]": (ws)=>({
                            ...ws,
                            documents: [
                                normalizeTransformedDoc(res.document, ws.folders),
                                ...ws.documents
                            ]
                        })
                }["useWorkspaceStore.useCallback[runTransform]"]);
                setSelectedVaultDocId(res.document.id);
                return true;
            } catch (e) {
                const fallback = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createTransformedDocument"])(operation, targetDocs, customTitle);
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[runTransform]": (ws)=>({
                            ...ws,
                            documents: [
                                normalizeTransformedDoc(fallback, ws.folders),
                                ...ws.documents
                            ]
                        })
                }["useWorkspaceStore.useCallback[runTransform]"]);
                setSelectedVaultDocId(fallback.id);
                return true;
            } finally{
                setIsTransformingDoc(false);
            }
        }
    }["useWorkspaceStore.useCallback[runTransform]"], [
        activeWorkspace.documents,
        updateActiveWorkspace
    ]);
    const deleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteDocument]": (docId)=>{
            const target = activeWorkspace.documents.find({
                "useWorkspaceStore.useCallback[deleteDocument].target": (d)=>d.id === docId
            }["useWorkspaceStore.useCallback[deleteDocument].target"]);
            const wsId = activeWorkspace.id;
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[deleteDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.filter({
                            "useWorkspaceStore.useCallback[deleteDocument]": (d)=>d.id !== docId
                        }["useWorkspaceStore.useCallback[deleteDocument]"])
                    })
            }["useWorkspaceStore.useCallback[deleteDocument]"]);
            if (selectedVaultDocId === docId) {
                setSelectedVaultDocId(null);
            }
            if (uid) {
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deleteDocumentFromFirestore"])(wsId, docId).catch({
                    "useWorkspaceStore.useCallback[deleteDocument]": ()=>{
                    // Structured error logged in repository
                    }
                }["useWorkspaceStore.useCallback[deleteDocument]"]);
            }
            if (target) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند «".concat(target.title, "» از کتابخانه حذف شد."));
            }
        }
    }["useWorkspaceStore.useCallback[deleteDocument]"], [
        activeWorkspace.documents,
        activeWorkspace.id,
        selectedVaultDocId,
        uid,
        updateActiveWorkspace
    ]);
    // API-backed Studio Artifact generation
    const generateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[generateArtifact]": async (kind, title)=>{
            setIsGeneratingArtifact(true);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postGenerateArtifact"])({
                    kind,
                    title,
                    documents: resolvedScope.readyDocs
                });
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[generateArtifact]": (ws)=>({
                            ...ws,
                            artifacts: [
                                res.artifact,
                                ...ws.artifacts
                            ]
                        })
                }["useWorkspaceStore.useCallback[generateArtifact]"]);
                return res.artifact;
            } catch (e) {
                const created = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["synthesizeArtifactFromDocs"])(kind, title, resolvedScope.readyDocs);
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[generateArtifact]": (ws)=>({
                            ...ws,
                            artifacts: [
                                created,
                                ...ws.artifacts
                            ]
                        })
                }["useWorkspaceStore.useCallback[generateArtifact]"]);
                return created;
            } finally{
                setIsGeneratingArtifact(false);
            }
        }
    }["useWorkspaceStore.useCallback[generateArtifact]"], [
        resolvedScope.readyDocs,
        updateActiveWorkspace
    ]);
    const regenerateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[regenerateArtifact]": async (artifact)=>{
            return generateArtifact(artifact.kind, "".concat(artifact.title, " (نسخه تازه)"));
        }
    }["useWorkspaceStore.useCallback[regenerateArtifact]"], [
        generateArtifact
    ]);
    const renameArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[renameArtifact]": (artifactId, newTitle)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[renameArtifact]": (ws)=>({
                        ...ws,
                        artifacts: ws.artifacts.map({
                            "useWorkspaceStore.useCallback[renameArtifact]": (a)=>a.id === artifactId ? {
                                    ...a,
                                    title: newTitle
                                } : a
                        }["useWorkspaceStore.useCallback[renameArtifact]"])
                    })
            }["useWorkspaceStore.useCallback[renameArtifact]"]);
        }
    }["useWorkspaceStore.useCallback[renameArtifact]"], [
        updateActiveWorkspace
    ]);
    const deleteArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteArtifact]": (artifactId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[deleteArtifact]": (ws)=>({
                        ...ws,
                        artifacts: ws.artifacts.filter({
                            "useWorkspaceStore.useCallback[deleteArtifact]": (a)=>a.id !== artifactId
                        }["useWorkspaceStore.useCallback[deleteArtifact]"])
                    })
            }["useWorkspaceStore.useCallback[deleteArtifact]"]);
        }
    }["useWorkspaceStore.useCallback[deleteArtifact]"], [
        updateActiveWorkspace
    ]);
    // Jobs & Redline handlers (API-backed questionnaire)
    const decideClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[decideClause]": (clauseId, decision)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[decideClause]": (ws)=>({
                        ...ws,
                        redlines: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["applyRedlineDecision"])(ws.redlines, clauseId, decision)
                    })
            }["useWorkspaceStore.useCallback[decideClause]"]);
        }
    }["useWorkspaceStore.useCallback[decideClause]"], [
        updateActiveWorkspace
    ]);
    const resetRedlines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[resetRedlines]": ()=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[resetRedlines]": (ws)=>({
                        ...ws,
                        redlines: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_REDLINE_CLAUSES"]
                    })
            }["useWorkspaceStore.useCallback[resetRedlines]"]);
        }
    }["useWorkspaceStore.useCallback[resetRedlines]"], [
        updateActiveWorkspace
    ]);
    const runQuestionnaire = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[runQuestionnaire]": async ()=>{
            setIsRunningQuestionnaire(true);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postRunQuestionnaire"])({
                    rows: activeWorkspace.questionnaireRows,
                    documents: resolvedScope.readyDocs
                });
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[runQuestionnaire]": (ws)=>({
                            ...ws,
                            questionnaireRows: res.rows
                        })
                }["useWorkspaceStore.useCallback[runQuestionnaire]"]);
            } catch (e) {
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[runQuestionnaire]": (ws)=>({
                            ...ws,
                            questionnaireRows: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["runSecurityQuestionnaire"])(ws.questionnaireRows, resolvedScope.readyDocs)
                        })
                }["useWorkspaceStore.useCallback[runQuestionnaire]"]);
            } finally{
                setIsRunningQuestionnaire(false);
            }
        }
    }["useWorkspaceStore.useCallback[runQuestionnaire]"], [
        activeWorkspace.questionnaireRows,
        resolvedScope.readyDocs,
        updateActiveWorkspace
    ]);
    const toggleConfirmRow = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleConfirmRow]": (rowId)=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[toggleConfirmRow]": (ws)=>({
                        ...ws,
                        questionnaireRows: ws.questionnaireRows.map({
                            "useWorkspaceStore.useCallback[toggleConfirmRow]": (r)=>r.id === rowId ? {
                                    ...r,
                                    confirmed: !r.confirmed
                                } : r
                        }["useWorkspaceStore.useCallback[toggleConfirmRow]"])
                    })
            }["useWorkspaceStore.useCallback[toggleConfirmRow]"]);
        }
    }["useWorkspaceStore.useCallback[toggleConfirmRow]"], [
        updateActiveWorkspace
    ]);
    const confirmAllSuggestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[confirmAllSuggestions]": ()=>{
            updateActiveWorkspace({
                "useWorkspaceStore.useCallback[confirmAllSuggestions]": (ws)=>({
                        ...ws,
                        questionnaireRows: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["confirmAllQuestionnaireSuggestions"])(ws.questionnaireRows)
                    })
            }["useWorkspaceStore.useCallback[confirmAllSuggestions]"]);
        }
    }["useWorkspaceStore.useCallback[confirmAllSuggestions]"], [
        updateActiveWorkspace
    ]);
    const importJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[importJobPack]": (fileName)=>{
            setJobPacks({
                "useWorkspaceStore.useCallback[importJobPack]": (prev)=>[
                        ...prev,
                        {
                            id: "pack-".concat(Date.now()),
                            name: fileName.replace(/\.zip$/i, ""),
                            kind: "word-clauses/1",
                            version: "۱.۰",
                            description: "بسته وظیفه سفارشی واردشده توسط کاربر.",
                            installedAt: "هم‌اکنون"
                        }
                    ]
            }["useWorkspaceStore.useCallback[importJobPack]"]);
        }
    }["useWorkspaceStore.useCallback[importJobPack]"], []);
    // Settings & Connections (API-backed testConnection & system updates)
    const toggleAirGapped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleAirGapped]": (enabled)=>{
            setAirGapped(enabled);
            if (enabled) {
                setSelectedModelsBySlot({
                    "useWorkspaceStore.useCallback[toggleAirGapped]": (prev)=>prev.text_gen === "gemini-4-hydrogen" ? {
                            ...prev,
                            text_gen: "qwen3-8b-local"
                        } : prev
                }["useWorkspaceStore.useCallback[toggleAirGapped]"]);
            }
        }
    }["useWorkspaceStore.useCallback[toggleAirGapped]"], []);
    const selectModelForSlot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[selectModelForSlot]": (slot, modelId)=>{
            setSelectedModelsBySlot({
                "useWorkspaceStore.useCallback[selectModelForSlot]": (prev)=>({
                        ...prev,
                        [slot]: modelId
                    })
            }["useWorkspaceStore.useCallback[selectModelForSlot]"]);
        }
    }["useWorkspaceStore.useCallback[selectModelForSlot]"], []);
    const addConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[addConnection]": (conn)=>{
            setConnections({
                "useWorkspaceStore.useCallback[addConnection]": (prev)=>[
                        ...prev,
                        {
                            ...conn,
                            id: "conn-".concat(Date.now()),
                            status: "untested"
                        }
                    ]
            }["useWorkspaceStore.useCallback[addConnection]"]);
        }
    }["useWorkspaceStore.useCallback[addConnection]"], []);
    const testConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[testConnection]": async (id)=>{
            const target = connections.find({
                "useWorkspaceStore.useCallback[testConnection].target": (c)=>c.id === id
            }["useWorkspaceStore.useCallback[testConnection].target"]);
            if (!target) return;
            setTestingConnectionId(id);
            try {
                const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postTestConnection"])({
                    name: target.name,
                    baseUrl: target.baseUrl,
                    kind: target.kind,
                    airGapped
                });
                setConnections({
                    "useWorkspaceStore.useCallback[testConnection]": (prev)=>prev.map({
                            "useWorkspaceStore.useCallback[testConnection]": (c)=>c.id === id ? {
                                    ...c,
                                    status: result.status
                                } : c
                        }["useWorkspaceStore.useCallback[testConnection]"])
                }["useWorkspaceStore.useCallback[testConnection]"]);
                if (result.status === "connected") {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(result.message);
                } else {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warning(result.message);
                }
            } catch (err) {
                setConnections({
                    "useWorkspaceStore.useCallback[testConnection]": (prev)=>prev.map({
                            "useWorkspaceStore.useCallback[testConnection]": (c)=>c.id === id ? {
                                    ...c,
                                    status: "error"
                                } : c
                        }["useWorkspaceStore.useCallback[testConnection]"])
                }["useWorkspaceStore.useCallback[testConnection]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "آزمایش اتصال با خطا مواجه شد.");
            } finally{
                setTestingConnectionId(null);
            }
        }
    }["useWorkspaceStore.useCallback[testConnection]"], [
        connections,
        airGapped
    ]);
    const toggleConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleConnection]": (id)=>{
            setConnections({
                "useWorkspaceStore.useCallback[toggleConnection]": (prev)=>prev.map({
                        "useWorkspaceStore.useCallback[toggleConnection]": (c)=>c.id === id ? {
                                ...c,
                                enabled: !c.enabled
                            } : c
                    }["useWorkspaceStore.useCallback[toggleConnection]"])
            }["useWorkspaceStore.useCallback[toggleConnection]"]);
        }
    }["useWorkspaceStore.useCallback[toggleConnection]"], []);
    const deleteConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteConnection]": (id)=>{
            setConnections({
                "useWorkspaceStore.useCallback[deleteConnection]": (prev)=>prev.filter({
                        "useWorkspaceStore.useCallback[deleteConnection]": (c)=>c.id !== id
                    }["useWorkspaceStore.useCallback[deleteConnection]"])
            }["useWorkspaceStore.useCallback[deleteConnection]"]);
        }
    }["useWorkspaceStore.useCallback[deleteConnection]"], []);
    const toggleEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleEgressHost]": (id)=>{
            setEgressHosts({
                "useWorkspaceStore.useCallback[toggleEgressHost]": (prev)=>prev.map({
                        "useWorkspaceStore.useCallback[toggleEgressHost]": (h)=>h.id === id ? {
                                ...h,
                                allowed: !h.allowed
                            } : h
                    }["useWorkspaceStore.useCallback[toggleEgressHost]"])
            }["useWorkspaceStore.useCallback[toggleEgressHost]"]);
        }
    }["useWorkspaceStore.useCallback[toggleEgressHost]"], []);
    const togglePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[togglePlugin]": (id)=>{
            setPlugins({
                "useWorkspaceStore.useCallback[togglePlugin]": (prev)=>prev.map({
                        "useWorkspaceStore.useCallback[togglePlugin]": (p)=>p.id === id ? {
                                ...p,
                                enabled: !p.enabled
                            } : p
                    }["useWorkspaceStore.useCallback[togglePlugin]"])
            }["useWorkspaceStore.useCallback[togglePlugin]"]);
        }
    }["useWorkspaceStore.useCallback[togglePlugin]"], []);
    const addCustomPlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[addCustomPlugin]": (name, url, description)=>{
            setPlugins({
                "useWorkspaceStore.useCallback[addCustomPlugin]": (prev)=>[
                        ...prev,
                        {
                            id: "pl-".concat(Date.now()),
                            name,
                            url,
                            description,
                            transport: "MCP · Streamable HTTP",
                            enabled: true,
                            verified: false
                        }
                    ]
            }["useWorkspaceStore.useCallback[addCustomPlugin]"]);
        }
    }["useWorkspaceStore.useCallback[addCustomPlugin]"], []);
    const checkSystemUpdates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[checkSystemUpdates]": async ()=>{
            const status = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchSystemStatus"])();
            setSystemStatus(status);
            return status;
        }
    }["useWorkspaceStore.useCallback[checkSystemUpdates]"], []);
    // Persian RAG Config, URL+Dimensions Embedding Probe, Zero-Downtime Re-embed & Eval
    const updateRagConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[updateRagConfig]": (updater)=>{
            setRagConfig({
                "useWorkspaceStore.useCallback[updateRagConfig]": (prev)=>updater(prev)
            }["useWorkspaceStore.useCallback[updateRagConfig]"]);
        }
    }["useWorkspaceStore.useCallback[updateRagConfig]"], []);
    const setRagProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[setRagProfile]": (profile)=>{
            setRagConfig({
                "useWorkspaceStore.useCallback[setRagProfile]": (prev)=>({
                        ...prev,
                        profile,
                        topK: profile === "max_precision" ? 6 : profile === "fast" ? 4 : 5
                    })
            }["useWorkspaceStore.useCallback[setRagProfile]"]);
        }
    }["useWorkspaceStore.useCallback[setRagProfile]"], []);
    const probeEmbeddingEndpointAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[probeEmbeddingEndpointAction]": async (draft)=>{
            setIsProbingEmbedding(true);
            try {
                return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postProbeEmbedding"])({
                    ...draft,
                    airGapped
                });
            } finally{
                setIsProbingEmbedding(false);
            }
        }
    }["useWorkspaceStore.useCallback[probeEmbeddingEndpointAction]"], [
        airGapped
    ]);
    const buildAndActivateEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": async (draft)=>{
            setIsReembedding(true);
            // 1. Construct the `building` index synchronously BEFORE state update (safe under React 19 concurrent batching)
            const { newIndex } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createBuildingIndex"])(ragConfig, {
                ...draft,
                semanticWeight: 0.65
            });
            const createdIndexId = newIndex.id;
            setRagConfig({
                "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>({
                        ...prev,
                        embeddingIndexes: [
                            newIndex,
                            ...prev.embeddingIndexes
                        ]
                    })
            }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"]);
            const rollbackBuildingIndex = {
                "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].rollbackBuildingIndex": ()=>{
                    setRagConfig({
                        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].rollbackBuildingIndex": (prev)=>({
                                ...prev,
                                embeddingIndexes: prev.embeddingIndexes.filter({
                                    "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].rollbackBuildingIndex": (idx)=>idx.id !== createdIndexId
                                }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].rollbackBuildingIndex"])
                            })
                    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].rollbackBuildingIndex"]);
                }
            }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].rollbackBuildingIndex"];
            try {
                const allWorkspaceDocs = workspaces.flatMap({
                    "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].allWorkspaceDocs": (ws)=>ws.documents
                }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex].allWorkspaceDocs"]);
                const combinedDocs = [
                    ...allWorkspaceDocs,
                    ...globalLibrary.documents
                ];
                if (draft.runnerKind === "local_lexical_fallback") {
                    setRagConfig({
                        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["promoteIndexAtomically"])(prev, createdIndexId, combinedDocs.reduce({
                                "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (acc, d)=>acc + d.chunks.length
                            }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"], 0))
                    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ایندکس واژگانی بدون بردار فعال شد.");
                    return;
                }
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postReembedWorkspace"])({
                    documents: combinedDocs,
                    targetIndex: newIndex,
                    airGapped
                });
                if (res.ok) {
                    const updatedById = new Map(res.documents.map({
                        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (doc)=>[
                                doc.id,
                                doc
                            ]
                    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"]));
                    setWorkspaces({
                        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>prev.map({
                                "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (ws)=>({
                                        ...ws,
                                        documents: ws.documents.map({
                                            "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (d)=>{
                                                var _updatedById_get;
                                                return (_updatedById_get = updatedById.get(d.id)) !== null && _updatedById_get !== void 0 ? _updatedById_get : d;
                                            }
                                        }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"])
                                    })
                            }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"])
                    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"]);
                    setGlobalLibrary({
                        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>({
                                ...prev,
                                documents: prev.documents.map({
                                    "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (d)=>{
                                        const updated = updatedById.get(d.id);
                                        return updated ? {
                                            ...updated,
                                            origin: "global",
                                            originLabel: "مخزن سراسری"
                                        } : d;
                                    }
                                }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"])
                            })
                    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"]);
                    setRagConfig({
                        "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["promoteIndexAtomically"])({
                                ...prev,
                                embeddingIndexes: prev.embeddingIndexes.map({
                                    "useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]": (idx)=>idx.id === createdIndexId ? {
                                            ...idx,
                                            dimensions: res.actualDimensions
                                        } : idx
                                }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"])
                            }, createdIndexId, res.embeddedChunkCount)
                    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ایندکس جدید (".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.actualDimensions), " بُعدی) با ").concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.embeddedChunkCount), " قطعه (تمام فضاهای کاری + مخزن سراسری) ساخته و بدون قطعی فعال شد."));
                } else {
                    rollbackBuildingIndex();
                    var _res_error;
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warning((_res_error = res.error) !== null && _res_error !== void 0 ? _res_error : "درگاه امبدینگ در دسترس نبود؛ ایندکس قبلی بدون قطعی فعال باقی ماند.");
                }
            } catch (err) {
                rollbackBuildingIndex();
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warning(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? "".concat(err.message, " (ایندکس قبلی بدون قطعی فعال باقی ماند.)") : "بازبرداری‌سازی انجام نشد؛ ایندکس قبلی بدون قطعی فعال باقی ماند.");
            } finally{
                setIsReembedding(false);
            }
        }
    }["useWorkspaceStore.useCallback[buildAndActivateEmbeddingIndex]"], [
        airGapped,
        globalLibrary.documents,
        ragConfig,
        workspaces
    ]);
    const activateExistingEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[activateExistingEmbeddingIndex]": (indexId)=>{
            setRagConfig({
                "useWorkspaceStore.useCallback[activateExistingEmbeddingIndex]": (prev)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["promoteIndexAtomically"])(prev, indexId)
            }["useWorkspaceStore.useCallback[activateExistingEmbeddingIndex]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ایندکس برداری انتخاب‌شده فعال شد.");
        }
    }["useWorkspaceStore.useCallback[activateExistingEmbeddingIndex]"], []);
    const reindexDocumentAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[reindexDocumentAction]": async (docId)=>{
            const target = activeWorkspace.documents.find({
                "useWorkspaceStore.useCallback[reindexDocumentAction].target": (d)=>d.id === docId
            }["useWorkspaceStore.useCallback[reindexDocumentAction].target"]);
            if (!target) return;
            setReindexingDocId(docId);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postReindexDocument"])({
                    document: target,
                    ragConfig,
                    airGapped
                });
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[reindexDocumentAction]": (ws)=>({
                            ...ws,
                            documents: ws.documents.map({
                                "useWorkspaceStore.useCallback[reindexDocumentAction]": (d)=>d.id === docId ? {
                                        ...d,
                                        ...res.document,
                                        id: docId,
                                        folderId: d.folderId,
                                        folderPath: d.folderPath
                                    } : d
                            }["useWorkspaceStore.useCallback[reindexDocumentAction]"])
                        })
                }["useWorkspaceStore.useCallback[reindexDocumentAction]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند با ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.sectionCount), " بخش والد و ").concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.document.chunks.length), " قطعه بازنمایه‌سازی شد."));
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "بازنمایه‌سازی ساختاریافته سند با خطا مواجه شد.");
            } finally{
                setReindexingDocId({
                    "useWorkspaceStore.useCallback[reindexDocumentAction]": (curr)=>curr === docId ? null : curr
                }["useWorkspaceStore.useCallback[reindexDocumentAction]"]);
            }
        }
    }["useWorkspaceStore.useCallback[reindexDocumentAction]"], [
        activeWorkspace.documents,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    const retryFailedSectionsAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[retryFailedSectionsAction]": async (docId, sectionIds)=>{
            const target = activeWorkspace.documents.find({
                "useWorkspaceStore.useCallback[retryFailedSectionsAction].target": (d)=>d.id === docId
            }["useWorkspaceStore.useCallback[retryFailedSectionsAction].target"]);
            if (!target) return;
            setReindexingDocId(docId);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postRetryFailedSections"])({
                    document: target,
                    sectionIds,
                    ragConfig,
                    airGapped
                });
                updateActiveWorkspace({
                    "useWorkspaceStore.useCallback[retryFailedSectionsAction]": (ws)=>({
                            ...ws,
                            documents: ws.documents.map({
                                "useWorkspaceStore.useCallback[retryFailedSectionsAction]": (d)=>d.id === docId ? {
                                        ...d,
                                        ...res.document,
                                        id: docId,
                                        folderId: d.folderId,
                                        folderPath: d.folderPath
                                    } : d
                            }["useWorkspaceStore.useCallback[retryFailedSectionsAction]"])
                        })
                }["useWorkspaceStore.useCallback[retryFailedSectionsAction]"]);
                if (res.failedSectionIds.length === 0) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("استخراج معنایی تمام بخش‌ها با موفقیت تکمیل شد (".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.llmSectionExtractedCount), " بخش LLM)."));
                } else {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.llmSectionExtractedCount), " بخش با LLM استخراج شد؛ ").concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.failedSectionIds.length), " بخش همچنان در حالت پشتیبان است."));
                }
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "استخراج مجدد بخش‌های ناموفق با خطا مواجه شد.");
            } finally{
                setReindexingDocId({
                    "useWorkspaceStore.useCallback[retryFailedSectionsAction]": (curr)=>curr === docId ? null : curr
                }["useWorkspaceStore.useCallback[retryFailedSectionsAction]"]);
            }
        }
    }["useWorkspaceStore.useCallback[retryFailedSectionsAction]"], [
        activeWorkspace.documents,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    const runPersianEvalAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[runPersianEvalAction]": async ()=>{
            setIsRunningEval(true);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postRunPersianEval"])({
                    ragConfig,
                    airGapped
                });
                setLastEvalReport(res.report);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("بنچمارک فارسی کامل شد · امتیاز کل: ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.report.overallScore), " از ۱۰۰"));
                return res.report;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "اجرای بنچمارک ارزیابی فارسی با خطا مواجه شد.");
                return null;
            } finally{
                setIsRunningEval(false);
            }
        }
    }["useWorkspaceStore.useCallback[runPersianEvalAction]"], [
        airGapped,
        ragConfig
    ]);
    return {
        darkMode,
        toggleTheme,
        workspaces,
        activeWorkspace,
        globalLibrary,
        selectedGlobalDocId,
        setSelectedGlobalDocId,
        effectiveThreadId,
        setActiveThreadId,
        selectedVaultDocId,
        setSelectedVaultDocId,
        resolvedScope,
        effectiveCorpus,
        systemStatus,
        // Async pending flags
        isSending,
        isGeneratingArtifact,
        isTransformingDoc,
        isRunningQuestionnaire,
        testingConnectionId,
        // Settings
        airGapped,
        toggleAirGapped,
        selectedModelsBySlot,
        selectModelForSlot,
        connections,
        addConnection,
        testConnection,
        toggleConnection,
        deleteConnection,
        egressHosts,
        toggleEgressHost,
        searxUrl,
        setSearxUrl,
        officeSupportEnabled,
        setOfficeSupportEnabled,
        plugins,
        togglePlugin,
        addCustomPlugin,
        jobPacks,
        importJobPack,
        reduceMotion,
        setReduceMotion,
        checkSystemUpdates,
        // Persian RAG Engine
        ragConfig,
        updateRagConfig,
        setRagProfile,
        lastEvalReport,
        isProbingEmbedding,
        isReembedding,
        reindexingDocId,
        isRunningEval,
        probeEmbeddingEndpointAction,
        buildAndActivateEmbeddingIndex,
        activateExistingEmbeddingIndex,
        reindexDocumentAction,
        retryFailedSectionsAction,
        runPersianEvalAction,
        // Workspace CRUD & Zero-Knowledge Security
        selectWorkspace,
        createWorkspace,
        renameActiveWorkspace,
        deleteWorkspace,
        rotateActiveWorkspaceEncryptionKey,
        wipeEncryptedLocalCache,
        // Scope & Global Workspace Policy
        toggleDocumentScope,
        toggleFolderScope,
        toggleAllScope,
        focusScopeOnDocument,
        toggleWorkspaceGlobalLibrary,
        toggleWorkspaceGlobalScopeAll,
        toggleWorkspaceGlobalFolderScope,
        toggleWorkspaceGlobalDocScope,
        toggleThreadGlobalLibrary,
        // Global Library Actions
        ...globalActions,
        // Research
        createThread,
        renameThread,
        deleteThread,
        sendMessage,
        stopGenerating,
        retryLastMessage,
        decideAgentStep,
        // Vault
        addNote,
        editNote,
        renameDocument,
        moveDocumentToFolder,
        retryOrCompleteDocument,
        importWebLinkViaApi,
        searchSearxViaApi,
        addFolder,
        updateFolder,
        toggleFolderUploadPolicy,
        deleteFolder,
        uploadFiles,
        runTransform,
        deleteDocument,
        // Studio
        generateArtifact,
        regenerateArtifact,
        renameArtifact,
        deleteArtifact,
        // Jobs & Redline
        decideClause,
        resetRedlines,
        runQuestionnaire,
        toggleConfirmRow,
        confirmAllSuggestions
    };
}
_s(useWorkspaceStore, "6qdzPmSsijV18+V0AoLLorf7g8o=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFirebaseAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlobalLibraryActions"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=components_workspace_use-workspace-store_ts_fe258d11._.js.map