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
const NavigationRail = /*#__PURE__*/ _s(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].memo(_c = _s(function NavigationRail(param) {
    let { activeNav, onSelectNav, workspaces, activeWorkspace, globalDocCount = 0, pendingInviteCount = 0, onSelectWorkspace, onShareWorkspace, onOpenCreateWorkspace, onOpenRenameWorkspace, onDeleteWorkspace, darkMode, onToggleTheme, airGapped, onCloseMobileMenu } = param;
    _s();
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
                                            lineNumber: 68,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 67,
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
                                                lineNumber: 71,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                dir: "ltr",
                                                className: "text-[10px] font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap",
                                                children: "Lenz Research"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 74,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 70,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 66,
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
                                    lineNumber: 89,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 83,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 65,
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
                                                lineNumber: 103,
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
                                                        lineNumber: 105,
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
                                                        lineNumber: 108,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 104,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 102,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                        className: "h-4 w-4 text-muted-foreground transition-transform duration-150 shrink-0 ".concat(wsSwitcherOpen ? "rotate-180" : "")
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 114,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 96,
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
                                                            lineNumber: 142,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "truncate font-medium text-foreground",
                                                            children: ws.name
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 144,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 132,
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
                                                        lineNumber: 159,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 149,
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
                                                        lineNumber: 169,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 163,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, ws.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 126,
                                            columnNumber: 19
                                        }, this);
                                    }),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Separator"], {
                                        className: "my-1"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 175,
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
                                                        lineNumber: 187,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "فضای جدید"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 188,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 177,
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
                                                        lineNumber: 200,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "تغییر نام"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 201,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 190,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 176,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 122,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 95,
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
                                        lineNumber: 214,
                                        columnNumber: 43
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "px-3 text-[10.5px] font-semibold text-muted-foreground",
                                        children: groupKey === "workspace" ? "فضای کاری فعال" : "سراسری و امنیت"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 215,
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
                                                    lineNumber: 236,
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
                                                                    lineNumber: 245,
                                                                    columnNumber: 27
                                                                }, this),
                                                                item.id === "global-library" && globalDocCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[11px] font-normal text-muted-foreground persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(globalDocCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 249,
                                                                    columnNumber: 29
                                                                }, this),
                                                                item.id === "access" && pendingInviteCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    title: "دعوت‌نامه‌های در انتظار پاسخ",
                                                                    className: "text-[11px] font-semibold text-primary persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(pendingInviteCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 254,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 244,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "block text-[11px] font-normal text-muted-foreground mt-0.5 truncate",
                                                            children: item.caption
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 262,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 243,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, item.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 222,
                                            columnNumber: 21
                                        }, this);
                                    })
                                ]
                            }, groupKey, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 213,
                                columnNumber: 15
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 209,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 63,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-3 pt-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 277,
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
                                        lineNumber: 289,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"], {
                                        className: "h-4 w-4 text-primary"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 291,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: darkMode ? "حالت روز آهارمهره" : "حالت شب لاجوردی"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 293,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 287,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[11px] text-muted-foreground",
                                children: "تغییر"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 295,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 279,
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
                                    lineNumber: 300,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 299,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs font-semibold text-foreground truncate",
                                        children: "میز کار محرمانه"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 310,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-[11px] text-muted-foreground truncate",
                                        children: airGapped ? "ذخیره محلی · بدون حساب" : "متصل به درگاه مجاز"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 313,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 309,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 298,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 276,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/navigation-rail.tsx",
        lineNumber: 62,
        columnNumber: 5
    }, this);
}, "ebcpzN6rPfj4bLAJnJKqdnIGR6c=")), "ebcpzN6rPfj4bLAJnJKqdnIGR6c=");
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api-client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/global-library-repository.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/trash-manager.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/document-id-rebinder.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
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
function useGlobalLibraryActions(param) {
    let { globalLibrary, setGlobalLibrary, selectedGlobalDocId, setSelectedGlobalDocId, activeWorkspace, airGapped, ragConfig, uid, vaultStatus, getVaultEncryptionContext, logSecurityEvent, requestStepUp, rotateGlobalLibraryDek } = param;
    _s();
    const [pendingDuplicateQueue, setPendingDuplicateQueue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const libraryRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(globalLibrary);
    libraryRef.current = globalLibrary;
    var _pendingDuplicateQueue_;
    const pendingDuplicateUpload = (_pendingDuplicateQueue_ = pendingDuplicateQueue[0]) !== null && _pendingDuplicateQueue_ !== void 0 ? _pendingDuplicateQueue_ : null;
    const commitUploadedGlobalFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]": async (params)=>{
            const { file, targetFolderId, sha256, foldersSnapshot } = params;
            const safeName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeSafeFilename"])(file.name).sanitized;
            const format = guessFormat(safeName);
            var _params_titleOverride;
            const docTitle = ((_params_titleOverride = params.titleOverride) !== null && _params_titleOverride !== void 0 ? _params_titleOverride : safeName.replace(/\.[^.]+$/, "")).trim() || safeName;
            const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, foldersSnapshot) || undefined;
            const tempId = "gdoc-up-".concat(Date.now(), "-").concat(Math.random().toString(36).slice(2, 6));
            const optimisticDoc = {
                id: tempId,
                title: docTitle,
                format,
                folderId: targetFolderId,
                folderPath,
                origin: "global",
                originLabel: "مخزن سراسری",
                contentSha256: sha256,
                supersedesDocId: params.supersedesDocId,
                status: format === "audio" ? "transcribing" : "indexing",
                sizeBytes: Math.max(1024, file.size),
                updatedAt: "در حال پردازش و رمزنگاری…",
                summary: "در حال استخراج ساختار و نمایه‌سازی در مخزن سراسری (".concat(safeName, ")…"),
                chunks: []
            };
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        documents: [
                            optimisticDoc,
                            ...prev.documents
                        ]
                    })
            }["useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]"]);
            setSelectedGlobalDocId(tempId);
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postUploadBinaryFile"])({
                    file,
                    folderId: targetFolderId,
                    folders: foldersSnapshot,
                    ragConfig,
                    airGapped,
                    isGlobal: true,
                    quotaLimitBytes: libraryRef.current.quotaLimitBytes,
                    supersedesDocId: params.supersedesDocId
                });
                var _params_titleOverride1, _res_document_contentSha256, _params_supersedesDocId;
                const finalDoc = {
                    ...res.document,
                    id: res.document.id || tempId,
                    title: (_params_titleOverride1 = params.titleOverride) !== null && _params_titleOverride1 !== void 0 ? _params_titleOverride1 : res.document.title,
                    folderId: targetFolderId,
                    folderPath,
                    origin: "global",
                    originLabel: "مخزن سراسری",
                    contentSha256: (_res_document_contentSha256 = res.document.contentSha256) !== null && _res_document_contentSha256 !== void 0 ? _res_document_contentSha256 : sha256,
                    supersedesDocId: (_params_supersedesDocId = params.supersedesDocId) !== null && _params_supersedesDocId !== void 0 ? _params_supersedesDocId : res.document.supersedesDocId
                };
                setGlobalLibrary({
                    "useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]": (prev)=>({
                            ...prev,
                            updatedAt: "هم‌اکنون",
                            documents: prev.documents.map({
                                "useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]": (d)=>d.id === tempId ? finalDoc : d
                            }["useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]"])
                        })
                }["useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]"]);
                setSelectedGlobalDocId(finalDoc.id);
                void logSecurityEvent("global_file_uploaded", "info", "سند «".concat(finalDoc.title, "» در ").concat(folderPath !== null && folderPath !== void 0 ? folderPath : "ریشه مخزن سراسری", " بارگذاری شد."));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(finalDoc.title, "» در مخزن سراسری آماده است."));
            } catch (err) {
                const reason = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "بارگذاری سند در مخزن سراسری با خطا مواجه شد.";
                setGlobalLibrary({
                    "useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]": (prev)=>({
                            ...prev,
                            documents: prev.documents.map({
                                "useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]": (d)=>d.id === tempId ? {
                                        ...d,
                                        status: "failed",
                                        updatedAt: "خطا در پردازش",
                                        summary: reason
                                    } : d
                            }["useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]"])
                        })
                }["useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(reason);
            }
        }
    }["useGlobalLibraryActions.useCallback[commitUploadedGlobalFile]"], [
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    // ─── Directory Governance CRUD ──────────────────────────────────────────────
    const addGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[addGlobalFolder]": async (input)=>{
            var _input_policy;
            const current = libraryRef.current;
            if (current.folders.length >= __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]) {
                const error = "حداکثر تعداد پوشه‌های مخزن سراسری (".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]), ") تکمیل شده است.");
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(error);
                return {
                    ok: false,
                    error
                };
            }
            if (input.parentId) {
                const parentCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(input.parentId, current.folders, "create_child");
                if (!parentCheck.allowed) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(parentCheck.reason);
                    return {
                        ok: false,
                        error: parentCheck.reason
                    };
                }
            }
            var _input_policy_allowUploads, _ref;
            const normalizedPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])({
                ...input.policy,
                allowUploads: (_ref = (_input_policy_allowUploads = (_input_policy = input.policy) === null || _input_policy === void 0 ? void 0 : _input_policy.allowUploads) !== null && _input_policy_allowUploads !== void 0 ? _input_policy_allowUploads : input.allowUploads) !== null && _ref !== void 0 ? _ref : true
            });
            const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["validateAndCreateFolder"])(current.folders, {
                name: input.name,
                parentId: input.parentId,
                description: input.description,
                allowUploads: normalizedPolicy.allowUploads,
                policy: normalizedPolicy,
                maxFolders: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]
            });
            if (!localCheck.ok) {
                var _localCheck_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_localCheck_error = localCheck.error) !== null && _localCheck_error !== void 0 ? _localCheck_error : "ایجاد پوشه ممکن نیست.");
                return {
                    ok: false,
                    error: localCheck.error
                };
            }
            let createdFolder = localCheck.data.folder;
            let nextFolders = localCheck.data.folders;
            try {
                const apiRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                    action: "create",
                    folders: current.folders,
                    name: input.name,
                    parentId: input.parentId,
                    description: input.description,
                    allowUploads: normalizedPolicy.allowUploads,
                    policy: normalizedPolicy,
                    isGlobal: true
                });
                if (apiRes.folder && apiRes.folders) {
                    createdFolder = apiRes.folder;
                    nextFolders = apiRes.folders;
                }
            } catch (err) {
                if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err.message);
                    return {
                        ok: false,
                        error: err.message
                    };
                }
            }
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[addGlobalFolder]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        folders: nextFolders,
                        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents, nextFolders)
                    })
            }["useGlobalLibraryActions.useCallback[addGlobalFolder]"]);
            void logSecurityEvent("global_folder_policy_changed", "info", "پوشه سراسری «".concat(createdFolder.name, "» ایجاد شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه «".concat(createdFolder.name, "» در مخزن سراسری ایجاد شد."));
            return {
                ok: true,
                folder: createdFolder
            };
        }
    }["useGlobalLibraryActions.useCallback[addGlobalFolder]"], [
        logSecurityEvent,
        setGlobalLibrary
    ]);
    const updateGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[updateGlobalFolder]": async (input)=>{
            const current = libraryRef.current;
            const existing = current.folders.find({
                "useGlobalLibraryActions.useCallback[updateGlobalFolder].existing": (f)=>f.id === input.folderId
            }["useGlobalLibraryActions.useCallback[updateGlobalFolder].existing"]);
            if (!existing) {
                return {
                    ok: false,
                    error: "پوشه انتخاب‌شده یافت نشد."
                };
            }
            const prevPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])(existing.policy, existing.allowUploads);
            var _input_policy_allowUploads, _ref, _input_allowUploads;
            const nextPolicy = input.policy ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])({
                ...prevPolicy,
                ...input.policy,
                allowUploads: (_ref = (_input_policy_allowUploads = input.policy.allowUploads) !== null && _input_policy_allowUploads !== void 0 ? _input_policy_allowUploads : input.allowUploads) !== null && _ref !== void 0 ? _ref : prevPolicy.allowUploads
            }, (_input_allowUploads = input.allowUploads) !== null && _input_allowUploads !== void 0 ? _input_allowUploads : prevPolicy.allowUploads) : input.allowUploads !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])({
                ...prevPolicy,
                allowUploads: input.allowUploads
            }, input.allowUploads) : prevPolicy;
            // Require step-up auth when relaxing Read-Only freeze or Legal Hold protection
            const relaxingGuard = prevPolicy.readOnly && !nextPolicy.readOnly || prevPolicy.preventDelete && !nextPolicy.preventDelete;
            if (relaxingGuard && (uid || vaultStatus === "unlocked")) {
                const approved = await requestStepUp("تغییر سیاست محافظتی پوشه «".concat(existing.name, "»"));
                if (!approved) {
                    return {
                        ok: false,
                        error: "تأیید هویت مجدد لغو شد."
                    };
                }
            }
            const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["validateAndUpdateFolder"])(current.folders, {
                folderId: input.folderId,
                name: input.name,
                parentId: input.parentId,
                description: input.description,
                allowUploads: nextPolicy.allowUploads,
                policy: nextPolicy
            });
            if (!localCheck.ok) {
                var _localCheck_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_localCheck_error = localCheck.error) !== null && _localCheck_error !== void 0 ? _localCheck_error : "به‌روزرسانی پوشه ناموفق بود.");
                return {
                    ok: false,
                    error: localCheck.error
                };
            }
            let nextFolders = localCheck.data.folders;
            try {
                const apiRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                    action: "update",
                    folders: current.folders,
                    folderId: input.folderId,
                    name: input.name,
                    parentId: input.parentId,
                    description: input.description,
                    allowUploads: nextPolicy.allowUploads,
                    policy: nextPolicy,
                    isGlobal: true
                });
                if (apiRes.folders) {
                    nextFolders = apiRes.folders;
                }
            } catch (err) {
                if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err.message);
                    return {
                        ok: false,
                        error: err.message
                    };
                }
            }
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[updateGlobalFolder]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        folders: nextFolders,
                        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents, nextFolders)
                    })
            }["useGlobalLibraryActions.useCallback[updateGlobalFolder]"]);
            var _input_name;
            void logSecurityEvent("global_folder_policy_changed", relaxingGuard ? "warning" : "info", "سیاست‌ها و تنظیمات پوشه سراسری «".concat((_input_name = input.name) !== null && _input_name !== void 0 ? _input_name : existing.name, "» به‌روزرسانی شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("تنظیمات و سیاست‌های پوشه ذخیره شد.");
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[updateGlobalFolder]"], [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const trashGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[trashGlobalFolder]": function(folderId) {
            let mode = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "move_up";
            const current = libraryRef.current;
            const folder = current.folders.find({
                "useGlobalLibraryActions.useCallback[trashGlobalFolder].folder": (f)=>f.id === folderId
            }["useGlobalLibraryActions.useCallback[trashGlobalFolder].folder"]);
            const trashMode = mode === "cascade" ? "trash_subtree" : "move_up";
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["moveFolderToGlobalTrash"])(current, folderId, trashMode);
            if (!res.ok) {
                var _res_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_res_error = res.error) !== null && _res_error !== void 0 ? _res_error : "انتقال پوشه به سطل بازیافت ممکن نیست.");
                return {
                    ok: false,
                    error: res.error
                };
            }
            const nextState = res.data.state;
            setGlobalLibrary(nextState);
            if (selectedGlobalDocId && !nextState.documents.some({
                "useGlobalLibraryActions.useCallback[trashGlobalFolder]": (d)=>d.id === selectedGlobalDocId
            }["useGlobalLibraryActions.useCallback[trashGlobalFolder]"])) {
                var _nextState_documents_;
                var _nextState_documents__id;
                setSelectedGlobalDocId((_nextState_documents__id = (_nextState_documents_ = nextState.documents[0]) === null || _nextState_documents_ === void 0 ? void 0 : _nextState_documents_.id) !== null && _nextState_documents__id !== void 0 ? _nextState_documents__id : null);
            }
            var _folder_name;
            void logSecurityEvent("global_file_trashed", "warning", "پوشه سراسری «".concat((_folder_name = folder === null || folder === void 0 ? void 0 : folder.name) !== null && _folder_name !== void 0 ? _folder_name : folderId, "» به سطل بازیافت منتقل شد."));
            var _folder_name1;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("پوشه «".concat((_folder_name1 = folder === null || folder === void 0 ? void 0 : folder.name) !== null && _folder_name1 !== void 0 ? _folder_name1 : "", "» به سطل بازیافت منتقل و از دسترسی تمام فضاهای کاری خارج شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[trashGlobalFolder]"], [
        logSecurityEvent,
        selectedGlobalDocId,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const restoreGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[restoreGlobalFolder]": (folderId)=>{
            const current = libraryRef.current;
            const target = current.trashedFolders.find({
                "useGlobalLibraryActions.useCallback[restoreGlobalFolder].target": (f)=>f.id === folderId
            }["useGlobalLibraryActions.useCallback[restoreGlobalFolder].target"]);
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["restoreFolderFromGlobalTrash"])(current, folderId);
            if (!res.ok) {
                var _res_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_res_error = res.error) !== null && _res_error !== void 0 ? _res_error : "بازیابی پوشه ناموفق بود.");
                return {
                    ok: false,
                    error: res.error
                };
            }
            setGlobalLibrary(res.data.state);
            var _target_name;
            void logSecurityEvent("global_file_restored", "info", "پوشه سراسری «".concat((_target_name = target === null || target === void 0 ? void 0 : target.name) !== null && _target_name !== void 0 ? _target_name : folderId, "» از سطل بازیافت بازیابی شد."));
            var _target_name1;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه «".concat((_target_name1 = target === null || target === void 0 ? void 0 : target.name) !== null && _target_name1 !== void 0 ? _target_name1 : "", "» بازیابی شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[restoreGlobalFolder]"], [
        logSecurityEvent,
        setGlobalLibrary
    ]);
    // ─── Global File Operations ─────────────────────────────────────────────────
    const uploadGlobalFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[uploadGlobalFiles]": async function(files) {
            let targetFolderId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : null;
            const list = Array.from(files);
            if (list.length === 0) return;
            const baseFolderId = targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
            const current = libraryRef.current;
            // Plan nested folders automatically for OS directory upload
            const relativePaths = list.map({
                "useGlobalLibraryActions.useCallback[uploadGlobalFiles].relativePaths": (f)=>{
                    var _webkitRelativePath;
                    return (_webkitRelativePath = f.webkitRelativePath) !== null && _webkitRelativePath !== void 0 ? _webkitRelativePath : "";
                }
            }["useGlobalLibraryActions.useCallback[uploadGlobalFiles].relativePaths"]);
            const hasRelativePaths = relativePaths.some({
                "useGlobalLibraryActions.useCallback[uploadGlobalFiles].hasRelativePaths": (p)=>p.includes("/")
            }["useGlobalLibraryActions.useCallback[uploadGlobalFiles].hasRelativePaths"]);
            let workingFolders = current.folders;
            let folderByIndex = list.map({
                "useGlobalLibraryActions.useCallback[uploadGlobalFiles].folderByIndex": ()=>baseFolderId
            }["useGlobalLibraryActions.useCallback[uploadGlobalFiles].folderByIndex"]);
            if (hasRelativePaths) {
                if (baseFolderId) {
                    const parentCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(baseFolderId, current.folders, "create_child");
                    if (!parentCheck.allowed) {
                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(parentCheck.reason);
                        return;
                    }
                }
                const planned = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["planRelativePathFolders"])(current.folders, baseFolderId, relativePaths);
                if (planned.createdFolders.length > 0) {
                    workingFolders = planned.folders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
                    setGlobalLibrary({
                        "useGlobalLibraryActions.useCallback[uploadGlobalFiles]": (prev)=>({
                                ...prev,
                                updatedAt: "هم‌اکنون",
                                folders: workingFolders,
                                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents, workingFolders)
                            })
                    }["useGlobalLibraryActions.useCallback[uploadGlobalFiles]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(planned.createdFolders.length), " زیرپوشه از ساختار سیستم‌عامل ایجاد شد."));
                }
                folderByIndex = relativePaths.map({
                    "useGlobalLibraryActions.useCallback[uploadGlobalFiles]": (relPath)=>{
                        var _planned_pathToFolderId_get;
                        return (_planned_pathToFolderId_get = planned.pathToFolderId.get(relPath)) !== null && _planned_pathToFolderId_get !== void 0 ? _planned_pathToFolderId_get : baseFolderId;
                    }
                }["useGlobalLibraryActions.useCallback[uploadGlobalFiles]"]);
            }
            let blockedCount = 0;
            let lastBlockedReason = "";
            const newDuplicatePrompts = [];
            for(let idx = 0; idx < list.length; idx += 1){
                const file = list[idx];
                var _folderByIndex_idx;
                const destFolderId = (_folderByIndex_idx = folderByIndex[idx]) !== null && _folderByIndex_idx !== void 0 ? _folderByIndex_idx : baseFolderId;
                const safeName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeSafeFilename"])(file.name).sanitized;
                const format = guessFormat(safeName);
                const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                    folderId: destFolderId,
                    folders: workingFolders,
                    existingDocuments: libraryRef.current.documents,
                    trashedDocuments: libraryRef.current.trashedDocuments,
                    fileName: safeName,
                    format,
                    sizeBytes: Math.max(1024, file.size),
                    quotaLimitBytes: libraryRef.current.quotaLimitBytes
                });
                if (!policyCheck.allowed) {
                    blockedCount += 1;
                    var _policyCheck_reason;
                    lastBlockedReason = (_policyCheck_reason = policyCheck.reason) !== null && _policyCheck_reason !== void 0 ? _policyCheck_reason : "سیاست پوشه مقصد اجازه بارگذاری نداد.";
                    continue;
                }
                const arrayBuf = await file.arrayBuffer();
                const sha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeSha256Hex"])(new Uint8Array(arrayBuf));
                const dup = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["findDuplicateBySha256"])(sha256, libraryRef.current.documents, libraryRef.current.trashedDocuments);
                if (dup.matched && dup.document) {
                    newDuplicatePrompts.push({
                        file,
                        targetFolderId: destFolderId,
                        sha256,
                        matchedDoc: dup.document,
                        matchedInTrash: dup.location === "trash"
                    });
                    continue;
                }
                await commitUploadedGlobalFile({
                    file,
                    targetFolderId: destFolderId,
                    sha256,
                    foldersSnapshot: workingFolders
                });
            }
            if (newDuplicatePrompts.length > 0) {
                setPendingDuplicateQueue({
                    "useGlobalLibraryActions.useCallback[uploadGlobalFiles]": (prev)=>[
                            ...prev,
                            ...newDuplicatePrompts
                        ]
                }["useGlobalLibraryActions.useCallback[uploadGlobalFiles]"]);
            }
            if (blockedCount > 0) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(blockedCount === 1 ? lastBlockedReason : "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(blockedCount), " فایل به دلیل قوانین امنیتی پوشه رد شد (").concat(lastBlockedReason, ")"));
            }
        }
    }["useGlobalLibraryActions.useCallback[uploadGlobalFiles]"], [
        commitUploadedGlobalFile,
        setGlobalLibrary
    ]);
    const resolvePendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[resolvePendingDuplicateUpload]": async (choice)=>{
            const currentItem = pendingDuplicateQueue[0];
            if (!currentItem) return;
            setPendingDuplicateQueue({
                "useGlobalLibraryActions.useCallback[resolvePendingDuplicateUpload]": (prev)=>prev.slice(1)
            }["useGlobalLibraryActions.useCallback[resolvePendingDuplicateUpload]"]);
            if (choice === "skip") {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("بارگذاری فایل تکراری «".concat(currentItem.file.name, "» صرف‌نظر شد."));
                return;
            }
            const baseTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeSafeFilename"])(currentItem.file.name).sanitized.replace(/\.[^.]+$/, "");
            await commitUploadedGlobalFile({
                file: currentItem.file,
                targetFolderId: currentItem.targetFolderId,
                sha256: currentItem.sha256,
                foldersSnapshot: libraryRef.current.folders,
                titleOverride: choice === "keep_both" ? "".concat(baseTitle, " (نسخه کپی)") : "".concat(baseTitle, " (نسخه جدید)"),
                supersedesDocId: choice === "new_version" ? currentItem.matchedDoc.id : undefined
            });
        }
    }["useGlobalLibraryActions.useCallback[resolvePendingDuplicateUpload]"], [
        commitUploadedGlobalFile,
        pendingDuplicateQueue
    ]);
    const cancelPendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[cancelPendingDuplicateUpload]": ()=>{
            setPendingDuplicateQueue({
                "useGlobalLibraryActions.useCallback[cancelPendingDuplicateUpload]": (prev)=>prev.slice(1)
            }["useGlobalLibraryActions.useCallback[cancelPendingDuplicateUpload]"]);
        }
    }["useGlobalLibraryActions.useCallback[cancelPendingDuplicateUpload]"], []);
    const addGlobalNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[addGlobalNote]": async (title, content, folderId)=>{
            const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
            const current = libraryRef.current;
            const sizeBytes = new Blob([
                content
            ]).size;
            const safeVirtualNoteName = "".concat(title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") || "note", ".md");
            const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: targetFolderId,
                folders: current.folders,
                existingDocuments: current.documents,
                trashedDocuments: current.trashedDocuments,
                fileName: safeVirtualNoteName,
                format: "note",
                sizeBytes,
                quotaLimitBytes: current.quotaLimitBytes
            });
            if (!policyCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(policyCheck.reason);
                return {
                    ok: false,
                    error: policyCheck.reason
                };
            }
            const sha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeSha256Hex"])(content);
            const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, current.folders) || undefined;
            const docId = "gdoc-note-".concat(Date.now());
            const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(content, {
                documentId: docId,
                documentTitle: title
            });
            const newDoc = {
                id: docId,
                title: title.trim(),
                format: "note",
                folderId: targetFolderId,
                folderPath,
                origin: "global",
                originLabel: "مخزن سراسری",
                contentSha256: sha256,
                status: "ready",
                sizeBytes: Math.max(512, sizeBytes),
                updatedAt: "هم‌اکنون",
                summary: content.slice(0, 160),
                parseStrategy: "text_layer",
                chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                chunks: structuredChunks.length > 0 ? structuredChunks : [
                    {
                        id: "gch-note-".concat(Date.now()),
                        position: 0,
                        section: "متن کامل یادداشت سراسری",
                        pageLabel: "مخزن سراسری",
                        text: content
                    }
                ]
            };
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[addGlobalNote]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        documents: [
                            newDoc,
                            ...prev.documents
                        ]
                    })
            }["useGlobalLibraryActions.useCallback[addGlobalNote]"]);
            setSelectedGlobalDocId(docId);
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                title: title.trim(),
                format: "note",
                rawText: content,
                folderId: targetFolderId,
                folders: current.folders,
                ragConfig,
                airGapped,
                isGlobal: true
            }).then({
                "useGlobalLibraryActions.useCallback[addGlobalNote]": (res)=>{
                    setGlobalLibrary({
                        "useGlobalLibraryActions.useCallback[addGlobalNote]": (prev)=>({
                                ...prev,
                                documents: prev.documents.map({
                                    "useGlobalLibraryActions.useCallback[addGlobalNote]": (d)=>{
                                        var _res_document_contentSha256;
                                        return d.id === docId ? {
                                            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(res.document, docId),
                                            folderId: targetFolderId,
                                            folderPath,
                                            origin: "global",
                                            originLabel: "مخزن سراسری",
                                            contentSha256: (_res_document_contentSha256 = res.document.contentSha256) !== null && _res_document_contentSha256 !== void 0 ? _res_document_contentSha256 : sha256
                                        } : d;
                                    }
                                }["useGlobalLibraryActions.useCallback[addGlobalNote]"])
                            })
                    }["useGlobalLibraryActions.useCallback[addGlobalNote]"]);
                }
            }["useGlobalLibraryActions.useCallback[addGlobalNote]"]).catch({
                "useGlobalLibraryActions.useCallback[addGlobalNote]": ()=>{
                // Local structure-aware chunks already persisted
                }
            }["useGlobalLibraryActions.useCallback[addGlobalNote]"]);
            void logSecurityEvent("global_file_uploaded", "info", "یادداشت سراسری «".concat(title.trim(), "» ثبت شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("یادداشت «".concat(title.trim(), "» در مخزن سراسری ذخیره شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[addGlobalNote]"], [
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const importGlobalWebLink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[importGlobalWebLink]": async (url, title, folderId)=>{
            const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
            const current = libraryRef.current;
            const safeVirtualWebName = title && title.trim() ? title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") : "web-source.html";
            const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: targetFolderId,
                folders: current.folders,
                existingDocuments: current.documents,
                trashedDocuments: current.trashedDocuments,
                fileName: safeVirtualWebName,
                format: "web",
                sizeBytes: 24_000,
                quotaLimitBytes: current.quotaLimitBytes
            });
            if (!policyCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(policyCheck.reason);
                return {
                    ok: false,
                    error: policyCheck.reason
                };
            }
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postImportWebLink"])({
                    url,
                    title,
                    folderId: targetFolderId,
                    folders: current.folders,
                    airGapped
                });
                const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, current.folders) || undefined;
                const docId = "gdoc-web-".concat(Date.now());
                const rawBody = "".concat(res.title, "\nنشانی منبع: ").concat(res.url, "\n\n").concat(res.summary);
                const sha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeSha256Hex"])(rawBody);
                const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(rawBody, {
                    documentId: docId,
                    documentTitle: res.title
                });
                const globalDoc = {
                    id: docId,
                    title: res.title,
                    format: "web",
                    folderId: targetFolderId,
                    folderPath,
                    origin: "global",
                    originLabel: "مخزن سراسری",
                    contentSha256: sha256,
                    status: "ready",
                    sizeBytes: Math.max(4096, new Blob([
                        rawBody
                    ]).size),
                    updatedAt: "هم‌اکنون",
                    summary: res.summary,
                    sourceUrl: res.url,
                    parseStrategy: "text_layer",
                    chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                    chunks: structuredChunks.length > 0 ? structuredChunks : [
                        {
                            id: "gch-web-".concat(Date.now()),
                            position: 0,
                            section: res.isYouTube ? "خلاصه ویدیو" : "متن استخراج‌شده وب",
                            pageLabel: "منبع وب سراسری",
                            text: rawBody
                        }
                    ]
                };
                setGlobalLibrary({
                    "useGlobalLibraryActions.useCallback[importGlobalWebLink]": (prev)=>({
                            ...prev,
                            updatedAt: "هم‌اکنون",
                            documents: [
                                globalDoc,
                                ...prev.documents
                            ]
                        })
                }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"]);
                setSelectedGlobalDocId(globalDoc.id);
                // Background contextual enrichment + active-index embedding for Global Library web imports
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                    title: res.title,
                    format: "web",
                    rawText: rawBody,
                    folderId: targetFolderId,
                    folders: current.folders,
                    ragConfig,
                    airGapped,
                    isGlobal: true
                }).then({
                    "useGlobalLibraryActions.useCallback[importGlobalWebLink]": (ingestRes)=>{
                        setGlobalLibrary({
                            "useGlobalLibraryActions.useCallback[importGlobalWebLink]": (prev)=>({
                                    ...prev,
                                    documents: prev.documents.map({
                                        "useGlobalLibraryActions.useCallback[importGlobalWebLink]": (d)=>d.id === docId ? {
                                                ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(ingestRes.document, docId),
                                                origin: "global",
                                                originLabel: "مخزن سراسری",
                                                sourceUrl: res.url,
                                                contentSha256: sha256,
                                                folderId: d.folderId,
                                                folderPath: d.folderPath
                                            } : d
                                    }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"])
                                })
                        }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"]);
                    }
                }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"]).catch({
                    "useGlobalLibraryActions.useCallback[importGlobalWebLink]": ()=>{
                    // Structured local chunks remain ready immediately
                    }
                }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"]);
                void logSecurityEvent("global_file_uploaded", "info", "صفحه وب «".concat(globalDoc.title, "» در مخزن سراسری وارد شد."));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("لینک «".concat(globalDoc.title, "» به مخزن سراسری اضافه شد."));
                return {
                    ok: true
                };
            } catch (err) {
                const reason = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "وارد کردن لینک وب در مخزن سراسری ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(reason);
                return {
                    ok: false,
                    error: reason
                };
            }
        }
    }["useGlobalLibraryActions.useCallback[importGlobalWebLink]"], [
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const renameGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[renameGlobalDocument]": (docId, newTitle)=>{
            const cleaned = newTitle.trim();
            if (!cleaned) return {
                ok: false,
                error: "عنوان نمی‌تواند خالی باشد."
            };
            const current = libraryRef.current;
            const target = current.documents.find({
                "useGlobalLibraryActions.useCallback[renameGlobalDocument].target": (d)=>d.id === docId
            }["useGlobalLibraryActions.useCallback[renameGlobalDocument].target"]);
            if (!target) return {
                ok: false,
                error: "سند یافت نشد."
            };
            var _target_folderId;
            const mutationCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])((_target_folderId = target.folderId) !== null && _target_folderId !== void 0 ? _target_folderId : null, current.folders, "edit");
            if (!mutationCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(mutationCheck.reason);
                return {
                    ok: false,
                    error: mutationCheck.reason
                };
            }
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[renameGlobalDocument]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        documents: prev.documents.map({
                            "useGlobalLibraryActions.useCallback[renameGlobalDocument]": (d)=>d.id === docId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["renameDocumentMetadata"])(d, cleaned) : d
                        }["useGlobalLibraryActions.useCallback[renameGlobalDocument]"])
                    })
            }["useGlobalLibraryActions.useCallback[renameGlobalDocument]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نام سند سراسری به‌روزرسانی شد.");
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[renameGlobalDocument]"], [
        setGlobalLibrary
    ]);
    const moveGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[moveGlobalDocument]": (docId, targetFolderId)=>{
            const destId = targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
            const current = libraryRef.current;
            const target = current.documents.find({
                "useGlobalLibraryActions.useCallback[moveGlobalDocument].target": (d)=>d.id === docId
            }["useGlobalLibraryActions.useCallback[moveGlobalDocument].target"]);
            if (!target) return {
                ok: false,
                error: "سند یافت نشد."
            };
            var _target_folderId;
            if (((_target_folderId = target.folderId) !== null && _target_folderId !== void 0 ? _target_folderId : null) === destId) return {
                ok: true
            };
            var _target_folderId1;
            // Check source folder is not read-only
            const sourceCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])((_target_folderId1 = target.folderId) !== null && _target_folderId1 !== void 0 ? _target_folderId1 : null, current.folders, "edit");
            if (!sourceCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(sourceCheck.reason);
                return {
                    ok: false,
                    error: sourceCheck.reason
                };
            }
            // Check destination folder allows this format/size/count (excluding moving doc itself)
            const destCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: destId,
                folders: current.folders,
                existingDocuments: current.documents.filter({
                    "useGlobalLibraryActions.useCallback[moveGlobalDocument].destCheck": (d)=>d.id !== docId
                }["useGlobalLibraryActions.useCallback[moveGlobalDocument].destCheck"]),
                trashedDocuments: current.trashedDocuments,
                fileName: target.title,
                format: target.format,
                sizeBytes: target.sizeBytes,
                quotaLimitBytes: current.quotaLimitBytes
            });
            if (!destCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(destCheck.reason);
                return {
                    ok: false,
                    error: destCheck.reason
                };
            }
            const nextPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(destId, current.folders) || undefined;
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[moveGlobalDocument]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents.map({
                            "useGlobalLibraryActions.useCallback[moveGlobalDocument]": (d)=>d.id === docId ? {
                                    ...d,
                                    folderId: destId,
                                    updatedAt: "هم‌اکنون"
                                } : d
                        }["useGlobalLibraryActions.useCallback[moveGlobalDocument]"]), prev.folders)
                    })
            }["useGlobalLibraryActions.useCallback[moveGlobalDocument]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(target.title, "» به «").concat(nextPath !== null && nextPath !== void 0 ? nextPath : "ریشه مخزن سراسری", "» منتقل شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[moveGlobalDocument]"], [
        setGlobalLibrary
    ]);
    const bulkMoveGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[bulkMoveGlobalDocuments]": (docIds, targetFolderId)=>{
            let moved = 0;
            let failed = 0;
            for (const id of docIds){
                const res = moveGlobalDocument(id, targetFolderId);
                if (res.ok) moved += 1;
                else failed += 1;
            }
            if (moved > 0 && failed === 0) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(moved), " سند با موفقیت منتقل شد."));
            }
            return {
                moved,
                failed
            };
        }
    }["useGlobalLibraryActions.useCallback[bulkMoveGlobalDocuments]"], [
        moveGlobalDocument
    ]);
    const toggleGlobalDocumentLegalHold = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]": async (docId)=>{
            const current = libraryRef.current;
            const target = current.documents.find({
                "useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold].target": (d)=>d.id === docId
            }["useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold].target"]);
            if (!target) return false;
            const nextHold = !target.preventDelete;
            if (!nextHold && (uid || vaultStatus === "unlocked")) {
                const approved = await requestStepUp("لغو محافظت نگهداری قانونی (Legal Hold) برای سند «".concat(target.title, "»"));
                if (!approved) return false;
            }
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        documents: prev.documents.map({
                            "useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]": (d)=>d.id === docId ? {
                                    ...d,
                                    preventDelete: nextHold
                                } : d
                        }["useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]"])
                    })
            }["useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]"]);
            void logSecurityEvent("global_folder_policy_changed", nextHold ? "info" : "warning", nextHold ? "محافظت حذف‌ناپذیر (Legal Hold) برای سند سراسری «".concat(target.title, "» فعال شد.") : "محافظت حذف‌ناپذیر (Legal Hold) برای سند سراسری «".concat(target.title, "» غیرفعال شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(nextHold ? "محافظت نگهداری قانونی (Legal Hold) برای «".concat(target.title, "» فعال شد.") : "محافظت نگهداری قانونی برای «".concat(target.title, "» برداشته شد."));
            return true;
        }
    }["useGlobalLibraryActions.useCallback[toggleGlobalDocumentLegalHold]"], [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const trashGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[trashGlobalDocument]": (docId)=>{
            const current = libraryRef.current;
            const target = current.documents.find({
                "useGlobalLibraryActions.useCallback[trashGlobalDocument].target": (d)=>d.id === docId
            }["useGlobalLibraryActions.useCallback[trashGlobalDocument].target"]);
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["moveDocumentToGlobalTrash"])(current, docId);
            if (!res.ok) {
                var _res_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_res_error = res.error) !== null && _res_error !== void 0 ? _res_error : "انتقال سند به سطل بازیافت ممکن نیست.");
                return {
                    ok: false,
                    error: res.error
                };
            }
            const nextState = res.data.state;
            setGlobalLibrary(nextState);
            if (selectedGlobalDocId === docId) {
                var _nextState_documents_;
                var _nextState_documents__id;
                setSelectedGlobalDocId((_nextState_documents__id = (_nextState_documents_ = nextState.documents[0]) === null || _nextState_documents_ === void 0 ? void 0 : _nextState_documents_.id) !== null && _nextState_documents__id !== void 0 ? _nextState_documents__id : null);
            }
            var _target_title;
            void logSecurityEvent("global_file_trashed", "warning", "سند سراسری «".concat((_target_title = target === null || target === void 0 ? void 0 : target.title) !== null && _target_title !== void 0 ? _target_title : docId, "» به سطل بازیافت منتقل شد."));
            var _target_title1;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند «".concat((_target_title1 = target === null || target === void 0 ? void 0 : target.title) !== null && _target_title1 !== void 0 ? _target_title1 : "", "» به سطل بازیافت منتقل و فوراً از دسترسی تمام چت‌ها خارج شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[trashGlobalDocument]"], [
        logSecurityEvent,
        selectedGlobalDocId,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const bulkTrashGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]": (docIds)=>{
            let trashed = 0;
            let blocked = 0;
            let state = libraryRef.current;
            for (const id of docIds){
                const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["moveDocumentToGlobalTrash"])(state, id);
                if (res.ok) {
                    state = res.data.state;
                    trashed += 1;
                } else {
                    blocked += 1;
                }
            }
            if (trashed > 0) {
                setGlobalLibrary(state);
                if (selectedGlobalDocId && !state.documents.some({
                    "useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]": (d)=>d.id === selectedGlobalDocId
                }["useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]"])) {
                    var _state_documents_;
                    var _state_documents__id;
                    setSelectedGlobalDocId((_state_documents__id = (_state_documents_ = state.documents[0]) === null || _state_documents_ === void 0 ? void 0 : _state_documents_.id) !== null && _state_documents__id !== void 0 ? _state_documents__id : null);
                }
                void logSecurityEvent("global_file_trashed", "warning", "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(trashed), " سند سراسری به‌صورت گروهی به سطل بازیافت منتقل شد."));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(trashed), " سند به سطل بازیافت منتقل شد").concat(blocked > 0 ? " (".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(blocked), " سند محافظت‌شده رد شد)") : "."));
            } else if (blocked > 0) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("اسناد انتخاب‌شده دارای محافظت حذف (Legal Hold یا فقط‌خواندنی) هستند.");
            }
            return {
                trashed,
                blocked
            };
        }
    }["useGlobalLibraryActions.useCallback[bulkTrashGlobalDocuments]"], [
        logSecurityEvent,
        selectedGlobalDocId,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const restoreGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[restoreGlobalDocument]": (docId)=>{
            const current = libraryRef.current;
            const target = current.trashedDocuments.find({
                "useGlobalLibraryActions.useCallback[restoreGlobalDocument].target": (d)=>d.id === docId
            }["useGlobalLibraryActions.useCallback[restoreGlobalDocument].target"]);
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["restoreDocumentFromGlobalTrash"])(current, docId);
            if (!res.ok) {
                var _res_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_res_error = res.error) !== null && _res_error !== void 0 ? _res_error : "بازیابی سند ناموفق بود.");
                return {
                    ok: false,
                    error: res.error
                };
            }
            setGlobalLibrary(res.data.state);
            setSelectedGlobalDocId(docId);
            var _target_title;
            void logSecurityEvent("global_file_restored", "info", "سند سراسری «".concat((_target_title = target === null || target === void 0 ? void 0 : target.title) !== null && _target_title !== void 0 ? _target_title : docId, "» از سطل بازیافت بازیابی شد."));
            var _target_title1;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat((_target_title1 = target === null || target === void 0 ? void 0 : target.title) !== null && _target_title1 !== void 0 ? _target_title1 : "", "» به مخزن سراسری بازگردانده شد."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[restoreGlobalDocument]"], [
        logSecurityEvent,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const purgeGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[purgeGlobalDocument]": async (docId)=>{
            const current = libraryRef.current;
            const target = current.trashedDocuments.find({
                "useGlobalLibraryActions.useCallback[purgeGlobalDocument].target": (d)=>d.id === docId
            }["useGlobalLibraryActions.useCallback[purgeGlobalDocument].target"]);
            if (!target) return false;
            if (uid || vaultStatus === "unlocked") {
                const approved = await requestStepUp("حذف دائمی و برگشت‌ناپذیر سند سراسری «".concat(target.title, "»"));
                if (!approved) return false;
            }
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["purgeDocumentFromGlobalTrash"])(current, docId);
            if (!res.ok) {
                var _res_error;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error((_res_error = res.error) !== null && _res_error !== void 0 ? _res_error : "حذف دائمی ممکن نیست.");
                return false;
            }
            setGlobalLibrary(res.data.state);
            if (uid) {
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["purgeGlobalDocumentFromFirestore"])(docId).catch({
                    "useGlobalLibraryActions.useCallback[purgeGlobalDocument]": ()=>{
                    // Structured error logged in repository
                    }
                }["useGlobalLibraryActions.useCallback[purgeGlobalDocument]"]);
            }
            void logSecurityEvent("global_file_purged", "critical", "سند سراسری «".concat(target.title, "» برای همیشه از سطل بازیافت و پایگاه داده پاک‌سازی شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند «".concat(target.title, "» برای همیشه پاک‌سازی شد."));
            return true;
        }
    }["useGlobalLibraryActions.useCallback[purgeGlobalDocument]"], [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const emptyGlobalTrash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[emptyGlobalTrash]": async ()=>{
            const current = libraryRef.current;
            if (current.trashedDocuments.length === 0 && current.trashedFolders.length === 0) {
                return false;
            }
            if (uid || vaultStatus === "unlocked") {
                const approved = await requestStepUp("تخلیه کامل سطل بازیافت مخزن سراسری (".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(current.trashedDocuments.length), " سند)"));
                if (!approved) return false;
            }
            const { state: nextState, purgedDocIds } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["purgeAllGlobalTrash"])(current);
            setGlobalLibrary(nextState);
            if (uid) {
                for (const id of purgedDocIds){
                    void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["purgeGlobalDocumentFromFirestore"])(id).catch({
                        "useGlobalLibraryActions.useCallback[emptyGlobalTrash]": ()=>{
                        // Logged in repository
                        }
                    }["useGlobalLibraryActions.useCallback[emptyGlobalTrash]"]);
                }
            }
            void logSecurityEvent("global_file_purged", "critical", "سطل بازیافت مخزن سراسری با ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(purgedDocIds.length), " سند به‌صورت کامل تخلیه شد."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سطل بازیافت مخزن سراسری به‌طور کامل تخلیه شد.");
            return true;
        }
    }["useGlobalLibraryActions.useCallback[emptyGlobalTrash]"], [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const promoteWorkspaceDocToGlobal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": async (workspaceDocId, targetGlobalFolderId)=>{
            const sourceDoc = activeWorkspace.documents.find({
                "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal].sourceDoc": (d)=>d.id === workspaceDocId
            }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal].sourceDoc"]);
            if (!sourceDoc) {
                return {
                    ok: false,
                    error: "سند مبدأ در فضای کاری یافت نشد."
                };
            }
            const destId = targetGlobalFolderId && targetGlobalFolderId !== "__root__" ? targetGlobalFolderId : null;
            const current = libraryRef.current;
            const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: destId,
                folders: current.folders,
                existingDocuments: current.documents,
                trashedDocuments: current.trashedDocuments,
                fileName: sourceDoc.title,
                format: sourceDoc.format,
                sizeBytes: sourceDoc.sizeBytes,
                quotaLimitBytes: current.quotaLimitBytes
            });
            if (!policyCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(policyCheck.reason);
                return {
                    ok: false,
                    error: policyCheck.reason
                };
            }
            const contentForHash = sourceDoc.chunks.map({
                "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": (c)=>c.text
            }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"]).join("\n") || sourceDoc.summary || sourceDoc.title;
            var _sourceDoc_contentSha256;
            const sha256 = (_sourceDoc_contentSha256 = sourceDoc.contentSha256) !== null && _sourceDoc_contentSha256 !== void 0 ? _sourceDoc_contentSha256 : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeSha256Hex"])(contentForHash);
            const dup = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["findDuplicateBySha256"])(sha256, current.documents, current.trashedDocuments);
            if (dup.matched && dup.document) {
                const msg = "این سند پیش‌تر با عنوان «".concat(dup.document.title, "» در مخزن سراسری وجود دارد.");
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
            const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(destId, current.folders) || undefined;
            const promotedId = "gdoc-prom-".concat(Date.now());
            const promotedDraft = {
                ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$document$2d$id$2d$rebinder$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["rebindDocumentIds"])(sourceDoc, promotedId, {
                    idPrefix: promotedId
                }),
                folderId: destId,
                // Retain old folderPath briefly so refreshDocumentFolderPaths rewrites chunk.headingPath cleanly
                folderPath: sourceDoc.folderPath,
                origin: "global",
                originLabel: "مخزن سراسری",
                contentSha256: sha256,
                updatedAt: "هم‌اکنون"
            };
            const [promoted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
                promotedDraft
            ], current.folders);
            promoted.folderPath = folderPath;
            setGlobalLibrary({
                "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": (prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        documents: [
                            promoted,
                            ...prev.documents
                        ]
                    })
            }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"]);
            setSelectedGlobalDocId(promotedId);
            // Re-embed the promoted document under its new Global Library folderPath if an embedding index is active
            const activeIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getActiveEmbeddingIndex"])(ragConfig);
            const needsReembed = Boolean(activeIndex) && activeIndex.runnerKind !== "local_lexical_fallback" && promoted.chunks.length > 0 && (promoted.folderPath !== sourceDoc.folderPath || promoted.chunks.some({
                "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": (c)=>!Array.isArray(c.embedding) || c.embedding.length === 0 || c.embeddingIndexId !== activeIndex.id
            }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"]));
            if (needsReembed && activeIndex) {
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["postReembedWorkspace"])({
                    documents: [
                        promoted
                    ],
                    targetIndex: activeIndex,
                    airGapped
                }).then({
                    "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": (reembedRes)=>{
                        const updatedDoc = reembedRes.ok ? reembedRes.documents[0] : undefined;
                        if (!updatedDoc) return;
                        setGlobalLibrary({
                            "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": (prev)=>({
                                    ...prev,
                                    documents: prev.documents.map({
                                        "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": (d)=>d.id === promotedId ? {
                                                ...d,
                                                embeddingIndexId: updatedDoc.embeddingIndexId,
                                                chunks: updatedDoc.chunks
                                            } : d
                                    }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"])
                                })
                        }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"]);
                    }
                }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"]).catch({
                    "useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]": ()=>{
                    // Promoted chunks remain searchable lexically and via on-demand embedding
                    }
                }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"]);
            }
            void logSecurityEvent("global_file_uploaded", "info", "سند «".concat(promoted.title, "» از فضای کاری «").concat(activeWorkspace.name, "» به مخزن سراسری ارتقا یافت."));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(promoted.title, "» به «").concat(folderPath !== null && folderPath !== void 0 ? folderPath : "ریشه مخزن سراسری", "» کپی شد و در تمام فضاهای کاری در دسترس است."));
            return {
                ok: true
            };
        }
    }["useGlobalLibraryActions.useCallback[promoteWorkspaceDocToGlobal]"], [
        activeWorkspace.documents,
        activeWorkspace.name,
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const rotateGlobalLibraryEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[rotateGlobalLibraryEncryptionKey]": async ()=>{
            if (vaultStatus !== "unlocked") {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("برای چرخش کلید مخزن سراسری، ابتدا گاوصندوق را فعال و باز کنید.");
                return false;
            }
            try {
                const rotated = await rotateGlobalLibraryDek();
                if (!rotated) return false;
                if (uid) {
                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["syncGlobalLibraryToFirestore"])(libraryRef.current, getVaultEncryptionContext());
                }
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("کلید اختصاصی مخزن سراسری (Global DEK) به نسخه ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.newDekVersion), " چرخش یافت و تمام اسناد سراسری بازرمزنگاری شدند."));
                return true;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "چرخش کلید مخزن سراسری تکمیل نشد.");
                return false;
            }
        }
    }["useGlobalLibraryActions.useCallback[rotateGlobalLibraryEncryptionKey]"], [
        getVaultEncryptionContext,
        rotateGlobalLibraryDek,
        uid,
        vaultStatus
    ]);
    const getEffectivePolicyForFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useGlobalLibraryActions.useCallback[getEffectivePolicyForFolder]": (folderId)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(folderId, globalLibrary.folders)
    }["useGlobalLibraryActions.useCallback[getEffectivePolicyForFolder]"], [
        globalLibrary.folders
    ]);
    return {
        pendingDuplicateUpload,
        resolvePendingDuplicateUpload,
        cancelPendingDuplicateUpload,
        addGlobalFolder,
        updateGlobalFolder,
        trashGlobalFolder,
        restoreGlobalFolder,
        uploadGlobalFiles,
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
        rotateGlobalLibraryEncryptionKey,
        getEffectivePolicyForFolder
    };
}
_s(useGlobalLibraryActions, "3WpYBUDCrQ1uKit4Gy+9pQl+vJA=");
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
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-client] (ecmascript)");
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
    var _vault_stepUpPrompt, _vault_stepUpPrompt1;
    _s();
    const { user, signOutUser, authBusy } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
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
    const handleStepUpGoogle = async ()=>{
        setStepUpBusy(true);
        setStepUpError(null);
        try {
            const ok = await vault.completeStepUpWithGoogle();
            if (!ok) {
                setStepUpError("تأیید هویت مجدد با گوگل تکمیل نشد؛ لطفاً دوباره تلاش کنید.");
            }
        } finally{
            setStepUpBusy(false);
        }
    };
    const handleStepUpPassphrase = async (e)=>{
        e.preventDefault();
        if (!stepUpPassphrase.trim()) {
            setStepUpError("وارد کردن عبارت عبور فعلی الزامی است.");
            return;
        }
        setStepUpBusy(true);
        setStepUpError(null);
        try {
            const ok = await vault.completeStepUpWithPassphrase(stepUpPassphrase);
            if (ok) {
                setStepUpPassphrase("");
            } else {
                setStepUpError("عبارت عبور واردشده نادرست است.");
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
                                        lineNumber: 242,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 241,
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
                                            lineNumber: 245,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-muted-foreground leading-relaxed",
                                            children: lockReasonText
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 251,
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
                                                    lineNumber: 256,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 254,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 244,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 240,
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
                                    lineNumber: 268,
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
                                    lineNumber: 285,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 263,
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
                                            lineNumber: 306,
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
                                                    lineNumber: 315,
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
                                                        lineNumber: 353,
                                                        columnNumber: 25
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 355,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 342,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 314,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 305,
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
                                    lineNumber: 363,
                                    columnNumber: 17
                                }, this),
                                unlockError && cooldownRemainingSec === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive",
                                    children: unlockError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 374,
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
                                                lineNumber: 389,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "در حال مشتق‌سازی کلید (PBKDF2)…"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 390,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__["Unlock"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 394,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "بازگشایی گاوصندوق"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 395,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 382,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 304,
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
                                    lineNumber: 403,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "button",
                                    variant: "ghost",
                                    size: "sm",
                                    disabled: authBusy,
                                    onClick: ()=>{
                                        void signOutUser().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("خروج و پاک‌سازی حافظه مرورگر انجام شد.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                    },
                                    className: "text-xs text-muted-foreground hover:text-destructive shrink-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                            className: "h-3.5 w-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 420,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "خروج از حساب"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 421,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 406,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 402,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                    lineNumber: 239,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                lineNumber: 233,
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
                                            lineNumber: 439,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: setupStep === 1 ? "راه‌اندازی گاوصندوق رمزنگاری صفر-دانش" : "ذخیره کلید بازیابی اضطراری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 440,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 438,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                    children: setupStep === 1 ? "اسناد، جداول، فکت‌های عددی و گفت‌وگوهای شما پیش از ذخیره در حافظه محلی و پایگاه داده با AES-256-GCM رمزنگاری می‌شوند." : "این کلید تنها یک‌بار در این مرحله نمایش داده می‌شود. بدون عبارت عبور یا این کلید، هیچ سروری قادر به بازیابی اسناد نیست."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 446,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 437,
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
                                            lineNumber: 456,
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
                                                    lineNumber: 463,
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
                                                        lineNumber: 486,
                                                        columnNumber: 23
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 488,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 475,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 462,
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
                                                            lineNumber: 497,
                                                            columnNumber: 23
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 495,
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
                                                                    lineNumber: 510,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 508,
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
                                                            lineNumber: 514,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 507,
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
                                                            lineNumber: 521,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 519,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 494,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 455,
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
                                            lineNumber: 529,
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
                                            lineNumber: 535,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 528,
                                    columnNumber: 15
                                }, this),
                                setupError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: setupError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 549,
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
                                            lineNumber: 555,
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
                                                        lineNumber: 573,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال ساخت کلیدها…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 574,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__["KeyRound"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 578,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "ساخت گاوصندوق و کلید بازیابی"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 579,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true)
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 563,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 554,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 454,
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
                                            lineNumber: 588,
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
                                                            lineNumber: 597,
                                                            columnNumber: 23
                                                        }, this),
                                                        idx < arr.length - 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("wbr", {}, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 601,
                                                            columnNumber: 48
                                                        }, this)
                                                    ]
                                                }, "".concat(group, "-").concat(idx), true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 596,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 591,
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
                                                            lineNumber: 621,
                                                            columnNumber: 23
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                            className: "h-3.5 w-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 623,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: copiedRecovery ? "کپی شد" : "کپی کلید"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 625,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 606,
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
                                                            lineNumber: 640,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "دانلود فایل پشتیبان (.txt)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 641,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 627,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 605,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 587,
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
                                            lineNumber: 647,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "leading-relaxed",
                                            children: "کلید بازیابی را در جای امن (آفلاین) ذخیره کردم و می‌دانم بدون عبارت عبور یا این کلید، امکان بازیابی اطلاعات وجود ندارد."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 653,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 646,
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
                                        lineNumber: 660,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 659,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 586,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                    lineNumber: 436,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                lineNumber: 430,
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
                                            lineNumber: 688,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "تأیید هویت مجدد برای عملیات حساس"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 689,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 687,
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
                                    lineNumber: 691,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 686,
                            columnNumber: 11
                        }, this),
                        ((_vault_stepUpPrompt1 = vault.stepUpPrompt) === null || _vault_stepUpPrompt1 === void 0 ? void 0 : _vault_stepUpPrompt1.mode) === "google" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-xs text-muted-foreground leading-relaxed",
                                    children: "بیش از ۵ دقیقه از آخرین ورود گوگل شما گذشته است. با تأیید مجدد حساب گوگل، نشست امنیتی شما به‌روزرسانی می‌شود."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 699,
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
                                            type: "button",
                                            disabled: stepUpBusy,
                                            onClick: ()=>void handleStepUpGoogle(),
                                            children: stepUpBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 727,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال تأیید با گوگل…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 728,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "تأیید هویت مجدد با گوگل"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 731,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 720,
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
                            lineNumber: 698,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleStepUpPassphrase,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "stepup-passphrase",
                                            className: "text-xs font-medium text-foreground",
                                            children: "عبارت عبور فعلی گاوصندوق"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 739,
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
                                            lineNumber: 745,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 738,
                                    columnNumber: 15
                                }, this),
                                stepUpError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: stepUpError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 757,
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
                                            lineNumber: 762,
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
                                                        lineNumber: 777,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال بررسی…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 778,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "تأیید و ادامه"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 781,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 774,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 761,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 737,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                    lineNumber: 685,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                lineNumber: 675,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true);
}
_s(VaultDialogs, "IA+lAP7FVJRNYRY5T0onTHm/AyY=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFirebaseAuth"],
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$in$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogIn$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-in.js [app-client] (ecmascript) <export default as LogIn>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.js [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/menu.js [app-client] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/message-square-plus.js [app-client] (ecmascript) <export default as MessageSquarePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-client] (ecmascript)");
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
    const { user, authReady, authBusy, signIn, signOutUser } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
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
            store.addNote("یادداشت درون‌ریزی‌شده از آرشیو Markdown", "این یادداشت به‌صورت خودکار از بسته Markdown پیشین به فضای کاری فعلی وارد و در نمایه محلی ثبت شد.", null);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("بسته Markdown با موفقیت وارد کتابخانه شد.");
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
                        lineNumber: 367,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "پژوهش تازه"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 368,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 358,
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
                        lineNumber: 380,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "یادداشت جدید"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 381,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 374,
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
                        lineNumber: 393,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "تولید خروجی"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 394,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 387,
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
                    lineNumber: 405,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: "میز پژوهش"
                }, void 0, false, {
                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                    lineNumber: 406,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 399,
            columnNumber: 7
        }, this);
    };
    var _user_email, _ref, _access_activeSharedSession_grantId;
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
                            lineNumber: 417,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 416,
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
                                        lineNumber: 451,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 444,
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
                                    lineNumber: 472,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 438,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 436,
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
                                                    lineNumber: 499,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 491,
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
                                                        lineNumber: 503,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        className: "hidden sm:inline text-muted-foreground/60",
                                                        children: "/"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 506,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[11px] sm:text-xs text-muted-foreground leading-tight truncate max-w-[140px] sm:max-w-[240px]",
                                                        children: access.activeSharedSession ? "اشتراکی · ".concat(access.activeSharedSession.ownerName) : activeNav === "global-library" ? "سراسری در تمام فضاهای کاری" : activeNav === "access" ? "مدیریت کاربران، نقش‌ها و فایل‌های اشتراکی" : store.activeWorkspace.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 512,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 502,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 490,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "hidden md:flex items-center gap-2 text-xs text-muted-foreground persian-nums whitespace-nowrap shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                title: "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.workspaceReadyDocs.length), " سند فضای کاری + ").concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.globalReadyDocs.length), " سند مخزن سراسری"),
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.counts.ready),
                                                    " منبع فعال"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 525,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 530,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: store.airGapped ? "حالت کاملاً آفلاین" : "اتصال کنترل‌شده"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 531,
                                                columnNumber: 17
                                            }, this),
                                            authReady && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        children: "·"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 536,
                                                        columnNumber: 21
                                                    }, this),
                                                    user ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                        type: "button",
                                                        variant: "ghost",
                                                        size: "sm",
                                                        disabled: authBusy,
                                                        onClick: ()=>{
                                                            void signOutUser().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("از حساب کاربری خارج شدید.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                                        },
                                                        className: "h-7 px-2 text-xs text-muted-foreground hover:text-foreground",
                                                        title: (_ref = (_user_email = user.email) !== null && _user_email !== void 0 ? _user_email : user.displayName) !== null && _ref !== void 0 ? _ref : "حساب کاربری",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 551,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "max-w-[110px] truncate",
                                                                children: user.displayName || "حساب فعال"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 552,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 538,
                                                        columnNumber: 23
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                        type: "button",
                                                        variant: "outline",
                                                        size: "sm",
                                                        disabled: authBusy,
                                                        onClick: ()=>{
                                                            void signIn().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ورود انجام شد؛ فضاهای کاری شما ذخیره و همگام می‌شوند.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("ورود با حساب گوگل تکمیل نشد."));
                                                        },
                                                        className: "h-7 px-2.5 text-xs",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$in$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogIn$3e$__["LogIn"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 575,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "ورود برای ذخیره ابری"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 576,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 557,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 524,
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
                                                        lineNumber: 596,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "hidden sm:inline",
                                                        children: "قفل گاوصندوق"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 597,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 585,
                                                columnNumber: 19
                                            }, this),
                                            renderPrimaryHeaderAction()
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 583,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                lineNumber: 489,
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
                                        lineNumber: 614,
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
                                                lineNumber: 635,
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
                                                lineNumber: 689,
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
                                                lineNumber: 735,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "redline" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(RedlineStudio, {
                                                clauses: store.activeWorkspace.redlines,
                                                onDecideClause: store.decideClause,
                                                onResetAll: store.resetRedlines,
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
                                                lineNumber: 758,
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
                                                lineNumber: 781,
                                                columnNumber: 19
                                            }, this),
                                            activeNav === "access" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AccessHubView, {
                                                isCloudMode: access.isCloudMode,
                                                authBusy: authBusy,
                                                onSignIn: ()=>{
                                                    void signIn().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ورود انجام شد؛ دسترسی‌ها با فضای ابری همگام می‌شوند.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("ورود با حساب گوگل تکمیل نشد."));
                                                },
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
                                                lineNumber: 820,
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
                                                onToggleEgressHost: store.toggleEgressHost,
                                                searxUrl: store.searxUrl,
                                                onChangeSearxUrl: store.setSearxUrl,
                                                officeSupportEnabled: store.officeSupportEnabled,
                                                onToggleOfficeSupport: store.setOfficeSupportEnabled,
                                                plugins: store.plugins,
                                                onTogglePlugin: store.togglePlugin,
                                                onAddCustomPlugin: store.addCustomPlugin,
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
                                                lineNumber: 877,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true)
                                }, "".concat(store.activeWorkspace.id, "-").concat(activeNav, "-").concat((_access_activeSharedSession_grantId = (_access_activeSharedSession = access.activeSharedSession) === null || _access_activeSharedSession === void 0 ? void 0 : _access_activeSharedSession.grantId) !== null && _access_activeSharedSession_grantId !== void 0 ? _access_activeSharedSession_grantId : "own"), false, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 606,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                lineNumber: 605,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 487,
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
                                            lineNumber: 968,
                                            columnNumber: 23
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                            className: "h-5 w-5 shrink-0 transition-transform ".concat(active ? "scale-105" : "")
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 973,
                                            columnNumber: 21
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[10.5px] leading-none whitespace-nowrap",
                                            children: item.shortLabel
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 978,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, item.id, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 951,
                                    columnNumber: 19
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 946,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 942,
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
                                            lineNumber: 994,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                            children: "هر فضای کاری دارای کتابخانه اسناد، گفت‌وگوها، کارگاه تولید و وظایف جداگانه است."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 999,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 993,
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
                                                    lineNumber: 1006,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "ws-name",
                                                    value: wsNameInput,
                                                    onChange: (e)=>setWsNameInput(e.target.value),
                                                    placeholder: "مثلاً: پرونده مناقصه زیرساخت ۱۴۰۶"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1012,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1005,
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
                                                    lineNumber: 1020,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "ws-desc",
                                                    value: wsDescInput,
                                                    onChange: (e)=>setWsDescInput(e.target.value),
                                                    placeholder: "توضیح مختصر درباره هدف این فضای کاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1026,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1019,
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
                                                    lineNumber: 1034,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "submit",
                                                    children: wsDialogMode === "create" ? "ایجاد فضای کاری" : "ذخیره تغییرات"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 1041,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 1033,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 1004,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 992,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 988,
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
                        lineNumber: 1052,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$vault$2d$dialogs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["VaultDialogs"], {
                        workspaceIds: store.workspaces.map((ws)=>ws.id)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 1083,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 414,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 413,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/workspace/lenz-shell.tsx",
        lineNumber: 412,
        columnNumber: 5
    }, this);
}
_s(LenzShell, "lj+AIp/jb9OsJOY3hJKEV1a3m8A=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$use$2d$workspace$2d$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useWorkspaceStore"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useFirebaseAuth"],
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

//# sourceMappingURL=components_workspace_0dd52c05._.js.map