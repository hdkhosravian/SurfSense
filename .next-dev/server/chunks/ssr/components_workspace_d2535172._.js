module.exports = [
"[project]/components/workspace/nav-config.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MOBILE_BOTTOM_NAV_ITEMS",
    ()=>MOBILE_BOTTOM_NAV_ITEMS,
    "NAV_ITEMS",
    ()=>NAV_ITEMS
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/compass.js [app-ssr] (ecmascript) <export default as Compass>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$diff$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileDiff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-diff.js [app-ssr] (ecmascript) <export default as FileDiff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$archive$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderArchive$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder-archive.js [app-ssr] (ecmascript) <export default as FolderArchive>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-ssr] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-ssr] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-ssr] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/users.js [app-ssr] (ecmascript) <export default as Users>");
;
const NAV_ITEMS = [
    {
        id: "research",
        label: "میز پژوهش",
        shortLabel: "پژوهش",
        caption: "پرسش مستند و لنز شواهد",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"],
        group: "workspace"
    },
    {
        id: "vault",
        label: "کتابخانه اسناد",
        shortLabel: "اسناد",
        caption: "فایل‌ها، پوشه‌ها و ابزار PDF",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$archive$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderArchive$3e$__["FolderArchive"],
        group: "workspace"
    },
    {
        id: "atelier",
        label: "کارگاه تولید",
        shortLabel: "کارگاه",
        caption: "پادکست، نقشه ذهنی و وب",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"],
        group: "workspace"
    },
    {
        id: "redline",
        label: "وظایف و ویرایش",
        shortLabel: "وظایف",
        caption: "اصلاح قرارداد و پرسش‌نامه",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$diff$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileDiff$3e$__["FileDiff"],
        group: "workspace"
    },
    {
        id: "global-library",
        label: "مخزن سراسری",
        shortLabel: "سراسری",
        caption: "فایل‌ها و پوشه‌های مشترک کل سیستم",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"],
        group: "system"
    },
    {
        id: "access",
        label: "کاربران و دسترسی‌ها",
        shortLabel: "دسترسی‌ها",
        caption: "اشتراک‌گذاری، نقش‌ها و فایل‌های اشتراکی",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"],
        group: "system"
    },
    {
        id: "privacy",
        label: "تنظیمات و امنیت",
        shortLabel: "تنظیمات",
        caption: "مدل‌ها، اتصال‌ها و MCP",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"],
        group: "system"
    }
];
const MOBILE_BOTTOM_NAV_ITEMS = NAV_ITEMS.filter((item)=>item.id !== "privacy" && item.id !== "access");
}),
"[project]/components/workspace/navigation-rail.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "NavigationRail",
    ()=>NavigationRail
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$marked$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookMarked$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-marked.js [app-ssr] (ecmascript) <export default as BookMarked>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-ssr] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-down.js [app-ssr] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layers.js [app-ssr] (ecmascript) <export default as Layers>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/moon.js [app-ssr] (ecmascript) <export default as Moon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pencil$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pencil$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pencil.js [app-ssr] (ecmascript) <export default as Pencil>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-ssr] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$share$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Share2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/share-2.js [app-ssr] (ecmascript) <export default as Share2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sun.js [app-ssr] (ecmascript) <export default as Sun>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/separator.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/nav-config.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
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
const NavigationRail = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].memo(function NavigationRail({ activeNav, onSelectNav, workspaces, activeWorkspace, activeDomainProfile, globalDocCount = 0, pendingInviteCount = 0, onSelectWorkspace, onShareWorkspace, onOpenCreateWorkspace, onOpenRenameWorkspace, onDeleteWorkspace, darkMode, onToggleTheme, airGapped, onCloseMobileMenu }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [wsSwitcherOpen, setWsSwitcherOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex h-full flex-col p-4 overflow-hidden",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "min-h-0 flex-1 overflow-y-auto space-y-5 pl-0.5",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between px-1 pt-0.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs shrink-0",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$marked$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookMarked$3e$__["BookMarked"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 72,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 71,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col leading-tight",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-base font-extrabold tracking-tight text-foreground whitespace-nowrap",
                                                children: "لنز"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 75,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                dir: "ltr",
                                                className: "text-[10px] font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap",
                                                children: "Lenz Research"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 78,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 74,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 70,
                                columnNumber: 11
                            }, this),
                            onCloseMobileMenu && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onCloseMobileMenu,
                                "aria-label": "بستن فهرست ناوبری",
                                className: "lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                    lineNumber: 93,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 87,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 69,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-1.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setWsSwitcherOpen((v)=>!v),
                                "aria-expanded": wsSwitcherOpen,
                                className: "flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background/80 px-3 py-2.5 text-right transition-colors duration-150 hover:bg-secondary/70 hover:border-primary/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"], {
                                                className: "h-4 w-4 text-primary shrink-0"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 107,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "min-w-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs font-bold text-foreground truncate",
                                                        children: activeWorkspace.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 109,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-muted-foreground persian-nums truncate",
                                                        children: [
                                                            activeDomainProfile?.uiLabels.workspaceBadge ? `${activeDomainProfile.uiLabels.workspaceBadge} · ` : "",
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeWorkspace.documents.length),
                                                            " سند"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 112,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 108,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 106,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                        className: `h-4 w-4 text-muted-foreground transition-transform duration-150 shrink-0 ${wsSwitcherOpen ? "rotate-180" : ""}`
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 120,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 100,
                                columnNumber: 11
                            }, this),
                            wsSwitcherOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-xl border border-border bg-background p-2 space-y-1 shadow-sm",
                                children: [
                                    workspaces.map((ws)=>{
                                        const isCurrent = ws.id === activeWorkspace.id;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: `flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition-colors ${isCurrent ? "bg-primary/10" : "hover:bg-secondary/70"}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>{
                                                        onSelectWorkspace(ws.id);
                                                        setWsSwitcherOpen(false);
                                                        onCloseMobileMenu?.();
                                                    },
                                                    className: "flex min-w-0 flex-1 items-center gap-2 text-right text-xs cursor-pointer",
                                                    children: [
                                                        isCurrent && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                            className: "h-3.5 w-3.5 text-primary shrink-0"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 148,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "truncate font-medium text-foreground",
                                                            children: ws.name
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 150,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 138,
                                                    columnNumber: 21
                                                }, this),
                                                onShareWorkspace && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>{
                                                        setWsSwitcherOpen(false);
                                                        onShareWorkspace(ws);
                                                    },
                                                    "aria-label": `اشتراک‌گذاری فضای کاری ${ws.name}`,
                                                    title: "اشتراک‌گذاری و مدیریت دسترسی",
                                                    className: "p-1 text-muted-foreground hover:text-primary cursor-pointer rounded",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$share$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Share2$3e$__["Share2"], {
                                                        className: "h-3 w-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 165,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 155,
                                                    columnNumber: 23
                                                }, this),
                                                workspaces.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>onDeleteWorkspace(ws.id),
                                                    "aria-label": `حذف فضای کاری ${ws.name}`,
                                                    className: "p-1 text-muted-foreground hover:text-destructive cursor-pointer rounded",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                        className: "h-3 w-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 175,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 169,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, ws.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 132,
                                            columnNumber: 19
                                        }, this);
                                    }),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {
                                        className: "my-1"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 181,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "grid grid-cols-2 gap-1.5 pt-0.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                size: "sm",
                                                variant: "ghost",
                                                className: "h-8 text-xs justify-start px-2",
                                                onClick: ()=>{
                                                    setWsSwitcherOpen(false);
                                                    onOpenCreateWorkspace();
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 193,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "فضای جدید"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 194,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 183,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                size: "sm",
                                                variant: "ghost",
                                                className: "h-8 text-xs justify-start px-2",
                                                onClick: ()=>{
                                                    setWsSwitcherOpen(false);
                                                    onOpenRenameWorkspace();
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pencil$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pencil$3e$__["Pencil"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 206,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "تغییر نام"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 207,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 196,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 182,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 128,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 99,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        "aria-label": "ناوبری اصلی فضای کاری",
                        className: "space-y-3",
                        children: [
                            "workspace",
                            "system"
                        ].map((groupKey)=>{
                            const items = __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NAV_ITEMS"].filter((i)=>i.group === groupKey);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-1",
                                children: [
                                    groupKey === "system" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {
                                        className: "my-2.5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 220,
                                        columnNumber: 43
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "px-3 text-[10.5px] font-semibold text-muted-foreground",
                                        children: groupKey === "workspace" ? "فضای کاری فعال" : "سراسری و امنیت"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 221,
                                        columnNumber: 17
                                    }, this),
                                    items.map((item)=>{
                                        const Icon = item.icon;
                                        const active = activeNav === item.id;
                                        const resolvedLabel = item.id === "redline" && activeDomainProfile?.uiLabels.reviewNavTitle ? activeDomainProfile.uiLabels.reviewNavTitle : item.label;
                                        const resolvedCaption = item.id === "redline" && activeDomainProfile?.uiLabels.reviewNavCaption ? activeDomainProfile.uiLabels.reviewNavCaption : item.caption;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            "aria-current": active ? "page" : undefined,
                                            onClick: ()=>{
                                                onSelectNav(item.id);
                                                onCloseMobileMenu?.();
                                            },
                                            className: `group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-right transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "bg-primary/12 text-primary font-semibold" : "text-foreground/80 hover:bg-secondary/75 hover:text-foreground"}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                    className: `h-4 w-4 shrink-0 transition-colors ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 250,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "min-w-0 flex-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center justify-between gap-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "block text-sm leading-tight whitespace-nowrap truncate",
                                                                    children: resolvedLabel
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 259,
                                                                    columnNumber: 27
                                                                }, this),
                                                                item.id === "global-library" && globalDocCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[11px] font-normal text-muted-foreground persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(globalDocCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 263,
                                                                    columnNumber: 29
                                                                }, this),
                                                                item.id === "access" && pendingInviteCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    title: "دعوت‌نامه‌های در انتظار پاسخ",
                                                                    className: "text-[11px] font-semibold text-primary persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(pendingInviteCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 268,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 258,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "block text-[11px] font-normal text-muted-foreground mt-0.5 truncate",
                                                            children: resolvedCaption
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 276,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 257,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, item.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 236,
                                            columnNumber: 21
                                        }, this);
                                    })
                                ]
                            }, groupKey, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 219,
                                columnNumber: 15
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 215,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 67,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "shrink-0 space-y-3 pt-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 291,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onToggleTheme,
                        "aria-label": darkMode ? "تغییر به حالت روز" : "تغییر به حالت شب لاجوردی",
                        className: "flex w-full items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary/70 cursor-pointer min-h-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "flex items-center gap-2 whitespace-nowrap",
                                children: [
                                    darkMode ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__["Sun"], {
                                        className: "h-4 w-4 text-saffron"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 303,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"], {
                                        className: "h-4 w-4 text-primary"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 305,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: darkMode ? "حالت روز آهارمهره" : "حالت شب لاجوردی"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 307,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 301,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[11px] text-muted-foreground",
                                children: "تغییر"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 309,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 293,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3 px-2 py-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-secondary",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    src: "/images/avatar-researcher.jpg",
                                    alt: "تصویر پژوهشگر",
                                    fill: true,
                                    sizes: "36px",
                                    referrerPolicy: "no-referrer",
                                    className: "object-cover"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                    lineNumber: 314,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 313,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs font-semibold text-foreground truncate",
                                        children: user?.displayName || "میز کار محرمانه"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 324,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-[11px] text-muted-foreground truncate",
                                        children: airGapped ? "حساب بومی · حالت آفلاین" : "حساب بومی · درگاه مجاز"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 327,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 323,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 312,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 290,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/navigation-rail.tsx",
        lineNumber: 66,
        columnNumber: 5
    }, this);
});
}),
"[project]/components/workspace/filename-label.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "FilenameLabel",
    ()=>FilenameLabel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
;
;
;
function FilenameLabel({ title, className, showExtension = true }) {
    const { base, ext } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatFilenameParts"])(title);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("inline-flex items-baseline gap-1.5 min-w-0 max-w-full", className),
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "truncate",
                children: base
            }, void 0, false, {
                fileName: "[project]/components/workspace/filename-label.tsx",
                lineNumber: 23,
                columnNumber: 7
            }, this),
            showExtension && ext && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
}),
"[project]/components/workspace/format-icon.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "FormatIcon",
    ()=>FormatIcon
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$spreadsheet$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileSpreadsheet$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-spreadsheet.js [app-ssr] (ecmascript) <export default as FileSpreadsheet>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-text.js [app-ssr] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-ssr] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$headphones$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Headphones$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/headphones.js [app-ssr] (ecmascript) <export default as Headphones>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/image.js [app-ssr] (ecmascript) <export default as Image>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$presentation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Presentation$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/presentation.js [app-ssr] (ecmascript) <export default as Presentation>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sticky$2d$note$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__StickyNote$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sticky-note.js [app-ssr] (ecmascript) <export default as StickyNote>");
"use client";
;
;
;
const FormatIcon = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].memo(function FormatIcon({ format, className = "h-4 w-4 text-primary shrink-0" }) {
    switch(format){
        case "xlsx":
        case "csv":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$spreadsheet$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileSpreadsheet$3e$__["FileSpreadsheet"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 27,
                columnNumber: 14
            }, this);
        case "pptx":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$presentation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Presentation$3e$__["Presentation"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 29,
                columnNumber: 14
            }, this);
        case "audio":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$headphones$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Headphones$3e$__["Headphones"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 31,
                columnNumber: 14
            }, this);
        case "image":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__["Image"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 33,
                columnNumber: 14
            }, this);
        case "web":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 35,
                columnNumber: 14
            }, this);
        case "note":
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sticky$2d$note$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__StickyNote$3e$__["StickyNote"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 37,
                columnNumber: 14
            }, this);
        default:
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"], {
                className: className
            }, void 0, false, {
                fileName: "[project]/components/workspace/format-icon.tsx",
                lineNumber: 39,
                columnNumber: 14
            }, this);
    }
});
}),
"[project]/components/workspace/global-library/use-global-library-actions.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useGlobalLibraryActions",
    ()=>useGlobalLibraryActions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
function useGlobalLibraryActions({ globalLibrary, setGlobalLibrary, setSelectedGlobalDocId, activeWorkspace, airGapped, rotateGlobalLibraryDek }) {
    const [pendingDuplicateUpload, setPendingDuplicateUpload] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const syncGlobalPatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (next)=>{
        setGlobalLibrary(next);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateGlobalLibrary(next);
            setGlobalLibrary(res.globalLibrary);
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ذخیره کتابخانه سراسری ناموفق بود.");
        }
    }, [
        setGlobalLibrary
    ]);
    const addGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        const cleanName = input.name.trim();
        if (!cleanName) return {
            ok: false,
            error: "نام پوشه الزامی است."
        };
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                action: "create",
                isGlobal: true,
                name: cleanName,
                parentId: input.parentId,
                description: input.description ?? "",
                policy: input.policy,
                allowUploads: input.allowUploads ?? input.policy?.allowUploads ?? true
            });
            if (res.folders) {
                setGlobalLibrary((prev)=>({
                        ...prev,
                        folders: res.folders,
                        updatedAt: new Date().toISOString()
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`پوشه سراسری «${cleanName}» ایجاد شد.`);
                return {
                    ok: true,
                    folder: res.folders.find((f)=>f.name === cleanName)
                };
            }
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "ایجاد پوشه سراسری ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        setGlobalLibrary
    ]);
    const updateGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                action: "update",
                isGlobal: true,
                ...input
            });
            if (res.folders) {
                setGlobalLibrary((prev)=>({
                        ...prev,
                        folders: res.folders,
                        updatedAt: new Date().toISOString()
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("پوشه سراسری به‌روزرسانی شد.");
                return {
                    ok: true,
                    folder: res.folders.find((f)=>f.id === input.folderId)
                };
            }
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "ویرایش پوشه سراسری ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        setGlobalLibrary
    ]);
    const trashGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId, mode = "move_up")=>{
        const target = globalLibrary.folders.find((f)=>f.id === folderId);
        if (!target) return {
            ok: false,
            error: "پوشه یافت نشد."
        };
        if (target.policy?.preventDelete) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("این پوشه تحت قفل حقوقی (Legal Hold) قرار دارد.");
            return {
                ok: false,
                error: "Legal Hold فعال است."
            };
        }
        const next = {
            ...globalLibrary,
            folders: globalLibrary.folders.filter((f)=>f.id !== folderId),
            trashedFolders: [
                {
                    ...target,
                    deletedAt: new Date().toISOString(),
                    originalParentId: target.parentId
                },
                ...globalLibrary.trashedFolders
            ],
            documents: mode === "cascade" ? globalLibrary.documents.filter((d)=>d.folderId !== folderId) : globalLibrary.documents.map((d)=>d.folderId === folderId ? {
                    ...d,
                    folderId: target.parentId
                } : d),
            updatedAt: new Date().toISOString()
        };
        void syncGlobalPatch(next);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`پوشه «${target.name}» به سطل بازیافت سراسری منتقل شد.`);
        return {
            ok: true
        };
    }, [
        globalLibrary,
        syncGlobalPatch
    ]);
    const restoreGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>{
        const target = globalLibrary.trashedFolders.find((f)=>f.id === folderId);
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
            trashedFolders: globalLibrary.trashedFolders.filter((f)=>f.id !== folderId),
            folders: [
                ...globalLibrary.folders,
                restored
            ],
            updatedAt: new Date().toISOString()
        };
        void syncGlobalPatch(next);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`پوشه «${target.name}» بازیابی شد.`);
        return {
            ok: true
        };
    }, [
        globalLibrary,
        syncGlobalPatch
    ]);
    const uploadGlobalFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (files, folderId = null)=>{
        for (const file of Array.from(files)){
            try {
                const fd = new FormData();
                fd.append("file", file);
                fd.append("isGlobal", "true");
                if (folderId) fd.append("folderId", folderId);
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].uploadDocumentForm(fd);
                if (res.document) {
                    setGlobalLibrary((prev)=>({
                            ...prev,
                            documents: [
                                res.document,
                                ...prev.documents
                            ],
                            updatedAt: new Date().toISOString()
                        }));
                    setSelectedGlobalDocId(res.document.id);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${file.name}» به کتابخانه سراسری اضافه شد.`);
                }
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : `بارگذاری «${file.name}» ناموفق بود.`);
            }
        }
    }, [
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const resolvePendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (choice)=>{
        const pending = pendingDuplicateUpload;
        setPendingDuplicateUpload(null);
        if (!pending || choice === "skip") return;
        await uploadGlobalFiles([
            pending.file
        ], pending.targetFolderId);
    }, [
        pendingDuplicateUpload,
        uploadGlobalFiles
    ]);
    const cancelPendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>setPendingDuplicateUpload(null), []);
    const addGlobalNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (title, body, folderId)=>{
        const cleanTitle = title.trim() || "یادداشت سراسری";
        const cleanBody = body.trim();
        if (!cleanBody) return {
            ok: false,
            error: "متن یادداشت نمی‌تواند خالی باشد."
        };
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                isGlobal: true,
                folderId,
                title: cleanTitle,
                rawText: cleanBody,
                format: "note"
            });
            if (res.document) {
                setGlobalLibrary((prev)=>({
                        ...prev,
                        documents: [
                            res.document,
                            ...prev.documents
                        ],
                        updatedAt: new Date().toISOString()
                    }));
                setSelectedGlobalDocId(res.document.id);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("یادداشت در کتابخانه سراسری ذخیره شد.");
            }
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "ثبت یادداشت ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const importGlobalWebLink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (url, title, folderId)=>{
        try {
            const fetched = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].fetchWebImport({
                url,
                airGapped
            });
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                isGlobal: true,
                folderId,
                title: title?.trim() || fetched.title,
                rawText: fetched.content,
                format: "web",
                sourceUrl: fetched.url
            });
            if (res.document) {
                setGlobalLibrary((prev)=>({
                        ...prev,
                        documents: [
                            res.document,
                            ...prev.documents
                        ],
                        updatedAt: new Date().toISOString()
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`صفحه وب «${fetched.title}» در کتابخانه سراسری ذخیره شد.`);
            }
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        airGapped,
        setGlobalLibrary
    ]);
    const renameGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, newTitle)=>{
        const clean = newTitle.trim();
        if (!clean) return {
            ok: false,
            error: "عنوان نامعتبر است."
        };
        const next = {
            ...globalLibrary,
            documents: globalLibrary.documents.map((d)=>d.id === docId ? {
                    ...d,
                    title: clean
                } : d),
            updatedAt: new Date().toISOString()
        };
        void syncGlobalPatch(next);
        return {
            ok: true
        };
    }, [
        globalLibrary,
        syncGlobalPatch
    ]);
    const moveGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, targetFolderId)=>{
        const next = {
            ...globalLibrary,
            documents: globalLibrary.documents.map((d)=>d.id === docId ? {
                    ...d,
                    folderId: targetFolderId
                } : d),
            updatedAt: new Date().toISOString()
        };
        void syncGlobalPatch(next);
        return {
            ok: true
        };
    }, [
        globalLibrary,
        syncGlobalPatch
    ]);
    const bulkMoveGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docIds, targetFolderId)=>{
        const setIds = new Set(docIds);
        const next = {
            ...globalLibrary,
            documents: globalLibrary.documents.map((d)=>setIds.has(d.id) ? {
                    ...d,
                    folderId: targetFolderId
                } : d),
            updatedAt: new Date().toISOString()
        };
        void syncGlobalPatch(next);
        return {
            moved: docIds.length,
            failed: 0
        };
    }, [
        globalLibrary,
        syncGlobalPatch
    ]);
    const toggleGlobalDocumentLegalHold = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId)=>{
        const next = {
            ...globalLibrary,
            documents: globalLibrary.documents.map((d)=>d.id === docId ? {
                    ...d,
                    preventDelete: !d.preventDelete
                } : d),
            updatedAt: new Date().toISOString()
        };
        await syncGlobalPatch(next);
        return true;
    }, [
        globalLibrary,
        syncGlobalPatch
    ]);
    const trashGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].trashGlobalDoc(docId).then((res)=>{
            setGlobalLibrary(res.globalLibrary);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("سند به سطل بازیافت سراسری منتقل شد.");
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "انتقال به سطل بازیافت ناموفق بود."));
        return {
            ok: true
        };
    }, [
        setGlobalLibrary
    ]);
    const bulkTrashGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docIds)=>{
        for (const id of docIds){
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].trashGlobalDoc(id).then((res)=>setGlobalLibrary(res.globalLibrary)).catch(()=>{});
        }
        return {
            trashed: docIds.length,
            blocked: 0
        };
    }, [
        setGlobalLibrary
    ]);
    const restoreGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].restoreGlobalDoc(docId).then((res)=>{
            setGlobalLibrary(res.globalLibrary);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("سند از سطل بازیافت بازیابی شد.");
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازیابی سند ناموفق بود."));
        return {
            ok: true
        };
    }, [
        setGlobalLibrary
    ]);
    const purgeGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].purgeGlobalDoc(docId);
            setGlobalLibrary(res.globalLibrary);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("سند به‌صورت دائمی پاک‌سازی شد.");
            return true;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "پاک‌سازی دائمی ناموفق بود.");
            return false;
        }
    }, [
        setGlobalLibrary
    ]);
    const emptyGlobalTrash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].emptyGlobalTrash();
            setGlobalLibrary(res.globalLibrary);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("سطل بازیافت کتابخانه سراسری تخلیه شد.");
            return true;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تخلیه سطل بازیافت ناموفق بود.");
            return false;
        }
    }, [
        setGlobalLibrary
    ]);
    const promoteWorkspaceDocToGlobal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId, targetFolderId = null)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].promoteDocToGlobal(activeWorkspace.id, docId, targetFolderId);
            setGlobalLibrary(res.globalLibrary);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${res.document.title}» به کتابخانه سراسری ارتقا یافت.`);
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "ارتقا به کتابخانه سراسری ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        activeWorkspace.id,
        setGlobalLibrary
    ]);
    const rotateGlobalLibraryEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const res = await rotateGlobalLibraryDek();
        if (res) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("کلید رمزنگاری کتابخانه سراسری چرخش یافت.");
            return true;
        }
        return false;
    }, [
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
}),
"[project]/components/workspace/hooks/use-documents-slice.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useDocumentsSlice",
    ()=>useDocumentsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
function useDocumentsSlice({ activeWorkspace, airGapped, updateActiveWorkspaceLocal, setSelectedVaultDocId }) {
    const [isTransformingDoc, setIsTransformingDoc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [reindexingDocId, setReindexingDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jobProgressByDocId, setJobProgressByDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const addNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((title, bodyText, folderId)=>{
        const cleanTitle = title.trim() || "یادداشت جدید";
        const cleanBody = bodyText.trim();
        if (!cleanBody) {
            return {
                ok: false,
                error: "متن یادداشت نمی‌تواند خالی باشد."
            };
        }
        const tempId = `doc_tmp_${Date.now().toString(36)}`;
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
                    id: `${tempId}_c1`,
                    section: "متن یادداشت",
                    pageLabel: "صفحه ۱",
                    text: cleanBody
                }
            ]
        };
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                documents: [
                    optimistic,
                    ...ws.documents
                ]
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
            workspaceId: activeWorkspace.id,
            folderId,
            title: cleanTitle,
            rawText: cleanBody,
            format: "note"
        }).then((res)=>{
            if (res.document) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === tempId ? res.document : d)
                    }));
                setSelectedVaultDocId(res.document.id);
            }
        }).catch((err)=>{
            updateActiveWorkspaceLocal((ws)=>({
                    ...ws,
                    documents: ws.documents.filter((d)=>d.id !== tempId)
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ذخیره یادداشت ناموفق بود.");
        });
        return {
            ok: true
        };
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        setSelectedVaultDocId
    ]);
    const editNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, title, bodyText)=>{
        const cleanTitle = title.trim();
        const cleanBody = bodyText.trim();
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                documents: ws.documents.map((d)=>d.id === docId ? {
                        ...d,
                        title: cleanTitle || d.title,
                        summary: cleanBody.slice(0, 200),
                        updatedAt: new Date().toISOString(),
                        chunks: [
                            {
                                id: `${docId}_c1`,
                                section: "متن یادداشت",
                                pageLabel: "صفحه ۱",
                                text: cleanBody
                            }
                        ]
                    } : d)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
            title: cleanTitle,
            rawText: cleanBody
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ویرایش سند ناموفق بود."));
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const renameDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, newTitle)=>{
        const trimmed = newTitle.trim();
        if (!trimmed) return {
            ok: false,
            error: "عنوان سند نمی‌تواند خالی باشد."
        };
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                documents: ws.documents.map((d)=>d.id === docId ? {
                        ...d,
                        title: trimmed
                    } : d)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
            title: trimmed
        }).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("تغییر نام سند ناموفق بود."));
        return {
            ok: true
        };
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const moveDocumentToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, targetFolderId)=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                documents: ws.documents.map((d)=>d.id === docId ? {
                        ...d,
                        folderId: targetFolderId
                    } : d)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
            folderId: targetFolderId
        }).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("انتقال سند به پوشه ناموفق بود."));
        return {
            ok: true
        };
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const deleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                documents: ws.documents.filter((d)=>d.id !== docId)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].trashDocument(activeWorkspace.id, docId).then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("سند به سطل بازیافت منتقل شد.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("حذف سند ناموفق بود."));
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (files, folderId = null)=>{
        const list = Array.from(files);
        for (const file of list){
            const tempId = `doc_up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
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
            updateActiveWorkspaceLocal((ws)=>({
                    ...ws,
                    documents: [
                        placeholder,
                        ...ws.documents
                    ]
                }));
            try {
                const fd = new FormData();
                fd.append("file", file);
                fd.append("workspaceId", activeWorkspace.id);
                if (folderId) fd.append("folderId", folderId);
                const uploaded = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].uploadDocumentForm(fd);
                const realDocId = uploaded.documentId || tempId;
                if (uploaded.document) {
                    updateActiveWorkspaceLocal((ws)=>({
                            ...ws,
                            documents: ws.documents.map((d)=>d.id === tempId ? {
                                    ...uploaded.document,
                                    status: "indexing",
                                    progressPercent: 30
                                } : d)
                        }));
                } else {
                    updateActiveWorkspaceLocal((ws)=>({
                            ...ws,
                            documents: ws.documents.map((d)=>d.id === tempId ? {
                                    ...d,
                                    id: realDocId,
                                    status: "indexing",
                                    progressPercent: 30
                                } : d)
                        }));
                }
                let jobFailed = false;
                let jobFailureReason = "";
                if (uploaded.jobId) {
                    await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].streamIngestionJob(uploaded.jobId, (ev)=>{
                        const rawStatus = String(ev.data.status || "").toLowerCase();
                        const progressVal = Number(ev.data.progress ?? ev.data.progressPct ?? 50);
                        const isDoneEvent = ev.event === "done" || rawStatus === "ready" || rawStatus === "completed";
                        const isErrorEvent = ev.event === "error" || rawStatus === "failed";
                        if (isErrorEvent) {
                            jobFailed = true;
                            jobFailureReason = String(ev.data.error || ev.data.detail || ev.data.message || "پردازش سند روی سرور ناموفق بود.");
                            updateActiveWorkspaceLocal((ws)=>({
                                    ...ws,
                                    documents: ws.documents.map((d)=>d.id === realDocId || d.id === tempId ? {
                                            ...d,
                                            status: "failed",
                                            errorReason: jobFailureReason
                                        } : d)
                                }));
                            setJobProgressByDocId((prev)=>{
                                const copy = {
                                    ...prev
                                };
                                delete copy[realDocId];
                                return copy;
                            });
                        } else if (isDoneEvent) {
                            updateActiveWorkspaceLocal((ws)=>({
                                    ...ws,
                                    documents: ws.documents.map((d)=>d.id === realDocId || d.id === tempId ? {
                                            ...d,
                                            id: realDocId,
                                            status: "ready",
                                            progressPercent: 100
                                        } : d)
                                }));
                            setJobProgressByDocId((prev)=>{
                                const copy = {
                                    ...prev
                                };
                                delete copy[realDocId];
                                return copy;
                            });
                        } else if (ev.event === "progress" || ev.event === "stage") {
                            const progress = Number.isFinite(progressVal) ? progressVal : 50;
                            const label = String(ev.data.label || ev.data.stage || "در حال نمایه‌سازی...");
                            setJobProgressByDocId((prev)=>({
                                    ...prev,
                                    [realDocId]: {
                                        stage: String(ev.data.stage || ""),
                                        label,
                                        progress
                                    }
                                }));
                            updateActiveWorkspaceLocal((ws)=>({
                                    ...ws,
                                    documents: ws.documents.map((d)=>d.id === realDocId || d.id === tempId ? {
                                            ...d,
                                            id: realDocId,
                                            progressPercent: progress,
                                            status: progress >= 100 ? "ready" : "indexing"
                                        } : d)
                                }));
                        }
                    });
                } else {
                    updateActiveWorkspaceLocal((ws)=>({
                            ...ws,
                            documents: ws.documents.map((d)=>d.id === realDocId || d.id === tempId ? {
                                    ...d,
                                    id: realDocId,
                                    status: "ready",
                                    progressPercent: 100
                                } : d)
                        }));
                }
                if (jobFailed) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(jobFailureReason || `پردازش «${file.name}» ناموفق بود.`);
                } else {
                    if (!uploaded.document || (uploaded.document.chunks?.length ?? 0) === 0) {
                        const synced = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listDocuments(activeWorkspace.id).catch(()=>null);
                        if (synced?.documents) {
                            updateActiveWorkspaceLocal((ws)=>({
                                    ...ws,
                                    documents: synced.documents
                                }));
                        }
                    }
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${file.name}» با موفقیت پردازش و نمایه شد.`);
                }
            } catch (err) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === tempId ? {
                                ...d,
                                status: "failed",
                                errorReason: err instanceof Error ? err.message : "خطا در بارگذاری سند"
                            } : d)
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : `بارگذاری «${file.name}» ناموفق بود.`);
            }
        }
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const importWebLinkViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (url, customTitle, folderId = null)=>{
        try {
            const fetched = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].fetchWebImport({
                url,
                airGapped
            });
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                workspaceId: activeWorkspace.id,
                folderId: folderId ?? null,
                title: customTitle?.trim() || fetched.title,
                rawText: fetched.content,
                format: "web",
                sourceUrl: fetched.url
            });
            if (res.document) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        documents: [
                            res.document,
                            ...ws.documents
                        ]
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`صفحه وب «${fetched.title}» به کتابخانه افزوده شد.`);
            }
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const searchSearxViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (query)=>{
        const clean = query.trim();
        if (!clean) {
            return {
                results: [],
                sourceNode: "searxng"
            };
        }
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].searchWeb({
                query: clean,
                airGapped,
                limit: 8
            });
            return {
                results: res.results || [],
                sourceNode: res.sourceNode || "searxng"
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "جست‌وجوی وب ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                results: [],
                sourceNode: "searxng",
                error: msg
            };
        }
    }, [
        airGapped
    ]);
    const addFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        const cleanName = input.name.trim();
        if (!cleanName) return {
            ok: false,
            error: "نام پوشه الزامی است."
        };
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                action: "create",
                workspaceId: activeWorkspace.id,
                name: cleanName,
                parentId: input.parentId ?? null,
                description: input.description ?? "",
                allowUploads: input.allowUploads ?? true
            });
            if (res.folders) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        folders: res.folders
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`پوشه «${cleanName}» ایجاد شد.`);
                const created = res.folders.find((f)=>f.name === cleanName);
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const updateFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                action: "update",
                workspaceId: activeWorkspace.id,
                ...input
            });
            if (res.folders) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        folders: res.folders
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("تغییرات پوشه ذخیره شد.");
                const updated = res.folders.find((f)=>f.id === input.folderId);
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const toggleFolderUploadPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (folderId)=>{
        const folder = activeWorkspace.folders.find((f)=>f.id === folderId);
        if (!folder) return {
            ok: false,
            error: "پوشه یافت نشد."
        };
        return updateFolder({
            folderId,
            allowUploads: folder.allowUploads === false
        });
    }, [
        activeWorkspace.folders,
        updateFolder
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (folderId, mode = "move_up")=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                action: "delete",
                workspaceId: activeWorkspace.id,
                folderId,
                deleteMode: mode
            });
            let removedFolderIds = [
                folderId
            ];
            let removedDocumentIds = [];
            if (res.folders) {
                const nextFolderIdSet = new Set(res.folders.map((f)=>f.id));
                updateActiveWorkspaceLocal((ws)=>{
                    const targetFolder = ws.folders.find((f)=>f.id === folderId);
                    const fallbackParentId = targetFolder?.parentId ?? null;
                    const removedSet = new Set(ws.folders.filter((f)=>!nextFolderIdSet.has(f.id)).map((f)=>f.id));
                    removedSet.add(folderId);
                    removedFolderIds = Array.from(removedSet);
                    let nextDocuments = ws.documents;
                    if (mode === "cascade") {
                        removedDocumentIds = ws.documents.filter((d)=>d.folderId && removedSet.has(d.folderId)).map((d)=>d.id);
                        nextDocuments = ws.documents.filter((d)=>!d.folderId || !removedSet.has(d.folderId));
                    } else {
                        nextDocuments = ws.documents.map((d)=>d.folderId && removedSet.has(d.folderId) ? {
                                ...d,
                                folderId: fallbackParentId
                            } : d);
                    }
                    return {
                        ...ws,
                        folders: res.folders,
                        documents: nextDocuments
                    };
                });
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("پوشه حذف شد.");
            }
            return {
                ok: true,
                removedFolderIds,
                removedDocumentIds
            };
        } catch (err) {
            const msg = err instanceof Error ? err.message : "حذف پوشه ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const runTransform = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (operation, documentIds, customTitle)=>{
        setIsTransformingDoc(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].runTransform({
                workspaceId: activeWorkspace.id,
                operation,
                documentIds,
                outputTitle: customTitle?.trim() || undefined
            });
            const outDoc = res.document || res.output;
            if (outDoc) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        documents: [
                            outDoc,
                            ...ws.documents
                        ]
                    }));
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`عملیات تبدیل «${operation}» انجام شد.`);
            return true;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "عملیات تبدیل سند ناموفق بود.");
            return false;
        } finally{
            setIsTransformingDoc(false);
        }
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const retryOrCompleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].reindexDocument(docId).then((res)=>{
            updateActiveWorkspaceLocal((ws)=>({
                    ...ws,
                    documents: ws.documents.map((d)=>d.id === docId ? res.document ? {
                            ...res.document,
                            status: "ready",
                            progressPercent: 100
                        } : {
                            ...d,
                            status: "ready",
                            progressPercent: 100
                        } : d)
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("سند با موفقیت مجدداً پردازش و آماده شد.");
        }).catch((err)=>{
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تلاش مجدد پردازش سند ناموفق بود.");
        });
    }, [
        updateActiveWorkspaceLocal
    ]);
    const reindexDocumentAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId)=>{
        setReindexingDocId(docId);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].reindexDocument(docId);
            let jobFailed = false;
            let jobError = "";
            if (res.jobId) {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].streamIngestionJob(res.jobId, (ev)=>{
                    const rawStatus = String(ev.data.status || "").toLowerCase();
                    if (ev.event === "error" || rawStatus === "failed") {
                        jobFailed = true;
                        jobError = String(ev.data.error || ev.data.detail || "بازنمایه‌سازی سند ناموفق بود.");
                    } else if (ev.event === "progress" || ev.event === "stage") {
                        const progress = Number(ev.data.progress ?? ev.data.progressPct ?? 50);
                        setJobProgressByDocId((prev)=>({
                                ...prev,
                                [docId]: {
                                    stage: String(ev.data.stage || "reindexing"),
                                    label: String(ev.data.label || "در حال بازنمایه‌سازی..."),
                                    progress: Number.isFinite(progress) ? progress : 50
                                }
                            }));
                    }
                });
                setJobProgressByDocId((prev)=>{
                    const copy = {
                        ...prev
                    };
                    delete copy[docId];
                    return copy;
                });
            }
            if (jobFailed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(jobError || "بازنمایه‌سازی سند ناموفق بود.");
                return;
            }
            if (res.document) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === docId ? res.document : d)
                    }));
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("بازنمایه‌سازی سند تکمیل شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازنمایه‌سازی سند ناموفق بود.");
        } finally{
            setReindexingDocId(null);
        }
    }, [
        updateActiveWorkspaceLocal
    ]);
    const retryFailedSectionsAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId)=>{
        setReindexingDocId(docId);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].retryFailedSections(docId);
            if (res.document) {
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === docId ? res.document : d)
                    }));
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("بخش‌های ناموفق سند مجدداً استخراج و نمایه شدند.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تلاش مجدد بخش‌های ناموفق انجام نشد.");
        } finally{
            setReindexingDocId(null);
        }
    }, [
        updateActiveWorkspaceLocal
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
        retryFailedSectionsAction,
        jobProgressByDocId
    };
}
}),
"[project]/components/workspace/hooks/use-research-slice.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useResearchSlice",
    ()=>useResearchSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
function useResearchSlice({ activeWorkspace, effectiveThreadId, setActiveThreadId, airGapped, ragConfig, globalEnabledInThread, updateActiveWorkspaceLocal }) {
    const [isSending, setIsSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [streamingStageLabel, setStreamingStageLabel] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const abortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const createThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        const newId = `thr_${Date.now().toString(36)}`;
        const now = new Date().toISOString();
        const thread = {
            id: newId,
            title: "پژوهش جدید",
            updatedAt: now,
            mode: "grounded",
            messages: []
        };
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                threads: [
                    thread,
                    ...ws.threads
                ]
            }));
        setActiveThreadId(newId);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
            id: newId,
            workspaceId: activeWorkspace.id,
            title: thread.title,
            messages: []
        });
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        setActiveThreadId
    ]);
    const renameThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((threadId, newTitle)=>{
        const clean = newTitle.trim();
        if (!clean) return;
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>t.id === threadId ? {
                        ...t,
                        title: clean
                    } : t)
            }));
        const target = activeWorkspace.threads.find((t)=>t.id === threadId);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
            id: threadId,
            workspaceId: activeWorkspace.id,
            title: clean,
            messages: target?.messages || []
        });
    }, [
        activeWorkspace.id,
        activeWorkspace.threads,
        updateActiveWorkspaceLocal
    ]);
    const deleteThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((threadId)=>{
        let replacementThread = null;
        updateActiveWorkspaceLocal((ws)=>{
            const remaining = ws.threads.filter((t)=>t.id !== threadId);
            if (remaining.length === 0) {
                replacementThread = {
                    id: `thr_${Date.now().toString(36)}`,
                    title: "پژوهش جدید",
                    updatedAt: new Date().toISOString(),
                    mode: "grounded",
                    messages: []
                };
                remaining.push(replacementThread);
            }
            return {
                ...ws,
                threads: remaining
            };
        });
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteThread(threadId).catch(()=>{});
        if (replacementThread) {
            const created = replacementThread;
            setActiveThreadId(created.id);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                id: created.id,
                workspaceId: activeWorkspace.id,
                title: created.title,
                messages: []
            }).catch(()=>{});
        }
    }, [
        activeWorkspace.id,
        setActiveThreadId,
        updateActiveWorkspaceLocal
    ]);
    const toggleThreadGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((threadId, includeGlobal)=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>t.id === threadId ? {
                        ...t,
                        includeGlobalLibrary: includeGlobal
                    } : t)
            }));
        const target = activeWorkspace.threads.find((t)=>t.id === threadId);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
            id: threadId,
            workspaceId: activeWorkspace.id,
            title: target?.title || "پژوهش",
            messages: target?.messages || [],
            includeGlobalLibrary: includeGlobal
        }).catch(()=>{});
    }, [
        activeWorkspace.id,
        activeWorkspace.threads,
        updateActiveWorkspaceLocal
    ]);
    const stopGenerating = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        abortRef.current?.abort();
        abortRef.current = null;
        setIsSending(false);
        setStreamingStageLabel(null);
    }, []);
    const sendMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (query, options)=>{
        const clean = query.trim();
        if (!clean) return;
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        const now = new Date().toISOString();
        const userMsgId = `msg_u_${Date.now().toString(36)}`;
        const assistantMsgId = `msg_a_${Date.now().toString(36)}`;
        const targetThreadId = effectiveThreadId;
        const existingThread = activeWorkspace.threads.find((t)=>t.id === targetThreadId);
        const priorMessages = existingThread?.messages ?? [];
        const historySource = options?.replaceLastAssistant ? priorMessages.slice(0, Math.max(0, priorMessages.length - 2)) : priorMessages;
        const historyPayload = historySource.filter((m)=>(m.role === "user" || m.role === "assistant") && m.content.trim().length > 0).slice(-8).map((m)=>({
                role: m.role,
                content: m.content.slice(0, 1200)
            }));
        const userMessage = {
            id: userMsgId,
            role: "user",
            content: clean,
            createdAt: now,
            mode: options?.mode || "grounded",
            thinkingEnabled: options?.thinkingEnabled,
            attachedImageName: options?.attachedImageName,
            attachedImageDataUrl: options?.attachedImageDataUrl,
            mentionedDocIds: options?.mentionedDocIds,
            mentionedDocTitles: options?.mentionedDocTitles,
            mentionedFolderIds: options?.mentionedFolderIds,
            mentionedFolderPaths: options?.mentionedFolderPaths
        };
        const streamingPlaceholder = {
            id: assistantMsgId,
            role: "assistant",
            content: "",
            createdAt: now,
            mode: options?.mode || "grounded",
            engineLabel: "در حال پردازش مستند..."
        };
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>{
                    if (t.id !== targetThreadId) return t;
                    if (options?.replaceLastAssistant) {
                        const trimmed = [
                            ...t.messages
                        ];
                        if (trimmed.length > 0 && trimmed[trimmed.length - 1].role === "assistant") {
                            trimmed.pop();
                        }
                        return {
                            ...t,
                            updatedAt: now,
                            messages: [
                                ...trimmed,
                                streamingPlaceholder
                            ]
                        };
                    }
                    return {
                        ...t,
                        title: t.messages.length === 0 ? clean.slice(0, 48) : t.title,
                        updatedAt: now,
                        messages: [
                            ...t.messages,
                            userMessage,
                            streamingPlaceholder
                        ]
                    };
                })
            }));
        setIsSending(true);
        setStreamingStageLabel("تحلیل پرسش و دامنه امنیتی");
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].streamResearch({
                workspaceId: activeWorkspace.id,
                threadId: targetThreadId,
                query: clean,
                mode: options?.mode || "grounded",
                thinkingEnabled: Boolean(options?.thinkingEnabled),
                attachedImageDataUrl: options?.attachedImageDataUrl,
                history: historyPayload,
                mentionedDocIds: options?.mentionedDocIds || [],
                mentionedFolderIds: options?.mentionedFolderIds || [],
                includeGlobalLibrary: globalEnabledInThread,
                ragConfig,
                airGapped
            }, (ev)=>{
                if (ev.event === "stage") {
                    const label = String(ev.data.label || ev.data.stage || "");
                    setStreamingStageLabel(label);
                    updateActiveWorkspaceLocal((ws)=>({
                            ...ws,
                            threads: ws.threads.map((t)=>t.id === targetThreadId ? {
                                    ...t,
                                    messages: t.messages.map((m)=>m.id === assistantMsgId ? {
                                            ...m,
                                            thinkingSummary: label
                                        } : m)
                                } : t)
                        }));
                } else if (ev.event === "token") {
                    const hasFullText = typeof ev.data.text === "string" && ev.data.text.length > 0;
                    const delta = typeof ev.data.delta === "string" ? ev.data.delta : "";
                    updateActiveWorkspaceLocal((ws)=>({
                            ...ws,
                            threads: ws.threads.map((t)=>t.id === targetThreadId ? {
                                    ...t,
                                    messages: t.messages.map((m)=>m.id === assistantMsgId ? {
                                            ...m,
                                            content: hasFullText ? String(ev.data.text) : `${m.content}${delta}`
                                        } : m)
                                } : t)
                        }));
                } else if (ev.event === "result") {
                    const rawCitations = Array.isArray(ev.data.citations) ? ev.data.citations : [];
                    const normalizedCitations = rawCitations.map((hit, idx)=>({
                            ...hit,
                            index: typeof hit.index === "number" && hit.index > 0 ? hit.index : idx + 1,
                            pageLabel: hit.pageLabel || "صفحه ۱",
                            sourceOrigin: hit.sourceOrigin || "workspace"
                        }));
                    const mathComputations = Array.isArray(ev.data.mathComputations) ? ev.data.mathComputations : undefined;
                    const graphPaths = Array.isArray(ev.data.graphPaths) ? ev.data.graphPaths : undefined;
                    const hopCount = typeof ev.data.hopCount === "number" ? ev.data.hopCount : undefined;
                    const numericWarning = typeof ev.data.numericWarning === "string" && ev.data.numericWarning.trim() ? ev.data.numericWarning : undefined;
                    updateActiveWorkspaceLocal((ws)=>({
                            ...ws,
                            threads: ws.threads.map((t)=>t.id === targetThreadId ? {
                                    ...t,
                                    messages: t.messages.map((m)=>m.id === assistantMsgId ? {
                                            ...m,
                                            content: String(ev.data.content || m.content),
                                            citations: normalizedCitations,
                                            agentSteps: ev.data.agentSteps || [],
                                            engineLabel: String(ev.data.engineLabel || "Lenz V2 Hybrid RAG"),
                                            abstained: Boolean(ev.data.abstained),
                                            abstentionReason: ev.data.abstentionReason ? String(ev.data.abstentionReason) : undefined,
                                            mathComputations,
                                            numericAudit: ev.data.numericAudit,
                                            numericWarning,
                                            graphPaths,
                                            hopCount,
                                            queryPlan: ev.data.queryPlan,
                                            multiHopTrace: ev.data.multiHopTrace,
                                            ragProfile: ragConfig.profile
                                        } : m)
                                } : t)
                        }));
                } else if (ev.event === "error") {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(String(ev.data.error || "خطا در اجرای جریان پژوهش."));
                }
            }, controller.signal);
        } catch (err) {
            if (err.name !== "AbortError") {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ارسال پرسش پژوهشی ناموفق بود.");
                updateActiveWorkspaceLocal((ws)=>({
                        ...ws,
                        threads: ws.threads.map((t)=>t.id === targetThreadId ? {
                                ...t,
                                messages: t.messages.map((m)=>m.id === assistantMsgId ? {
                                        ...m,
                                        content: m.content || "دریافت پاسخ از هسته پژوهش ناموفق بود. لطفاً مجدداً تلاش کنید."
                                    } : m)
                            } : t)
                    }));
            }
        } finally{
            setIsSending(false);
            setStreamingStageLabel(null);
            abortRef.current = null;
        }
    }, [
        activeWorkspace.id,
        activeWorkspace.threads,
        effectiveThreadId,
        globalEnabledInThread,
        ragConfig,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const retryLastMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const thread = activeWorkspace.threads.find((t)=>t.id === effectiveThreadId);
        if (!thread) return;
        const lastUser = [
            ...thread.messages
        ].reverse().find((m)=>m.role === "user");
        if (lastUser) {
            await sendMessage(lastUser.content, {
                mode: lastUser.mode,
                thinkingEnabled: lastUser.thinkingEnabled,
                attachedImageName: lastUser.attachedImageName,
                attachedImageDataUrl: lastUser.attachedImageDataUrl,
                mentionedDocIds: lastUser.mentionedDocIds,
                mentionedDocTitles: lastUser.mentionedDocTitles,
                mentionedFolderIds: lastUser.mentionedFolderIds,
                mentionedFolderPaths: lastUser.mentionedFolderPaths,
                replaceLastAssistant: true
            });
        }
    }, [
        activeWorkspace.threads,
        effectiveThreadId,
        sendMessage
    ]);
    const decideAgentStep = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((messageId, stepId, decision)=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>({
                        ...t,
                        messages: t.messages.map((m)=>m.id === messageId ? {
                                ...m,
                                agentSteps: m.agentSteps?.map((s)=>s.id === stepId ? {
                                        ...s,
                                        status: decision
                                    } : s)
                            } : m)
                    }))
            }));
    }, [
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
}),
"[project]/components/workspace/hooks/use-settings-slice.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useSettingsSlice",
    ()=>useSettingsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$presets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/domain-profiles/presets.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
function useSettingsSlice(userUid) {
    const [airGapped, setAirGapped] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [selectedModelsBySlot, setSelectedModelsBySlot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        ...__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_SELECTED_MODELS"]
    });
    const [searxUrl, setSearxUrlState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("http://127.0.0.1:8080");
    const [officeSupportEnabled, setOfficeSupportState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [reduceMotion, setReduceMotionState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("system");
    const [ragConfig, setRagConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(()=>JSON.parse(JSON.stringify(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"])));
    const [egressHosts, setEgressHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_EGRESS_HOSTS"]);
    const [serverCeilingHosts, setServerCeilingHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [connections, setConnections] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_CONNECTIONS"]);
    const [testingConnectionId, setTestingConnectionId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jobPacks, setJobPacks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_JOB_PACKS"].map((p)=>({
            ...p,
            enabled: true
        })));
    const [mcpServers, setMcpServers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_PLUGINS"].map((p)=>({
            ...p,
            url: p.url || "http://127.0.0.1:8787/mcp",
            status: p.verified ? "connected" : "untested",
            discoveredTools: [],
            lastSyncedAt: null,
            lastError: null
        })));
    const [syncingMcpId, setSyncingMcpId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [systemStatus, setSystemStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [lastEvalReport, setLastEvalReport] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isProbingEmbedding, setIsProbingEmbedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isReembedding, setIsReembedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningEval, setIsRunningEval] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [domainProfiles, setDomainProfiles] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(()=>Object.values(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$presets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BUILTIN_DOMAIN_PROFILES"]));
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!userUid) return;
        let cancelled = false;
        const hydrate = async ()=>{
            const [settingsRes, packsRes, mcpRes, connRes, sysRes, domainsRes] = await Promise.allSettled([
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].getSettings(),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listJobPacks(),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listMcpServers(),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listConnections(),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].getSystemStatus(),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listDomainProfiles()
            ]);
            if (cancelled) return;
            if (settingsRes.status === "fulfilled" && settingsRes.value) {
                const s = settingsRes.value.settings;
                if (s) {
                    if (typeof s.airGapped === "boolean") setAirGapped(s.airGapped);
                    if (s.selectedModelsBySlot) setSelectedModelsBySlot(s.selectedModelsBySlot);
                    if (typeof s.searxUrl === "string") setSearxUrlState(s.searxUrl);
                    if (typeof s.officeSupportEnabled === "boolean") setOfficeSupportState(s.officeSupportEnabled);
                    if (s.reduceMotion) setReduceMotionState(s.reduceMotion);
                    if (s.ragConfig) setRagConfig(s.ragConfig);
                }
                if (Array.isArray(settingsRes.value.egressHosts)) setEgressHosts(settingsRes.value.egressHosts);
                if (Array.isArray(settingsRes.value.serverCeilingHosts)) {
                    setServerCeilingHosts(settingsRes.value.serverCeilingHosts);
                }
            }
            if (packsRes.status === "fulfilled" && Array.isArray(packsRes.value.jobPacks)) {
                setJobPacks(packsRes.value.jobPacks);
            }
            if (mcpRes.status === "fulfilled" && Array.isArray(mcpRes.value.servers)) {
                setMcpServers(mcpRes.value.servers);
            }
            if (connRes.status === "fulfilled" && Array.isArray(connRes.value.connections)) {
                setConnections(connRes.value.connections);
            }
            if (sysRes.status === "fulfilled" && sysRes.value) {
                setSystemStatus(sysRes.value);
            }
            if (domainsRes.status === "fulfilled" && Array.isArray(domainsRes.value.profiles)) {
                setDomainProfiles(domainsRes.value.profiles);
            }
        };
        void hydrate();
        return ()=>{
            cancelled = true;
        };
    }, [
        userUid
    ]);
    const toggleAirGapped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((enabled)=>{
        setAirGapped(enabled);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
            airGapped: enabled
        }).catch(()=>{
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("ذخیره وضعیت حالت ایزوله ناموفق بود.");
        });
    }, []);
    const selectModelForSlot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((slot, modelId)=>{
        setSelectedModelsBySlot((prev)=>{
            const next = {
                ...prev,
                [slot]: modelId
            };
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                selectedModelsBySlot: next
            }).catch(()=>{
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("ذخیره انتخاب مدل ناموفق بود.");
            });
            return next;
        });
    }, []);
    const setSearxUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((url)=>{
        setSearxUrlState(url);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
            searxUrl: url
        }).catch(()=>{});
    }, []);
    const setOfficeSupportEnabled = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((enabled)=>{
        setOfficeSupportState(enabled);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
            officeSupportEnabled: enabled
        }).catch(()=>{});
    }, []);
    const setReduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((mode)=>{
        setReduceMotionState(mode);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
            reduceMotion: mode
        }).catch(()=>{});
    }, []);
    const updateRagConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((updater)=>{
        setRagConfig((prev)=>{
            const next = updater(prev);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                ragConfig: next
            }).catch(()=>{});
            return next;
        });
    }, []);
    const setRagProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((profile)=>{
        updateRagConfig((prev)=>({
                ...prev,
                profile
            }));
    }, [
        updateRagConfig
    ]);
    // Egress Allowlist CRUD
    const addEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (host, purpose)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].addEgressHost({
                host,
                purpose,
                allowed: true
            });
            setEgressHosts(res.egressHosts);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`میزبان «${host}» به فهرست خروج شبکه مجاز اضافه شد.`);
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "افزودن میزبان ناموفق بود.");
        }
    }, []);
    const toggleEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        const target = egressHosts.find((h)=>h.id === id);
        if (!target) return;
        const nextAllowed = !target.allowed;
        setEgressHosts((prev)=>prev.map((h)=>h.id === id ? {
                    ...h,
                    allowed: nextAllowed
                } : h));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateEgressHost(id, {
            allowed: nextAllowed
        }).then((res)=>setEgressHosts(res.egressHosts)).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("به‌روزرسانی فهرست خروج شبکه ناموفق بود."));
    }, [
        egressHosts
    ]);
    const deleteEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteEgressHost(id);
            setEgressHosts(res.egressHosts);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("قانون خروج شبکه حذف شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف قانون ناموفق بود.");
        }
    }, []);
    // Connections CRUD
    const addConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((conn)=>{
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].addConnection(conn).then((res)=>{
            setConnections(res.connections);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`اتصال «${conn.name}» ثبت شد.`);
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ثبت اتصال ناموفق بود."));
    }, []);
    const testConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        const target = connections.find((c)=>c.id === id);
        if (!target) return;
        setTestingConnectionId(id);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].testConnection({
                baseUrl: target.baseUrl,
                kind: target.kind,
                airGapped
            });
            const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                status: res.ok ? "connected" : "error",
                modelsCount: res.modelsCount ?? target.modelsCount
            });
            setConnections(updated.connections);
            if (res.ok) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`اتصال «${target.name}» برقرار شد (${res.modelsCount ?? 0} مدل، ${res.latencyMs ?? 0}ms).`);
            } else {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error || `اتصال به «${target.name}» ناموفق بود.`);
            }
        } catch (err) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                status: "error"
            }).catch(()=>{});
            setConnections((prev)=>prev.map((c)=>c.id === id ? {
                        ...c,
                        status: "error"
                    } : c));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "آزمون اتصال ناموفق بود.");
        } finally{
            setTestingConnectionId(null);
        }
    }, [
        connections,
        airGapped
    ]);
    const toggleConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        const target = connections.find((c)=>c.id === id);
        if (!target) return;
        const next = !target.enabled;
        setConnections((prev)=>prev.map((c)=>c.id === id ? {
                    ...c,
                    enabled: next
                } : c));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
            enabled: next
        }).catch(()=>{});
    }, [
        connections
    ]);
    const deleteConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteConnection(id).then((res)=>{
            setConnections(res.connections);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("اتصال API حذف شد.");
        }).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("حذف اتصال ناموفق بود."));
    }, []);
    // Job Packs CRUD + ZIP upload + export
    const importJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (file)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].installJobPackZip(file);
            setJobPacks(res.jobPacks);
            const message = `بسته کاری «${res.jobPack.name}» نصب و فعال شد.`;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(message);
            return {
                ok: true,
                message
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : "نصب بسته کاری ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(message);
            return {
                ok: false,
                message
            };
        }
    }, []);
    const toggleJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        const target = jobPacks.find((p)=>p.id === id);
        if (!target) return;
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].toggleJobPack(id, !target.enabled);
            setJobPacks(res.jobPacks);
        } catch  {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("تغییر وضعیت بسته کاری ناموفق بود.");
        }
    }, [
        jobPacks
    ]);
    const deleteJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteJobPack(id);
            setJobPacks(res.jobPacks);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("بسته کاری حذف شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف بسته کاری ناموفق بود.");
        }
    }, []);
    // MCP Servers CRUD + sync-tools + invoke
    const addCustomPlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((name, url, description)=>{
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].addMcpServer({
            name,
            url,
            description
        }).then((res)=>{
            setMcpServers(res.servers);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سرور MCP «${name}» ثبت شد.`);
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "افزودن سرور MCP ناموفق بود."));
    }, []);
    const togglePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        const target = mcpServers.find((p)=>p.id === id);
        if (!target) return;
        const next = !target.enabled;
        setMcpServers((prev)=>prev.map((p)=>p.id === id ? {
                    ...p,
                    enabled: next
                } : p));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].toggleMcpServer(id, next).catch(()=>{});
    }, [
        mcpServers
    ]);
    const deletePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteMcpServer(id);
            setMcpServers(res.servers);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("سرور MCP حذف شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف سرور MCP ناموفق بود.");
        }
    }, []);
    const syncPluginTools = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        setSyncingMcpId(id);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].syncMcpServerTools(id);
            setMcpServers((prev)=>prev.map((p)=>p.id === id ? res.server : p));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`${res.tools.length} ابزار از سرور MCP همگام‌سازی شد.`);
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "همگام‌سازی ابزارهای MCP ناموفق بود.");
        } finally{
            setSyncingMcpId(null);
        }
    }, []);
    const checkSystemUpdates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].getSystemStatus();
        setSystemStatus(res);
        return res;
    }, []);
    const probeEmbeddingEndpointAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (draft)=>{
        setIsProbingEmbedding(true);
        try {
            return await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].probeEmbedding({
                ...draft,
                airGapped
            });
        } finally{
            setIsProbingEmbedding(false);
        }
    }, [
        airGapped
    ]);
    const buildAndActivateEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (draft)=>{
        setIsReembedding(true);
        try {
            const newIdxId = `idx_${Date.now().toString(36)}`;
            const activated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].activateEmbeddingIndex({
                indexId: newIdxId,
                label: draft.label,
                runnerKind: draft.runnerKind,
                baseUrl: draft.baseUrl,
                modelId: draft.modelId,
                dimensions: draft.dimensions,
                sendDimensionsParam: draft.sendDimensionsParam,
                cosineFloor: draft.cosineFloor,
                queryPrefix: draft.queryPrefix,
                documentPrefix: draft.documentPrefix,
                maxTokens: draft.maxTokens
            });
            updateRagConfig((prev)=>({
                    ...prev,
                    activeIndexId: activated.activeIndexId || newIdxId,
                    embeddingIndexes: Array.isArray(activated.indexes) && activated.indexes.length > 0 ? activated.indexes : [
                        ...prev.embeddingIndexes.map((idx)=>({
                                ...idx,
                                state: "retired"
                            })),
                        {
                            ...draft,
                            id: newIdxId,
                            semanticWeight: 0.65,
                            state: "active",
                            chunkCount: 0,
                            createdAt: new Date().toISOString()
                        }
                    ]
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`نمایه برداری «${draft.label}» فعال شد.`);
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ساخت یا فعال‌سازی نمایه برداری ناموفق بود.");
        } finally{
            setIsReembedding(false);
        }
    }, [
        updateRagConfig
    ]);
    const activateExistingEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((indexId)=>{
        const target = ragConfig.embeddingIndexes.find((idx)=>idx.id === indexId);
        setIsReembedding(true);
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].activateEmbeddingIndex({
            indexId,
            label: target?.label,
            runnerKind: target?.runnerKind,
            baseUrl: target?.baseUrl,
            modelId: target?.modelId,
            dimensions: target?.dimensions,
            cosineFloor: target?.cosineFloor,
            queryPrefix: target?.queryPrefix,
            documentPrefix: target?.documentPrefix,
            maxTokens: target?.maxTokens
        }).then((activated)=>{
            updateRagConfig((prev)=>({
                    ...prev,
                    activeIndexId: activated.activeIndexId || indexId,
                    embeddingIndexes: Array.isArray(activated.indexes) && activated.indexes.length > 0 ? activated.indexes : prev.embeddingIndexes.map((idx)=>({
                            ...idx,
                            state: idx.id === indexId ? "active" : "retired"
                        }))
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("نمایه برداری فعال تغییر یافت.");
        }).catch((err)=>{
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تغییر نمایه برداری فعال ناموفق بود.");
        }).finally(()=>{
            setIsReembedding(false);
        });
    }, [
        ragConfig.embeddingIndexes,
        updateRagConfig
    ]);
    const runPersianEvalAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setIsRunningEval(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].runEval(ragConfig.profile);
            setLastEvalReport(res.report);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`ارزیابی فارسی با امتیاز ${res.report.overallScore} از ۱۰۰ تکمیل شد.`);
            return res.report;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "اجرای ارزیابی فارسی ناموفق بود.");
            return null;
        } finally{
            setIsRunningEval(false);
        }
    }, [
        ragConfig.profile
    ]);
    const createCustomDomainProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (body)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].createDomainProfile(body);
            setDomainProfiles((prev)=>[
                    ...prev,
                    res.profile
                ]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`پروفایل دامنه «${res.profile.name}» ایجاد شد.`);
            return res.profile;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ایجاد پروفایل دامنه ناموفق بود.");
            return null;
        }
    }, []);
    const deleteCustomDomainProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (profileId)=>{
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteDomainProfile(profileId);
            setDomainProfiles((prev)=>prev.filter((p)=>p.id !== profileId));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("پروفایل دامنه سفارشی حذف شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف پروفایل دامنه ناموفق بود.");
        }
    }, []);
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
        isRunningEval,
        domainProfiles,
        createCustomDomainProfile,
        deleteCustomDomainProfile
    };
}
}),
"[project]/components/workspace/hooks/use-studio-tools-slice.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useStudioToolsSlice",
    ()=>useStudioToolsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
function useStudioToolsSlice({ activeWorkspace, airGapped, updateActiveWorkspaceLocal }) {
    const [isGeneratingArtifact, setIsGeneratingArtifact] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isAnalyzingRedline, setIsAnalyzingRedline] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningQuestionnaire, setIsRunningQuestionnaire] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const generateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (kind, title)=>{
        setIsGeneratingArtifact(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].generateArtifact({
                workspaceId: activeWorkspace.id,
                kind,
                title: title.trim() || `خروجی ${kind}`,
                airGapped
            });
            updateActiveWorkspaceLocal((ws)=>({
                    ...ws,
                    artifacts: [
                        res.artifact,
                        ...ws.artifacts
                    ]
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`خروجی «${res.artifact.title}» در کارگاه تولید ساخته شد.`);
            return res.artifact;
        } catch (err) {
            const msg = err instanceof Error ? err.message : "تولید خروجی کارگاه ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            throw err;
        } finally{
            setIsGeneratingArtifact(false);
        }
    }, [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const regenerateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (artifact)=>{
        return generateArtifact(artifact.kind, artifact.title);
    }, [
        generateArtifact
    ]);
    const renameArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((artifactId, newTitle)=>{
        const clean = newTitle.trim();
        if (!clean) return;
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                artifacts: ws.artifacts.map((a)=>a.id === artifactId ? {
                        ...a,
                        title: clean
                    } : a)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].renameArtifact(artifactId, clean).catch(()=>{});
    }, [
        updateActiveWorkspaceLocal
    ]);
    const deleteArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((artifactId)=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                artifacts: ws.artifacts.filter((a)=>a.id !== artifactId)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteArtifact(artifactId).then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("خروجی کارگاه حذف شد.")).catch(()=>{});
    }, [
        updateActiveWorkspaceLocal
    ]);
    const analyzeRedline = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (contractDocId, playbookDocId)=>{
        setIsAnalyzingRedline(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].analyzeRedline({
                workspaceId: activeWorkspace.id,
                contractDocId,
                playbookDocId,
                airGapped
            });
            updateActiveWorkspaceLocal((ws)=>({
                    ...ws,
                    redlines: res.clauses
                }));
            const packCount = res.appliedJobPacks?.length ?? 0;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(packCount > 0 ? `بازبینی سند با اعمال ${packCount} بسته کاری فعال تکمیل شد.` : "بازبینی و پیشنهاد اصلاح بخش‌های سند تکمیل شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازبینی سند ناموفق بود.");
        } finally{
            setIsAnalyzingRedline(false);
        }
    }, [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const decideClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((clauseId, decision, comment, internalNote)=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                redlines: ws.redlines.map((c)=>c.id === clauseId ? {
                        ...c,
                        decision,
                        comment: comment !== undefined ? comment : c.comment,
                        internalNote: internalNote !== undefined ? internalNote : c.internalNote
                    } : c)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateRedlineClause(clauseId, {
            decision,
            comment,
            internalNote
        }).catch(()=>{});
    }, [
        updateActiveWorkspaceLocal
    ]);
    const resetRedlines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                redlines: ws.redlines.map((c)=>({
                        ...c,
                        decision: "pending"
                    }))
            }));
        for (const c of activeWorkspace.redlines){
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateRedlineClause(c.id, {
                decision: "pending"
            }).catch(()=>{});
        }
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("وضعیت تمام موارد بازبینی به «در انتظار» بازنشانی شد.");
    }, [
        activeWorkspace.redlines,
        updateActiveWorkspaceLocal
    ]);
    const runQuestionnaire = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (questions)=>{
        setIsRunningQuestionnaire(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].runQuestionnaire({
                workspaceId: activeWorkspace.id,
                questions,
                airGapped
            });
            updateActiveWorkspaceLocal((ws)=>({
                    ...ws,
                    questionnaireRows: res.rows
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("پاسخ‌گویی مستند به چک‌لیست و پرسش‌نامه تکمیل شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "اجرای چک‌لیست ناموفق بود.");
        } finally{
            setIsRunningQuestionnaire(false);
        }
    }, [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const toggleConfirmRow = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((rowId)=>{
        const target = activeWorkspace.questionnaireRows.find((r)=>r.id === rowId);
        if (!target) return;
        const next = !target.confirmed;
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                questionnaireRows: ws.questionnaireRows.map((r)=>r.id === rowId ? {
                        ...r,
                        confirmed: next,
                        needsReview: !next
                    } : r)
            }));
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateQuestionnaireRow(rowId, {
            confirmed: next,
            needsReview: !next
        }).catch(()=>{});
    }, [
        activeWorkspace.questionnaireRows,
        updateActiveWorkspaceLocal
    ]);
    const confirmAllSuggestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                questionnaireRows: ws.questionnaireRows.map((r)=>({
                        ...r,
                        confirmed: true,
                        needsReview: false
                    }))
            }));
        for (const r of activeWorkspace.questionnaireRows){
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateQuestionnaireRow(r.id, {
                confirmed: true,
                needsReview: false
            }).catch(()=>{});
        }
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("تمام پاسخ‌های پیشنهادی پرسشنامه تأیید شدند.");
    }, [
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
}),
"[project]/components/workspace/use-workspace-store.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkspaceStore",
    ()=>useWorkspaceStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/global-library/use-global-library-actions.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$documents$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-documents-slice.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$research$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-research-slice.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$settings$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-settings-slice.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$studio$2d$tools$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/hooks/use-studio-tools-slice.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/corpus-resolver.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$presets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/domain-profiles/presets.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$prompt$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/domain-profiles/prompt-resolver.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/seed.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-ssr] (ecmascript)");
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
const DEFAULT_SCOPE = {
    all: true,
    folderIds: [],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: []
};
const EMPTY_WORKSPACE_FALLBACK = {
    id: "ws_empty_placeholder",
    name: "بدون فضای کاری",
    description: "یک فضای کاری تازه ایجاد کنید.",
    updatedAt: new Date(0).toISOString(),
    folders: [],
    documents: [],
    scope: {
        ...DEFAULT_SCOPE
    },
    globalLibraryPolicy: {
        enabled: true,
        scope: {
            ...DEFAULT_SCOPE
        }
    },
    threads: [],
    artifacts: [],
    redlines: [],
    questionnaireRows: []
};
function normalizeWorkspace(raw) {
    const now = new Date().toISOString();
    return {
        id: raw.id,
        name: raw.name || "فضای کاری",
        description: raw.description || "",
        updatedAt: raw.updatedAt || now,
        domainKey: raw.domainKey || "general",
        domainProfile: raw.domainProfile,
        promptConfig: raw.promptConfig,
        airGapped: raw.airGapped,
        folders: Array.isArray(raw.folders) ? raw.folders : [],
        documents: Array.isArray(raw.documents) ? raw.documents : [],
        scope: raw.scope && typeof raw.scope === "object" ? {
            all: raw.scope.all !== false,
            folderIds: Array.isArray(raw.scope.folderIds) ? raw.scope.folderIds : [],
            excludedFolderIds: Array.isArray(raw.scope.excludedFolderIds) ? raw.scope.excludedFolderIds : [],
            documentIds: Array.isArray(raw.scope.documentIds) ? raw.scope.documentIds : [],
            excludedDocumentIds: Array.isArray(raw.scope.excludedDocumentIds) ? raw.scope.excludedDocumentIds : []
        } : {
            ...DEFAULT_SCOPE
        },
        globalLibraryPolicy: raw.globalLibraryPolicy && typeof raw.globalLibraryPolicy === "object" ? {
            enabled: raw.globalLibraryPolicy.enabled !== false,
            scope: raw.globalLibraryPolicy.scope ? {
                all: raw.globalLibraryPolicy.scope.all !== false,
                folderIds: Array.isArray(raw.globalLibraryPolicy.scope.folderIds) ? raw.globalLibraryPolicy.scope.folderIds : [],
                excludedFolderIds: Array.isArray(raw.globalLibraryPolicy.scope.excludedFolderIds) ? raw.globalLibraryPolicy.scope.excludedFolderIds : [],
                documentIds: Array.isArray(raw.globalLibraryPolicy.scope.documentIds) ? raw.globalLibraryPolicy.scope.documentIds : [],
                excludedDocumentIds: Array.isArray(raw.globalLibraryPolicy.scope.excludedDocumentIds) ? raw.globalLibraryPolicy.scope.excludedDocumentIds : []
            } : {
                ...DEFAULT_SCOPE
            }
        } : {
            enabled: true,
            scope: {
                ...DEFAULT_SCOPE
            }
        },
        threads: Array.isArray(raw.threads) ? raw.threads : [],
        artifacts: Array.isArray(raw.artifacts) ? raw.artifacts : [],
        redlines: Array.isArray(raw.redlines) ? raw.redlines : [],
        questionnaireRows: Array.isArray(raw.questionnaireRows) ? raw.questionnaireRows : []
    };
}
function normalizeGlobalLibrary(raw) {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    const lib = obj.globalLibrary || obj.library || obj;
    if (!lib || typeof lib !== "object") return null;
    return {
        id: lib.id || "global-library",
        name: lib.name || "کتابخانه سراسری",
        description: lib.description || "",
        updatedAt: lib.updatedAt || new Date().toISOString(),
        folders: Array.isArray(lib.folders) ? lib.folders : [],
        trashedFolders: Array.isArray(lib.trashedFolders) ? lib.trashedFolders : [],
        documents: Array.isArray(lib.documents) ? lib.documents : Array.isArray(obj.documents) ? obj.documents : [],
        trashedDocuments: Array.isArray(lib.trashedDocuments) ? lib.trashedDocuments : [],
        quotaLimitBytes: typeof lib.quotaLimitBytes === "number" ? lib.quotaLimitBytes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].quotaLimitBytes
    };
}
function useWorkspaceStore() {
    const { user, authReady } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVault"])();
    const [workspaces, setWorkspaces] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
    const [activeWorkspaceId, setActiveWorkspaceId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
    const [activeThreadId, setActiveThreadId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0]?.id ?? "");
    const [selectedVaultDocId, setSelectedVaultDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [globalLibrary, setGlobalLibrary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
    const [selectedGlobalDocId, setSelectedGlobalDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [darkMode, setDarkMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Sync dark mode class on <html>
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if ("TURBOPACK compile-time truthy", 1) return;
        //TURBOPACK unreachable
        ;
        const saved = undefined;
        const prefersDark = undefined;
    }, []);
    const toggleTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        setDarkMode((prev)=>{
            const next = !prev;
            if (typeof document !== "undefined") {
                document.documentElement.classList.toggle("dark", next);
            }
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            return next;
        });
    }, []);
    const hydratedWorkspaceIdsRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(new Set());
    const [hasHydratedBackend, setHasHydratedBackend] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Hydrate workspaces & global library from /api/v2/* when authenticated
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authReady || !user) return;
        let cancelled = false;
        hydratedWorkspaceIdsRef.current.clear();
        const hydrate = async ()=>{
            const [wsRes, glRes] = await Promise.allSettled([
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listWorkspaces(),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].getGlobalLibrary()
            ]);
            if (cancelled) return;
            if (wsRes.status === "fulfilled" && Array.isArray(wsRes.value.workspaces)) {
                const normalized = wsRes.value.workspaces.map((w)=>normalizeWorkspace(w));
                setWorkspaces(normalized);
                setHasHydratedBackend(true);
                setActiveWorkspaceId((prev)=>normalized.some((w)=>w.id === prev) ? prev : normalized[0]?.id ?? "");
            }
            if (glRes.status === "fulfilled") {
                const normalizedLib = normalizeGlobalLibrary(glRes.value);
                if (normalizedLib) {
                    setGlobalLibrary(normalizedLib);
                }
            }
        };
        void hydrate();
        return ()=>{
            cancelled = true;
        };
    }, [
        authReady,
        user
    ]);
    // Lazy per-workspace hydration (loads documents, threads, artifacts, redlines, questionnaires when backend returns headers)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authReady || !user || !activeWorkspaceId) return;
        if (hydratedWorkspaceIdsRef.current.has(activeWorkspaceId)) return;
        const isSeedId = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"].some((w)=>w.id === activeWorkspaceId);
        const currentWs = workspaces.find((w)=>w.id === activeWorkspaceId);
        if (!currentWs) return;
        if (isSeedId && currentWs.documents.length > 0 && currentWs.threads.length > 0) return;
        hydratedWorkspaceIdsRef.current.add(activeWorkspaceId);
        let cancelled = false;
        const hydrateWorkspaceDetail = async ()=>{
            const [docsRes, threadsRes, artRes, redlinesRes, qRes] = await Promise.allSettled([
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listDocuments(activeWorkspaceId),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listThreads(activeWorkspaceId),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listStudioArtifacts(activeWorkspaceId),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listRedlines(activeWorkspaceId),
                __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listQuestionnaireRows(activeWorkspaceId)
            ]);
            if (cancelled) return;
            setWorkspaces((prev)=>prev.map((ws)=>{
                    if (ws.id !== activeWorkspaceId) return ws;
                    const nextThreads = threadsRes.status === "fulfilled" && Array.isArray(threadsRes.value.threads) ? threadsRes.value.threads : ws.threads;
                    return {
                        ...ws,
                        documents: docsRes.status === "fulfilled" && Array.isArray(docsRes.value.documents) ? docsRes.value.documents : ws.documents,
                        threads: nextThreads.length > 0 ? nextThreads : [
                            {
                                id: `thr_${activeWorkspaceId}_init`,
                                title: "پژوهش جدید",
                                updatedAt: new Date().toISOString(),
                                mode: "grounded",
                                messages: []
                            }
                        ],
                        artifacts: artRes.status === "fulfilled" && Array.isArray(artRes.value.artifacts) ? artRes.value.artifacts : ws.artifacts,
                        redlines: redlinesRes.status === "fulfilled" && Array.isArray(redlinesRes.value.clauses) ? redlinesRes.value.clauses : ws.redlines,
                        questionnaireRows: qRes.status === "fulfilled" && Array.isArray(qRes.value.rows) ? qRes.value.rows : ws.questionnaireRows
                    };
                }));
        };
        void hydrateWorkspaceDetail();
        return ()=>{
            cancelled = true;
        };
    }, [
        authReady,
        user,
        activeWorkspaceId,
        workspaces
    ]);
    const activeWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>workspaces.find((w)=>w.id === activeWorkspaceId) ?? workspaces[0] ?? (hasHydratedBackend ? EMPTY_WORKSPACE_FALLBACK : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0]), [
        workspaces,
        activeWorkspaceId,
        hasHydratedBackend
    ]);
    const effectiveThreadId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const exists = activeWorkspace.threads.some((t)=>t.id === activeThreadId);
        return exists ? activeThreadId : activeWorkspace.threads[0]?.id ?? "";
    }, [
        activeWorkspace.threads,
        activeThreadId
    ]);
    const updateActiveWorkspaceLocal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((updater)=>{
        setWorkspaces((prev)=>prev.map((ws)=>ws.id === activeWorkspace.id ? updater(ws) : ws));
    }, [
        activeWorkspace.id
    ]);
    const persistWorkspacePatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((wsId, patch)=>{
        if (!user) return;
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateWorkspace(wsId, patch).catch(()=>{});
    }, [
        user
    ]);
    // Settings, Models, Egress, Job Packs, MCP, Connections, Eval, Domain Profiles
    const settings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$settings$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSettingsSlice"])(user?.uid ?? null);
    const activeDomainProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const key = activeWorkspace.domainKey || "general";
        const matched = settings.domainProfiles.find((p)=>p.domainKey === key);
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$presets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["mergeDomainProfile"])(matched ? matched.domainKey : key, matched ? {
            ...matched,
            ...activeWorkspace.domainProfile || {}
        } : activeWorkspace.domainProfile);
    }, [
        activeWorkspace.domainKey,
        activeWorkspace.domainProfile,
        settings.domainProfiles
    ]);
    const [resolvedPrompts, setResolvedPrompts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$prompt$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveWorkspacePrompts"])({
            workspaceName: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].name,
            domainKey: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].domainKey || "corporate_governance"
        }));
    const [isLoadingPrompts, setIsLoadingPrompts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const refreshWorkspacePrompts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (wsId, fallbackProfile, wsName)=>{
        if (!user || !hasHydratedBackend || !wsId || wsId === "ws_empty_placeholder") {
            setResolvedPrompts((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$prompt$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveWorkspacePrompts"])({
                workspaceName: wsName,
                domainKey: fallbackProfile.domainKey,
                domainProfile: fallbackProfile
            }));
            return;
        }
        setIsLoadingPrompts(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].listWorkspacePrompts({
                workspaceId: wsId
            });
            if (Array.isArray(res.prompts) && res.prompts.length > 0) {
                setResolvedPrompts(res.prompts);
            }
        } catch  {
            setResolvedPrompts((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$prompt$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveWorkspacePrompts"])({
                workspaceName: wsName,
                domainKey: fallbackProfile.domainKey,
                domainProfile: fallbackProfile
            }));
        } finally{
            setIsLoadingPrompts(false);
        }
    }, [
        user,
        hasHydratedBackend
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        void refreshWorkspacePrompts(activeWorkspace.id, activeDomainProfile, activeWorkspace.name);
    }, [
        activeWorkspace.id,
        activeWorkspace.name,
        activeWorkspace.domainKey,
        activeDomainProfile,
        refreshWorkspacePrompts
    ]);
    // Resolved document scope (workspace + global library policy)
    const resolvedScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const thread = activeWorkspace.threads.find((t)=>t.id === effectiveThreadId) ?? null;
        const corpus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveKnowledgeCorpus"])({
            workspace: activeWorkspace,
            globalLibrary,
            thread
        });
        const activeGlobalTotal = globalLibrary.documents.filter((d)=>!d.deletedAt && d.status === "ready").length;
        const excludedStagingCount = Math.max(0, activeGlobalTotal - corpus.allGlobalShareableDocs.length);
        return {
            ...corpus,
            globalEnabledInWorkspace: corpus.globalEnabledForWorkspace,
            globalEnabledInThread: corpus.globalEnabledForThread,
            excludedStagingCount
        };
    }, [
        activeWorkspace,
        globalLibrary,
        effectiveThreadId
    ]);
    // Workspaces CRUD
    const selectWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((wsId)=>{
        setActiveWorkspaceId(wsId);
        const target = workspaces.find((w)=>w.id === wsId);
        setActiveThreadId(target?.threads[0]?.id ?? "");
        setSelectedVaultDocId(null);
    }, [
        workspaces
    ]);
    const createWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((name, description, options)=>{
        const cleanName = name.trim();
        if (!cleanName) return;
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].createWorkspace({
            name: cleanName,
            description: description.trim(),
            domainKey: options?.domainKey || "general",
            scaffoldDefaultFolders: options?.scaffoldDefaultFolders ?? true
        }).then((res)=>{
            const created = normalizeWorkspace(res.workspace);
            if (created.threads.length === 0) {
                created.threads = [
                    {
                        id: `thr_${created.id}_init`,
                        title: "پژوهش جدید",
                        updatedAt: created.updatedAt,
                        mode: "grounded",
                        messages: []
                    }
                ];
            }
            setWorkspaces((prev)=>[
                    created,
                    ...prev
                ]);
            setActiveWorkspaceId(created.id);
            setActiveThreadId(created.threads[0]?.id ?? "");
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`فضای کاری «${cleanName}» ایجاد شد.`);
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ایجاد فضای کاری ناموفق بود."));
    }, []);
    const updateWorkspaceDomain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (domainKey, options)=>{
        const wsId = activeWorkspace.id;
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].updateWorkspace(wsId, {
                domainKey,
                ...options?.domainProfile ? {
                    domainProfile: options.domainProfile
                } : {},
                ...options?.scaffoldDefaultFolders ? {
                    scaffoldDefaultFolders: true
                } : {}
            });
            const updated = normalizeWorkspace(res.workspace);
            setWorkspaces((prev)=>prev.map((ws)=>ws.id === wsId ? {
                        ...ws,
                        ...updated
                    } : ws));
            const nextProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$domain$2d$profiles$2f$presets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["mergeDomainProfile"])(updated.domainKey || domainKey, updated.domainProfile || options?.domainProfile);
            await refreshWorkspacePrompts(wsId, nextProfile, updated.name);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(options?.scaffoldDefaultFolders ? `دامنه «${nextProfile.name}» و پوشه‌های پیش‌فرض آن اعمال شد.` : `پروفایل دامنه «${nextProfile.name}» برای این فضای کاری ذخیره شد.`);
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "به‌روزرسانی دامنه فضای کاری ناموفق بود.");
        }
    }, [
        activeWorkspace.id,
        refreshWorkspacePrompts
    ]);
    const saveWorkspacePrompt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (stage, systemPrompt, userTemplate)=>{
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].savePromptTemplate(stage, {
                workspaceId: activeWorkspace.id,
                domainKey: activeWorkspace.domainKey || "general",
                systemPrompt,
                userTemplate
            });
            await refreshWorkspacePrompts(activeWorkspace.id, activeDomainProfile, activeWorkspace.name);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("پرامپت مرحله انتخابی برای این فضای کاری ذخیره و فعال شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ذخیره پرامپت ناموفق بود.");
        }
    }, [
        activeWorkspace.id,
        activeWorkspace.domainKey,
        activeWorkspace.name,
        activeDomainProfile,
        refreshWorkspacePrompts
    ]);
    const resetWorkspacePrompt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (stage)=>{
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].resetPromptTemplate(stage, {
                workspaceId: activeWorkspace.id,
                domainKey: activeWorkspace.domainKey || "general"
            });
            await refreshWorkspacePrompts(activeWorkspace.id, activeDomainProfile, activeWorkspace.name);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("پرامپت این مرحله به پیش‌فرض دامنه بازنشانی شد.");
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازنشانی پرامپت ناموفق بود.");
        }
    }, [
        activeWorkspace.id,
        activeWorkspace.domainKey,
        activeWorkspace.name,
        activeDomainProfile,
        refreshWorkspacePrompts
    ]);
    const previewWorkspacePrompt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (stage, systemPrompt, userTemplate)=>{
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].previewPromptTemplate({
                stage,
                workspaceId: activeWorkspace.id,
                domainKey: activeWorkspace.domainKey || "general",
                systemPrompt,
                userTemplate
            });
            return {
                systemRendered: res.systemRendered,
                userRendered: res.userRendered,
                source: res.source
            };
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "پیش‌نمایش پرامپت ناموفق بود.");
            return null;
        }
    }, [
        activeWorkspace.id,
        activeWorkspace.domainKey
    ]);
    const renameActiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((name, description)=>{
        const cleanName = name.trim();
        if (!cleanName) return;
        updateActiveWorkspaceLocal((ws)=>({
                ...ws,
                name: cleanName,
                description: description.trim(),
                updatedAt: new Date().toISOString()
            }));
        persistWorkspacePatch(activeWorkspace.id, {
            name: cleanName,
            description: description.trim()
        });
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("اطلاعات فضای کاری به‌روزرسانی شد.");
    }, [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const deleteWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((wsId)=>{
        if (workspaces.length <= 1) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].warning("حداقل یک فضای کاری باید در سامانه باقی بماند.");
            return;
        }
        void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["v2Client"].deleteWorkspace(wsId).then(()=>{
            setWorkspaces((prev)=>{
                const remaining = prev.filter((w)=>w.id !== wsId);
                if (wsId === activeWorkspaceId && remaining[0]) {
                    setActiveWorkspaceId(remaining[0].id);
                }
                return remaining;
            });
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("فضای کاری حذف شد.");
        }).catch((err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف فضای کاری ناموفق بود."));
    }, [
        workspaces.length,
        activeWorkspaceId
    ]);
    // Scope toggles
    const updateScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((updater)=>{
        updateActiveWorkspaceLocal((ws)=>{
            const nextScope = updater(ws.scope);
            persistWorkspacePatch(ws.id, {
                scope: nextScope
            });
            return {
                ...ws,
                scope: nextScope
            };
        });
    }, [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleAllScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((all)=>updateScope((s)=>{
            const nextAll = typeof all === "boolean" ? all : !s.all;
            return {
                ...s,
                all: nextAll,
                folderIds: nextAll ? [] : s.folderIds,
                excludedFolderIds: [],
                documentIds: nextAll ? [] : s.documentIds,
                excludedDocumentIds: []
            };
        }), [
        updateScope
    ]);
    const toggleDocumentScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>updateScope((s)=>{
            if (s.all) {
                const excluded = s.excludedDocumentIds.includes(docId) ? s.excludedDocumentIds.filter((id)=>id !== docId) : [
                    ...s.excludedDocumentIds,
                    docId
                ];
                return {
                    ...s,
                    excludedDocumentIds: excluded
                };
            }
            const included = s.documentIds.includes(docId) ? s.documentIds.filter((id)=>id !== docId) : [
                ...s.documentIds,
                docId
            ];
            return {
                ...s,
                documentIds: included
            };
        }), [
        updateScope
    ]);
    const toggleFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>updateScope((s)=>{
            if (s.all) {
                const excluded = s.excludedFolderIds.includes(folderId) ? s.excludedFolderIds.filter((id)=>id !== folderId) : [
                    ...s.excludedFolderIds,
                    folderId
                ];
                return {
                    ...s,
                    excludedFolderIds: excluded
                };
            }
            const included = s.folderIds.includes(folderId) ? s.folderIds.filter((id)=>id !== folderId) : [
                ...s.folderIds,
                folderId
            ];
            return {
                ...s,
                folderIds: included
            };
        }), [
        updateScope
    ]);
    const focusScopeOnDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>updateScope(()=>({
                all: false,
                folderIds: [],
                excludedFolderIds: [],
                documentIds: [
                    docId
                ],
                excludedDocumentIds: []
            })), [
        updateScope
    ]);
    const toggleWorkspaceGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((enabled)=>{
        updateActiveWorkspaceLocal((ws)=>{
            const nextPolicy = {
                enabled,
                scope: ws.globalLibraryPolicy?.scope ?? {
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
        });
    }, [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleWorkspaceGlobalScopeAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((all)=>{
        updateActiveWorkspaceLocal((ws)=>{
            const current = ws.globalLibraryPolicy ?? {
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
        });
    }, [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleWorkspaceGlobalFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>{
        updateActiveWorkspaceLocal((ws)=>{
            const current = ws.globalLibraryPolicy ?? {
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
                excludedFolderIds: s.excludedFolderIds.includes(folderId) ? s.excludedFolderIds.filter((x)=>x !== folderId) : [
                    ...s.excludedFolderIds,
                    folderId
                ]
            } : {
                ...s,
                folderIds: s.folderIds.includes(folderId) ? s.folderIds.filter((x)=>x !== folderId) : [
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
        });
    }, [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    const toggleWorkspaceGlobalDocScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        updateActiveWorkspaceLocal((ws)=>{
            const current = ws.globalLibraryPolicy ?? {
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
                excludedDocumentIds: s.excludedDocumentIds.includes(docId) ? s.excludedDocumentIds.filter((x)=>x !== docId) : [
                    ...s.excludedDocumentIds,
                    docId
                ]
            } : {
                ...s,
                documentIds: s.documentIds.includes(docId) ? s.documentIds.filter((x)=>x !== docId) : [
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
        });
    }, [
        updateActiveWorkspaceLocal,
        persistWorkspacePatch
    ]);
    // Vertical-slice hooks
    const docsSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$documents$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useDocumentsSlice"])({
        activeWorkspace,
        airGapped: settings.airGapped,
        updateActiveWorkspaceLocal,
        setSelectedVaultDocId
    });
    const researchSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$research$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useResearchSlice"])({
        activeWorkspace,
        effectiveThreadId,
        setActiveThreadId,
        airGapped: settings.airGapped,
        ragConfig: settings.ragConfig,
        globalEnabledInThread: resolvedScope.globalEnabledInThread,
        updateActiveWorkspaceLocal
    });
    const studioSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$hooks$2f$use$2d$studio$2d$tools$2d$slice$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useStudioToolsSlice"])({
        activeWorkspace,
        airGapped: settings.airGapped,
        updateActiveWorkspaceLocal
    });
    const globalSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useGlobalLibraryActions"])({
        globalLibrary,
        setGlobalLibrary,
        setSelectedGlobalDocId,
        activeWorkspace,
        airGapped: settings.airGapped,
        rotateGlobalLibraryDek: vault.rotateGlobalLibraryDek
    });
    const rotateActiveWorkspaceEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (targetWorkspaceId)=>{
        const res = await vault.rotateActiveWorkspaceDek(targetWorkspaceId || activeWorkspace.id);
        if (res) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("کلید رمزنگاری فضای کاری با موفقیت چرخش یافت.");
            return true;
        }
        return false;
    }, [
        vault,
        activeWorkspace.id
    ]);
    const wipeEncryptedLocalCache = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
        ;
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("حافظه نهان محلی پاک‌سازی شد.");
    }, []);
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
        activeDomainProfile,
        resolvedPrompts,
        isLoadingPrompts,
        updateWorkspaceDomain,
        saveWorkspacePrompt,
        resetWorkspacePrompt,
        previewWorkspacePrompt,
        ...settings,
        ...docsSlice,
        ...researchSlice,
        ...studioSlice,
        ...globalSlice
    };
}
}),
"[project]/components/workspace/vault-dialogs.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VaultDialogs",
    ()=>VaultDialogs
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-ssr] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/copy.js [app-ssr] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/download.js [app-ssr] (ecmascript) <export default as Download>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye.js [app-ssr] (ecmascript) <export default as Eye>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye-off.js [app-ssr] (ecmascript) <export default as EyeOff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/key-round.js [app-ssr] (ecmascript) <export default as KeyRound>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-ssr] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock.js [app-ssr] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.js [app-ssr] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-alert.js [app-ssr] (ecmascript) <export default as ShieldAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-ssr] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock-open.js [app-ssr] (ecmascript) <export default as Unlock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/dialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/input.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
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
;
;
;
function downloadRecoveryKeyFile(recoveryKey, identityLabel) {
    const lines = [
        "Lenz Research — Zero-Knowledge Vault Recovery Key",
        "==================================================",
        `Account / Scope: ${identityLabel}`,
        `Generated At (UTC): ${new Date().toISOString()}`,
        "",
        `RECOVERY KEY: ${recoveryKey}`,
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
function VaultDialogs({ workspaceIds }) {
    const { user, logout, authBusy } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVault"])();
    // Unlock overlay state
    const [unlockMode, setUnlockMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("passphrase");
    const [unlockSecret, setUnlockSecret] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [showUnlockSecret, setShowUnlockSecret] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [unlockError, setUnlockError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [cooldownRemainingSec, setCooldownRemainingSec] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    // Setup modal state
    const [setupStep, setSetupStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(1);
    const [setupPassphrase, setSetupPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [setupConfirm, setSetupConfirm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [showSetupPassphrase, setShowSetupPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [setupError, setSetupError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [generatedRecoveryKey, setGeneratedRecoveryKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [copiedRecovery, setCopiedRecovery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [confirmedSaved, setConfirmedSaved] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Step-up dialog state
    const [stepUpPassphrase, setStepUpPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [stepUpError, setStepUpError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [stepUpBusy, setStepUpBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const strength = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluatePassphraseStrength"])(setupPassphrase), [
        setupPassphrase
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!vault.lockoutUntilMs) {
            setCooldownRemainingSec(0);
            return;
        }
        const tick = ()=>{
            const diff = Math.max(0, Math.ceil(((vault.lockoutUntilMs ?? 0) - Date.now()) / 1000));
            setCooldownRemainingSec(diff);
        };
        tick();
        const timer = window.setInterval(tick, 1000);
        return ()=>window.clearInterval(timer);
    }, [
        vault.lockoutUntilMs
    ]);
    const identityLabel = user?.email || "پژوهش محلی (این مرورگر)";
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(unlockMode === "recovery" ? "گاوصندوق با کلید بازیابی باز شد؛ لطفاً در مرکز امنیت عبارت عبور جدید تنظیم کنید." : "گاوصندوق رمزنگاری بازگشایی شد.");
        } catch (err) {
            setUnlockError(err instanceof Error ? err.message : "بازگشایی گاوصندوق ناموفق بود.");
        }
    };
    const handleSetupCreate = async (e)=>{
        e.preventDefault();
        if (!strength.valid) {
            setSetupError(strength.issues[0] ?? "عبارت عبور حداقل الزامات امنیتی را ندارد.");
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("گاوصندوق رمزنگاری صفر-دانش ایجاد شد.");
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
    const lockReasonText = vault.lockReason === "idle" ? `قفل خودکار پس از ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(vault.idleTimeoutMinutes)} دقیقه عدم فعالیت برای محافظت از اسناد شما.` : vault.lockReason === "manual" ? "گاوصندوق به‌صورت دستی قفل و کلیدهای رمزنگاری از حافظه موقت پاک شدند." : "برای دسترسی به اسناد رمزنگاری‌شده، عبارت عبور یا کلید بازیابی خود را وارد کنید.";
    const strengthColors = [
        "bg-destructive",
        "bg-destructive/80",
        "bg-saffron",
        "bg-primary",
        "bg-emerald-600 dark:bg-emerald-500"
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            vault.status === "locked" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "dialog",
                "aria-modal": "true",
                "aria-labelledby": "vault-lock-title",
                className: "fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-5 shadow-xl",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl bg-primary/10 p-2.5 text-primary shrink-0",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1 min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                            id: "vault-lock-title",
                                            className: "text-base font-bold text-foreground",
                                            children: "گاوصندوق رمزنگاری لنز قفل است"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 232,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-muted-foreground leading-relaxed",
                                            children: lockReasonText
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 238,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[11px] text-muted-foreground pt-0.5 truncate",
                                            children: [
                                                identityLabel,
                                                " · AES-256-GCM · نسخه کلید",
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "persian-nums",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(vault.keyVersion || 1)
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
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            role: "tablist",
                            "aria-label": "روش بازگشایی گاوصندوق",
                            className: "grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-background/70 p-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    role: "tab",
                                    "aria-selected": unlockMode === "passphrase",
                                    onClick: ()=>{
                                        setUnlockMode("passphrase");
                                        setUnlockSecret("");
                                        setUnlockError(null);
                                    },
                                    className: `min-h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer ${unlockMode === "passphrase" ? "bg-card text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`,
                                    children: "عبارت عبور"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 255,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    role: "tab",
                                    "aria-selected": unlockMode === "recovery",
                                    onClick: ()=>{
                                        setUnlockMode("recovery");
                                        setUnlockSecret("");
                                        setUnlockError(null);
                                    },
                                    className: `min-h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer ${unlockMode === "recovery" ? "bg-card text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`,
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
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleUnlockSubmit,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "vault-unlock-secret",
                                            className: "text-xs font-medium text-foreground",
                                            children: unlockMode === "passphrase" ? "عبارت عبور گاوصندوق" : "کلید بازیابی (۸ بخش ۶ کاراکتری)"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 293,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "relative",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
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
                                                unlockMode === "passphrase" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setShowUnlockSecret((v)=>!v),
                                                    "aria-label": showUnlockSecret ? "پنهان‌کردن عبارت عبور" : "نمایش عبارت عبور",
                                                    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
                                                    children: showUnlockSecret ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__["EyeOff"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 340,
                                                        columnNumber: 25
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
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
                                cooldownRemainingSec > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive persian-nums",
                                    children: [
                                        "قفل موقت امنیتی فعال است. لطفاً",
                                        " ",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(cooldownRemainingSec),
                                        " ثانیه دیگر دوباره تلاش کنید."
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 350,
                                    columnNumber: 17
                                }, this),
                                unlockError && cooldownRemainingSec === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive",
                                    children: unlockError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 361,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "submit",
                                    disabled: vault.isVaultBusy || cooldownRemainingSec > 0,
                                    className: "w-full min-h-10",
                                    children: vault.isVaultBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                className: "h-4 w-4 animate-spin"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 376,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "در حال مشتق‌سازی کلید (PBKDF2)…"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 377,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__["Unlock"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 381,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                        user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "pt-3 border-t border-border flex items-center justify-between gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[11px] text-muted-foreground",
                                    children: "کلیدهای رمزنگاری تنها در حافظه موقت مرورگر بازگشایی می‌شوند."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 390,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "button",
                                    variant: "ghost",
                                    size: "sm",
                                    disabled: authBusy,
                                    onClick: ()=>{
                                        void logout().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("خروج و پاک‌سازی حافظه مرورگر انجام شد.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                    },
                                    className: "text-xs text-muted-foreground hover:text-destructive shrink-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                            className: "h-3.5 w-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 407,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Dialog"], {
                open: vault.isSetupDialogOpen,
                onOpenChange: (open)=>{
                    if (!open) handleCloseSetupModal();
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogContent"], {
                    className: "sm:max-w-lg",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"], {
                                            className: "h-5 w-5 text-primary"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 426,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogDescription"], {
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
                        setupStep === 1 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleSetupCreate,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "setup-passphrase",
                                            className: "text-xs font-medium text-foreground",
                                            children: "عبارت عبور گاوصندوق (حداقل ۱۲ کاراکتر)"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 443,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "relative",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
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
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setShowSetupPassphrase((v)=>!v),
                                                    "aria-label": showSetupPassphrase ? "پنهان‌کردن عبارت عبور جدید" : "نمایش عبارت عبور جدید",
                                                    className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer",
                                                    children: showSetupPassphrase ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__["EyeOff"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 473,
                                                        columnNumber: 23
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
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
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5 pt-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid grid-cols-4 gap-1.5",
                                                    children: [
                                                        1,
                                                        2,
                                                        3,
                                                        4
                                                    ].map((seg)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: `h-1.5 rounded-full transition-colors ${strength.score >= seg ? strengthColors[strength.score] : "bg-border"}`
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
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between text-[11px]",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-muted-foreground",
                                                            children: [
                                                                "قدرت عبارت عبور:",
                                                                " ",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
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
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-muted-foreground persian-nums",
                                                            children: [
                                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(setupPassphrase.length),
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
                                                strength.issues.length > 0 && setupPassphrase.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                                    className: "space-y-0.5 text-[11px] text-muted-foreground",
                                                    children: strength.issues.map((issue)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "setup-passphrase-confirm",
                                            className: "text-xs font-medium text-foreground",
                                            children: "تکرار عبارت عبور"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 516,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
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
                                setupError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: setupError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 536,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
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
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            disabled: vault.isVaultBusy || !strength.valid || setupPassphrase !== setupConfirm,
                                            children: vault.isVaultBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 560,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال ساخت کلیدها…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 561,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__["KeyRound"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 565,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-border bg-background/80 p-4 space-y-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs font-medium text-muted-foreground",
                                            children: "کلید بازیابی اضطراری (۲۵۶ بیتی):"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 575,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            dir: "ltr",
                                            className: "font-mono text-xs sm:text-[13px] font-semibold text-foreground select-all leading-relaxed",
                                            children: generatedRecoveryKey?.split("-").map((group, idx, arr)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].Fragment, {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                                        idx < arr.length - 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("wbr", {}, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 588,
                                                            columnNumber: 48
                                                        }, this)
                                                    ]
                                                }, `${group}-${idx}`, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 583,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 578,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap gap-2 pt-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "button",
                                                    variant: "outline",
                                                    size: "sm",
                                                    onClick: ()=>{
                                                        if (!generatedRecoveryKey) return;
                                                        void navigator.clipboard?.writeText(generatedRecoveryKey).then(()=>{
                                                            setCopiedRecovery(true);
                                                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("کلید بازیابی کپی شد.");
                                                        });
                                                    },
                                                    children: [
                                                        copiedRecovery ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                            className: "h-3.5 w-3.5 text-primary"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 608,
                                                            columnNumber: 23
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                            className: "h-3.5 w-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 610,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "button",
                                                    variant: "outline",
                                                    size: "sm",
                                                    onClick: ()=>{
                                                        if (!generatedRecoveryKey) return;
                                                        downloadRecoveryKeyFile(generatedRecoveryKey, identityLabel);
                                                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("فایل پشتیبان کلید بازیابی دانلود شد.");
                                                    },
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"], {
                                                            className: "h-3.5 w-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 627,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "flex items-start gap-2.5 text-xs text-foreground cursor-pointer select-none",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "checkbox",
                                            checked: confirmedSaved,
                                            onChange: (e)=>setConfirmedSaved(e.target.checked),
                                            className: "mt-0.5 h-4 w-4 accent-primary rounded cursor-pointer"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 634,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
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
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Dialog"], {
                open: vault.stepUpPrompt !== null,
                onOpenChange: (open)=>{
                    if (!open) {
                        setStepUpPassphrase("");
                        setStepUpError(null);
                        vault.cancelStepUp();
                    }
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogContent"], {
                    className: "sm:max-w-md",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogHeader"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
                                            className: "h-5 w-5 text-saffron"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 675,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                    children: [
                                        "برای اجرای «",
                                        vault.stepUpPrompt?.actionLabel ?? "عملیات حساس",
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
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleStepUpPassphrase,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "stepup-passphrase",
                                            className: "text-xs font-medium text-foreground",
                                            children: "گذرواژه حساب کاربری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 686,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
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
                                stepUpError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: stepUpError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 704,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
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
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            disabled: stepUpBusy,
                                            children: stepUpBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 724,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال بررسی…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 725,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
}),
];

//# sourceMappingURL=components_workspace_d2535172._.js.map