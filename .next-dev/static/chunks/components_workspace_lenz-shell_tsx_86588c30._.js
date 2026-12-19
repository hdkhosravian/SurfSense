(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/workspace/lenz-shell.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LenzShell",
    ()=>LenzShell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/shared/lib/app-dynamic.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/motion/dist/es/react.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$MotionConfig$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/compass.js [app-client] (ecmascript) <export default as Compass>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock.js [app-client] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.js [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/menu.js [app-client] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/message-square-plus.js [app-client] (ecmascript) <export default as MessageSquarePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$screen$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/auth/auth-screen.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/dialog.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/input.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tooltip$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/tooltip.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/nav-config.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$navigation$2d$rail$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/navigation-rail.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$research$2d$desk$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/research-desk.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$use$2d$workspace$2d$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/use-workspace-store.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$vault$2d$dialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/vault-dialogs.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$contextual$2d$share$2d$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/access-control/contextual-share-dialog.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/access-control/use-access-control.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-client] (ecmascript)");
;
;
;
;
;
;
;
;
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
;
;
;
function ViewLoadingSkeleton() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        role: "status",
        "aria-label": "در حال بارگذاری بخش",
        className: "flex flex-col gap-4 lg:h-full animate-pulse",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-24 rounded-2xl border border-border bg-card/80"
            }, void 0, false, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid flex-1 grid-cols-1 lg:grid-cols-12 gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-8 min-h-[340px] rounded-2xl border border-border bg-card/70"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 61,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "hidden lg:block lg:col-span-4 rounded-2xl border border-border bg-card/70"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 62,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 60,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/lenz-shell.tsx",
        lineNumber: 54,
        columnNumber: 5
    }, this);
}
_c = ViewLoadingSkeleton;
const DocumentVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/document-vault.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.DocumentVault), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/document-vault.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c1 = DocumentVault;
const ArtifactAtelier = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/artifact-atelier.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.ArtifactAtelier), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/artifact-atelier.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c2 = ArtifactAtelier;
const RedlineStudio = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/redline-studio.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.RedlineStudio), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/redline-studio.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c3 = RedlineStudio;
const PrivacySettings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/privacy-settings.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.PrivacySettings), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/privacy-settings.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c4 = PrivacySettings;
const GlobalLibraryView = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/global-library/global-library-view.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.GlobalLibraryView), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/global-library/global-library-view.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c5 = GlobalLibraryView;
const AccessHubView = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/access-control/access-hub-view.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.AccessHubView), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/access-control/access-hub-view.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c6 = AccessHubView;
const SharedSessionView = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/access-control/shared-session-view.tsx [app-client] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.SharedSessionView), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/access-control/shared-session-view.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
_c7 = SharedSessionView;
function LenzShell() {
    var _access_activeSharedSession;
    _s();
    const store = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$use$2d$workspace$2d$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceStore"])();
    const { user, authReady, authBusy, logout } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"])();
    const access = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAccessControl"])({
        workspaces: store.workspaces,
        globalLibrary: store.globalLibrary,
        ragConfig: store.ragConfig,
        airGapped: store.airGapped
    });
    const [activeNav, setActiveNav] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("research");
    const [mobileMenuOpen, setMobileMenuOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [wsDialogMode, setWsDialogMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [wsNameInput, setWsNameInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [wsDescInput, setWsDescInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [newNoteSignal, setNewNoteSignal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [generateArtifactSignal, setGenerateArtifactSignal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [hasMounted, setHasMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LenzShell.useEffect": ()=>{
            setHasMounted(true);
        }
    }["LenzShell.useEffect"], []);
    // Lock page scroll and allow Escape dismissal while the mobile drawer is open
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LenzShell.useEffect": ()=>{
            if (!mobileMenuOpen) return;
            const prevOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            const onKeyDown = {
                "LenzShell.useEffect.onKeyDown": (e)=>{
                    if (e.key === "Escape") setMobileMenuOpen(false);
                }
            }["LenzShell.useEffect.onKeyDown"];
            window.addEventListener("keydown", onKeyDown);
            return ({
                "LenzShell.useEffect": ()=>{
                    document.body.style.overflow = prevOverflow;
                    window.removeEventListener("keydown", onKeyDown);
                }
            })["LenzShell.useEffect"];
        }
    }["LenzShell.useEffect"], [
        mobileMenuOpen
    ]);
    const handleOpenCreateWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleOpenCreateWorkspace]": ()=>{
            setWsNameInput("");
            setWsDescInput("");
            setWsDialogMode("create");
        }
    }["LenzShell.useCallback[handleOpenCreateWorkspace]"], []);
    const handleOpenRenameWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleOpenRenameWorkspace]": ()=>{
            setWsNameInput(store.activeWorkspace.name);
            setWsDescInput(store.activeWorkspace.description);
            setWsDialogMode("rename");
        }
    }["LenzShell.useCallback[handleOpenRenameWorkspace]"], [
        store.activeWorkspace.name,
        store.activeWorkspace.description
    ]);
    const handleSaveWorkspaceDialog = (e)=>{
        e.preventDefault();
        if (!wsNameInput.trim()) return;
        if (wsDialogMode === "create") {
            store.createWorkspace(wsNameInput, wsDescInput);
        } else if (wsDialogMode === "rename") {
            store.renameActiveWorkspace(wsNameInput, wsDescInput);
        }
        setWsDialogMode(null);
        setWsNameInput("");
        setWsDescInput("");
    };
    const handleInspectDocumentInVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleInspectDocumentInVault]": (docId)=>{
            store.setSelectedVaultDocId(docId);
            setActiveNav("vault");
        }
    }["LenzShell.useCallback[handleInspectDocumentInVault]"], [
        store
    ]);
    const handleInspectGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleInspectGlobalDocument]": (docId)=>{
            store.setSelectedGlobalDocId(docId);
            setActiveNav("global-library");
        }
    }["LenzShell.useCallback[handleInspectGlobalDocument]"], [
        store
    ]);
    const handleAskAboutDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleAskAboutDocument]": (doc)=>{
            store.focusScopeOnDocument(doc.id);
            setActiveNav("research");
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("دامنه پژوهش روی این سند متمرکز شد.");
        }
    }["LenzShell.useCallback[handleAskAboutDocument]"], [
        store
    ]);
    const handleImportMarkdownArchive = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleImportMarkdownArchive]": ()=>{
            const input = document.createElement("input");
            input.type = "file";
            input.accept = ".md,.markdown,.txt,.zip";
            input.multiple = true;
            input.onchange = ({
                "LenzShell.useCallback[handleImportMarkdownArchive]": async ()=>{
                    var _input_files;
                    const files = Array.from((_input_files = input.files) !== null && _input_files !== void 0 ? _input_files : []);
                    if (files.length === 0) return;
                    let importedCount = 0;
                    for (const file of files){
                        try {
                            if (file.name.toLowerCase().endsWith(".zip")) {
                                const JSZip = (await __turbopack_context__.A("[project]/node_modules/jszip/lib/index.js [app-client] (ecmascript, async loader)")).default;
                                const zip = await JSZip.loadAsync(await file.arrayBuffer());
                                const mdEntries = Object.values(zip.files).filter({
                                    "LenzShell.useCallback[handleImportMarkdownArchive].mdEntries": (entry)=>!entry.dir && /\.(md|markdown|txt)$/i.test(entry.name) && !entry.name.startsWith("__MACOSX/")
                                }["LenzShell.useCallback[handleImportMarkdownArchive].mdEntries"]);
                                for (const entry of mdEntries.slice(0, 30)){
                                    var _entry_name_split_pop;
                                    const text = (await entry.async("string")).trim();
                                    if (!text) continue;
                                    const baseName = ((_entry_name_split_pop = entry.name.split("/").pop()) === null || _entry_name_split_pop === void 0 ? void 0 : _entry_name_split_pop.replace(/\.(md|markdown|txt)$/i, "")) || entry.name;
                                    const res = store.addNote(baseName, text, null);
                                    if (res.ok) importedCount += 1;
                                }
                            } else {
                                const text = (await file.text()).trim();
                                if (!text) continue;
                                const baseName = file.name.replace(/\.(md|markdown|txt)$/i, "") || file.name;
                                const res = store.addNote(baseName, text, null);
                                if (res.ok) importedCount += 1;
                            }
                        } catch (e) {
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("خواندن فایل «".concat(file.name, "» ناموفق بود."));
                        }
                    }
                    if (importedCount > 0) {
                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(importedCount), " سند Markdown با موفقیت وارد کتابخانه شد."));
                    } else {
                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warning("هیچ فایل متنی یا Markdown معتبری در انتخاب شما یافت نشد.");
                    }
                }
            })["LenzShell.useCallback[handleImportMarkdownArchive]"];
            input.click();
        }
    }["LenzShell.useCallback[handleImportMarkdownArchive]"], [
        store
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LenzShell.useEffect": ()=>{
            if (access.pendingHashShare) {
                setActiveNav("access");
            }
        }
    }["LenzShell.useEffect"], [
        access.pendingHashShare
    ]);
    const handleSelectNav = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleSelectNav]": (nav)=>{
            if (access.activeSharedSession) {
                access.exitSharedSession();
            }
            setActiveNav(nav);
        }
    }["LenzShell.useCallback[handleSelectNav]"], [
        access
    ]);
    const isVaultEnabledForAccount = vault.status !== "uninitialized";
    const handleShareWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleShareWorkspace]": (ws)=>{
            access.setShareTarget({
                containerType: "workspace",
                containerId: ws.id,
                containerName: ws.name,
                resourceType: "workspace",
                resourceId: ws.id,
                resourceLabel: ws.name,
                isVaultEncrypted: isVaultEnabledForAccount
            });
        }
    }["LenzShell.useCallback[handleShareWorkspace]"], [
        access,
        isVaultEnabledForAccount
    ]);
    const handleShareFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleShareFolder]": (folder)=>{
            access.setShareTarget({
                containerType: "workspace",
                containerId: store.activeWorkspace.id,
                containerName: store.activeWorkspace.name,
                resourceType: "folder",
                resourceId: folder.id,
                resourceLabel: folder.name,
                isVaultEncrypted: isVaultEnabledForAccount
            });
        }
    }["LenzShell.useCallback[handleShareFolder]"], [
        access,
        store.activeWorkspace.id,
        store.activeWorkspace.name,
        isVaultEnabledForAccount
    ]);
    const handleShareDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleShareDocument]": (doc)=>{
            var _doc_folderId;
            access.setShareTarget({
                containerType: "workspace",
                containerId: store.activeWorkspace.id,
                containerName: store.activeWorkspace.name,
                resourceType: "document",
                resourceId: doc.id,
                resourceLabel: doc.title,
                folderId: (_doc_folderId = doc.folderId) !== null && _doc_folderId !== void 0 ? _doc_folderId : null,
                isVaultEncrypted: isVaultEnabledForAccount
            });
        }
    }["LenzShell.useCallback[handleShareDocument]"], [
        access,
        store.activeWorkspace.id,
        store.activeWorkspace.name,
        isVaultEnabledForAccount
    ]);
    const handleShareGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleShareGlobalLibrary]": ()=>{
            access.setShareTarget({
                containerType: "global_library",
                containerId: "main",
                containerName: store.globalLibrary.name,
                resourceType: "global_library",
                resourceId: "main",
                resourceLabel: store.globalLibrary.name,
                isVaultEncrypted: isVaultEnabledForAccount
            });
        }
    }["LenzShell.useCallback[handleShareGlobalLibrary]"], [
        access,
        store.globalLibrary.name,
        isVaultEnabledForAccount
    ]);
    const handleShareGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleShareGlobalFolder]": (folder)=>{
            access.setShareTarget({
                containerType: "global_library",
                containerId: "main",
                containerName: store.globalLibrary.name,
                resourceType: "global_folder",
                resourceId: folder.id,
                resourceLabel: folder.name,
                isVaultEncrypted: isVaultEnabledForAccount
            });
        }
    }["LenzShell.useCallback[handleShareGlobalFolder]"], [
        access,
        store.globalLibrary.name,
        isVaultEnabledForAccount
    ]);
    const handleShareGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleShareGlobalDocument]": (doc)=>{
            var _doc_folderId;
            access.setShareTarget({
                containerType: "global_library",
                containerId: "main",
                containerName: store.globalLibrary.name,
                resourceType: "global_document",
                resourceId: doc.id,
                resourceLabel: doc.title,
                folderId: (_doc_folderId = doc.folderId) !== null && _doc_folderId !== void 0 ? _doc_folderId : null,
                isVaultEncrypted: isVaultEnabledForAccount
            });
        }
    }["LenzShell.useCallback[handleShareGlobalDocument]"], [
        access,
        store.globalLibrary.name,
        isVaultEnabledForAccount
    ]);
    const handleRotatePromptedDek = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LenzShell.useCallback[handleRotatePromptedDek]": async (prompt)=>{
            if (prompt.containerType === "global_library") {
                const ok = await store.rotateGlobalLibraryEncryptionKey();
                if (ok) access.dismissDekRotationPrompt();
            } else {
                store.selectWorkspace(prompt.containerId);
                const ok = await store.rotateActiveWorkspaceEncryptionKey(prompt.containerId);
                if (ok) access.dismissDekRotationPrompt();
            }
        }
    }["LenzShell.useCallback[handleRotatePromptedDek]"], [
        access,
        store
    ]);
    var _NAV_ITEMS_find;
    const currentNavMeta = (_NAV_ITEMS_find = __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NAV_ITEMS"].find((n)=>n.id === activeNav)) !== null && _NAV_ITEMS_find !== void 0 ? _NAV_ITEMS_find : __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NAV_ITEMS"][0];
    const reducedMotionSetting = store.reduceMotion === "on" ? "always" : store.reduceMotion === "off" ? "never" : "user";
    const renderPrimaryHeaderAction = ()=>{
        if (activeNav === "research") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                type: "button",
                size: "sm",
                onClick: ()=>{
                    store.createThread();
                    setActiveNav("research");
                },
                className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__["MessageSquarePlus"], {
                        className: "h-4 w-4"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 409,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "پژوهش تازه"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 410,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 400,
                columnNumber: 9
            }, this);
        }
        if (activeNav === "vault") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                type: "button",
                size: "sm",
                className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
                onClick: ()=>setNewNoteSignal((n)=>n + 1),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                        className: "h-4 w-4"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 422,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "یادداشت جدید"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 423,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 416,
                columnNumber: 9
            }, this);
        }
        if (activeNav === "atelier") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                type: "button",
                size: "sm",
                className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
                onClick: ()=>setGenerateArtifactSignal((n)=>n + 1),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                        className: "h-4 w-4"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 435,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "تولید خروجی"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 436,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 429,
                columnNumber: 9
            }, this);
        }
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
            type: "button",
            size: "sm",
            className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
            onClick: ()=>setActiveNav("research"),
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"], {
                    className: "h-4 w-4"
                }, void 0, false, {
                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                    lineNumber: 447,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: "میز پژوهش"
                }, void 0, false, {
                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                    lineNumber: 448,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 441,
            columnNumber: 7
        }, this);
    };
    if (!authReady) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            dir: "rtl",
            className: "min-h-dvh bg-background text-foreground flex items-center justify-center p-6",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col items-center gap-3 text-sm text-muted-foreground",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"], {
                        className: "h-7 w-7 text-primary animate-spin"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 460,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "در حال بررسی نشست امن سامانه لنز…"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 461,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 459,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 455,
            columnNumber: 7
        }, this);
    }
    if (!user) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$auth$2f$auth$2d$screen$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AuthScreen"], {}, void 0, false, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 468,
            columnNumber: 12
        }, this);
    }
    var _access_activeSharedSession_grantId;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$MotionConfig$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MotionConfig"], {
        reducedMotion: hasMounted ? reducedMotionSetting : "never",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tooltip$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TooltipProvider"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex min-h-dvh lg:h-screen w-full lg:overflow-hidden bg-background text-foreground",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "hidden lg:block lg:w-[236px] xl:w-[264px] shrink-0 border-l border-border bg-card",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$navigation$2d$rail$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NavigationRail"], {
                            activeNav: activeNav,
                            onSelectNav: handleSelectNav,
                            workspaces: store.workspaces,
                            activeWorkspace: store.activeWorkspace,
                            onSelectWorkspace: store.selectWorkspace,
                            onShareWorkspace: handleShareWorkspace,
                            onOpenCreateWorkspace: handleOpenCreateWorkspace,
                            onOpenRenameWorkspace: handleOpenRenameWorkspace,
                            onDeleteWorkspace: store.deleteWorkspace,
                            darkMode: store.darkMode,
                            onToggleTheme: store.toggleTheme,
                            airGapped: store.airGapped,
                            globalDocCount: store.globalLibrary.documents.length,
                            pendingInviteCount: access.pendingIncomingCount
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 477,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 476,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                        children: mobileMenuOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            role: "dialog",
                            "aria-modal": "true",
                            "aria-label": "فهرست فضاهای کاری و ناوبری",
                            className: "fixed inset-0 z-50 flex lg:hidden",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].div, {
                                    initial: {
                                        x: "100%"
                                    },
                                    animate: {
                                        x: 0
                                    },
                                    exit: {
                                        x: "100%"
                                    },
                                    transition: {
                                        duration: 0.22,
                                        ease: [
                                            0.16,
                                            1,
                                            0.3,
                                            1
                                        ]
                                    },
                                    className: "relative z-10 w-[292px] max-w-[86vw] h-full bg-card border-l border-border shadow-2xl pb-safe",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$navigation$2d$rail$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NavigationRail"], {
                                        activeNav: activeNav,
                                        onSelectNav: handleSelectNav,
                                        workspaces: store.workspaces,
                                        activeWorkspace: store.activeWorkspace,
                                        onSelectWorkspace: store.selectWorkspace,
                                        onShareWorkspace: (ws)=>{
                                            setMobileMenuOpen(false);
                                            handleShareWorkspace(ws);
                                        },
                                        onOpenCreateWorkspace: handleOpenCreateWorkspace,
                                        onOpenRenameWorkspace: handleOpenRenameWorkspace,
                                        onDeleteWorkspace: store.deleteWorkspace,
                                        darkMode: store.darkMode,
                                        onToggleTheme: store.toggleTheme,
                                        airGapped: store.airGapped,
                                        globalDocCount: store.globalLibrary.documents.length,
                                        pendingInviteCount: access.pendingIncomingCount,
                                        onCloseMobileMenu: ()=>setMobileMenuOpen(false)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 511,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 504,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].button, {
                                    type: "button",
                                    initial: {
                                        opacity: 0
                                    },
                                    animate: {
                                        opacity: 1
                                    },
                                    exit: {
                                        opacity: 0
                                    },
                                    transition: {
                                        duration: 0.18
                                    },
                                    "aria-label": "بستن پس‌زمینه فهرست",
                                    onClick: ()=>setMobileMenuOpen(false),
                                    className: "flex-1 bg-black/45 backdrop-blur-[2px] cursor-pointer"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 532,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 498,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 496,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex min-w-0 flex-1 flex-col lg:overflow-hidden",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                                className: "sticky top-0 z-30 flex h-12 lg:h-14 shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-card/92 px-2.5 sm:px-6 backdrop-blur-md",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1.5 sm:gap-3 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon",
                                                onClick: ()=>setMobileMenuOpen(true),
                                                "aria-label": "باز کردن فهرست فضاهای کاری و تنظیمات ظاهری",
                                                className: "lg:hidden h-11 w-11 shrink-0 rounded-xl",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {
                                                    className: "h-5 w-5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 559,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 551,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-col sm:flex-row sm:items-center sm:gap-2 min-w-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-sm font-semibold text-foreground leading-tight whitespace-nowrap truncate",
                                                        children: currentNavMeta.label
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 563,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        className: "hidden sm:inline text-muted-foreground/60",
                                                        children: "/"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 566,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[11px] sm:text-xs text-muted-foreground leading-tight truncate max-w-[140px] sm:max-w-[240px]",
                                                        children: access.activeSharedSession ? "اشتراکی · ".concat(access.activeSharedSession.ownerName) : activeNav === "global-library" ? "سراسری در تمام فضاهای کاری" : activeNav === "access" ? "مدیریت کاربران، نقش‌ها و فایل‌های اشتراکی" : store.activeWorkspace.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 572,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 562,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 550,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "hidden md:flex items-center gap-2 text-xs text-muted-foreground persian-nums whitespace-nowrap shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                title: "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.workspaceReadyDocs.length), " سند فضای کاری + ").concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.globalReadyDocs.length), " سند مخزن سراسری"),
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.workspaceReadyDocs.length),
                                                    " سند فضای کاری",
                                                    store.resolvedScope.globalReadyDocs.length > 0 ? " + ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.globalReadyDocs.length), " سراسری") : ""
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 585,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 593,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: store.airGapped ? "حالت کاملاً آفلاین" : "اتصال کنترل‌شده"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 594,
                                                columnNumber: 17
                                            }, this),
                                            authReady && user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        children: "·"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 599,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                        type: "button",
                                                        variant: "ghost",
                                                        size: "sm",
                                                        disabled: authBusy,
                                                        onClick: ()=>{
                                                            void logout().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("از حساب کاربری خارج شدید.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                                        },
                                                        className: "h-7 px-2 text-xs text-muted-foreground hover:text-foreground",
                                                        title: user.email || user.displayName || "حساب کاربری",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 613,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "max-w-[120px] truncate",
                                                                children: user.displayName || user.email
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 614,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 600,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 584,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2 shrink-0",
                                        children: [
                                            vault.status === "unlocked" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "outline",
                                                size: "sm",
                                                onClick: ()=>{
                                                    vault.lockVault("manual");
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("گاوصندوق رمزنگاری قفل شد.");
                                                },
                                                "aria-label": "قفل گاوصندوق",
                                                className: "h-9 px-2.5 whitespace-nowrap shrink-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 635,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "hidden sm:inline",
                                                        children: "قفل گاوصندوق"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 636,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 624,
                                                columnNumber: 19
                                            }, this),
                                            renderPrimaryHeaderAction()
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 622,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                lineNumber: 549,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                                className: "flex-1 lg:min-h-0 lg:overflow-hidden px-2.5 pt-2.5 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] sm:p-5 sm:pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-5",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].div, {
                                    initial: hasMounted ? {
                                        opacity: 0,
                                        y: 4
                                    } : false,
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        duration: 0.16,
                                        ease: [
                                            0.16,
                                            1,
                                            0.3,
                                            1
                                        ]
                                    },
                                    className: "lg:h-full lg:min-h-0",
                                    children: access.activeSharedSession ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SharedSessionView, {
                                        session: access.activeSharedSession,
                                        ragConfig: store.ragConfig,
                                        airGapped: store.airGapped,
                                        isBusy: access.isBusy,
                                        onExit: access.exitSharedSession,
                                        onRefresh: access.refreshSharedSession,
                                        onUnlockWithPassphrase: access.unlockSharedSessionWithPassphrase,
                                        onAddNote: access.addNoteInSharedSession,
                                        onUploadFiles: access.uploadFilesInSharedSession,
                                        onEditNote: access.editNoteInSharedSession,
                                        onRenameDocument: access.renameDocumentInSharedSession,
                                        onMoveDocument: access.moveDocumentInSharedSession,
                                        onCreateFolder: access.createFolderInSharedSession,
                                        onDeleteDocument: access.deleteDocInSharedSession
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 653,
                                        columnNumber: 19
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            activeNav === "research" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$research$2d$desk$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ResearchDesk"], {
                                                threads: store.activeWorkspace.threads,
                                                activeThreadId: store.effectiveThreadId,
                                                onSelectThread: store.setActiveThreadId,
                                                onCreateThread: store.createThread,
                                                onRenameThread: store.renameThread,
                                                onDeleteThread: store.deleteThread,
                                                documents: store.activeWorkspace.documents,
                                                folders: store.activeWorkspace.folders,
                                                scope: store.activeWorkspace.scope,
                                                scopedReadyCount: store.resolvedScope.counts.ready,
                                                onToggleDocumentScope: store.toggleDocumentScope,
                                                onToggleFolderScope: store.toggleFolderScope,
                                                onToggleAllScope: store.toggleAllScope,
                                                onSendMessage: store.sendMessage,
                                                onStopGenerating: store.stopGenerating,
                                                onRetryLastMessage: store.retryLastMessage,
                                                onDecideAgentStep: store.decideAgentStep,
                                                isSending: store.isSending,
                                                onInspectDocumentInVault: handleInspectDocumentInVault,
                                                ragProfile: store.ragConfig.profile,
                                                onChangeRagProfile: store.setRagProfile,
                                                globalDocuments: store.globalLibrary.documents,
                                                globalFolders: store.globalLibrary.folders,
                                                globalLibraryPolicy: store.activeWorkspace.globalLibraryPolicy,
                                                globalEnabledInWorkspace: store.resolvedScope.globalEnabledInWorkspace,
                                                globalEnabledInThread: store.resolvedScope.globalEnabledInThread,
                                                globalReadyCount: store.resolvedScope.globalReadyDocs.length,
                                                excludedStagingCount: store.resolvedScope.excludedStagingCount,
                                                onToggleWorkspaceGlobalLibrary: store.toggleWorkspaceGlobalLibrary,
                                                onToggleWorkspaceGlobalScopeAll: store.toggleWorkspaceGlobalScopeAll,
                                                onToggleWorkspaceGlobalFolderScope: store.toggleWorkspaceGlobalFolderScope,
                                                onToggleWorkspaceGlobalDocScope: store.toggleWorkspaceGlobalDocScope,
                                                onToggleThreadGlobalLibrary: store.toggleThreadGlobalLibrary,
                                                onInspectGlobalDocument: handleInspectGlobalDocument,
                                                onOpenGlobalLibrary: ()=>setActiveNav("global-library")
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 674,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "vault" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(DocumentVault, {
                                                documents: store.activeWorkspace.documents,
                                                folders: store.activeWorkspace.folders,
                                                scope: store.activeWorkspace.scope,
                                                selectedDocId: store.selectedVaultDocId,
                                                onSelectDoc: store.setSelectedVaultDocId,
                                                onToggleDocumentScope: store.toggleDocumentScope,
                                                onAddNote: store.addNote,
                                                onEditNote: store.editNote,
                                                onRenameDocument: store.renameDocument,
                                                onMoveDocumentToFolder: store.moveDocumentToFolder,
                                                onRetryOrCompleteDocument: store.retryOrCompleteDocument,
                                                onImportWebLink: store.importWebLinkViaApi,
                                                onSearchSearx: store.searchSearxViaApi,
                                                onAddFolder: store.addFolder,
                                                onUpdateFolder: store.updateFolder,
                                                onToggleFolderUploadPolicy: store.toggleFolderUploadPolicy,
                                                onDeleteFolder: store.deleteFolder,
                                                onUploadFiles: store.uploadFiles,
                                                onRunTransform: store.runTransform,
                                                isTransforming: store.isTransformingDoc,
                                                onDeleteDocument: store.deleteDocument,
                                                onAskAboutDocument: handleAskAboutDocument,
                                                openNewNoteSignal: newNoteSignal,
                                                globalLibraryEnabled: store.resolvedScope.globalEnabledInWorkspace,
                                                globalReadyCount: store.resolvedScope.globalReadyDocs.length,
                                                globalFolders: store.globalLibrary.folders,
                                                onToggleWorkspaceGlobalLibrary: store.toggleWorkspaceGlobalLibrary,
                                                onOpenGlobalLibrary: ()=>setActiveNav("global-library"),
                                                onPromoteDocToGlobal: store.promoteWorkspaceDocToGlobal,
                                                onShareWorkspace: ()=>handleShareWorkspace(store.activeWorkspace),
                                                onShareFolder: handleShareFolder,
                                                onShareDocument: handleShareDocument,
                                                reindexingDocId: store.reindexingDocId,
                                                onReindexDocument: store.reindexDocumentAction,
                                                onRetryFailedSections: store.retryFailedSectionsAction
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 728,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "atelier" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ArtifactAtelier, {
                                                artifacts: store.activeWorkspace.artifacts,
                                                scopedReadyCount: store.resolvedScope.counts.ready,
                                                workspaceReadyCount: store.resolvedScope.workspaceReadyDocs.length,
                                                globalReadyCount: store.resolvedScope.globalReadyDocs.length,
                                                globalLibraryEnabled: store.resolvedScope.globalEnabledInWorkspace,
                                                onToggleWorkspaceGlobalLibrary: store.toggleWorkspaceGlobalLibrary,
                                                onGenerateArtifact: store.generateArtifact,
                                                onRegenerateArtifact: store.regenerateArtifact,
                                                isGenerating: store.isGeneratingArtifact,
                                                onRenameArtifact: store.renameArtifact,
                                                onDeleteArtifact: store.deleteArtifact,
                                                openGenerateSignal: generateArtifactSignal
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 774,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "redline" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(RedlineStudio, {
                                                clauses: store.activeWorkspace.redlines,
                                                onDecideClause: store.decideClause,
                                                onResetAll: store.resetRedlines,
                                                documents: store.resolvedScope.readyDocs,
                                                onAnalyzeRedline: store.analyzeRedline,
                                                isAnalyzingRedline: store.isAnalyzingRedline,
                                                questionnaireRows: store.activeWorkspace.questionnaireRows,
                                                onRunQuestionnaire: store.runQuestionnaire,
                                                isRunningQuestionnaire: store.isRunningQuestionnaire,
                                                onToggleConfirmRow: store.toggleConfirmRow,
                                                onConfirmAllSuggestions: store.confirmAllSuggestions,
                                                jobPacks: store.jobPacks,
                                                onImportJobPack: store.importJobPack,
                                                scopedReadyCount: store.resolvedScope.counts.ready,
                                                globalReadyCount: store.resolvedScope.globalReadyDocs.length,
                                                globalLibraryEnabled: store.resolvedScope.globalEnabledInWorkspace,
                                                onToggleWorkspaceGlobalLibrary: store.toggleWorkspaceGlobalLibrary
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 797,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "global-library" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(GlobalLibraryView, {
                                                globalLibrary: store.globalLibrary,
                                                workspaces: store.workspaces,
                                                activeWorkspaceId: store.activeWorkspace.id,
                                                selectedDocId: store.selectedGlobalDocId,
                                                vaultStatus: vault.status,
                                                pendingDuplicateUpload: store.pendingDuplicateUpload,
                                                onSelectDoc: store.setSelectedGlobalDocId,
                                                onAddGlobalFolder: store.addGlobalFolder,
                                                onUpdateGlobalFolder: store.updateGlobalFolder,
                                                onTrashGlobalFolder: store.trashGlobalFolder,
                                                onRestoreGlobalFolder: store.restoreGlobalFolder,
                                                onUploadGlobalFiles: store.uploadGlobalFiles,
                                                onResolveDuplicate: store.resolvePendingDuplicateUpload,
                                                onCancelDuplicate: store.cancelPendingDuplicateUpload,
                                                onAddGlobalNote: store.addGlobalNote,
                                                onImportGlobalWebLink: store.importGlobalWebLink,
                                                onRenameGlobalDocument: store.renameGlobalDocument,
                                                onMoveGlobalDocument: store.moveGlobalDocument,
                                                onBulkMoveGlobalDocuments: store.bulkMoveGlobalDocuments,
                                                onToggleGlobalDocumentLegalHold: store.toggleGlobalDocumentLegalHold,
                                                onTrashGlobalDocument: store.trashGlobalDocument,
                                                onBulkTrashGlobalDocuments: store.bulkTrashGlobalDocuments,
                                                onRestoreGlobalDocument: store.restoreGlobalDocument,
                                                onPurgeGlobalDocument: store.purgeGlobalDocument,
                                                onEmptyGlobalTrash: store.emptyGlobalTrash,
                                                onRotateGlobalDek: store.rotateGlobalLibraryEncryptionKey,
                                                onToggleWorkspaceGlobalLibrary: store.toggleWorkspaceGlobalLibrary,
                                                onShareGlobalLibrary: handleShareGlobalLibrary,
                                                onShareGlobalFolder: handleShareGlobalFolder,
                                                onShareGlobalDocument: handleShareGlobalDocument
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 823,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "access" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AccessHubView, {
                                                isCloudMode: access.isCloudMode,
                                                authBusy: authBusy,
                                                onSignIn: ()=>{},
                                                isBusy: access.isBusy,
                                                collaborators: access.collaboratorDirectory,
                                                issuedGrants: access.issuedGrants,
                                                shareLinks: access.shareLinks,
                                                incomingGrants: access.incomingGrants,
                                                auditEvents: vault.auditEvents,
                                                activeWorkspaceTarget: {
                                                    containerType: "workspace",
                                                    containerId: store.activeWorkspace.id,
                                                    containerName: store.activeWorkspace.name,
                                                    resourceType: "workspace",
                                                    resourceId: store.activeWorkspace.id,
                                                    resourceLabel: store.activeWorkspace.name,
                                                    isVaultEncrypted: isVaultEnabledForAccount
                                                },
                                                globalLibraryTarget: {
                                                    containerType: "global_library",
                                                    containerId: "main",
                                                    containerName: store.globalLibrary.name,
                                                    resourceType: "global_library",
                                                    resourceId: "main",
                                                    resourceLabel: store.globalLibrary.name,
                                                    isVaultEncrypted: isVaultEnabledForAccount
                                                },
                                                pendingDekRotationPrompt: access.pendingDekRotationPrompt,
                                                onDismissDekRotationPrompt: access.dismissDekRotationPrompt,
                                                onRotateContainerDek: handleRotatePromptedDek,
                                                pendingHashShare: access.pendingHashShare,
                                                onDismissPendingHashShare: access.dismissPendingHashShare,
                                                onOpenShareModal: access.setShareTarget,
                                                onUpdateGrantRole: access.updateGrantRole,
                                                onRevokeGrant: access.revokeGrant,
                                                onRevokeAllForCollaborator: access.revokeAllGrantsForCollaborator,
                                                onRevokeShareLink: access.revokeShareLink,
                                                onRespondIncomingGrant: access.respondToIncomingGrant,
                                                onOpenSharedGrant: access.openSharedGrant,
                                                onRedeemShareLinkInput: access.redeemShareLinkInput
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 862,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "privacy" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PrivacySettings, {
                                                airGapped: store.airGapped,
                                                onToggleAirGapped: store.toggleAirGapped,
                                                models: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_MODELS"],
                                                selectedModelsBySlot: store.selectedModelsBySlot,
                                                onSelectModelForSlot: store.selectModelForSlot,
                                                connections: store.connections,
                                                onAddConnection: store.addConnection,
                                                onTestConnection: store.testConnection,
                                                testingConnectionId: store.testingConnectionId,
                                                onToggleConnection: store.toggleConnection,
                                                onDeleteConnection: store.deleteConnection,
                                                egressHosts: store.egressHosts,
                                                serverCeilingHosts: store.serverCeilingHosts,
                                                onAddEgressHost: store.addEgressHost,
                                                onToggleEgressHost: store.toggleEgressHost,
                                                onDeleteEgressHost: store.deleteEgressHost,
                                                searxUrl: store.searxUrl,
                                                onChangeSearxUrl: store.setSearxUrl,
                                                officeSupportEnabled: store.officeSupportEnabled,
                                                onToggleOfficeSupport: store.setOfficeSupportEnabled,
                                                plugins: store.plugins,
                                                syncingMcpId: store.syncingMcpId,
                                                onTogglePlugin: store.togglePlugin,
                                                onAddCustomPlugin: store.addCustomPlugin,
                                                onDeletePlugin: store.deletePlugin,
                                                onSyncPluginTools: store.syncPluginTools,
                                                reduceMotion: store.reduceMotion,
                                                onChangeReduceMotion: store.setReduceMotion,
                                                documentCount: store.activeWorkspace.documents.length,
                                                totalDocumentBytes: store.workspaces.reduce((acc, ws)=>acc + ws.documents.reduce((docSum, d)=>docSum + (Number.isFinite(d.sizeBytes) ? d.sizeBytes : 0), 0), 0),
                                                workspaceCount: store.workspaces.length,
                                                systemStatus: store.systemStatus,
                                                onCheckUpdates: store.checkSystemUpdates,
                                                onImportMarkdownArchive: handleImportMarkdownArchive,
                                                ragConfig: store.ragConfig,
                                                onUpdateRagConfig: store.updateRagConfig,
                                                onProbeEmbedding: store.probeEmbeddingEndpointAction,
                                                onBuildAndActivateIndex: store.buildAndActivateEmbeddingIndex,
                                                onActivateExistingIndex: store.activateExistingEmbeddingIndex,
                                                onRunPersianEval: store.runPersianEvalAction,
                                                lastEvalReport: store.lastEvalReport,
                                                isProbingEmbedding: store.isProbingEmbedding,
                                                isReembedding: store.isReembedding,
                                                isRunningEval: store.isRunningEval,
                                                activeWorkspaceId: store.activeWorkspace.id,
                                                activeWorkspaceName: store.activeWorkspace.name,
                                                onRotateActiveWorkspaceDek: store.rotateActiveWorkspaceEncryptionKey,
                                                onRotateGlobalLibraryDek: store.rotateGlobalLibraryEncryptionKey,
                                                onWipeEncryptedLocalCache: store.wipeEncryptedLocalCache
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 909,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true)
                                }, "".concat(store.activeWorkspace.id, "-").concat(activeNav, "-").concat((_access_activeSharedSession_grantId = (_access_activeSharedSession = access.activeSharedSession) === null || _access_activeSharedSession === void 0 ? void 0 : _access_activeSharedSession.grantId) !== null && _access_activeSharedSession_grantId !== void 0 ? _access_activeSharedSession_grantId : "own"), false, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 645,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                lineNumber: 644,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 547,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        "aria-label": "ناوبری پایین صفحه",
                        className: "lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur-md pb-safe",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid h-14 grid-cols-5 px-1",
                            children: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MOBILE_BOTTOM_NAV_ITEMS"].map((item)=>{
                                const Icon = item.icon;
                                const active = activeNav === item.id;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    "aria-current": active ? "page" : undefined,
                                    onClick: ()=>{
                                        handleSelectNav(item.id);
                                        if ("TURBOPACK compile-time truthy", 1) {
                                            window.scrollTo({
                                                top: 0,
                                                behavior: "instant"
                                            });
                                        }
                                    },
                                    className: "relative flex flex-col items-center justify-center gap-1 min-h-12 rounded-xl transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ".concat(active ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"),
                                    children: [
                                        active && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            "aria-hidden": "true",
                                            className: "absolute top-0 h-0.5 w-7 rounded-full bg-primary"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1006,
                                            columnNumber: 23
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                            className: "h-5 w-5 shrink-0 transition-transform ".concat(active ? "scale-105" : "")
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1011,
                                            columnNumber: 21
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[10.5px] leading-none whitespace-nowrap",
                                            children: item.shortLabel
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1016,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, item.id, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 989,
                                    columnNumber: 19
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 984,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 980,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Dialog"], {
                        open: wsDialogMode !== null,
                        onOpenChange: (open)=>!open && setWsDialogMode(null),
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogContent"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogHeader"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                            children: wsDialogMode === "create" ? "ایجاد فضای کاری مستقل جدید" : "تغییر نام فضای کاری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1032,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                            children: "هر فضای کاری دارای کتابخانه اسناد، گفت‌وگوها، کارگاه تولید و وظایف جداگانه است."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1037,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 1031,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                    onSubmit: handleSaveWorkspaceDialog,
                                    className: "space-y-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "ws-name",
                                                    className: "text-xs font-medium text-foreground",
                                                    children: "نام فضای کاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1044,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "ws-name",
                                                    value: wsNameInput,
                                                    onChange: (e)=>setWsNameInput(e.target.value),
                                                    placeholder: "مثلاً: پرونده مناقصه زیرساخت ۱۴۰۶"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1050,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1043,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "ws-desc",
                                                    className: "text-xs font-medium text-foreground",
                                                    children: "توضیح کوتاه (اختیاری)"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1058,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "ws-desc",
                                                    value: wsDescInput,
                                                    onChange: (e)=>setWsDescInput(e.target.value),
                                                    placeholder: "توضیح مختصر درباره هدف این فضای کاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1064,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1057,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "button",
                                                    variant: "outline",
                                                    onClick: ()=>setWsDialogMode(null),
                                                    children: "انصراف"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1072,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "submit",
                                                    children: wsDialogMode === "create" ? "ایجاد فضای کاری" : "ذخیره تغییرات"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1079,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1071,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 1042,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 1030,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 1026,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$contextual$2d$share$2d$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ContextualShareDialog"], {
                        target: access.shareTarget,
                        onClose: ()=>access.setShareTarget(null),
                        ownerName: access.currentName,
                        ownerEmail: access.currentEmail,
                        vaultStatus: vault.status,
                        isBusy: access.isBusy,
                        accessEntries: access.shareTarget ? access.getResourceAccessEntries(access.shareTarget) : [],
                        resourceLinks: access.shareTarget ? access.shareLinks.filter((l)=>l.containerType === access.shareTarget.containerType && l.containerId === access.shareTarget.containerId && l.resourceType === access.shareTarget.resourceType && l.resourceId === access.shareTarget.resourceId) : [],
                        onUpsertUserAccess: access.upsertUserAccess,
                        onUpdateGrantRole: access.updateGrantRole,
                        onRevokeGrant: access.revokeGrant,
                        onCreateShareLink: access.createShareLink,
                        onRevokeShareLink: access.revokeShareLink
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 1090,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$vault$2d$dialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["VaultDialogs"], {
                        workspaceIds: store.workspaces.map((ws)=>ws.id)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 1121,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 474,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 473,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/workspace/lenz-shell.tsx",
        lineNumber: 472,
        columnNumber: 5
    }, this);
}
_s(LenzShell, "s1IrrxXb1OYr8loiiIb31sDVUuM=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$use$2d$workspace$2d$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAccessControl"]
    ];
});
_c8 = LenzShell;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7, _c8;
__turbopack_context__.k.register(_c, "ViewLoadingSkeleton");
__turbopack_context__.k.register(_c1, "DocumentVault");
__turbopack_context__.k.register(_c2, "ArtifactAtelier");
__turbopack_context__.k.register(_c3, "RedlineStudio");
__turbopack_context__.k.register(_c4, "PrivacySettings");
__turbopack_context__.k.register(_c5, "GlobalLibraryView");
__turbopack_context__.k.register(_c6, "AccessHubView");
__turbopack_context__.k.register(_c7, "SharedSessionView");
__turbopack_context__.k.register(_c8, "LenzShell");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=components_workspace_lenz-shell_tsx_86588c30._.js.map