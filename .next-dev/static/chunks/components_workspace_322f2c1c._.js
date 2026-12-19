(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/workspace/nav-config.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MOBILE_BOTTOM_NAV_ITEMS",
    ()=>MOBILE_BOTTOM_NAV_ITEMS,
    "NAV_ITEMS",
    ()=>NAV_ITEMS
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/compass.js [app-client] (ecmascript) <export default as Compass>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$diff$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileDiff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-diff.js [app-client] (ecmascript) <export default as FileDiff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$archive$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderArchive$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder-archive.js [app-client] (ecmascript) <export default as FolderArchive>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-client] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-client] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/users.js [app-client] (ecmascript) <export default as Users>");
;
const NAV_ITEMS = [
    {
        id: "research",
        label: "میز پژوهش",
        shortLabel: "پژوهش",
        caption: "پرسش مستند و لنز شواهد",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"],
        group: "workspace"
    },
    {
        id: "vault",
        label: "کتابخانه اسناد",
        shortLabel: "اسناد",
        caption: "فایل‌ها، پوشه‌ها و ابزار PDF",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$archive$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderArchive$3e$__["FolderArchive"],
        group: "workspace"
    },
    {
        id: "atelier",
        label: "کارگاه تولید",
        shortLabel: "کارگاه",
        caption: "پادکست، نقشه ذهنی و وب",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"],
        group: "workspace"
    },
    {
        id: "redline",
        label: "وظایف و ویرایش",
        shortLabel: "وظایف",
        caption: "اصلاح قرارداد و پرسش‌نامه",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$diff$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileDiff$3e$__["FileDiff"],
        group: "workspace"
    },
    {
        id: "global-library",
        label: "مخزن سراسری",
        shortLabel: "سراسری",
        caption: "فایل‌ها و پوشه‌های مشترک کل سیستم",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"],
        group: "system"
    },
    {
        id: "access",
        label: "کاربران و دسترسی‌ها",
        shortLabel: "دسترسی‌ها",
        caption: "اشتراک‌گذاری، نقش‌ها و فایل‌های اشتراکی",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"],
        group: "system"
    },
    {
        id: "privacy",
        label: "تنظیمات و امنیت",
        shortLabel: "تنظیمات",
        caption: "مدل‌ها، اتصال‌ها و MCP",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"],
        group: "system"
    }
];
const MOBILE_BOTTOM_NAV_ITEMS = NAV_ITEMS.filter(_c = (item)=>item.id !== "privacy" && item.id !== "access");
_c1 = MOBILE_BOTTOM_NAV_ITEMS;
var _c, _c1;
__turbopack_context__.k.register(_c, "MOBILE_BOTTOM_NAV_ITEMS$NAV_ITEMS.filter");
__turbopack_context__.k.register(_c1, "MOBILE_BOTTOM_NAV_ITEMS");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/navigation-rail.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "NavigationRail",
    ()=>NavigationRail
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$marked$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookMarked$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-marked.js [app-client] (ecmascript) <export default as BookMarked>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-down.js [app-client] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layers.js [app-client] (ecmascript) <export default as Layers>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/moon.js [app-client] (ecmascript) <export default as Moon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pencil$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Pencil$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pencil.js [app-client] (ecmascript) <export default as Pencil>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$share$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Share2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/share-2.js [app-client] (ecmascript) <export default as Share2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sun.js [app-client] (ecmascript) <export default as Sun>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/separator.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/nav-config.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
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
const NavigationRail = /*#__PURE__*/ _s(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].memo(_c = _s(function NavigationRail(param) {
    let { activeNav, onSelectNav, workspaces, activeWorkspace, globalDocCount = 0, pendingInviteCount = 0, onSelectWorkspace, onShareWorkspace, onOpenCreateWorkspace, onOpenRenameWorkspace, onDeleteWorkspace, darkMode, onToggleTheme, airGapped, onCloseMobileMenu } = param;
    _s();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const [wsSwitcherOpen, setWsSwitcherOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex h-full flex-col justify-between p-4 overflow-y-auto",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between px-1 pt-0.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs shrink-0",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$marked$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookMarked$3e$__["BookMarked"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 70,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 69,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col leading-tight",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-base font-extrabold tracking-tight text-foreground whitespace-nowrap",
                                                children: "لنز"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 73,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                dir: "ltr",
                                                className: "text-[10px] font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap",
                                                children: "Lenz Research"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 76,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 72,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 68,
                                columnNumber: 11
                            }, this),
                            onCloseMobileMenu && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onCloseMobileMenu,
                                "aria-label": "بستن فهرست ناوبری",
                                className: "lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                    lineNumber: 91,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 85,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 67,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-1.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setWsSwitcherOpen((v)=>!v),
                                "aria-expanded": wsSwitcherOpen,
                                className: "flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background/80 px-3 py-2.5 text-right transition-colors duration-150 hover:bg-secondary/70 hover:border-primary/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"], {
                                                className: "h-4 w-4 text-primary shrink-0"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 105,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "min-w-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs font-bold text-foreground truncate",
                                                        children: activeWorkspace.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 107,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-muted-foreground persian-nums",
                                                        children: [
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeWorkspace.documents.length),
                                                            " سند ·",
                                                            " ",
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(workspaces.length),
                                                            " فضای کاری"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 110,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 106,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 104,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                        className: "h-4 w-4 text-muted-foreground transition-transform duration-150 shrink-0 ".concat(wsSwitcherOpen ? "rotate-180" : "")
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 116,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 98,
                                columnNumber: 11
                            }, this),
                            wsSwitcherOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-xl border border-border bg-background p-2 space-y-1 shadow-sm",
                                children: [
                                    workspaces.map((ws)=>{
                                        const isCurrent = ws.id === activeWorkspace.id;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition-colors ".concat(isCurrent ? "bg-primary/10" : "hover:bg-secondary/70"),
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>{
                                                        onSelectWorkspace(ws.id);
                                                        setWsSwitcherOpen(false);
                                                        onCloseMobileMenu === null || onCloseMobileMenu === void 0 ? void 0 : onCloseMobileMenu();
                                                    },
                                                    className: "flex min-w-0 flex-1 items-center gap-2 text-right text-xs cursor-pointer",
                                                    children: [
                                                        isCurrent && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                            className: "h-3.5 w-3.5 text-primary shrink-0"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 144,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "truncate font-medium text-foreground",
                                                            children: ws.name
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 146,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 134,
                                                    columnNumber: 21
                                                }, this),
                                                onShareWorkspace && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>{
                                                        setWsSwitcherOpen(false);
                                                        onShareWorkspace(ws);
                                                    },
                                                    "aria-label": "اشتراک‌گذاری فضای کاری ".concat(ws.name),
                                                    title: "اشتراک‌گذاری و مدیریت دسترسی",
                                                    className: "p-1 text-muted-foreground hover:text-primary cursor-pointer rounded",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$share$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Share2$3e$__["Share2"], {
                                                        className: "h-3 w-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 161,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 151,
                                                    columnNumber: 23
                                                }, this),
                                                workspaces.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>onDeleteWorkspace(ws.id),
                                                    "aria-label": "حذف فضای کاری ".concat(ws.name),
                                                    className: "p-1 text-muted-foreground hover:text-destructive cursor-pointer rounded",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                        className: "h-3 w-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 165,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, ws.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 128,
                                            columnNumber: 19
                                        }, this);
                                    }),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Separator"], {
                                        className: "my-1"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 177,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "grid grid-cols-2 gap-1.5 pt-0.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                size: "sm",
                                                variant: "ghost",
                                                className: "h-8 text-xs justify-start px-2",
                                                onClick: ()=>{
                                                    setWsSwitcherOpen(false);
                                                    onOpenCreateWorkspace();
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 189,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "فضای جدید"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 190,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 179,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                size: "sm",
                                                variant: "ghost",
                                                className: "h-8 text-xs justify-start px-2",
                                                onClick: ()=>{
                                                    setWsSwitcherOpen(false);
                                                    onOpenRenameWorkspace();
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pencil$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Pencil$3e$__["Pencil"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 202,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "تغییر نام"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 203,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 192,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 178,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 124,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 97,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        "aria-label": "ناوبری اصلی فضای کاری",
                        className: "space-y-3",
                        children: [
                            "workspace",
                            "system"
                        ].map((groupKey)=>{
                            const items = __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NAV_ITEMS"].filter((i)=>i.group === groupKey);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-1",
                                children: [
                                    groupKey === "system" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Separator"], {
                                        className: "my-2.5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 216,
                                        columnNumber: 43
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "px-3 text-[10.5px] font-semibold text-muted-foreground",
                                        children: groupKey === "workspace" ? "فضای کاری فعال" : "سراسری و امنیت"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 217,
                                        columnNumber: 17
                                    }, this),
                                    items.map((item)=>{
                                        const Icon = item.icon;
                                        const active = activeNav === item.id;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            "aria-current": active ? "page" : undefined,
                                            onClick: ()=>{
                                                onSelectNav(item.id);
                                                onCloseMobileMenu === null || onCloseMobileMenu === void 0 ? void 0 : onCloseMobileMenu();
                                            },
                                            className: "group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-right transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ".concat(active ? "bg-primary/12 text-primary font-semibold" : "text-foreground/80 hover:bg-secondary/75 hover:text-foreground"),
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                    className: "h-4 w-4 shrink-0 transition-colors ".concat(active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 238,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "min-w-0 flex-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center justify-between gap-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "block text-sm leading-tight whitespace-nowrap truncate",
                                                                    children: item.label
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 247,
                                                                    columnNumber: 27
                                                                }, this),
                                                                item.id === "global-library" && globalDocCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[11px] font-normal text-muted-foreground persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(globalDocCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 251,
                                                                    columnNumber: 29
                                                                }, this),
                                                                item.id === "access" && pendingInviteCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    title: "دعوت‌نامه‌های در انتظار پاسخ",
                                                                    className: "text-[11px] font-semibold text-primary persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(pendingInviteCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 256,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 246,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "block text-[11px] font-normal text-muted-foreground mt-0.5 truncate",
                                                            children: item.caption
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 264,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 245,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, item.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 224,
                                            columnNumber: 21
                                        }, this);
                                    })
                                ]
                            }, groupKey, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 215,
                                columnNumber: 15
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 211,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 65,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-3 pt-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 279,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onToggleTheme,
                        "aria-label": darkMode ? "تغییر به حالت روز" : "تغییر به حالت شب لاجوردی",
                        className: "flex w-full items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary/70 cursor-pointer min-h-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "flex items-center gap-2 whitespace-nowrap",
                                children: [
                                    darkMode ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__["Sun"], {
                                        className: "h-4 w-4 text-saffron"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 291,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"], {
                                        className: "h-4 w-4 text-primary"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 293,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: darkMode ? "حالت روز آهارمهره" : "حالت شب لاجوردی"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 295,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 289,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[11px] text-muted-foreground",
                                children: "تغییر"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 297,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 281,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3 px-2 py-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-secondary",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    src: "/images/avatar-researcher.jpg",
                                    alt: "تصویر پژوهشگر",
                                    fill: true,
                                    sizes: "36px",
                                    referrerPolicy: "no-referrer",
                                    className: "object-cover"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                    lineNumber: 302,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 301,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs font-semibold text-foreground truncate",
                                        children: (user === null || user === void 0 ? void 0 : user.displayName) || "میز کار محرمانه"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 312,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-[11px] text-muted-foreground truncate",
                                        children: airGapped ? "حساب بومی · حالت آفلاین" : "حساب بومی · درگاه مجاز"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 315,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 311,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 300,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 278,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/navigation-rail.tsx",
        lineNumber: 64,
        columnNumber: 5
    }, this);
}, "Iei5Oys4oyCj8kxMYQWRJhhPUuk=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
})), "Iei5Oys4oyCj8kxMYQWRJhhPUuk=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c1 = NavigationRail;
var _c, _c1;
__turbopack_context__.k.register(_c, "NavigationRail$React.memo");
__turbopack_context__.k.register(_c1, "NavigationRail");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/filename-label.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "FilenameLabel",
    ()=>FilenameLabel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-client] (ecmascript)");
;
;
;
function FilenameLabel(param) {
    let { title, className, showExtension = true } = param;
    const { base, ext } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatFilenameParts"])(title);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])("inline-flex items-baseline gap-1.5 min-w-0 max-w-full", className),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "truncate",
                children: base
            }, void 0, false, {
                fileName: "[project]/components/workspace/filename-label.tsx",
                lineNumber: 23,
                columnNumber: 7
            }, this),
            showExtension && ext && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                dir: "ltr",
                className: "font-mono text-[10px] font-medium text-muted-foreground shrink-0 uppercase",
                children: [
                    ".",
                    ext
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/filename-label.tsx",
                lineNumber: 25,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/filename-label.tsx",
        lineNumber: 22,
        columnNumber: 5
    }, this);
}
_c = FilenameLabel;
var _c;
__turbopack_context__.k.register(_c, "FilenameLabel");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/format-icon.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "FormatIcon",
    ()=>FormatIcon
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$spreadsheet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileSpreadsheet$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-spreadsheet.js [app-client] (ecmascript) <export default as FileSpreadsheet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-text.js [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-client] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$headphones$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Headphones$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/headphones.js [app-client] (ecmascript) <export default as Headphones>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/image.js [app-client] (ecmascript) <export default as Image>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$presentation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Presentation$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/presentation.js [app-client] (ecmascript) <export default as Presentation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sticky$2d$note$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__StickyNote$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sticky-note.js [app-client] (ecmascript) <export default as StickyNote>");
"use client";
;
;
;
const FormatIcon = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].memo(_c = function FormatIcon(param) {
    let { format, className = "h-4 w-4 text-primary shrink-0" } = param;
    switch(format){
        case "xlsx":
        case "csv":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$spreadsheet$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileSpreadsheet$3e$__["FileSpreadsheet"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 27,
                columnNumber: 14
            }, this);
        case "pptx":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$presentation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Presentation$3e$__["Presentation"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 29,
                columnNumber: 14
            }, this);
        case "audio":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$headphones$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Headphones$3e$__["Headphones"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 31,
                columnNumber: 14
            }, this);
        case "image":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__["Image"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 33,
                columnNumber: 14
            }, this);
        case "web":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 35,
                columnNumber: 14
            }, this);
        case "note":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sticky$2d$note$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__StickyNote$3e$__["StickyNote"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 37,
                columnNumber: 14
            }, this);
        default:
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 39,
                columnNumber: 14
            }, this);
    }
});
_c1 = FormatIcon;
var _c, _c1;
__turbopack_context__.k.register(_c, "FormatIcon$React.memo");
__turbopack_context__.k.register(_c1, "FormatIcon");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/global-library/use-global-library-actions.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useGlobalLibraryActions",
    ()=>useGlobalLibraryActions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useGlobalLibraryActions(param) {
    let { globalLibrary, setGlobalLibrary, setSelectedGlobalDocId, activeWorkspace, airGapped, rotateGlobalLibraryDek } = param;
    _s();
    const [pendingDuplicateUpload, setPendingDuplicateUpload] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const syncGlobalPatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[syncGlobalPatch]": async (next)=>{
            setGlobalLibrary(next);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateGlobalLibrary(next);
                setGlobalLibrary(res.globalLibrary);
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ذخیره کتابخانه سراسری ناموفق بود.");
            }
        }
    }["useGlobalLibraryActions.useCallback[syncGlobalPatch]"], [
        setGlobalLibrary
    ]);
    const addGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[addGlobalFolder]": async (input)=>{
            const cleanName = input.name.trim();
            if (!cleanName) return {
                ok: false,
                error: "نام پوشه الزامی است."
            };
            try {
                var _input_policy;
                var _input_description, _input_allowUploads, _ref;
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "create",
                    isGlobal: true,
                    name: cleanName,
                    parentId: input.parentId,
                    description: (_input_description = input.description) !== null && _input_description !== void 0 ? _input_description : "",
                    policy: input.policy,
                    allowUploads: (_ref = (_input_allowUploads = input.allowUploads) !== null && _input_allowUploads !== void 0 ? _input_allowUploads : (_input_policy = input.policy) === null || _input_policy === void 0 ? void 0 : _input_policy.allowUploads) !== null && _ref !== void 0 ? _ref : true
                });
                if (res.folders) {
                    setGlobalLibrary({
                        "useGlobalLibraryActions.useCallback[addGlobalFolder]": (prev)=>({
                                ...prev,
                                folders: res.folders,
                                updatedAt: new Date().toISOString()
                            })
                    }["useGlobalLibraryActions.useCallback[addGlobalFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه سراسری «".concat(cleanName, "» ایجاد شد."));
                    return {
                        ok: true,
                        folder: res.folders.find({
                            "useGlobalLibraryActions.useCallback[addGlobalFolder]": (f)=>f.name === cleanName
                        }["useGlobalLibraryActions.useCallback[addGlobalFolder]"])
                    };
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ایجاد پوشه سراسری ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useGlobalLibraryActions.useCallback[addGlobalFolder]"], [
        setGlobalLibrary
    ]);
    const updateGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[updateGlobalFolder]": async (input)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "update",
                    isGlobal: true,
                    ...input
                });
                if (res.folders) {
                    setGlobalLibrary({
                        "useGlobalLibraryActions.useCallback[updateGlobalFolder]": (prev)=>({
                                ...prev,
                                folders: res.folders,
                                updatedAt: new Date().toISOString()
                            })
                    }["useGlobalLibraryActions.useCallback[updateGlobalFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه سراسری به‌روزرسانی شد.");
                    return {
                        ok: true,
                        folder: res.folders.find({
                            "useGlobalLibraryActions.useCallback[updateGlobalFolder]": (f)=>f.id === input.folderId
                        }["useGlobalLibraryActions.useCallback[updateGlobalFolder]"])
                    };
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ویرایش پوشه سراسری ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useGlobalLibraryActions.useCallback[updateGlobalFolder]"], [
        setGlobalLibrary
    ]);
    const trashGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[trashGlobalFolder]": function(folderId) {
            let mode = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "move_up";
            var _target_policy;
            const target = globalLibrary.folders.find({
                "useGlobalLibraryActions.useCallback[trashGlobalFolder].target": (f)=>f.id === folderId
            }["useGlobalLibraryActions.useCallback[trashGlobalFolder].target"]);
            if (!target) return {
                ok: false,
                error: "پوشه یافت نشد."
            };
            if ((_target_policy = target.policy) === null || _target_policy === void 0 ? void 0 : _target_policy.preventDelete) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("این پوشه تحت قفل حقوقی (Legal Hold) قرار دارد.");
                return {
                    ok: false,
                    error: "Legal Hold فعال است."
                };
            }
            const next = {
                ...globalLibrary,
                folders: globalLibrary.folders.filter({
                    "useGlobalLibraryActions.useCallback[trashGlobalFolder]": (f)=>f.id !== folderId
                }["useGlobalLibraryActions.useCallback[trashGlobalFolder]"]),
                trashedFolders: [
                    {
                        ...target,
                        deletedAt: new Date().toISOString(),
                        originalParentId: target.parentId
                    },
                    ...globalLibrary.trashedFolders
                ],
                documents: mode === "cascade" ? globalLibrary.documents.filter({
                    "useGlobalLibraryActions.useCallback[trashGlobalFolder]": (d)=>d.folderId !== folderId
                }["useGlobalLibraryActions.useCallback[trashGlobalFolder]"]) : globalLibrary.documents.map({
                    "useGlobalLibraryActions.useCallback[trashGlobalFolder]": (d)=>d.folderId === folderId ? {
                            ...d,
                            folderId: target.parentId
                        } : d
                }["useGlobalLibraryActions.useCallback[trashGlobalFolder]"]),
                updatedAt: new Date().toISOString()
            };
            void syncGlobalPatch(next);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("پوشه «".concat(target.name, "» به سطل بازیافت سراسری منتقل شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[trashGlobalFolder]"], [
        globalLibrary,
        syncGlobalPatch
    ]);
    const restoreGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[restoreGlobalFolder]": (folderId)=>{
            const target = globalLibrary.trashedFolders.find({
                "useGlobalLibraryActions.useCallback[restoreGlobalFolder].target": (f)=>f.id === folderId
            }["useGlobalLibraryActions.useCallback[restoreGlobalFolder].target"]);
            if (!target) return {
                ok: false,
                error: "پوشه در سطل بازیافت یافت نشد."
            };
            const restored = {
                ...target
            };
            delete restored.deletedAt;
            const next = {
                ...globalLibrary,
                trashedFolders: globalLibrary.trashedFolders.filter({
                    "useGlobalLibraryActions.useCallback[restoreGlobalFolder]": (f)=>f.id !== folderId
                }["useGlobalLibraryActions.useCallback[restoreGlobalFolder]"]),
                folders: [
                    ...globalLibrary.folders,
                    restored
                ],
                updatedAt: new Date().toISOString()
            };
            void syncGlobalPatch(next);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه «".concat(target.name, "» بازیابی شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[restoreGlobalFolder]"], [
        globalLibrary,
        syncGlobalPatch
    ]);
    const uploadGlobalFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[uploadGlobalFiles]": async function(files) {
            let folderId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : null;
            for (const file of Array.from(files)){
                try {
                    const fd = new FormData();
                    fd.append("file", file);
                    fd.append("isGlobal", "true");
                    if (folderId) fd.append("folderId", folderId);
                    const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadDocumentForm(fd);
                    if (res.document) {
                        setGlobalLibrary({
                            "useGlobalLibraryActions.useCallback[uploadGlobalFiles]": (prev)=>({
                                    ...prev,
                                    documents: [
                                        res.document,
                                        ...prev.documents
                                    ],
                                    updatedAt: new Date().toISOString()
                                })
                        }["useGlobalLibraryActions.useCallback[uploadGlobalFiles]"]);
                        setSelectedGlobalDocId(res.document.id);
                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(file.name, "» به کتابخانه سراسری اضافه شد."));
                    }
                } catch (err) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بارگذاری «".concat(file.name, "» ناموفق بود."));
                }
            }
        }
    }["useGlobalLibraryActions.useCallback[uploadGlobalFiles]"], [
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const resolvePendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[resolvePendingDuplicateUpload]": async (choice)=>{
            const pending = pendingDuplicateUpload;
            setPendingDuplicateUpload(null);
            if (!pending || choice === "skip") return;
            await uploadGlobalFiles([
                pending.file
            ], pending.targetFolderId);
        }
    }["useGlobalLibraryActions.useCallback[resolvePendingDuplicateUpload]"], [
        pendingDuplicateUpload,
        uploadGlobalFiles
    ]);
    const cancelPendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[cancelPendingDuplicateUpload]": ()=>setPendingDuplicateUpload(null)
    }["useGlobalLibraryActions.useCallback[cancelPendingDuplicateUpload]"], []);
    const addGlobalNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[addGlobalNote]": async (title, body, folderId)=>{
            const cleanTitle = title.trim() || "یادداشت سراسری";
            const cleanBody = body.trim();
            if (!cleanBody) return {
                ok: false,
                error: "متن یادداشت نمی‌تواند خالی باشد."
            };
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                    isGlobal: true,
                    folderId,
                    title: cleanTitle,
                    rawText: cleanBody,
                    format: "note"
                });
                if (res.document) {
                    setGlobalLibrary({
                        "useGlobalLibraryActions.useCallback[addGlobalNote]": (prev)=>({
                                ...prev,
                                documents: [
                                    res.document,
                                    ...prev.documents
                                ],
                                updatedAt: new Date().toISOString()
                            })
                    }["useGlobalLibraryActions.useCallback[addGlobalNote]"]);
                    setSelectedGlobalDocId(res.document.id);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("یادداشت در کتابخانه سراسری ذخیره شد.");
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ثبت یادداشت ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useGlobalLibraryActions.useCallback[addGlobalNote]"], [
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const importGlobalWebLink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[importGlobalWebLink]": async (url, title, folderId)=>{
            try {
                const fetched = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].fetchWebImport({
                    url,
                    airGapped
                });
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                    isGlobal: true,
                    folderId,
                    title: (title === null || title === void 0 ? void 0 : title.trim()) || fetched.title,
                    rawText: fetched.content,
                    format: "web",
                    sourceUrl: fetched.url
                });
                if (res.document) {
                    setGlobalLibrary({
                        "useGlobalLibraryActions.useCallback[importGlobalWebLink]": (prev)=>({
                                ...prev,
                                documents: [
                                    res.document,
                                    ...prev.documents
                                ],
                                updatedAt: new Date().toISOString()
                            })
                    }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("صفحه وب «".concat(fetched.title, "» در کتابخانه سراسری ذخیره شد."));
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"], [
        airGapped,
        setGlobalLibrary
    ]);
    const renameGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[renameGlobalDocument]": (docId, newTitle)=>{
            const clean = newTitle.trim();
            if (!clean) return {
                ok: false,
                error: "عنوان نامعتبر است."
            };
            const next = {
                ...globalLibrary,
                documents: globalLibrary.documents.map({
                    "useGlobalLibraryActions.useCallback[renameGlobalDocument]": (d)=>d.id === docId ? {
                            ...d,
                            title: clean
                        } : d
                }["useGlobalLibraryActions.useCallback[renameGlobalDocument]"]),
                updatedAt: new Date().toISOString()
            };
            void syncGlobalPatch(next);
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[renameGlobalDocument]"], [
        globalLibrary,
        syncGlobalPatch
    ]);
    const moveGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[moveGlobalDocument]": (docId, targetFolderId)=>{
            const next = {
                ...globalLibrary,
                documents: globalLibrary.documents.map({
                    "useGlobalLibraryActions.useCallback[moveGlobalDocument]": (d)=>d.id === docId ? {
                            ...d,
                            folderId: targetFolderId
                        } : d
                }["useGlobalLibraryActions.useCallback[moveGlobalDocument]"]),
                updatedAt: new Date().toISOString()
            };
            void syncGlobalPatch(next);
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[moveGlobalDocument]"], [
        globalLibrary,
        syncGlobalPatch
    ]);
    const bulkMoveGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[bulkMoveGlobalDocuments]": (docIds, targetFolderId)=>{
            const setIds = new Set(docIds);
            const next = {
                ...globalLibrary,
                documents: globalLibrary.documents.map({
                    "useGlobalLibraryActions.useCallback[bulkMoveGlobalDocuments]": (d)=>setIds.has(d.id) ? {
                            ...d,
                            folderId: targetFolderId
                        } : d
                }["useGlobalLibraryActions.useCallback[bulkMoveGlobalDocuments]"]),
                updatedAt: new Date().toISOString()
            };
            void syncGlobalPatch(next);
            return {
                moved: docIds.length,
                failed: 0
            };
        }
    }["useGlobalLibraryActions.useCallback[bulkMoveGlobalDocuments]"], [
        globalLibrary,
        syncGlobalPatch
    ]);
    const toggleGlobalDocumentLegalHold = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]": async (docId)=>{
            const next = {
                ...globalLibrary,
                documents: globalLibrary.documents.map({
                    "useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]": (d)=>d.id === docId ? {
                            ...d,
                            preventDelete: !d.preventDelete
                        } : d
                }["useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]"]),
                updatedAt: new Date().toISOString()
            };
            await syncGlobalPatch(next);
            return true;
        }
    }["useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]"], [
        globalLibrary,
        syncGlobalPatch
    ]);
    const trashGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[trashGlobalDocument]": (docId)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].trashGlobalDoc(docId).then({
                "useGlobalLibraryActions.useCallback[trashGlobalDocument]": (res)=>{
                    setGlobalLibrary(res.globalLibrary);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند به سطل بازیافت سراسری منتقل شد.");
                }
            }["useGlobalLibraryActions.useCallback[trashGlobalDocument]"]).catch({
                "useGlobalLibraryActions.useCallback[trashGlobalDocument]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "انتقال به سطل بازیافت ناموفق بود.")
            }["useGlobalLibraryActions.useCallback[trashGlobalDocument]"]);
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[trashGlobalDocument]"], [
        setGlobalLibrary
    ]);
    const bulkTrashGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]": (docIds)=>{
            for (const id of docIds){
                void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].trashGlobalDoc(id).then({
                    "useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]": (res)=>setGlobalLibrary(res.globalLibrary)
                }["useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]"]).catch({
                    "useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]": ()=>{}
                }["useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]"]);
            }
            return {
                trashed: docIds.length,
                blocked: 0
            };
        }
    }["useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]"], [
        setGlobalLibrary
    ]);
    const restoreGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[restoreGlobalDocument]": (docId)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].restoreGlobalDoc(docId).then({
                "useGlobalLibraryActions.useCallback[restoreGlobalDocument]": (res)=>{
                    setGlobalLibrary(res.globalLibrary);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند از سطل بازیافت بازیابی شد.");
                }
            }["useGlobalLibraryActions.useCallback[restoreGlobalDocument]"]).catch({
                "useGlobalLibraryActions.useCallback[restoreGlobalDocument]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازیابی سند ناموفق بود.")
            }["useGlobalLibraryActions.useCallback[restoreGlobalDocument]"]);
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[restoreGlobalDocument]"], [
        setGlobalLibrary
    ]);
    const purgeGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[purgeGlobalDocument]": async (docId)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].purgeGlobalDoc(docId);
                setGlobalLibrary(res.globalLibrary);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند به‌صورت دائمی پاک‌سازی شد.");
                return true;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "پاک‌سازی دائمی ناموفق بود.");
                return false;
            }
        }
    }["useGlobalLibraryActions.useCallback[purgeGlobalDocument]"], [
        setGlobalLibrary
    ]);
    const emptyGlobalTrash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[emptyGlobalTrash]": async ()=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].emptyGlobalTrash();
                setGlobalLibrary(res.globalLibrary);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سطل بازیافت کتابخانه سراسری تخلیه شد.");
                return true;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تخلیه سطل بازیافت ناموفق بود.");
                return false;
            }
        }
    }["useGlobalLibraryActions.useCallback[emptyGlobalTrash]"], [
        setGlobalLibrary
    ]);
    const promoteWorkspaceDocToGlobal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": async function(docId) {
            let targetFolderId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : null;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].promoteDocToGlobal(activeWorkspace.id, docId, targetFolderId);
                setGlobalLibrary(res.globalLibrary);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(res.document.title, "» به کتابخانه سراسری ارتقا یافت."));
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ارتقا به کتابخانه سراسری ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"], [
        activeWorkspace.id,
        setGlobalLibrary
    ]);
    const rotateGlobalLibraryEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[rotateGlobalLibraryEncryptionKey]": async ()=>{
            const res = await rotateGlobalLibraryDek();
            if (res) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("کلید رمزنگاری کتابخانه سراسری چرخش یافت.");
                return true;
            }
            return false;
        }
    }["useGlobalLibraryActions.useCallback[rotateGlobalLibraryEncryptionKey]"], [
        rotateGlobalLibraryDek
    ]);
    return {
        pendingDuplicateUpload,
        addGlobalFolder,
        updateGlobalFolder,
        trashGlobalFolder,
        restoreGlobalFolder,
        uploadGlobalFiles,
        resolvePendingDuplicateUpload,
        cancelPendingDuplicateUpload,
        addGlobalNote,
        importGlobalWebLink,
        renameGlobalDocument,
        moveGlobalDocument,
        bulkMoveGlobalDocuments,
        toggleGlobalDocumentLegalHold,
        trashGlobalDocument,
        bulkTrashGlobalDocuments,
        restoreGlobalDocument,
        purgeGlobalDocument,
        emptyGlobalTrash,
        promoteWorkspaceDocToGlobal,
        rotateGlobalLibraryEncryptionKey
    };
}
_s(useGlobalLibraryActions, "Ismt8JvftLTZGa29289dErI7j/U=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-documents-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useDocumentsSlice",
    ()=>useDocumentsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useDocumentsSlice(param) {
    let { activeWorkspace, airGapped, updateActiveWorkspaceLocal, setSelectedVaultDocId } = param;
    _s();
    const [isTransformingDoc, setIsTransformingDoc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [reindexingDocId, setReindexingDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jobProgressByDocId, setJobProgressByDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const addNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[addNote]": (title, bodyText, folderId)=>{
            const cleanTitle = title.trim() || "یادداشت جدید";
            const cleanBody = bodyText.trim();
            if (!cleanBody) {
                return {
                    ok: false,
                    error: "متن یادداشت نمی‌تواند خالی باشد."
                };
            }
            const tempId = "doc_tmp_".concat(Date.now().toString(36));
            const now = new Date().toISOString();
            const optimistic = {
                id: tempId,
                title: cleanTitle,
                format: "note",
                folderId,
                status: "indexing",
                progressPercent: 25,
                sizeBytes: new TextEncoder().encode(cleanBody).length,
                updatedAt: now,
                summary: cleanBody.slice(0, 200),
                chunks: [
                    {
                        id: "".concat(tempId, "_c1"),
                        section: "متن یادداشت",
                        pageLabel: "صفحه ۱",
                        text: cleanBody
                    }
                ]
            };
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[addNote]": (ws)=>({
                        ...ws,
                        documents: [
                            optimistic,
                            ...ws.documents
                        ]
                    })
            }["useDocumentsSlice.useCallback[addNote]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                workspaceId: activeWorkspace.id,
                folderId,
                title: cleanTitle,
                rawText: cleanBody,
                format: "note"
            }).then({
                "useDocumentsSlice.useCallback[addNote]": (res)=>{
                    if (res.document) {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[addNote]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[addNote]": (d)=>d.id === tempId ? res.document : d
                                    }["useDocumentsSlice.useCallback[addNote]"])
                                })
                        }["useDocumentsSlice.useCallback[addNote]"]);
                        setSelectedVaultDocId(res.document.id);
                    }
                }
            }["useDocumentsSlice.useCallback[addNote]"]).catch({
                "useDocumentsSlice.useCallback[addNote]": (err)=>{
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[addNote]": (ws)=>({
                                ...ws,
                                documents: ws.documents.filter({
                                    "useDocumentsSlice.useCallback[addNote]": (d)=>d.id !== tempId
                                }["useDocumentsSlice.useCallback[addNote]"])
                            })
                    }["useDocumentsSlice.useCallback[addNote]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ذخیره یادداشت ناموفق بود.");
                }
            }["useDocumentsSlice.useCallback[addNote]"]);
            return {
                ok: true
            };
        }
    }["useDocumentsSlice.useCallback[addNote]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        setSelectedVaultDocId
    ]);
    const editNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[editNote]": (docId, title, bodyText)=>{
            const cleanTitle = title.trim();
            const cleanBody = bodyText.trim();
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[editNote]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[editNote]": (d)=>d.id === docId ? {
                                    ...d,
                                    title: cleanTitle || d.title,
                                    summary: cleanBody.slice(0, 200),
                                    updatedAt: new Date().toISOString(),
                                    chunks: [
                                        {
                                            id: "".concat(docId, "_c1"),
                                            section: "متن یادداشت",
                                            pageLabel: "صفحه ۱",
                                            text: cleanBody
                                        }
                                    ]
                                } : d
                        }["useDocumentsSlice.useCallback[editNote]"])
                    })
            }["useDocumentsSlice.useCallback[editNote]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
                title: cleanTitle,
                rawText: cleanBody
            }).catch({
                "useDocumentsSlice.useCallback[editNote]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ویرایش سند ناموفق بود.")
            }["useDocumentsSlice.useCallback[editNote]"]);
        }
    }["useDocumentsSlice.useCallback[editNote]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const renameDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[renameDocument]": (docId, newTitle)=>{
            const trimmed = newTitle.trim();
            if (!trimmed) return {
                ok: false,
                error: "عنوان سند نمی‌تواند خالی باشد."
            };
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[renameDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[renameDocument]": (d)=>d.id === docId ? {
                                    ...d,
                                    title: trimmed
                                } : d
                        }["useDocumentsSlice.useCallback[renameDocument]"])
                    })
            }["useDocumentsSlice.useCallback[renameDocument]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
                title: trimmed
            }).catch({
                "useDocumentsSlice.useCallback[renameDocument]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("تغییر نام سند ناموفق بود.")
            }["useDocumentsSlice.useCallback[renameDocument]"]);
            return {
                ok: true
            };
        }
    }["useDocumentsSlice.useCallback[renameDocument]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const moveDocumentToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[moveDocumentToFolder]": (docId, targetFolderId)=>{
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[moveDocumentToFolder]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[moveDocumentToFolder]": (d)=>d.id === docId ? {
                                    ...d,
                                    folderId: targetFolderId
                                } : d
                        }["useDocumentsSlice.useCallback[moveDocumentToFolder]"])
                    })
            }["useDocumentsSlice.useCallback[moveDocumentToFolder]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
                folderId: targetFolderId
            }).catch({
                "useDocumentsSlice.useCallback[moveDocumentToFolder]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("انتقال سند به پوشه ناموفق بود.")
            }["useDocumentsSlice.useCallback[moveDocumentToFolder]"]);
            return {
                ok: true
            };
        }
    }["useDocumentsSlice.useCallback[moveDocumentToFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const deleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[deleteDocument]": (docId)=>{
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[deleteDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.filter({
                            "useDocumentsSlice.useCallback[deleteDocument]": (d)=>d.id !== docId
                        }["useDocumentsSlice.useCallback[deleteDocument]"])
                    })
            }["useDocumentsSlice.useCallback[deleteDocument]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].trashDocument(activeWorkspace.id, docId).then({
                "useDocumentsSlice.useCallback[deleteDocument]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند به سطل بازیافت منتقل شد.")
            }["useDocumentsSlice.useCallback[deleteDocument]"]).catch({
                "useDocumentsSlice.useCallback[deleteDocument]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("حذف سند ناموفق بود.")
            }["useDocumentsSlice.useCallback[deleteDocument]"]);
        }
    }["useDocumentsSlice.useCallback[deleteDocument]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[uploadFiles]": async function(files) {
            let folderId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : null;
            const list = Array.from(files);
            for (const file of list){
                const tempId = "doc_up_".concat(Date.now().toString(36), "_").concat(Math.random().toString(36).slice(2, 6));
                const placeholder = {
                    id: tempId,
                    title: file.name,
                    format: "pdf",
                    folderId,
                    status: "indexing",
                    progressPercent: 15,
                    sizeBytes: file.size,
                    updatedAt: new Date().toISOString(),
                    summary: "در حال پردازش و نمایه‌سازی سند روی سرور...",
                    chunks: []
                };
                updateActiveWorkspaceLocal({
                    "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                            ...ws,
                            documents: [
                                placeholder,
                                ...ws.documents
                            ]
                        })
                }["useDocumentsSlice.useCallback[uploadFiles]"]);
                try {
                    const fd = new FormData();
                    fd.append("file", file);
                    fd.append("workspaceId", activeWorkspace.id);
                    if (folderId) fd.append("folderId", folderId);
                    const uploaded = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadDocumentForm(fd);
                    const realDocId = uploaded.documentId || tempId;
                    if (uploaded.document) {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === tempId ? {
                                                ...uploaded.document,
                                                status: "indexing",
                                                progressPercent: 30
                                            } : d
                                    }["useDocumentsSlice.useCallback[uploadFiles]"])
                                })
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    }
                    if (uploaded.jobId) {
                        await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].streamIngestionJob(uploaded.jobId, {
                            "useDocumentsSlice.useCallback[uploadFiles]": (ev)=>{
                                if (ev.event === "progress") {
                                    const progress = Number(ev.data.progress || 50);
                                    const label = String(ev.data.label || "در حال نمایه‌سازی...");
                                    setJobProgressByDocId({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (prev)=>({
                                                ...prev,
                                                [realDocId]: {
                                                    stage: String(ev.data.stage || ""),
                                                    label,
                                                    progress
                                                }
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                    updateActiveWorkspaceLocal({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                                ...ws,
                                                documents: ws.documents.map({
                                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId ? {
                                                            ...d,
                                                            progressPercent: progress,
                                                            status: progress >= 100 ? "ready" : "indexing"
                                                        } : d
                                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                } else if (ev.event === "done") {
                                    updateActiveWorkspaceLocal({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                                ...ws,
                                                documents: ws.documents.map({
                                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId ? {
                                                            ...d,
                                                            status: "ready",
                                                            progressPercent: 100
                                                        } : d
                                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                    setJobProgressByDocId({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (prev)=>{
                                            const copy = {
                                                ...prev
                                            };
                                            delete copy[realDocId];
                                            return copy;
                                        }
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                }
                            }
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    } else {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId ? {
                                                ...d,
                                                status: "ready",
                                                progressPercent: 100
                                            } : d
                                    }["useDocumentsSlice.useCallback[uploadFiles]"])
                                })
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    }
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(file.name, "» با موفقیت پردازش و نمایه شد."));
                } catch (err) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === tempId ? {
                                            ...d,
                                            status: "failed",
                                            errorReason: err instanceof Error ? err.message : "خطا در بارگذاری سند"
                                        } : d
                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                            })
                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بارگذاری «".concat(file.name, "» ناموفق بود."));
                }
            }
        }
    }["useDocumentsSlice.useCallback[uploadFiles]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const importWebLinkViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[importWebLinkViaApi]": async function(url, customTitle) {
            let folderId = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : null;
            try {
                const fetched = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].fetchWebImport({
                    url,
                    airGapped
                });
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                    workspaceId: activeWorkspace.id,
                    folderId: folderId !== null && folderId !== void 0 ? folderId : null,
                    title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || fetched.title,
                    rawText: fetched.content,
                    format: "web",
                    sourceUrl: fetched.url
                });
                if (res.document) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[importWebLinkViaApi]": (ws)=>({
                                ...ws,
                                documents: [
                                    res.document,
                                    ...ws.documents
                                ]
                            })
                    }["useDocumentsSlice.useCallback[importWebLinkViaApi]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("صفحه وب «".concat(fetched.title, "» به کتابخانه افزوده شد."));
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[importWebLinkViaApi]"], [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const searchSearxViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[searchSearxViaApi]": async (query)=>{
            void query;
            return {
                results: [],
                sourceNode: "local-searx"
            };
        }
    }["useDocumentsSlice.useCallback[searchSearxViaApi]"], []);
    const addFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[addFolder]": async (input)=>{
            const cleanName = input.name.trim();
            if (!cleanName) return {
                ok: false,
                error: "نام پوشه الزامی است."
            };
            try {
                var _input_parentId, _input_description, _input_allowUploads;
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "create",
                    workspaceId: activeWorkspace.id,
                    name: cleanName,
                    parentId: (_input_parentId = input.parentId) !== null && _input_parentId !== void 0 ? _input_parentId : null,
                    description: (_input_description = input.description) !== null && _input_description !== void 0 ? _input_description : "",
                    allowUploads: (_input_allowUploads = input.allowUploads) !== null && _input_allowUploads !== void 0 ? _input_allowUploads : true
                });
                if (res.folders) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[addFolder]": (ws)=>({
                                ...ws,
                                folders: res.folders
                            })
                    }["useDocumentsSlice.useCallback[addFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه «".concat(cleanName, "» ایجاد شد."));
                    const created = res.folders.find({
                        "useDocumentsSlice.useCallback[addFolder].created": (f)=>f.name === cleanName
                    }["useDocumentsSlice.useCallback[addFolder].created"]);
                    return {
                        ok: true,
                        folder: created
                    };
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ایجاد پوشه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[addFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const updateFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[updateFolder]": async (input)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "update",
                    workspaceId: activeWorkspace.id,
                    ...input
                });
                if (res.folders) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[updateFolder]": (ws)=>({
                                ...ws,
                                folders: res.folders
                            })
                    }["useDocumentsSlice.useCallback[updateFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("تغییرات پوشه ذخیره شد.");
                    const updated = res.folders.find({
                        "useDocumentsSlice.useCallback[updateFolder].updated": (f)=>f.id === input.folderId
                    }["useDocumentsSlice.useCallback[updateFolder].updated"]);
                    return {
                        ok: true,
                        folder: updated
                    };
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ویرایش پوشه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[updateFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const toggleFolderUploadPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[toggleFolderUploadPolicy]": async (folderId)=>{
            const folder = activeWorkspace.folders.find({
                "useDocumentsSlice.useCallback[toggleFolderUploadPolicy].folder": (f)=>f.id === folderId
            }["useDocumentsSlice.useCallback[toggleFolderUploadPolicy].folder"]);
            if (!folder) return {
                ok: false,
                error: "پوشه یافت نشد."
            };
            return updateFolder({
                folderId,
                allowUploads: folder.allowUploads === false
            });
        }
    }["useDocumentsSlice.useCallback[toggleFolderUploadPolicy]"], [
        activeWorkspace.folders,
        updateFolder
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[deleteFolder]": async function(folderId) {
            let mode = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "move_up";
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "delete",
                    workspaceId: activeWorkspace.id,
                    folderId,
                    deleteMode: mode
                });
                if (res.folders) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[deleteFolder]": (ws)=>({
                                ...ws,
                                folders: res.folders
                            })
                    }["useDocumentsSlice.useCallback[deleteFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("پوشه حذف شد.");
                }
                return {
                    ok: true,
                    removedFolderIds: [
                        folderId
                    ],
                    removedDocumentIds: []
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "حذف پوشه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[deleteFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const runTransform = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[runTransform]": async (operation, documentIds, customTitle)=>{
            void customTitle;
            setIsTransformingDoc(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].runTransform({
                    workspaceId: activeWorkspace.id,
                    operation,
                    documentIds
                });
                updateActiveWorkspaceLocal({
                    "useDocumentsSlice.useCallback[runTransform]": (ws)=>({
                            ...ws,
                            documents: [
                                res.document,
                                ...ws.documents
                            ]
                        })
                }["useDocumentsSlice.useCallback[runTransform]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("عملیات تبدیل «".concat(operation, "» انجام شد."));
                return true;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "عملیات تبدیل سند ناموفق بود.");
                return false;
            } finally{
                setIsTransformingDoc(false);
            }
        }
    }["useDocumentsSlice.useCallback[runTransform]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const retryOrCompleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (docId)=>{
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (d)=>d.id === docId ? {
                                    ...d,
                                    status: "ready",
                                    progressPercent: 100
                                } : d
                        }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"])
                    })
            }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("وضعیت سند به‌روزرسانی شد.");
        }
    }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"], [
        updateActiveWorkspaceLocal
    ]);
    const reindexDocumentAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[reindexDocumentAction]": async (docId)=>{
            setReindexingDocId(docId);
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getDocumentDetail(activeWorkspace.id, docId);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("بازنمایه‌سازی سند تکمیل شد.");
            } catch (e) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("بازنمایه‌سازی سند ناموفق بود.");
            } finally{
                setReindexingDocId(null);
            }
        }
    }["useDocumentsSlice.useCallback[reindexDocumentAction]"], [
        activeWorkspace.id
    ]);
    return {
        addNote,
        editNote,
        renameDocument,
        moveDocumentToFolder,
        deleteDocument,
        uploadFiles,
        importWebLinkViaApi,
        searchSearxViaApi,
        addFolder,
        updateFolder,
        toggleFolderUploadPolicy,
        deleteFolder,
        runTransform,
        isTransformingDoc,
        retryOrCompleteDocument,
        reindexingDocId,
        reindexDocumentAction,
        retryFailedSectionsAction: reindexDocumentAction,
        jobProgressByDocId
    };
}
_s(useDocumentsSlice, "QutVjgn4S1epaU1mmW40pX2gd7k=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-research-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useResearchSlice",
    ()=>useResearchSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useResearchSlice(param) {
    let { activeWorkspace, effectiveThreadId, setActiveThreadId, airGapped, ragConfig, globalEnabledInThread, updateActiveWorkspaceLocal } = param;
    _s();
    const [isSending, setIsSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [streamingStageLabel, setStreamingStageLabel] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const abortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const createThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[createThread]": ()=>{
            const newId = "thr_".concat(Date.now().toString(36));
            const now = new Date().toISOString();
            const thread = {
                id: newId,
                title: "پژوهش جدید",
                updatedAt: now,
                mode: "grounded",
                messages: []
            };
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[createThread]": (ws)=>({
                        ...ws,
                        threads: [
                            thread,
                            ...ws.threads
                        ]
                    })
            }["useResearchSlice.useCallback[createThread]"]);
            setActiveThreadId(newId);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                id: newId,
                workspaceId: activeWorkspace.id,
                title: thread.title,
                messages: []
            });
        }
    }["useResearchSlice.useCallback[createThread]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        setActiveThreadId
    ]);
    const renameThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[renameThread]": (threadId, newTitle)=>{
            const clean = newTitle.trim();
            if (!clean) return;
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[renameThread]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[renameThread]": (t)=>t.id === threadId ? {
                                    ...t,
                                    title: clean
                                } : t
                        }["useResearchSlice.useCallback[renameThread]"])
                    })
            }["useResearchSlice.useCallback[renameThread]"]);
            const target = activeWorkspace.threads.find({
                "useResearchSlice.useCallback[renameThread].target": (t)=>t.id === threadId
            }["useResearchSlice.useCallback[renameThread].target"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                id: threadId,
                workspaceId: activeWorkspace.id,
                title: clean,
                messages: (target === null || target === void 0 ? void 0 : target.messages) || []
            });
        }
    }["useResearchSlice.useCallback[renameThread]"], [
        activeWorkspace.id,
        activeWorkspace.threads,
        updateActiveWorkspaceLocal
    ]);
    const deleteThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[deleteThread]": (threadId)=>{
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[deleteThread]": (ws)=>{
                    const remaining = ws.threads.filter({
                        "useResearchSlice.useCallback[deleteThread].remaining": (t)=>t.id !== threadId
                    }["useResearchSlice.useCallback[deleteThread].remaining"]);
                    if (remaining.length === 0) {
                        remaining.push({
                            id: "thr_".concat(Date.now().toString(36)),
                            title: "پژوهش جدید",
                            updatedAt: new Date().toISOString(),
                            mode: "grounded",
                            messages: []
                        });
                    }
                    return {
                        ...ws,
                        threads: remaining
                    };
                }
            }["useResearchSlice.useCallback[deleteThread]"]);
        }
    }["useResearchSlice.useCallback[deleteThread]"], [
        updateActiveWorkspaceLocal
    ]);
    const toggleThreadGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": (threadId, includeGlobal)=>{
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": (t)=>t.id === threadId ? {
                                    ...t,
                                    includeGlobalLibrary: includeGlobal
                                } : t
                        }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"])
                    })
            }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"]);
        }
    }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"], [
        updateActiveWorkspaceLocal
    ]);
    const stopGenerating = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[stopGenerating]": ()=>{
            var _abortRef_current;
            (_abortRef_current = abortRef.current) === null || _abortRef_current === void 0 ? void 0 : _abortRef_current.abort();
            abortRef.current = null;
            setIsSending(false);
            setStreamingStageLabel(null);
        }
    }["useResearchSlice.useCallback[stopGenerating]"], []);
    const sendMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[sendMessage]": async (query, options)=>{
            var _abortRef_current;
            const clean = query.trim();
            if (!clean) return;
            (_abortRef_current = abortRef.current) === null || _abortRef_current === void 0 ? void 0 : _abortRef_current.abort();
            const controller = new AbortController();
            abortRef.current = controller;
            const now = new Date().toISOString();
            const userMsgId = "msg_u_".concat(Date.now().toString(36));
            const assistantMsgId = "msg_a_".concat(Date.now().toString(36));
            const userMessage = {
                id: userMsgId,
                role: "user",
                content: clean,
                createdAt: now,
                mode: (options === null || options === void 0 ? void 0 : options.mode) || "grounded",
                thinkingEnabled: options === null || options === void 0 ? void 0 : options.thinkingEnabled,
                attachedImageName: options === null || options === void 0 ? void 0 : options.attachedImageName,
                mentionedDocIds: options === null || options === void 0 ? void 0 : options.mentionedDocIds,
                mentionedDocTitles: options === null || options === void 0 ? void 0 : options.mentionedDocTitles,
                mentionedFolderIds: options === null || options === void 0 ? void 0 : options.mentionedFolderIds,
                mentionedFolderPaths: options === null || options === void 0 ? void 0 : options.mentionedFolderPaths
            };
            const streamingPlaceholder = {
                id: assistantMsgId,
                role: "assistant",
                content: "",
                createdAt: now,
                mode: (options === null || options === void 0 ? void 0 : options.mode) || "grounded",
                engineLabel: "در حال پردازش مستند..."
            };
            const targetThreadId = effectiveThreadId;
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                    ...t,
                                    title: t.messages.length === 0 ? clean.slice(0, 48) : t.title,
                                    updatedAt: now,
                                    messages: [
                                        ...t.messages,
                                        userMessage,
                                        streamingPlaceholder
                                    ]
                                } : t
                        }["useResearchSlice.useCallback[sendMessage]"])
                    })
            }["useResearchSlice.useCallback[sendMessage]"]);
            setIsSending(true);
            setStreamingStageLabel("تحلیل پرسش و دامنه امنیتی");
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].streamResearch({
                    workspaceId: activeWorkspace.id,
                    threadId: targetThreadId,
                    query: clean,
                    mode: (options === null || options === void 0 ? void 0 : options.mode) || "grounded",
                    mentionedDocIds: (options === null || options === void 0 ? void 0 : options.mentionedDocIds) || [],
                    mentionedFolderIds: (options === null || options === void 0 ? void 0 : options.mentionedFolderIds) || [],
                    includeGlobalLibrary: globalEnabledInThread,
                    ragConfig,
                    airGapped
                }, {
                    "useResearchSlice.useCallback[sendMessage]": (ev)=>{
                        if (ev.event === "stage") {
                            const label = String(ev.data.label || ev.data.stage || "");
                            setStreamingStageLabel(label);
                            updateActiveWorkspaceLocal({
                                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                        ...ws,
                                        threads: ws.threads.map({
                                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                                    ...t,
                                                    messages: t.messages.map({
                                                        "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                                ...m,
                                                                thinkingSummary: label
                                                            } : m
                                                    }["useResearchSlice.useCallback[sendMessage]"])
                                                } : t
                                        }["useResearchSlice.useCallback[sendMessage]"])
                                    })
                            }["useResearchSlice.useCallback[sendMessage]"]);
                        } else if (ev.event === "token") {
                            const text = String(ev.data.text || "");
                            updateActiveWorkspaceLocal({
                                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                        ...ws,
                                        threads: ws.threads.map({
                                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                                    ...t,
                                                    messages: t.messages.map({
                                                        "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                                ...m,
                                                                content: text
                                                            } : m
                                                    }["useResearchSlice.useCallback[sendMessage]"])
                                                } : t
                                        }["useResearchSlice.useCallback[sendMessage]"])
                                    })
                            }["useResearchSlice.useCallback[sendMessage]"]);
                        } else if (ev.event === "result") {
                            updateActiveWorkspaceLocal({
                                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                        ...ws,
                                        threads: ws.threads.map({
                                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                                    ...t,
                                                    messages: t.messages.map({
                                                        "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                                ...m,
                                                                content: String(ev.data.content || m.content),
                                                                citations: ev.data.citations || [],
                                                                agentSteps: ev.data.agentSteps || [],
                                                                engineLabel: String(ev.data.engineLabel || "Lenz V2 Hybrid RAG"),
                                                                abstained: Boolean(ev.data.abstained),
                                                                abstentionReason: ev.data.abstentionReason ? String(ev.data.abstentionReason) : undefined,
                                                                numericAudit: ev.data.numericAudit,
                                                                ragProfile: ragConfig.profile
                                                            } : m
                                                    }["useResearchSlice.useCallback[sendMessage]"])
                                                } : t
                                        }["useResearchSlice.useCallback[sendMessage]"])
                                    })
                            }["useResearchSlice.useCallback[sendMessage]"]);
                        } else if (ev.event === "error") {
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(String(ev.data.error || "خطا در اجرای جریان پژوهش."));
                        }
                    }
                }["useResearchSlice.useCallback[sendMessage]"], controller.signal);
            } catch (err) {
                if (err.name !== "AbortError") {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ارسال پرسش پژوهشی ناموفق بود.");
                    updateActiveWorkspaceLocal({
                        "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                ...ws,
                                threads: ws.threads.map({
                                    "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                            ...t,
                                            messages: t.messages.map({
                                                "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                        ...m,
                                                        content: m.content || "دریافت پاسخ از هسته پژوهش ناموفق بود. لطفاً مجدداً تلاش کنید."
                                                    } : m
                                            }["useResearchSlice.useCallback[sendMessage]"])
                                        } : t
                                }["useResearchSlice.useCallback[sendMessage]"])
                            })
                    }["useResearchSlice.useCallback[sendMessage]"]);
                }
            } finally{
                setIsSending(false);
                setStreamingStageLabel(null);
                abortRef.current = null;
            }
        }
    }["useResearchSlice.useCallback[sendMessage]"], [
        activeWorkspace.id,
        effectiveThreadId,
        globalEnabledInThread,
        ragConfig,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const retryLastMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[retryLastMessage]": async ()=>{
            const thread = activeWorkspace.threads.find({
                "useResearchSlice.useCallback[retryLastMessage].thread": (t)=>t.id === effectiveThreadId
            }["useResearchSlice.useCallback[retryLastMessage].thread"]);
            if (!thread) return;
            const lastUser = [
                ...thread.messages
            ].reverse().find({
                "useResearchSlice.useCallback[retryLastMessage].lastUser": (m)=>m.role === "user"
            }["useResearchSlice.useCallback[retryLastMessage].lastUser"]);
            if (lastUser) {
                await sendMessage(lastUser.content, {
                    mode: lastUser.mode
                });
            }
        }
    }["useResearchSlice.useCallback[retryLastMessage]"], [
        activeWorkspace.threads,
        effectiveThreadId,
        sendMessage
    ]);
    const decideAgentStep = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[decideAgentStep]": (messageId, stepId, decision)=>{
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[decideAgentStep]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[decideAgentStep]": (t)=>({
                                    ...t,
                                    messages: t.messages.map({
                                        "useResearchSlice.useCallback[decideAgentStep]": (m)=>{
                                            var _m_agentSteps;
                                            return m.id === messageId ? {
                                                ...m,
                                                agentSteps: (_m_agentSteps = m.agentSteps) === null || _m_agentSteps === void 0 ? void 0 : _m_agentSteps.map({
                                                    "useResearchSlice.useCallback[decideAgentStep]": (s)=>s.id === stepId ? {
                                                            ...s,
                                                            status: decision
                                                        } : s
                                                }["useResearchSlice.useCallback[decideAgentStep]"])
                                            } : m;
                                        }
                                    }["useResearchSlice.useCallback[decideAgentStep]"])
                                })
                        }["useResearchSlice.useCallback[decideAgentStep]"])
                    })
            }["useResearchSlice.useCallback[decideAgentStep]"]);
        }
    }["useResearchSlice.useCallback[decideAgentStep]"], [
        updateActiveWorkspaceLocal
    ]);
    return {
        isSending,
        streamingStageLabel,
        createThread,
        renameThread,
        deleteThread,
        toggleThreadGlobalLibrary,
        sendMessage,
        stopGenerating,
        retryLastMessage,
        decideAgentStep
    };
}
_s(useResearchSlice, "4ri1l3gFqWR3wQMpk15vAQGGaWU=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-settings-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useSettingsSlice",
    ()=>useSettingsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function useSettingsSlice(userUid) {
    _s();
    const [airGapped, setAirGapped] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [selectedModelsBySlot, setSelectedModelsBySlot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        ...__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SELECTED_MODELS"]
    });
    const [searxUrl, setSearxUrlState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("http://127.0.0.1:8080");
    const [officeSupportEnabled, setOfficeSupportState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [reduceMotion, setReduceMotionState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("system");
    const [ragConfig, setRagConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "useSettingsSlice.useState": ()=>JSON.parse(JSON.stringify(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"]))
    }["useSettingsSlice.useState"]);
    const [egressHosts, setEgressHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EGRESS_HOSTS"]);
    const [serverCeilingHosts, setServerCeilingHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [connections, setConnections] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_CONNECTIONS"]);
    const [testingConnectionId, setTestingConnectionId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jobPacks, setJobPacks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_JOB_PACKS"].map({
        "useSettingsSlice.useState": (p)=>({
                ...p,
                enabled: true
            })
    }["useSettingsSlice.useState"]));
    const [mcpServers, setMcpServers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PLUGINS"].map({
        "useSettingsSlice.useState": (p)=>({
                ...p,
                url: p.url || "http://127.0.0.1:8787/mcp",
                status: p.verified ? "connected" : "untested",
                discoveredTools: [],
                lastSyncedAt: null,
                lastError: null
            })
    }["useSettingsSlice.useState"]));
    const [syncingMcpId, setSyncingMcpId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [systemStatus, setSystemStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [lastEvalReport, setLastEvalReport] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isProbingEmbedding, setIsProbingEmbedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isReembedding, setIsReembedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningEval, setIsRunningEval] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSettingsSlice.useEffect": ()=>{
            if (!userUid) return;
            let cancelled = false;
            const hydrate = {
                "useSettingsSlice.useEffect.hydrate": async ()=>{
                    try {
                        const [settingsRes, packsRes, mcpRes, connRes, sysRes] = await Promise.all([
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getSettings(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listJobPacks(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listMcpServers(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listConnections(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getSystemStatus()
                        ]);
                        if (cancelled) return;
                        setAirGapped(settingsRes.settings.airGapped);
                        setSelectedModelsBySlot(settingsRes.settings.selectedModelsBySlot);
                        setSearxUrlState(settingsRes.settings.searxUrl);
                        setOfficeSupportState(settingsRes.settings.officeSupportEnabled);
                        setReduceMotionState(settingsRes.settings.reduceMotion);
                        if (settingsRes.settings.ragConfig) setRagConfig(settingsRes.settings.ragConfig);
                        setEgressHosts(settingsRes.egressHosts || []);
                        setServerCeilingHosts(settingsRes.serverCeilingHosts || []);
                        setJobPacks(packsRes.jobPacks || []);
                        setMcpServers(mcpRes.servers || []);
                        setConnections(connRes.connections || []);
                        setSystemStatus(sysRes);
                    } catch (e) {
                    // Keep defaults on transient network error.
                    }
                }
            }["useSettingsSlice.useEffect.hydrate"];
            void hydrate();
            return ({
                "useSettingsSlice.useEffect": ()=>{
                    cancelled = true;
                }
            })["useSettingsSlice.useEffect"];
        }
    }["useSettingsSlice.useEffect"], [
        userUid
    ]);
    const toggleAirGapped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleAirGapped]": (enabled)=>{
            setAirGapped(enabled);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                airGapped: enabled
            }).catch({
                "useSettingsSlice.useCallback[toggleAirGapped]": ()=>{
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("ذخیره وضعیت حالت ایزوله ناموفق بود.");
                }
            }["useSettingsSlice.useCallback[toggleAirGapped]"]);
        }
    }["useSettingsSlice.useCallback[toggleAirGapped]"], []);
    const selectModelForSlot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[selectModelForSlot]": (slot, modelId)=>{
            setSelectedModelsBySlot({
                "useSettingsSlice.useCallback[selectModelForSlot]": (prev)=>{
                    const next = {
                        ...prev,
                        [slot]: modelId
                    };
                    void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                        selectedModelsBySlot: next
                    }).catch({
                        "useSettingsSlice.useCallback[selectModelForSlot]": ()=>{
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("ذخیره انتخاب مدل ناموفق بود.");
                        }
                    }["useSettingsSlice.useCallback[selectModelForSlot]"]);
                    return next;
                }
            }["useSettingsSlice.useCallback[selectModelForSlot]"]);
        }
    }["useSettingsSlice.useCallback[selectModelForSlot]"], []);
    const setSearxUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setSearxUrl]": (url)=>{
            setSearxUrlState(url);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                searxUrl: url
            }).catch({
                "useSettingsSlice.useCallback[setSearxUrl]": ()=>{}
            }["useSettingsSlice.useCallback[setSearxUrl]"]);
        }
    }["useSettingsSlice.useCallback[setSearxUrl]"], []);
    const setOfficeSupportEnabled = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setOfficeSupportEnabled]": (enabled)=>{
            setOfficeSupportState(enabled);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                officeSupportEnabled: enabled
            }).catch({
                "useSettingsSlice.useCallback[setOfficeSupportEnabled]": ()=>{}
            }["useSettingsSlice.useCallback[setOfficeSupportEnabled]"]);
        }
    }["useSettingsSlice.useCallback[setOfficeSupportEnabled]"], []);
    const setReduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setReduceMotion]": (mode)=>{
            setReduceMotionState(mode);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                reduceMotion: mode
            }).catch({
                "useSettingsSlice.useCallback[setReduceMotion]": ()=>{}
            }["useSettingsSlice.useCallback[setReduceMotion]"]);
        }
    }["useSettingsSlice.useCallback[setReduceMotion]"], []);
    const updateRagConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[updateRagConfig]": (updater)=>{
            setRagConfig({
                "useSettingsSlice.useCallback[updateRagConfig]": (prev)=>{
                    const next = updater(prev);
                    void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                        ragConfig: next
                    }).catch({
                        "useSettingsSlice.useCallback[updateRagConfig]": ()=>{}
                    }["useSettingsSlice.useCallback[updateRagConfig]"]);
                    return next;
                }
            }["useSettingsSlice.useCallback[updateRagConfig]"]);
        }
    }["useSettingsSlice.useCallback[updateRagConfig]"], []);
    const setRagProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setRagProfile]": (profile)=>{
            updateRagConfig({
                "useSettingsSlice.useCallback[setRagProfile]": (prev)=>({
                        ...prev,
                        profile
                    })
            }["useSettingsSlice.useCallback[setRagProfile]"]);
        }
    }["useSettingsSlice.useCallback[setRagProfile]"], [
        updateRagConfig
    ]);
    // Egress Allowlist CRUD
    const addEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[addEgressHost]": async (host, purpose)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].addEgressHost({
                    host,
                    purpose,
                    allowed: true
                });
                setEgressHosts(res.egressHosts);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("میزبان «".concat(host, "» به فهرست خروج شبکه مجاز اضافه شد."));
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "افزودن میزبان ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[addEgressHost]"], []);
    const toggleEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleEgressHost]": (id)=>{
            const target = egressHosts.find({
                "useSettingsSlice.useCallback[toggleEgressHost].target": (h)=>h.id === id
            }["useSettingsSlice.useCallback[toggleEgressHost].target"]);
            if (!target) return;
            const nextAllowed = !target.allowed;
            setEgressHosts({
                "useSettingsSlice.useCallback[toggleEgressHost]": (prev)=>prev.map({
                        "useSettingsSlice.useCallback[toggleEgressHost]": (h)=>h.id === id ? {
                                ...h,
                                allowed: nextAllowed
                            } : h
                    }["useSettingsSlice.useCallback[toggleEgressHost]"])
            }["useSettingsSlice.useCallback[toggleEgressHost]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateEgressHost(id, {
                allowed: nextAllowed
            }).then({
                "useSettingsSlice.useCallback[toggleEgressHost]": (res)=>setEgressHosts(res.egressHosts)
            }["useSettingsSlice.useCallback[toggleEgressHost]"]).catch({
                "useSettingsSlice.useCallback[toggleEgressHost]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("به‌روزرسانی فهرست خروج شبکه ناموفق بود.")
            }["useSettingsSlice.useCallback[toggleEgressHost]"]);
        }
    }["useSettingsSlice.useCallback[toggleEgressHost]"], [
        egressHosts
    ]);
    const deleteEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deleteEgressHost]": async (id)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteEgressHost(id);
                setEgressHosts(res.egressHosts);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("قانون خروج شبکه حذف شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف قانون ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[deleteEgressHost]"], []);
    // Connections CRUD
    const addConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[addConnection]": (conn)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].addConnection(conn).then({
                "useSettingsSlice.useCallback[addConnection]": (res)=>{
                    setConnections(res.connections);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("اتصال «".concat(conn.name, "» ثبت شد."));
                }
            }["useSettingsSlice.useCallback[addConnection]"]).catch({
                "useSettingsSlice.useCallback[addConnection]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ثبت اتصال ناموفق بود.")
            }["useSettingsSlice.useCallback[addConnection]"]);
        }
    }["useSettingsSlice.useCallback[addConnection]"], []);
    const testConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[testConnection]": async (id)=>{
            const target = connections.find({
                "useSettingsSlice.useCallback[testConnection].target": (c)=>c.id === id
            }["useSettingsSlice.useCallback[testConnection].target"]);
            if (!target) return;
            setTestingConnectionId(id);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].testConnection({
                    baseUrl: target.baseUrl,
                    kind: target.kind
                });
                var _res_modelsCount;
                const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                    status: res.ok ? "connected" : "error",
                    modelsCount: (_res_modelsCount = res.modelsCount) !== null && _res_modelsCount !== void 0 ? _res_modelsCount : target.modelsCount
                });
                setConnections(updated.connections);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("اتصال «".concat(target.name, "» برقرار شد."));
            } catch (err) {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                    status: "error"
                }).catch({
                    "useSettingsSlice.useCallback[testConnection]": ()=>{}
                }["useSettingsSlice.useCallback[testConnection]"]);
                setConnections({
                    "useSettingsSlice.useCallback[testConnection]": (prev)=>prev.map({
                            "useSettingsSlice.useCallback[testConnection]": (c)=>c.id === id ? {
                                    ...c,
                                    status: "error"
                                } : c
                        }["useSettingsSlice.useCallback[testConnection]"])
                }["useSettingsSlice.useCallback[testConnection]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "آزمون اتصال ناموفق بود.");
            } finally{
                setTestingConnectionId(null);
            }
        }
    }["useSettingsSlice.useCallback[testConnection]"], [
        connections
    ]);
    const toggleConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleConnection]": (id)=>{
            const target = connections.find({
                "useSettingsSlice.useCallback[toggleConnection].target": (c)=>c.id === id
            }["useSettingsSlice.useCallback[toggleConnection].target"]);
            if (!target) return;
            const next = !target.enabled;
            setConnections({
                "useSettingsSlice.useCallback[toggleConnection]": (prev)=>prev.map({
                        "useSettingsSlice.useCallback[toggleConnection]": (c)=>c.id === id ? {
                                ...c,
                                enabled: next
                            } : c
                    }["useSettingsSlice.useCallback[toggleConnection]"])
            }["useSettingsSlice.useCallback[toggleConnection]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                enabled: next
            }).catch({
                "useSettingsSlice.useCallback[toggleConnection]": ()=>{}
            }["useSettingsSlice.useCallback[toggleConnection]"]);
        }
    }["useSettingsSlice.useCallback[toggleConnection]"], [
        connections
    ]);
    const deleteConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deleteConnection]": (id)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteConnection(id).then({
                "useSettingsSlice.useCallback[deleteConnection]": (res)=>{
                    setConnections(res.connections);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("اتصال API حذف شد.");
                }
            }["useSettingsSlice.useCallback[deleteConnection]"]).catch({
                "useSettingsSlice.useCallback[deleteConnection]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("حذف اتصال ناموفق بود.")
            }["useSettingsSlice.useCallback[deleteConnection]"]);
        }
    }["useSettingsSlice.useCallback[deleteConnection]"], []);
    // Job Packs CRUD + ZIP upload + export
    const importJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[importJobPack]": async (file)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].installJobPackZip(file);
                setJobPacks(res.jobPacks);
                const message = "بسته کاری «".concat(res.jobPack.name, "» نصب و فعال شد.");
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(message);
                return {
                    ok: true,
                    message
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : "نصب بسته کاری ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(message);
                return {
                    ok: false,
                    message
                };
            }
        }
    }["useSettingsSlice.useCallback[importJobPack]"], []);
    const toggleJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleJobPack]": async (id)=>{
            const target = jobPacks.find({
                "useSettingsSlice.useCallback[toggleJobPack].target": (p)=>p.id === id
            }["useSettingsSlice.useCallback[toggleJobPack].target"]);
            if (!target) return;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].toggleJobPack(id, !target.enabled);
                setJobPacks(res.jobPacks);
            } catch (e) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("تغییر وضعیت بسته کاری ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[toggleJobPack]"], [
        jobPacks
    ]);
    const deleteJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deleteJobPack]": async (id)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteJobPack(id);
                setJobPacks(res.jobPacks);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("بسته کاری حذف شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف بسته کاری ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[deleteJobPack]"], []);
    // MCP Servers CRUD + sync-tools + invoke
    const addCustomPlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[addCustomPlugin]": (name, url, description)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].addMcpServer({
                name,
                url,
                description
            }).then({
                "useSettingsSlice.useCallback[addCustomPlugin]": (res)=>{
                    setMcpServers(res.servers);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سرور MCP «".concat(name, "» ثبت شد."));
                }
            }["useSettingsSlice.useCallback[addCustomPlugin]"]).catch({
                "useSettingsSlice.useCallback[addCustomPlugin]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "افزودن سرور MCP ناموفق بود.")
            }["useSettingsSlice.useCallback[addCustomPlugin]"]);
        }
    }["useSettingsSlice.useCallback[addCustomPlugin]"], []);
    const togglePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[togglePlugin]": (id)=>{
            const target = mcpServers.find({
                "useSettingsSlice.useCallback[togglePlugin].target": (p)=>p.id === id
            }["useSettingsSlice.useCallback[togglePlugin].target"]);
            if (!target) return;
            const next = !target.enabled;
            setMcpServers({
                "useSettingsSlice.useCallback[togglePlugin]": (prev)=>prev.map({
                        "useSettingsSlice.useCallback[togglePlugin]": (p)=>p.id === id ? {
                                ...p,
                                enabled: next
                            } : p
                    }["useSettingsSlice.useCallback[togglePlugin]"])
            }["useSettingsSlice.useCallback[togglePlugin]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].toggleMcpServer(id, next).catch({
                "useSettingsSlice.useCallback[togglePlugin]": ()=>{}
            }["useSettingsSlice.useCallback[togglePlugin]"]);
        }
    }["useSettingsSlice.useCallback[togglePlugin]"], [
        mcpServers
    ]);
    const deletePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deletePlugin]": async (id)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteMcpServer(id);
                setMcpServers(res.servers);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سرور MCP حذف شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف سرور MCP ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[deletePlugin]"], []);
    const syncPluginTools = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[syncPluginTools]": async (id)=>{
            setSyncingMcpId(id);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].syncMcpServerTools(id);
                setMcpServers({
                    "useSettingsSlice.useCallback[syncPluginTools]": (prev)=>prev.map({
                            "useSettingsSlice.useCallback[syncPluginTools]": (p)=>p.id === id ? res.server : p
                        }["useSettingsSlice.useCallback[syncPluginTools]"])
                }["useSettingsSlice.useCallback[syncPluginTools]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("".concat(res.tools.length, " ابزار از سرور MCP همگام‌سازی شد."));
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "همگام‌سازی ابزارهای MCP ناموفق بود.");
            } finally{
                setSyncingMcpId(null);
            }
        }
    }["useSettingsSlice.useCallback[syncPluginTools]"], []);
    const checkSystemUpdates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[checkSystemUpdates]": async ()=>{
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getSystemStatus();
            setSystemStatus(res);
            return res;
        }
    }["useSettingsSlice.useCallback[checkSystemUpdates]"], []);
    const probeEmbeddingEndpointAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[probeEmbeddingEndpointAction]": async (draft)=>{
            setIsProbingEmbedding(true);
            try {
                return await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].probeEmbedding(draft);
            } finally{
                setIsProbingEmbedding(false);
            }
        }
    }["useSettingsSlice.useCallback[probeEmbeddingEndpointAction]"], []);
    const buildAndActivateEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]": async (draft)=>{
            setIsReembedding(true);
            try {
                const newIdxId = "idx_".concat(Date.now().toString(36));
                updateRagConfig({
                    "useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>({
                            ...prev,
                            activeIndexId: newIdxId,
                            embeddingIndexes: [
                                ...prev.embeddingIndexes.map({
                                    "useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]": (idx)=>({
                                            ...idx,
                                            state: "retired"
                                        })
                                }["useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]"]),
                                {
                                    ...draft,
                                    id: newIdxId,
                                    semanticWeight: 0.65,
                                    state: "active",
                                    chunkCount: 0,
                                    createdAt: new Date().toISOString()
                                }
                            ]
                        })
                }["useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نمایه برداری «".concat(draft.label, "» فعال شد."));
            } finally{
                setIsReembedding(false);
            }
        }
    }["useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]"], [
        updateRagConfig
    ]);
    const activateExistingEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (indexId)=>{
            updateRagConfig({
                "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (prev)=>({
                        ...prev,
                        activeIndexId: indexId,
                        embeddingIndexes: prev.embeddingIndexes.map({
                            "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (idx)=>({
                                    ...idx,
                                    state: idx.id === indexId ? "active" : "retired"
                                })
                        }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"])
                    })
            }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نمایه برداری فعال تغییر یافت.");
        }
    }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"], [
        updateRagConfig
    ]);
    const runPersianEvalAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[runPersianEvalAction]": async ()=>{
            setIsRunningEval(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].runEval(ragConfig.profile);
                setLastEvalReport(res.report);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ارزیابی فارسی با امتیاز ".concat(res.report.overallScore, " از ۱۰۰ تکمیل شد."));
                return res.report;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "اجرای ارزیابی فارسی ناموفق بود.");
                return null;
            } finally{
                setIsRunningEval(false);
            }
        }
    }["useSettingsSlice.useCallback[runPersianEvalAction]"], [
        ragConfig.profile
    ]);
    return {
        airGapped,
        toggleAirGapped,
        selectedModelsBySlot,
        selectModelForSlot,
        searxUrl,
        setSearxUrl,
        officeSupportEnabled,
        setOfficeSupportEnabled,
        reduceMotion,
        setReduceMotion,
        ragConfig,
        updateRagConfig,
        setRagProfile,
        egressHosts,
        serverCeilingHosts,
        addEgressHost,
        toggleEgressHost,
        deleteEgressHost,
        connections,
        addConnection,
        testConnection,
        testingConnectionId,
        toggleConnection,
        deleteConnection,
        jobPacks,
        importJobPack,
        toggleJobPack,
        deleteJobPack,
        plugins: mcpServers,
        syncingMcpId,
        togglePlugin,
        addCustomPlugin,
        deletePlugin,
        syncPluginTools,
        systemStatus,
        checkSystemUpdates,
        probeEmbeddingEndpointAction,
        buildAndActivateEmbeddingIndex,
        activateExistingEmbeddingIndex,
        runPersianEvalAction,
        lastEvalReport,
        isProbingEmbedding,
        isReembedding,
        isRunningEval
    };
}
_s(useSettingsSlice, "RWI/YPXduIJsJ0tky/H0r3+KKng=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-studio-tools-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useStudioToolsSlice",
    ()=>useStudioToolsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useStudioToolsSlice(param) {
    let { activeWorkspace, updateActiveWorkspaceLocal } = param;
    _s();
    const [isGeneratingArtifact, setIsGeneratingArtifact] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isAnalyzingRedline, setIsAnalyzingRedline] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningQuestionnaire, setIsRunningQuestionnaire] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const generateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[generateArtifact]": async (kind, title)=>{
            setIsGeneratingArtifact(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].generateArtifact({
                    workspaceId: activeWorkspace.id,
                    kind,
                    title: title.trim() || "خروجی ".concat(kind)
                });
                updateActiveWorkspaceLocal({
                    "useStudioToolsSlice.useCallback[generateArtifact]": (ws)=>({
                            ...ws,
                            artifacts: [
                                res.artifact,
                                ...ws.artifacts
                            ]
                        })
                }["useStudioToolsSlice.useCallback[generateArtifact]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("خروجی «".concat(res.artifact.title, "» در کارگاه تولید ساخته شد."));
                return res.artifact;
            } catch (err) {
                const msg = err instanceof Error ? err.message : "تولید خروجی کارگاه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                throw err;
            } finally{
                setIsGeneratingArtifact(false);
            }
        }
    }["useStudioToolsSlice.useCallback[generateArtifact]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const regenerateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[regenerateArtifact]": async (artifact)=>{
            return generateArtifact(artifact.kind, artifact.title);
        }
    }["useStudioToolsSlice.useCallback[regenerateArtifact]"], [
        generateArtifact
    ]);
    const renameArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[renameArtifact]": (artifactId, newTitle)=>{
            const clean = newTitle.trim();
            if (!clean) return;
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[renameArtifact]": (ws)=>({
                        ...ws,
                        artifacts: ws.artifacts.map({
                            "useStudioToolsSlice.useCallback[renameArtifact]": (a)=>a.id === artifactId ? {
                                    ...a,
                                    title: clean
                                } : a
                        }["useStudioToolsSlice.useCallback[renameArtifact]"])
                    })
            }["useStudioToolsSlice.useCallback[renameArtifact]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].renameArtifact(artifactId, clean).catch({
                "useStudioToolsSlice.useCallback[renameArtifact]": ()=>{}
            }["useStudioToolsSlice.useCallback[renameArtifact]"]);
        }
    }["useStudioToolsSlice.useCallback[renameArtifact]"], [
        updateActiveWorkspaceLocal
    ]);
    const deleteArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[deleteArtifact]": (artifactId)=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[deleteArtifact]": (ws)=>({
                        ...ws,
                        artifacts: ws.artifacts.filter({
                            "useStudioToolsSlice.useCallback[deleteArtifact]": (a)=>a.id !== artifactId
                        }["useStudioToolsSlice.useCallback[deleteArtifact]"])
                    })
            }["useStudioToolsSlice.useCallback[deleteArtifact]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteArtifact(artifactId).then({
                "useStudioToolsSlice.useCallback[deleteArtifact]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("خروجی کارگاه حذف شد.")
            }["useStudioToolsSlice.useCallback[deleteArtifact]"]).catch({
                "useStudioToolsSlice.useCallback[deleteArtifact]": ()=>{}
            }["useStudioToolsSlice.useCallback[deleteArtifact]"]);
        }
    }["useStudioToolsSlice.useCallback[deleteArtifact]"], [
        updateActiveWorkspaceLocal
    ]);
    const analyzeRedline = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[analyzeRedline]": async (contractDocId, playbookDocId)=>{
            setIsAnalyzingRedline(true);
            try {
                var _res_appliedJobPacks;
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].analyzeRedline({
                    workspaceId: activeWorkspace.id,
                    contractDocId,
                    playbookDocId
                });
                updateActiveWorkspaceLocal({
                    "useStudioToolsSlice.useCallback[analyzeRedline]": (ws)=>({
                            ...ws,
                            redlines: res.clauses
                        })
                }["useStudioToolsSlice.useCallback[analyzeRedline]"]);
                var _res_appliedJobPacks_length;
                const packCount = (_res_appliedJobPacks_length = (_res_appliedJobPacks = res.appliedJobPacks) === null || _res_appliedJobPacks === void 0 ? void 0 : _res_appliedJobPacks.length) !== null && _res_appliedJobPacks_length !== void 0 ? _res_appliedJobPacks_length : 0;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(packCount > 0 ? "تحلیل قرارداد با اعمال ".concat(packCount, " بسته کاری فعال تکمیل شد.") : "تحلیل و پیشنهاد اصلاح بندهای قرارداد تکمیل شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تحلیل قرارداد ناموفق بود.");
            } finally{
                setIsAnalyzingRedline(false);
            }
        }
    }["useStudioToolsSlice.useCallback[analyzeRedline]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const decideClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[decideClause]": (clauseId, decision, comment, internalNote)=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[decideClause]": (ws)=>({
                        ...ws,
                        redlines: ws.redlines.map({
                            "useStudioToolsSlice.useCallback[decideClause]": (c)=>c.id === clauseId ? {
                                    ...c,
                                    decision,
                                    comment: comment !== undefined ? comment : c.comment,
                                    internalNote: internalNote !== undefined ? internalNote : c.internalNote
                                } : c
                        }["useStudioToolsSlice.useCallback[decideClause]"])
                    })
            }["useStudioToolsSlice.useCallback[decideClause]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateRedlineClause(clauseId, {
                decision,
                comment,
                internalNote
            }).catch({
                "useStudioToolsSlice.useCallback[decideClause]": ()=>{}
            }["useStudioToolsSlice.useCallback[decideClause]"]);
        }
    }["useStudioToolsSlice.useCallback[decideClause]"], [
        updateActiveWorkspaceLocal
    ]);
    const resetRedlines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[resetRedlines]": ()=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[resetRedlines]": (ws)=>({
                        ...ws,
                        redlines: ws.redlines.map({
                            "useStudioToolsSlice.useCallback[resetRedlines]": (c)=>({
                                    ...c,
                                    decision: "pending"
                                })
                        }["useStudioToolsSlice.useCallback[resetRedlines]"])
                    })
            }["useStudioToolsSlice.useCallback[resetRedlines]"]);
            for (const c of activeWorkspace.redlines){
                void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateRedlineClause(c.id, {
                    decision: "pending"
                }).catch({
                    "useStudioToolsSlice.useCallback[resetRedlines]": ()=>{}
                }["useStudioToolsSlice.useCallback[resetRedlines]"]);
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("وضعیت تمام بندهای قرارداد به «در انتظار» بازنشانی شد.");
        }
    }["useStudioToolsSlice.useCallback[resetRedlines]"], [
        activeWorkspace.redlines,
        updateActiveWorkspaceLocal
    ]);
    const runQuestionnaire = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[runQuestionnaire]": async (questions)=>{
            setIsRunningQuestionnaire(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].runQuestionnaire({
                    workspaceId: activeWorkspace.id,
                    questions
                });
                updateActiveWorkspaceLocal({
                    "useStudioToolsSlice.useCallback[runQuestionnaire]": (ws)=>({
                            ...ws,
                            questionnaireRows: res.rows
                        })
                }["useStudioToolsSlice.useCallback[runQuestionnaire]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پاسخ‌گویی مستند به پرسشنامه تکمیل شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "اجرای پرسشنامه ناموفق بود.");
            } finally{
                setIsRunningQuestionnaire(false);
            }
        }
    }["useStudioToolsSlice.useCallback[runQuestionnaire]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const toggleConfirmRow = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[toggleConfirmRow]": (rowId)=>{
            const target = activeWorkspace.questionnaireRows.find({
                "useStudioToolsSlice.useCallback[toggleConfirmRow].target": (r)=>r.id === rowId
            }["useStudioToolsSlice.useCallback[toggleConfirmRow].target"]);
            if (!target) return;
            const next = !target.confirmed;
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[toggleConfirmRow]": (ws)=>({
                        ...ws,
                        questionnaireRows: ws.questionnaireRows.map({
                            "useStudioToolsSlice.useCallback[toggleConfirmRow]": (r)=>r.id === rowId ? {
                                    ...r,
                                    confirmed: next,
                                    needsReview: !next
                                } : r
                        }["useStudioToolsSlice.useCallback[toggleConfirmRow]"])
                    })
            }["useStudioToolsSlice.useCallback[toggleConfirmRow]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateQuestionnaireRow(rowId, {
                confirmed: next,
                needsReview: !next
            }).catch({
                "useStudioToolsSlice.useCallback[toggleConfirmRow]": ()=>{}
            }["useStudioToolsSlice.useCallback[toggleConfirmRow]"]);
        }
    }["useStudioToolsSlice.useCallback[toggleConfirmRow]"], [
        activeWorkspace.questionnaireRows,
        updateActiveWorkspaceLocal
    ]);
    const confirmAllSuggestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[confirmAllSuggestions]": ()=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[confirmAllSuggestions]": (ws)=>({
                        ...ws,
                        questionnaireRows: ws.questionnaireRows.map({
                            "useStudioToolsSlice.useCallback[confirmAllSuggestions]": (r)=>({
                                    ...r,
                                    confirmed: true,
                                    needsReview: false
                                })
                        }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"])
                    })
            }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"]);
            for (const r of activeWorkspace.questionnaireRows){
                void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateQuestionnaireRow(r.id, {
                    confirmed: true,
                    needsReview: false
                }).catch({
                    "useStudioToolsSlice.useCallback[confirmAllSuggestions]": ()=>{}
                }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"]);
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("تمام پاسخ‌های پیشنهادی پرسشنامه تأیید شدند.");
        }
    }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"], [
        activeWorkspace.questionnaireRows,
        updateActiveWorkspaceLocal
    ]);
    return {
        isGeneratingArtifact,
        generateArtifact,
        regenerateArtifact,
        renameArtifact,
        deleteArtifact,
        isAnalyzingRedline,
        analyzeRedline,
        decideClause,
        resetRedlines,
        isRunningQuestionnaire,
        runQuestionnaire,
        toggleConfirmRow,
        confirmAllSuggestions
    };
}
_s(useStudioToolsSlice, "b2uW3WcIC5KWIJGgEhZRbe2V4Hw=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/use-workspace-store.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkspaceStore",
    ()=>useWorkspaceStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/global-library/use-global-library-actions.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$documents$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-documents-slice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$research$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-research-slice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$settings$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-settings-slice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$studio$2d$tools$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-studio-tools-slice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/corpus-resolver.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/seed.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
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
function useWorkspaceStore() {
    var _INITIAL_WORKSPACES__threads_;
    _s();
    const { user, authReady } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"])();
    const [workspaces, setWorkspaces] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
    const [activeWorkspaceId, setActiveWorkspaceId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
    var _INITIAL_WORKSPACES__threads__id;
    const [activeThreadId, setActiveThreadId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])((_INITIAL_WORKSPACES__threads__id = (_INITIAL_WORKSPACES__threads_ = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0]) === null || _INITIAL_WORKSPACES__threads_ === void 0 ? void 0 : _INITIAL_WORKSPACES__threads_.id) !== null && _INITIAL_WORKSPACES__threads__id !== void 0 ? _INITIAL_WORKSPACES__threads__id : "");
    const [selectedVaultDocId, setSelectedVaultDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [globalLibrary, setGlobalLibrary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
    const [selectedGlobalDocId, setSelectedGlobalDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [darkMode, setDarkMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // Sync dark mode class on <html>
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            var _window_matchMedia, _window;
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const saved = window.localStorage.getItem("lenz-theme");
            const prefersDark = saved === "dark" || !saved && ((_window_matchMedia = (_window = window).matchMedia) === null || _window_matchMedia === void 0 ? void 0 : _window_matchMedia.call(_window, "(prefers-color-scheme: dark)").matches);
            setDarkMode(prefersDark);
            document.documentElement.classList.toggle("dark", prefersDark);
        }
    }["useWorkspaceStore.useEffect"], []);
    const toggleTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleTheme]": ()=>{
            setDarkMode({
                "useWorkspaceStore.useCallback[toggleTheme]": (prev)=>{
                    const next = !prev;
                    if (typeof document !== "undefined") {
                        document.documentElement.classList.toggle("dark", next);
                    }
                    if ("TURBOPACK compile-time truthy", 1) {
                        window.localStorage.setItem("lenz-theme", next ? "dark" : "light");
                    }
                    return next;
                }
            }["useWorkspaceStore.useCallback[toggleTheme]"]);
        }
    }["useWorkspaceStore.useCallback[toggleTheme]"], []);
    // Hydrate workspaces & global library from /api/v2/* when authenticated
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useWorkspaceStore.useEffect": ()=>{
            if (!authReady || !user) return;
            let cancelled = false;
            const hydrate = {
                "useWorkspaceStore.useEffect.hydrate": async ()=>{
                    try {
                        const [wsRes, glRes] = await Promise.all([
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listWorkspaces(),
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getGlobalLibrary()
                        ]);
                        if (cancelled) return;
                        if (wsRes.workspaces && wsRes.workspaces.length > 0) {
                            setWorkspaces(wsRes.workspaces);
                            setActiveWorkspaceId({
                                "useWorkspaceStore.useEffect.hydrate": (prev)=>wsRes.workspaces.some({
                                        "useWorkspaceStore.useEffect.hydrate": (w)=>w.id === prev
                                    }["useWorkspaceStore.useEffect.hydrate"]) ? prev : wsRes.workspaces[0].id
                            }["useWorkspaceStore.useEffect.hydrate"]);
                        }
                        if (glRes.globalLibrary) {
                            setGlobalLibrary(glRes.globalLibrary);
                        }
                    } catch (e) {
                    // Keep current state on transient failure.
                    }
                }
            }["useWorkspaceStore.useEffect.hydrate"];
            void hydrate();
            return ({
                "useWorkspaceStore.useEffect": ()=>{
                    cancelled = true;
                }
            })["useWorkspaceStore.useEffect"];
        }
    }["useWorkspaceStore.useEffect"], [
        authReady,
        user
    ]);
    const activeWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[activeWorkspace]": ()=>{
            var _workspaces_find, _ref;
            return (_ref = (_workspaces_find = workspaces.find({
                "useWorkspaceStore.useMemo[activeWorkspace]": (w)=>w.id === activeWorkspaceId
            }["useWorkspaceStore.useMemo[activeWorkspace]"])) !== null && _workspaces_find !== void 0 ? _workspaces_find : workspaces[0]) !== null && _ref !== void 0 ? _ref : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0];
        }
    }["useWorkspaceStore.useMemo[activeWorkspace]"], [
        workspaces,
        activeWorkspaceId
    ]);
    const effectiveThreadId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[effectiveThreadId]": ()=>{
            var _activeWorkspace_threads_;
            const exists = activeWorkspace.threads.some({
                "useWorkspaceStore.useMemo[effectiveThreadId].exists": (t)=>t.id === activeThreadId
            }["useWorkspaceStore.useMemo[effectiveThreadId].exists"]);
            var _activeWorkspace_threads__id;
            return exists ? activeThreadId : (_activeWorkspace_threads__id = (_activeWorkspace_threads_ = activeWorkspace.threads[0]) === null || _activeWorkspace_threads_ === void 0 ? void 0 : _activeWorkspace_threads_.id) !== null && _activeWorkspace_threads__id !== void 0 ? _activeWorkspace_threads__id : "";
        }
    }["useWorkspaceStore.useMemo[effectiveThreadId]"], [
        activeWorkspace.threads,
        activeThreadId
    ]);
    const updateActiveWorkspaceLocal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[updateActiveWorkspaceLocal]": (updater)=>{
            setWorkspaces({
                "useWorkspaceStore.useCallback[updateActiveWorkspaceLocal]": (prev)=>prev.map({
                        "useWorkspaceStore.useCallback[updateActiveWorkspaceLocal]": (ws)=>ws.id === activeWorkspace.id ? updater(ws) : ws
                    }["useWorkspaceStore.useCallback[updateActiveWorkspaceLocal]"])
            }["useWorkspaceStore.useCallback[updateActiveWorkspaceLocal]"]);
        }
    }["useWorkspaceStore.useCallback[updateActiveWorkspaceLocal]"], [
        activeWorkspace.id
    ]);
    const persistWorkspacePatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[persistWorkspacePatch]": (wsId, patch)=>{
            if (!user) return;
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateWorkspace(wsId, patch).catch({
                "useWorkspaceStore.useCallback[persistWorkspacePatch]": ()=>{}
            }["useWorkspaceStore.useCallback[persistWorkspacePatch]"]);
        }
    }["useWorkspaceStore.useCallback[persistWorkspacePatch]"], [
        user
    ]);
    var _user_uid;
    // Settings, Models, Egress, Job Packs, MCP, Connections, Eval
    const settings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$settings$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSettingsSlice"])((_user_uid = user === null || user === void 0 ? void 0 : user.uid) !== null && _user_uid !== void 0 ? _user_uid : null);
    // Resolved document scope (workspace + global library policy)
    const resolvedScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useWorkspaceStore.useMemo[resolvedScope]": ()=>{
            var _activeWorkspace_threads_find;
            const thread = (_activeWorkspace_threads_find = activeWorkspace.threads.find({
                "useWorkspaceStore.useMemo[resolvedScope]": (t)=>t.id === effectiveThreadId
            }["useWorkspaceStore.useMemo[resolvedScope]"])) !== null && _activeWorkspace_threads_find !== void 0 ? _activeWorkspace_threads_find : null;
            const corpus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveEffectiveKnowledgeCorpus"])({
                workspace: activeWorkspace,
                globalLibrary,
                thread
            });
            const activeGlobalTotal = globalLibrary.documents.filter({
                "useWorkspaceStore.useMemo[resolvedScope]": (d)=>!d.deletedAt && d.status === "ready"
            }["useWorkspaceStore.useMemo[resolvedScope]"]).length;
            const excludedStagingCount = Math.max(0, activeGlobalTotal - corpus.allGlobalShareableDocs.length);
            return {
                ...corpus,
                globalEnabledInWorkspace: corpus.globalEnabledForWorkspace,
                globalEnabledInThread: corpus.globalEnabledForThread,
                excludedStagingCount
            };
        }
    }["useWorkspaceStore.useMemo[resolvedScope]"], [
        activeWorkspace,
        globalLibrary,
        effectiveThreadId
    ]);
    // Workspaces CRUD
    const selectWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[selectWorkspace]": (wsId)=>{
            var _target_threads_;
            setActiveWorkspaceId(wsId);
            const target = workspaces.find({
                "useWorkspaceStore.useCallback[selectWorkspace].target": (w)=>w.id === wsId
            }["useWorkspaceStore.useCallback[selectWorkspace].target"]);
            var _target_threads__id;
            setActiveThreadId((_target_threads__id = target === null || target === void 0 ? void 0 : (_target_threads_ = target.threads[0]) === null || _target_threads_ === void 0 ? void 0 : _target_threads_.id) !== null && _target_threads__id !== void 0 ? _target_threads__id : "");
            setSelectedVaultDocId(null);
        }
    }["useWorkspaceStore.useCallback[selectWorkspace]"], [
        workspaces
    ]);
    const createWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[createWorkspace]": (name, description)=>{
            const cleanName = name.trim();
            if (!cleanName) return;
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].createWorkspace({
                name: cleanName,
                description: description.trim()
            }).then({
                "useWorkspaceStore.useCallback[createWorkspace]": (res)=>{
                    var _res_workspace_threads_;
                    setWorkspaces({
                        "useWorkspaceStore.useCallback[createWorkspace]": (prev)=>[
                                res.workspace,
                                ...prev
                            ]
                    }["useWorkspaceStore.useCallback[createWorkspace]"]);
                    setActiveWorkspaceId(res.workspace.id);
                    var _res_workspace_threads__id;
                    setActiveThreadId((_res_workspace_threads__id = (_res_workspace_threads_ = res.workspace.threads[0]) === null || _res_workspace_threads_ === void 0 ? void 0 : _res_workspace_threads_.id) !== null && _res_workspace_threads__id !== void 0 ? _res_workspace_threads__id : "");
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("فضای کاری «".concat(cleanName, "» ایجاد شد."));
                }
            }["useWorkspaceStore.useCallback[createWorkspace]"]).catch({
                "useWorkspaceStore.useCallback[createWorkspace]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ایجاد فضای کاری ناموفق بود.")
            }["useWorkspaceStore.useCallback[createWorkspace]"]);
        }
    }["useWorkspaceStore.useCallback[createWorkspace]"], []);
    const renameActiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[renameActiveWorkspace]": (name, description)=>{
            const cleanName = name.trim();
            if (!cleanName) return;
            updateActiveWorkspaceLocal({
                "useWorkspaceStore.useCallback[renameActiveWorkspace]": (ws)=>({
                        ...ws,
                        name: cleanName,
                        description: description.trim(),
                        updatedAt: new Date().toISOString()
                    })
            }["useWorkspaceStore.useCallback[renameActiveWorkspace]"]);
            persistWorkspacePatch(activeWorkspace.id, {
                name: cleanName,
                description: description.trim()
            });
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("اطلاعات فضای کاری به‌روزرسانی شد.");
        }
    }["useWorkspaceStore.useCallback[renameActiveWorkspace]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const deleteWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[deleteWorkspace]": (wsId)=>{
            if (workspaces.length <= 1) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].warning("حداقل یک فضای کاری باید در سامانه باقی بماند.");
                return;
            }
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteWorkspace(wsId).then({
                "useWorkspaceStore.useCallback[deleteWorkspace]": ()=>{
                    setWorkspaces({
                        "useWorkspaceStore.useCallback[deleteWorkspace]": (prev)=>{
                            const remaining = prev.filter({
                                "useWorkspaceStore.useCallback[deleteWorkspace].remaining": (w)=>w.id !== wsId
                            }["useWorkspaceStore.useCallback[deleteWorkspace].remaining"]);
                            if (wsId === activeWorkspaceId && remaining[0]) {
                                setActiveWorkspaceId(remaining[0].id);
                            }
                            return remaining;
                        }
                    }["useWorkspaceStore.useCallback[deleteWorkspace]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("فضای کاری حذف شد.");
                }
            }["useWorkspaceStore.useCallback[deleteWorkspace]"]).catch({
                "useWorkspaceStore.useCallback[deleteWorkspace]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف فضای کاری ناموفق بود.")
            }["useWorkspaceStore.useCallback[deleteWorkspace]"]);
        }
    }["useWorkspaceStore.useCallback[deleteWorkspace]"], [
        workspaces.length,
        activeWorkspaceId
    ]);
    // Scope toggles
    const updateScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[updateScope]": (updater)=>{
            updateActiveWorkspaceLocal({
                "useWorkspaceStore.useCallback[updateScope]": (ws)=>{
                    const nextScope = updater(ws.scope);
                    persistWorkspacePatch(ws.id, {
                        scope: nextScope
                    });
                    return {
                        ...ws,
                        scope: nextScope
                    };
                }
            }["useWorkspaceStore.useCallback[updateScope]"]);
        }
    }["useWorkspaceStore.useCallback[updateScope]"], [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleAllScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleAllScope]": (all)=>updateScope({
                "useWorkspaceStore.useCallback[toggleAllScope]": (s)=>{
                    const nextAll = typeof all === "boolean" ? all : !s.all;
                    return {
                        ...s,
                        all: nextAll,
                        folderIds: nextAll ? [] : s.folderIds,
                        excludedFolderIds: [],
                        documentIds: nextAll ? [] : s.documentIds,
                        excludedDocumentIds: []
                    };
                }
            }["useWorkspaceStore.useCallback[toggleAllScope]"])
    }["useWorkspaceStore.useCallback[toggleAllScope]"], [
        updateScope
    ]);
    const toggleDocumentScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleDocumentScope]": (docId)=>updateScope({
                "useWorkspaceStore.useCallback[toggleDocumentScope]": (s)=>{
                    if (s.all) {
                        const excluded = s.excludedDocumentIds.includes(docId) ? s.excludedDocumentIds.filter({
                            "useWorkspaceStore.useCallback[toggleDocumentScope]": (id)=>id !== docId
                        }["useWorkspaceStore.useCallback[toggleDocumentScope]"]) : [
                            ...s.excludedDocumentIds,
                            docId
                        ];
                        return {
                            ...s,
                            excludedDocumentIds: excluded
                        };
                    }
                    const included = s.documentIds.includes(docId) ? s.documentIds.filter({
                        "useWorkspaceStore.useCallback[toggleDocumentScope]": (id)=>id !== docId
                    }["useWorkspaceStore.useCallback[toggleDocumentScope]"]) : [
                        ...s.documentIds,
                        docId
                    ];
                    return {
                        ...s,
                        documentIds: included
                    };
                }
            }["useWorkspaceStore.useCallback[toggleDocumentScope]"])
    }["useWorkspaceStore.useCallback[toggleDocumentScope]"], [
        updateScope
    ]);
    const toggleFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleFolderScope]": (folderId)=>updateScope({
                "useWorkspaceStore.useCallback[toggleFolderScope]": (s)=>{
                    if (s.all) {
                        const excluded = s.excludedFolderIds.includes(folderId) ? s.excludedFolderIds.filter({
                            "useWorkspaceStore.useCallback[toggleFolderScope]": (id)=>id !== folderId
                        }["useWorkspaceStore.useCallback[toggleFolderScope]"]) : [
                            ...s.excludedFolderIds,
                            folderId
                        ];
                        return {
                            ...s,
                            excludedFolderIds: excluded
                        };
                    }
                    const included = s.folderIds.includes(folderId) ? s.folderIds.filter({
                        "useWorkspaceStore.useCallback[toggleFolderScope]": (id)=>id !== folderId
                    }["useWorkspaceStore.useCallback[toggleFolderScope]"]) : [
                        ...s.folderIds,
                        folderId
                    ];
                    return {
                        ...s,
                        folderIds: included
                    };
                }
            }["useWorkspaceStore.useCallback[toggleFolderScope]"])
    }["useWorkspaceStore.useCallback[toggleFolderScope]"], [
        updateScope
    ]);
    const focusScopeOnDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[focusScopeOnDocument]": (docId)=>updateScope({
                "useWorkspaceStore.useCallback[focusScopeOnDocument]": ()=>({
                        all: false,
                        folderIds: [],
                        excludedFolderIds: [],
                        documentIds: [
                            docId
                        ],
                        excludedDocumentIds: []
                    })
            }["useWorkspaceStore.useCallback[focusScopeOnDocument]"])
    }["useWorkspaceStore.useCallback[focusScopeOnDocument]"], [
        updateScope
    ]);
    const toggleWorkspaceGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]": (enabled)=>{
            updateActiveWorkspaceLocal({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    var _ws_globalLibraryPolicy_scope;
                    const nextPolicy = {
                        enabled,
                        scope: (_ws_globalLibraryPolicy_scope = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) === null || _ws_globalLibraryPolicy === void 0 ? void 0 : _ws_globalLibraryPolicy.scope) !== null && _ws_globalLibraryPolicy_scope !== void 0 ? _ws_globalLibraryPolicy_scope : {
                            all: true,
                            folderIds: [],
                            excludedFolderIds: [],
                            documentIds: [],
                            excludedDocumentIds: []
                        }
                    };
                    persistWorkspacePatch(ws.id, {
                        globalLibraryPolicy: nextPolicy
                    });
                    return {
                        ...ws,
                        globalLibraryPolicy: nextPolicy
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalLibrary]"], [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleWorkspaceGlobalScopeAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]": (all)=>{
            updateActiveWorkspaceLocal({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : {
                        enabled: true,
                        scope: {
                            all: true,
                            folderIds: [],
                            excludedFolderIds: [],
                            documentIds: [],
                            excludedDocumentIds: []
                        }
                    };
                    const nextAll = typeof all === "boolean" ? all : !current.scope.all;
                    const nextPolicy = {
                        ...current,
                        scope: {
                            ...current.scope,
                            all: nextAll,
                            excludedDocumentIds: [],
                            excludedFolderIds: []
                        }
                    };
                    persistWorkspacePatch(ws.id, {
                        globalLibraryPolicy: nextPolicy
                    });
                    return {
                        ...ws,
                        globalLibraryPolicy: nextPolicy
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalScopeAll]"], [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleWorkspaceGlobalFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]": (folderId)=>{
            updateActiveWorkspaceLocal({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : {
                        enabled: true,
                        scope: {
                            all: true,
                            folderIds: [],
                            excludedFolderIds: [],
                            documentIds: [],
                            excludedDocumentIds: []
                        }
                    };
                    const s = current.scope;
                    const nextScope = s.all ? {
                        ...s,
                        excludedFolderIds: s.excludedFolderIds.includes(folderId) ? s.excludedFolderIds.filter({
                            "useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]": (x)=>x !== folderId
                        }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]"]) : [
                            ...s.excludedFolderIds,
                            folderId
                        ]
                    } : {
                        ...s,
                        folderIds: s.folderIds.includes(folderId) ? s.folderIds.filter({
                            "useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]": (x)=>x !== folderId
                        }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]"]) : [
                            ...s.folderIds,
                            folderId
                        ]
                    };
                    const nextPolicy = {
                        ...current,
                        scope: nextScope
                    };
                    persistWorkspacePatch(ws.id, {
                        globalLibraryPolicy: nextPolicy
                    });
                    return {
                        ...ws,
                        globalLibraryPolicy: nextPolicy
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalFolderScope]"], [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleWorkspaceGlobalDocScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]": (docId)=>{
            updateActiveWorkspaceLocal({
                "useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]": (ws)=>{
                    var _ws_globalLibraryPolicy;
                    const current = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : {
                        enabled: true,
                        scope: {
                            all: true,
                            folderIds: [],
                            excludedFolderIds: [],
                            documentIds: [],
                            excludedDocumentIds: []
                        }
                    };
                    const s = current.scope;
                    const nextScope = s.all ? {
                        ...s,
                        excludedDocumentIds: s.excludedDocumentIds.includes(docId) ? s.excludedDocumentIds.filter({
                            "useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]": (x)=>x !== docId
                        }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]"]) : [
                            ...s.excludedDocumentIds,
                            docId
                        ]
                    } : {
                        ...s,
                        documentIds: s.documentIds.includes(docId) ? s.documentIds.filter({
                            "useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]": (x)=>x !== docId
                        }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]"]) : [
                            ...s.documentIds,
                            docId
                        ]
                    };
                    const nextPolicy = {
                        ...current,
                        scope: nextScope
                    };
                    persistWorkspacePatch(ws.id, {
                        globalLibraryPolicy: nextPolicy
                    });
                    return {
                        ...ws,
                        globalLibraryPolicy: nextPolicy
                    };
                }
            }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]"]);
        }
    }["useWorkspaceStore.useCallback[toggleWorkspaceGlobalDocScope]"], [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    // Vertical-slice hooks
    const docsSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$documents$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDocumentsSlice"])({
        activeWorkspace,
        airGapped: settings.airGapped,
        updateActiveWorkspaceLocal,
        setSelectedVaultDocId
    });
    const researchSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$research$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useResearchSlice"])({
        activeWorkspace,
        effectiveThreadId,
        setActiveThreadId,
        airGapped: settings.airGapped,
        ragConfig: settings.ragConfig,
        globalEnabledInThread: resolvedScope.globalEnabledInThread,
        updateActiveWorkspaceLocal
    });
    const studioSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$studio$2d$tools$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStudioToolsSlice"])({
        activeWorkspace,
        updateActiveWorkspaceLocal
    });
    const globalSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlobalLibraryActions"])({
        globalLibrary,
        setGlobalLibrary,
        setSelectedGlobalDocId,
        activeWorkspace,
        airGapped: settings.airGapped,
        rotateGlobalLibraryDek: vault.rotateGlobalLibraryDek
    });
    const rotateActiveWorkspaceEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[rotateActiveWorkspaceEncryptionKey]": async (targetWorkspaceId)=>{
            const res = await vault.rotateActiveWorkspaceDek(targetWorkspaceId || activeWorkspace.id);
            if (res) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("کلید رمزنگاری فضای کاری با موفقیت چرخش یافت.");
                return true;
            }
            return false;
        }
    }["useWorkspaceStore.useCallback[rotateActiveWorkspaceEncryptionKey]"], [
        vault,
        activeWorkspace.id
    ]);
    const wipeEncryptedLocalCache = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useWorkspaceStore.useCallback[wipeEncryptedLocalCache]": async ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                window.localStorage.removeItem("lenz-workspace-state-v1");
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("حافظه نهان محلی پاک‌سازی شد.");
        }
    }["useWorkspaceStore.useCallback[wipeEncryptedLocalCache]"], []);
    return {
        workspaces,
        activeWorkspace,
        selectWorkspace,
        createWorkspace,
        renameActiveWorkspace,
        deleteWorkspace,
        effectiveThreadId,
        setActiveThreadId,
        selectedVaultDocId,
        setSelectedVaultDocId,
        globalLibrary,
        selectedGlobalDocId,
        setSelectedGlobalDocId,
        resolvedScope,
        darkMode,
        toggleTheme,
        toggleAllScope,
        toggleDocumentScope,
        toggleFolderScope,
        focusScopeOnDocument,
        toggleWorkspaceGlobalLibrary,
        toggleWorkspaceGlobalScopeAll,
        toggleWorkspaceGlobalFolderScope,
        toggleWorkspaceGlobalDocScope,
        rotateActiveWorkspaceEncryptionKey,
        wipeEncryptedLocalCache,
        ...settings,
        ...docsSlice,
        ...researchSlice,
        ...studioSlice,
        ...globalSlice
    };
}
_s(useWorkspaceStore, "B/063e6l7EyV20o2CmT6mN7G1R8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$settings$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSettingsSlice"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$documents$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDocumentsSlice"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$research$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useResearchSlice"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$studio$2d$tools$2d$slice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useStudioToolsSlice"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlobalLibraryActions"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/vault-dialogs.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VaultDialogs",
    ()=>VaultDialogs
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/copy.js [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/download.js [app-client] (ecmascript) <export default as Download>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye.js [app-client] (ecmascript) <export default as Eye>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye-off.js [app-client] (ecmascript) <export default as EyeOff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/key-round.js [app-client] (ecmascript) <export default as KeyRound>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock.js [app-client] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.js [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-alert.js [app-client] (ecmascript) <export default as ShieldAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-client] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock-open.js [app-client] (ecmascript) <export default as Unlock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/dialog.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/input.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-client] (ecmascript)");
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
function downloadRecoveryKeyFile(recoveryKey, identityLabel) {
    const lines = [
        "Lenz Research — Zero-Knowledge Vault Recovery Key",
        "==================================================",
        "Account / Scope: ".concat(identityLabel),
        "Generated At (UTC): ".concat(new Date().toISOString()),
        "",
        "RECOVERY KEY: ".concat(recoveryKey),
        "",
        "IMPORTANT: Store this file offline (e.g., encrypted USB or printed paper).",
        "Lenz Research never stores your passphrase or recovery key on any server."
    ].join("\n");
    const blob = new Blob([
        lines
    ], {
        type: "text/plain;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lenz-vault-recovery-key.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
function VaultDialogs(param) {
    let { workspaceIds } = param;
    var _vault_stepUpPrompt;
    _s();
    const { user, logout, authBusy } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"])();
    // Unlock overlay state
    const [unlockMode, setUnlockMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("passphrase");
    const [unlockSecret, setUnlockSecret] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [showUnlockSecret, setShowUnlockSecret] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [unlockError, setUnlockError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [cooldownRemainingSec, setCooldownRemainingSec] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    // Setup modal state
    const [setupStep, setSetupStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const [setupPassphrase, setSetupPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [setupConfirm, setSetupConfirm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [showSetupPassphrase, setShowSetupPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [setupError, setSetupError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [generatedRecoveryKey, setGeneratedRecoveryKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [copiedRecovery, setCopiedRecovery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [confirmedSaved, setConfirmedSaved] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // Step-up dialog state
    const [stepUpPassphrase, setStepUpPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [stepUpError, setStepUpError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [stepUpBusy, setStepUpBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const strength = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "VaultDialogs.useMemo[strength]": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluatePassphraseStrength"])(setupPassphrase)
    }["VaultDialogs.useMemo[strength]"], [
        setupPassphrase
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "VaultDialogs.useEffect": ()=>{
            if (!vault.lockoutUntilMs) {
                setCooldownRemainingSec(0);
                return;
            }
            const tick = {
                "VaultDialogs.useEffect.tick": ()=>{
                    var _vault_lockoutUntilMs;
                    const diff = Math.max(0, Math.ceil((((_vault_lockoutUntilMs = vault.lockoutUntilMs) !== null && _vault_lockoutUntilMs !== void 0 ? _vault_lockoutUntilMs : 0) - Date.now()) / 1000));
                    setCooldownRemainingSec(diff);
                }
            }["VaultDialogs.useEffect.tick"];
            tick();
            const timer = window.setInterval(tick, 1000);
            return ({
                "VaultDialogs.useEffect": ()=>window.clearInterval(timer)
            })["VaultDialogs.useEffect"];
        }
    }["VaultDialogs.useEffect"], [
        vault.lockoutUntilMs
    ]);
    const identityLabel = (user === null || user === void 0 ? void 0 : user.email) || "پژوهش محلی (این مرورگر)";
    const handleUnlockSubmit = async (e)=>{
        e.preventDefault();
        if (!unlockSecret.trim()) {
            setUnlockError(unlockMode === "passphrase" ? "لطفاً عبارت عبور گاوصندوق را وارد کنید." : "لطفاً کلید بازیابی اضطراری را وارد کنید.");
            return;
        }
        setUnlockError(null);
        try {
            await vault.unlockVault(unlockSecret, unlockMode);
            setUnlockSecret("");
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(unlockMode === "recovery" ? "گاوصندوق با کلید بازیابی باز شد؛ لطفاً در مرکز امنیت عبارت عبور جدید تنظیم کنید." : "گاوصندوق رمزنگاری بازگشایی شد.");
        } catch (err) {
            setUnlockError(err instanceof Error ? err.message : "بازگشایی گاوصندوق ناموفق بود.");
        }
    };
    const handleSetupCreate = async (e)=>{
        e.preventDefault();
        if (!strength.valid) {
            var _strength_issues_;
            setSetupError((_strength_issues_ = strength.issues[0]) !== null && _strength_issues_ !== void 0 ? _strength_issues_ : "عبارت عبور حداقل الزامات امنیتی را ندارد.");
            return;
        }
        if (setupPassphrase !== setupConfirm) {
            setSetupError("عبارت عبور و تکرار آن یکسان نیستند.");
            return;
        }
        setSetupError(null);
        try {
            const recoveryKey = await vault.setupVault(setupPassphrase, workspaceIds);
            setGeneratedRecoveryKey(recoveryKey);
            setSetupStep(2);
            setSetupPassphrase("");
            setSetupConfirm("");
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("گاوصندوق رمزنگاری صفر-دانش ایجاد شد.");
        } catch (err) {
            setSetupError(err instanceof Error ? err.message : "ایجاد گاوصندوق با خطا مواجه شد.");
        }
    };
    const handleCloseSetupModal = ()=>{
        if (setupStep === 2 && !confirmedSaved) return;
        setSetupStep(1);
        setSetupPassphrase("");
        setSetupConfirm("");
        setSetupError(null);
        setGeneratedRecoveryKey(null);
        setConfirmedSaved(false);
        setCopiedRecovery(false);
        vault.closeSetupDialog();
    };
    const handleStepUpPassphrase = async (e)=>{
        e.preventDefault();
        if (!stepUpPassphrase.trim()) {
            setStepUpError("وارد کردن گذرواژه حساب کاربری الزامی است.");
            return;
        }
        setStepUpBusy(true);
        setStepUpError(null);
        try {
            const ok = await vault.completeStepUpWithPassword(stepUpPassphrase);
            if (ok) {
                setStepUpPassphrase("");
            } else {
                setStepUpError("گذرواژه واردشده نادرست است.");
            }
        } finally{
            setStepUpBusy(false);
        }
    };
    const lockReasonText = vault.lockReason === "idle" ? "قفل خودکار پس از ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(vault.idleTimeoutMinutes), " دقیقه عدم فعالیت برای محافظت از اسناد شما.") : vault.lockReason === "manual" ? "گاوصندوق به‌صورت دستی قفل و کلیدهای رمزنگاری از حافظه موقت پاک شدند." : "برای دسترسی به اسناد رمزنگاری‌شده، عبارت عبور یا کلید بازیابی خود را وارد کنید.";
    const strengthColors = [
        "bg-destructive",
        "bg-destructive/80",
        "bg-saffron",
        "bg-primary",
        "bg-emerald-600 dark:bg-emerald-500"
    ];
    var _vault_stepUpPrompt_actionLabel;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            vault.status === "locked" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "dialog",
                "aria-modal": "true",
                "aria-labelledby": "vault-lock-title",
                className: "fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-5 shadow-xl",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl bg-primary/10 p-2.5 text-primary shrink-0",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                        className: "h-5 w-5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                        lineNumber: 229,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 228,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1 min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                            id: "vault-lock-title",
                                            className: "text-base font-bold text-foreground",
                                            children: "گاوصندوق رمزنگاری لنز قفل است"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 232,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-muted-foreground leading-relaxed",
                                            children: lockReasonText
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 238,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[11px] text-muted-foreground pt-0.5 truncate",
                                            children: [
                                                identityLabel,
                                                " · AES-256-GCM · نسخه کلید",
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "persian-nums",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(vault.keyVersion || 1)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 243,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 241,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 231,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 227,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            role: "tablist",
                            "aria-label": "روش بازگشایی گاوصندوق",
                            className: "grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-background/70 p-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    role: "tab",
                                    "aria-selected": unlockMode === "passphrase",
                                    onClick: ()=>{
                                        setUnlockMode("passphrase");
                                        setUnlockSecret("");
                                        setUnlockError(null);
                                    },
                                    className: "min-h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer ".concat(unlockMode === "passphrase" ? "bg-card text-foreground border border-border" : "text-muted-foreground hover:text-foreground"),
                                    children: "عبارت عبور"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 255,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    role: "tab",
                                    "aria-selected": unlockMode === "recovery",
                                    onClick: ()=>{
                                        setUnlockMode("recovery");
                                        setUnlockSecret("");
                                        setUnlockError(null);
                                    },
                                    className: "min-h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer ".concat(unlockMode === "recovery" ? "bg-card text-foreground border border-border" : "text-muted-foreground hover:text-foreground"),
                                    children: "کلید بازیابی اضطراری"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 272,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 250,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleUnlockSubmit,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "vault-unlock-secret",
                                            className: "text-xs font-medium text-foreground",
                                            children: unlockMode === "passphrase" ? "عبارت عبور گاوصندوق" : "کلید بازیابی (۸ بخش ۶ کاراکتری)"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 293,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "relative",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "vault-unlock-secret",
                                                    type: unlockMode === "recovery" || showUnlockSecret ? "text" : "password",
                                                    dir: unlockMode === "recovery" ? "ltr" : "auto",
                                                    autoComplete: "current-password",
                                                    disabled: vault.isVaultBusy || cooldownRemainingSec > 0,
                                                    value: unlockSecret,
                                                    onChange: (e)=>{
                                                        setUnlockSecret(e.target.value);
                                                        if (unlockError) setUnlockError(null);
                                                    },
                                                    placeholder: unlockMode === "passphrase" ? "عبارت عبور خصوصی خود را وارد کنید…" : "XXXXXX-XXXXXX-XXXXXX-...",
                                                    className: unlockMode === "recovery" ? "font-mono text-xs" : "pl-10"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 302,
                                                    columnNumber: 19
                                                }, this),
                                                unlockMode === "passphrase" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setShowUnlockSecret((v)=>!v),
                                                    "aria-label": showUnlockSecret ? "پنهان‌کردن عبارت عبور" : "نمایش عبارت عبور",
                                                    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
                                                    children: showUnlockSecret ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__["EyeOff"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 340,
                                                        columnNumber: 25
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 342,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 329,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 301,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 292,
                                    columnNumber: 15
                                }, this),
                                cooldownRemainingSec > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive persian-nums",
                                    children: [
                                        "قفل موقت امنیتی فعال است. لطفاً",
                                        " ",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(cooldownRemainingSec),
                                        " ثانیه دیگر دوباره تلاش کنید."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 350,
                                    columnNumber: 17
                                }, this),
                                unlockError && cooldownRemainingSec === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive",
                                    children: unlockError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 361,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "submit",
                                    disabled: vault.isVaultBusy || cooldownRemainingSec > 0,
                                    className: "w-full min-h-10",
                                    children: vault.isVaultBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                className: "h-4 w-4 animate-spin"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 376,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "در حال مشتق‌سازی کلید (PBKDF2)…"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 377,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__["Unlock"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 381,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "بازگشایی گاوصندوق"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 382,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 369,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 291,
                            columnNumber: 13
                        }, this),
                        user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "pt-3 border-t border-border flex items-center justify-between gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[11px] text-muted-foreground",
                                    children: "کلیدهای رمزنگاری تنها در حافظه موقت مرورگر بازگشایی می‌شوند."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 390,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "button",
                                    variant: "ghost",
                                    size: "sm",
                                    disabled: authBusy,
                                    onClick: ()=>{
                                        void logout().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("خروج و پاک‌سازی حافظه مرورگر انجام شد.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                    },
                                    className: "text-xs text-muted-foreground hover:text-destructive shrink-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                            className: "h-3.5 w-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 407,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "خروج از حساب"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 408,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 393,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 389,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                    lineNumber: 226,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                lineNumber: 220,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Dialog"], {
                open: vault.isSetupDialogOpen,
                onOpenChange: (open)=>{
                    if (!open) handleCloseSetupModal();
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogContent"], {
                    className: "sm:max-w-lg",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"], {
                                            className: "h-5 w-5 text-primary"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 426,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: setupStep === 1 ? "راه‌اندازی گاوصندوق رمزنگاری صفر-دانش" : "ذخیره کلید بازیابی اضطراری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 427,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 425,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                    children: setupStep === 1 ? "اسناد، جداول، فکت‌های عددی و گفت‌وگوهای شما پیش از ذخیره در حافظه محلی و پایگاه داده با AES-256-GCM رمزنگاری می‌شوند." : "این کلید تنها یک‌بار در این مرحله نمایش داده می‌شود. بدون عبارت عبور یا این کلید، هیچ سروری قادر به بازیابی اسناد نیست."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 433,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 424,
                            columnNumber: 11
                        }, this),
                        setupStep === 1 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleSetupCreate,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "setup-passphrase",
                                            className: "text-xs font-medium text-foreground",
                                            children: "عبارت عبور گاوصندوق (حداقل ۱۲ کاراکتر)"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 443,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "relative",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "setup-passphrase",
                                                    type: showSetupPassphrase ? "text" : "password",
                                                    autoComplete: "new-password",
                                                    value: setupPassphrase,
                                                    onChange: (e)=>{
                                                        setSetupPassphrase(e.target.value);
                                                        if (setupError) setSetupError(null);
                                                    },
                                                    placeholder: "مثلاً: ترکیب حروف فارسی/لاتین، اعداد و نشانه‌ها",
                                                    className: "pl-10"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 450,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setShowSetupPassphrase((v)=>!v),
                                                    "aria-label": showSetupPassphrase ? "پنهان‌کردن عبارت عبور جدید" : "نمایش عبارت عبور جدید",
                                                    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
                                                    children: showSetupPassphrase ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__["EyeOff"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 473,
                                                        columnNumber: 23
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 475,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 462,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 449,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5 pt-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid grid-cols-4 gap-1.5",
                                                    children: [
                                                        1,
                                                        2,
                                                        3,
                                                        4
                                                    ].map((seg)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "h-1.5 rounded-full transition-colors ".concat(strength.score >= seg ? strengthColors[strength.score] : "bg-border")
                                                        }, seg, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 484,
                                                            columnNumber: 23
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 482,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between text-[11px]",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-muted-foreground",
                                                            children: [
                                                                "قدرت عبارت عبور:",
                                                                " ",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                    className: "text-foreground",
                                                                    children: strength.label
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                                    lineNumber: 497,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 495,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-muted-foreground persian-nums",
                                                            children: [
                                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(setupPassphrase.length),
                                                                " کاراکتر"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 501,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 494,
                                                    columnNumber: 19
                                                }, this),
                                                strength.issues.length > 0 && setupPassphrase.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                                    className: "space-y-0.5 text-[11px] text-muted-foreground",
                                                    children: strength.issues.map((issue)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                            children: [
                                                                "• ",
                                                                issue
                                                            ]
                                                        }, issue, true, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 508,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 506,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 481,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 442,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "setup-passphrase-confirm",
                                            className: "text-xs font-medium text-foreground",
                                            children: "تکرار عبارت عبور"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 516,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                            id: "setup-passphrase-confirm",
                                            type: showSetupPassphrase ? "text" : "password",
                                            autoComplete: "new-password",
                                            value: setupConfirm,
                                            onChange: (e)=>{
                                                setSetupConfirm(e.target.value);
                                                if (setupError) setSetupError(null);
                                            },
                                            placeholder: "عبارت عبور را دوباره وارد کنید"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 522,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 515,
                                    columnNumber: 15
                                }, this),
                                setupError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: setupError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 536,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "button",
                                            variant: "outline",
                                            onClick: handleCloseSetupModal,
                                            disabled: vault.isVaultBusy,
                                            children: "انصراف"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 542,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            disabled: vault.isVaultBusy || !strength.valid || setupPassphrase !== setupConfirm,
                                            children: vault.isVaultBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 560,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال ساخت کلیدها…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 561,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__["KeyRound"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 565,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "ساخت گاوصندوق و کلید بازیابی"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 566,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true)
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 550,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 541,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 441,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-border bg-background/80 p-4 space-y-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs font-medium text-muted-foreground",
                                            children: "کلید بازیابی اضطراری (۲۵۶ بیتی):"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 575,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            dir: "ltr",
                                            className: "font-mono text-xs sm:text-[13px] font-semibold text-foreground select-all leading-relaxed",
                                            children: generatedRecoveryKey === null || generatedRecoveryKey === void 0 ? void 0 : generatedRecoveryKey.split("-").map((group, idx, arr)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].Fragment, {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "whitespace-nowrap",
                                                            children: [
                                                                group,
                                                                idx < arr.length - 1 ? "-" : ""
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 584,
                                                            columnNumber: 23
                                                        }, this),
                                                        idx < arr.length - 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("wbr", {}, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 588,
                                                            columnNumber: 48
                                                        }, this)
                                                    ]
                                                }, "".concat(group, "-").concat(idx), true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 583,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 578,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap gap-2 pt-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "button",
                                                    variant: "outline",
                                                    size: "sm",
                                                    onClick: ()=>{
                                                        var _navigator_clipboard;
                                                        if (!generatedRecoveryKey) return;
                                                        void ((_navigator_clipboard = navigator.clipboard) === null || _navigator_clipboard === void 0 ? void 0 : _navigator_clipboard.writeText(generatedRecoveryKey).then(()=>{
                                                            setCopiedRecovery(true);
                                                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("کلید بازیابی کپی شد.");
                                                        }));
                                                    },
                                                    children: [
                                                        copiedRecovery ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                            className: "h-3.5 w-3.5 text-primary"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 608,
                                                            columnNumber: 23
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                            className: "h-3.5 w-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 610,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: copiedRecovery ? "کپی شد" : "کپی کلید"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 612,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 593,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "button",
                                                    variant: "outline",
                                                    size: "sm",
                                                    onClick: ()=>{
                                                        if (!generatedRecoveryKey) return;
                                                        downloadRecoveryKeyFile(generatedRecoveryKey, identityLabel);
                                                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("فایل پشتیبان کلید بازیابی دانلود شد.");
                                                    },
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"], {
                                                            className: "h-3.5 w-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 627,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "دانلود فایل پشتیبان (.txt)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 628,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 614,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 592,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 574,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "flex items-start gap-2.5 text-xs text-foreground cursor-pointer select-none",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "checkbox",
                                            checked: confirmedSaved,
                                            onChange: (e)=>setConfirmedSaved(e.target.checked),
                                            className: "mt-0.5 h-4 w-4 accent-primary rounded cursor-pointer"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 634,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "leading-relaxed",
                                            children: "کلید بازیابی را در جای امن (آفلاین) ذخیره کردم و می‌دانم بدون عبارت عبور یا این کلید، امکان بازیابی اطلاعات وجود ندارد."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 640,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 633,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                        type: "button",
                                        disabled: !confirmedSaved,
                                        onClick: handleCloseSetupModal,
                                        className: "w-full sm:w-auto",
                                        children: "تکمیل و ورود به محیط رمزنگاری‌شده"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                        lineNumber: 647,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 646,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 573,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                    lineNumber: 423,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                lineNumber: 417,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Dialog"], {
                open: vault.stepUpPrompt !== null,
                onOpenChange: (open)=>{
                    if (!open) {
                        setStepUpPassphrase("");
                        setStepUpError(null);
                        vault.cancelStepUp();
                    }
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogContent"], {
                    className: "sm:max-w-md",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
                                            className: "h-5 w-5 text-saffron"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 675,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "تأیید هویت مجدد برای عملیات حساس"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 676,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 674,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                    children: [
                                        "برای اجرای «",
                                        (_vault_stepUpPrompt_actionLabel = (_vault_stepUpPrompt = vault.stepUpPrompt) === null || _vault_stepUpPrompt === void 0 ? void 0 : _vault_stepUpPrompt.actionLabel) !== null && _vault_stepUpPrompt_actionLabel !== void 0 ? _vault_stepUpPrompt_actionLabel : "عملیات حساس",
                                        "»، تأیید تازگی نشست شما الزامی است."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 678,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 673,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleStepUpPassphrase,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "stepup-passphrase",
                                            className: "text-xs font-medium text-foreground",
                                            children: "گذرواژه حساب کاربری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 686,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                            id: "stepup-passphrase",
                                            type: "password",
                                            value: stepUpPassphrase,
                                            onChange: (e)=>{
                                                setStepUpPassphrase(e.target.value);
                                                if (stepUpError) setStepUpError(null);
                                            },
                                            placeholder: "عبارت عبور فعلی را وارد کنید"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 692,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 685,
                                    columnNumber: 15
                                }, this),
                                stepUpError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: stepUpError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 704,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "button",
                                            variant: "outline",
                                            disabled: stepUpBusy,
                                            onClick: ()=>{
                                                setStepUpPassphrase("");
                                                setStepUpError(null);
                                                vault.cancelStepUp();
                                            },
                                            children: "انصراف"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 709,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            disabled: stepUpBusy,
                                            children: stepUpBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 724,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال بررسی…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 725,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "تأیید و ادامه"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 728,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 721,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 708,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 684,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                    lineNumber: 672,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                lineNumber: 662,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true);
}
_s(VaultDialogs, "h+NH9rqGf3FvlcsWsnc08/+N7Y0=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"]
    ];
});
_c = VaultDialogs;
var _c;
__turbopack_context__.k.register(_c, "VaultDialogs");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=components_workspace_322f2c1c._.js.map