module.exports = [
"[project]/components/ui/button.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Button",
    ()=>Button,
    "buttonVariants",
    ()=>buttonVariants
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$slot$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-slot/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$class$2d$variance$2d$authority$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/class-variance-authority/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
;
;
;
;
;
const buttonVariants = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$class$2d$variance$2d$authority$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cva"])("inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer", {
    variants: {
        variant: {
            default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 active:scale-[0.99]",
            destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
            outline: "border border-border bg-card text-foreground hover:bg-secondary/70",
            secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
            ghost: "text-foreground/80 hover:bg-secondary/70 hover:text-foreground",
            link: "text-primary underline-offset-4 hover:underline"
        },
        size: {
            default: "h-11 sm:h-10 px-4 py-2 active:scale-[0.98]",
            sm: "h-10 sm:h-9 rounded-md px-3 text-xs active:scale-[0.98]",
            lg: "h-12 sm:h-11 rounded-lg px-6 text-sm active:scale-[0.98]",
            icon: "h-11 w-11 sm:h-10 sm:w-10 active:scale-[0.96]",
            "icon-sm": "h-10 w-10 sm:h-8 sm:w-8 rounded-md active:scale-[0.96]"
        }
    },
    defaultVariants: {
        variant: "default",
        size: "default"
    }
});
const Button = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, variant, size, asChild = false, ...props }, ref)=>{
    const Comp = asChild ? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$slot$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Slot"] : "button";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Comp, {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])(buttonVariants({
            variant,
            size,
            className
        })),
        ref: ref,
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/button.tsx",
        lineNumber: 47,
        columnNumber: 7
    }, ("TURBOPACK compile-time value", void 0));
});
Button.displayName = "Button";
;
}),
"[project]/components/ui/dialog.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Dialog",
    ()=>Dialog,
    "DialogClose",
    ()=>DialogClose,
    "DialogContent",
    ()=>DialogContent,
    "DialogDescription",
    ()=>DialogDescription,
    "DialogFooter",
    ()=>DialogFooter,
    "DialogHeader",
    ()=>DialogHeader,
    "DialogOverlay",
    ()=>DialogOverlay,
    "DialogPortal",
    ()=>DialogPortal,
    "DialogTitle",
    ()=>DialogTitle,
    "DialogTrigger",
    ()=>DialogTrigger
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-dialog/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
const Dialog = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"];
const DialogTrigger = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Trigger"];
const DialogPortal = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Portal"];
const DialogClose = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Close"];
const DialogOverlay = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Overlay"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/dialog.tsx",
        lineNumber: 17,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
DialogOverlay.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Overlay"].displayName;
const DialogContent = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, children, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(DialogPortal, {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(DialogOverlay, {}, void 0, false, {
                fileName: "[project]/components/ui/dialog.tsx",
                lineNumber: 33,
                columnNumber: 5
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Content"], {
                ref: ref,
                dir: "rtl",
                className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("fixed inset-x-0 bottom-0 top-auto z-50 grid w-full max-h-[90dvh] overflow-y-auto gap-4 rounded-t-3xl rounded-b-none border-t sm:border border-border bg-card px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] text-card-foreground shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:p-6 sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=closed]:zoom-out-95 sm:data-[state=open]:zoom-in-95", className),
                ...props,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        "aria-hidden": "true",
                        className: "mx-auto h-1.5 w-10 rounded-full bg-muted-foreground/25 sm:hidden"
                    }, void 0, false, {
                        fileName: "[project]/components/ui/dialog.tsx",
                        lineNumber: 44,
                        columnNumber: 7
                    }, ("TURBOPACK compile-time value", void 0)),
                    children,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Close"], {
                        "aria-label": "بستن پنجره",
                        className: "absolute left-3 top-3 sm:left-4 sm:top-4 inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-xl sm:rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/components/ui/dialog.tsx",
                            lineNumber: 53,
                            columnNumber: 9
                        }, ("TURBOPACK compile-time value", void 0))
                    }, void 0, false, {
                        fileName: "[project]/components/ui/dialog.tsx",
                        lineNumber: 49,
                        columnNumber: 7
                    }, ("TURBOPACK compile-time value", void 0))
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui/dialog.tsx",
                lineNumber: 34,
                columnNumber: 5
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/dialog.tsx",
        lineNumber: 32,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
DialogContent.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Content"].displayName;
const DialogHeader = ({ className, ...props })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex flex-col space-y-1.5 text-right pl-8", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/dialog.tsx",
        lineNumber: 64,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0));
DialogHeader.displayName = "DialogHeader";
const DialogFooter = ({ className, ...props })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/dialog.tsx",
        lineNumber: 75,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0));
DialogFooter.displayName = "DialogFooter";
const DialogTitle = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Title"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("text-lg font-semibold leading-none tracking-tight", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/dialog.tsx",
        lineNumber: 89,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
DialogTitle.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Title"].displayName;
const DialogDescription = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Description"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("text-sm text-muted-foreground leading-relaxed", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/dialog.tsx",
        lineNumber: 101,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
DialogDescription.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$dialog$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Description"].displayName;
;
}),
"[project]/components/ui/input.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Input",
    ()=>Input
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
;
;
;
const Input = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, type, ...props }, ref)=>{
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
        type: type,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex h-11 sm:h-10 w-full rounded-lg border border-input bg-background px-3.5 py-2 text-base sm:text-sm text-foreground transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className),
        ref: ref,
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/input.tsx",
        lineNumber: 9,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
});
Input.displayName = "Input";
;
}),
"[project]/components/ui/tooltip.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Tooltip",
    ()=>Tooltip,
    "TooltipContent",
    ()=>TooltipContent,
    "TooltipProvider",
    ()=>TooltipProvider,
    "TooltipTrigger",
    ()=>TooltipTrigger
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-tooltip/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const TooltipProvider = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Provider"];
const Tooltip = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"];
const TooltipTrigger = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Trigger"];
const TooltipContent = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, sideOffset = 6, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Portal"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Content"], {
            ref: ref,
            sideOffset: sideOffset,
            className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("z-50 overflow-hidden rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95", className),
            ...props
        }, void 0, false, {
            fileName: "[project]/components/ui/tooltip.tsx",
            lineNumber: 16,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/components/ui/tooltip.tsx",
        lineNumber: 15,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
TooltipContent.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tooltip$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Content"].displayName;
;
}),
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
        id: "privacy",
        label: "تنظیمات و امنیت",
        shortLabel: "تنظیمات",
        caption: "مدل‌ها، اتصال‌ها و MCP",
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"],
        group: "system"
    }
];
const MOBILE_BOTTOM_NAV_ITEMS = NAV_ITEMS.filter((item)=>item.id !== "privacy");
}),
"[project]/components/ui/separator.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Separator",
    ()=>Separator
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$separator$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-separator/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const Separator = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, orientation = "horizontal", decorative = true, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$separator$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"], {
        ref: ref,
        decorative: decorative,
        orientation: orientation,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("shrink-0 bg-border", orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/separator.tsx",
        lineNumber: 15,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0)));
Separator.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$separator$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"].displayName;
;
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sun.js [app-ssr] (ecmascript) <export default as Sun>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/separator.tsx [app-ssr] (ecmascript)");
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
const NavigationRail = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].memo(function NavigationRail({ activeNav, onSelectNav, workspaces, activeWorkspace, globalDocCount = 0, onSelectWorkspace, onOpenCreateWorkspace, onOpenRenameWorkspace, onDeleteWorkspace, darkMode, onToggleTheme, airGapped, onCloseMobileMenu }) {
    const [wsSwitcherOpen, setWsSwitcherOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex h-full flex-col justify-between p-4 overflow-y-auto",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-5",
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
                                            lineNumber: 63,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 62,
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
                                                lineNumber: 66,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                dir: "ltr",
                                                className: "text-[10px] font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap",
                                                children: "Lenz Research"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 69,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 65,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 61,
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
                                    lineNumber: 84,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 78,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 60,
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
                                                lineNumber: 98,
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
                                                        lineNumber: 100,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-muted-foreground persian-nums",
                                                        children: [
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeWorkspace.documents.length),
                                                            " سند ·",
                                                            " ",
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(workspaces.length),
                                                            " فضای کاری"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 103,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 99,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 97,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                        className: `h-4 w-4 text-muted-foreground transition-transform duration-150 shrink-0 ${wsSwitcherOpen ? "rotate-180" : ""}`
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 109,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 91,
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
                                                            lineNumber: 137,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "truncate font-medium text-foreground",
                                                            children: ws.name
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 139,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 127,
                                                    columnNumber: 21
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
                                                        lineNumber: 150,
                                                        columnNumber: 25
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 144,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, ws.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 121,
                                            columnNumber: 19
                                        }, this);
                                    }),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {
                                        className: "my-1"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 156,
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
                                                        lineNumber: 168,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "فضای جدید"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 169,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 158,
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
                                                        lineNumber: 181,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "تغییر نام"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                        lineNumber: 182,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                lineNumber: 171,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 157,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 117,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 90,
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
                                        lineNumber: 195,
                                        columnNumber: 43
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "px-3 text-[10.5px] font-semibold text-muted-foreground",
                                        children: groupKey === "workspace" ? "فضای کاری فعال" : "سراسری و امنیت"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 196,
                                        columnNumber: 17
                                    }, this),
                                    items.map((item)=>{
                                        const Icon = item.icon;
                                        const active = activeNav === item.id;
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
                                                    lineNumber: 217,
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
                                                                    children: item.label
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 226,
                                                                    columnNumber: 27
                                                                }, this),
                                                                item.id === "global-library" && globalDocCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[11px] font-normal text-muted-foreground persian-nums tabular-nums shrink-0",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(globalDocCount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                                    lineNumber: 230,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 225,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "block text-[11px] font-normal text-muted-foreground mt-0.5 truncate",
                                                            children: item.caption
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                            lineNumber: 235,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/navigation-rail.tsx",
                                                    lineNumber: 224,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, item.id, true, {
                                            fileName: "[project]/components/workspace/navigation-rail.tsx",
                                            lineNumber: 203,
                                            columnNumber: 21
                                        }, this);
                                    })
                                ]
                            }, groupKey, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 194,
                                columnNumber: 15
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 190,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 58,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-3 pt-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 250,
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
                                        lineNumber: 262,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"], {
                                        className: "h-4 w-4 text-primary"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 264,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: darkMode ? "حالت روز آهارمهره" : "حالت شب لاجوردی"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 266,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 260,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "text-[11px] text-muted-foreground",
                                children: "تغییر"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 268,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 252,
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
                                    lineNumber: 273,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 272,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs font-semibold text-foreground truncate",
                                        children: "میز کار محرمانه"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 283,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-[11px] text-muted-foreground truncate",
                                        children: airGapped ? "ذخیره محلی · بدون حساب" : "متصل به درگاه مجاز"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                                        lineNumber: 286,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/navigation-rail.tsx",
                                lineNumber: 282,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/navigation-rail.tsx",
                        lineNumber: 271,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/navigation-rail.tsx",
                lineNumber: 249,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/navigation-rail.tsx",
        lineNumber: 57,
        columnNumber: 5
    }, this);
});
}),
"[project]/components/ui/checkbox.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Checkbox",
    ()=>Checkbox
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$checkbox$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-checkbox/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-ssr] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
const Checkbox = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$checkbox$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("peer h-4 w-4 shrink-0 rounded-[4px] border border-input bg-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground cursor-pointer", className),
        ...props,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$checkbox$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Indicator"], {
            className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex items-center justify-center text-current"),
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                className: "h-3.5 w-3.5 stroke-[2.5]"
            }, void 0, false, {
                fileName: "[project]/components/ui/checkbox.tsx",
                lineNumber: 23,
                columnNumber: 7
            }, ("TURBOPACK compile-time value", void 0))
        }, void 0, false, {
            fileName: "[project]/components/ui/checkbox.tsx",
            lineNumber: 20,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/components/ui/checkbox.tsx",
        lineNumber: 12,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
Checkbox.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$checkbox$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"].displayName;
;
}),
"[project]/components/ui/scroll-area.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ScrollArea",
    ()=>ScrollArea,
    "ScrollBar",
    ()=>ScrollBar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-scroll-area/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const ScrollArea = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, children, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"], {
        ref: ref,
        dir: "rtl",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("relative overflow-hidden", className),
        ...props,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Viewport"], {
                className: "h-full w-full rounded-[inherit] [&>div]:!block [&>div]:!min-w-0 [&>div]:w-full",
                children: children
            }, void 0, false, {
                fileName: "[project]/components/ui/scroll-area.tsx",
                lineNumber: 17,
                columnNumber: 5
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ScrollBar, {}, void 0, false, {
                fileName: "[project]/components/ui/scroll-area.tsx",
                lineNumber: 20,
                columnNumber: 5
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Corner"], {}, void 0, false, {
                fileName: "[project]/components/ui/scroll-area.tsx",
                lineNumber: 21,
                columnNumber: 5
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui/scroll-area.tsx",
        lineNumber: 11,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
ScrollArea.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"].displayName;
const ScrollBar = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, orientation = "vertical", ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollAreaScrollbar"], {
        ref: ref,
        orientation: orientation,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex touch-none select-none transition-colors", orientation === "vertical" && "h-full w-2 border-r border-r-transparent p-[1px]", orientation === "horizontal" && "h-2 flex-col border-t border-t-transparent p-[1px]", className),
        ...props,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollAreaThumb"], {
            className: "relative flex-1 rounded-full bg-border"
        }, void 0, false, {
            fileName: "[project]/components/ui/scroll-area.tsx",
            lineNumber: 43,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/components/ui/scroll-area.tsx",
        lineNumber: 30,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
ScrollBar.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$scroll$2d$area$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollAreaScrollbar"].displayName;
;
}),
"[project]/components/ui/switch.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Switch",
    ()=>Switch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$switch$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-switch/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const Switch = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$switch$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"], {
        dir: "ltr",
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", className),
        ...props,
        ref: ref,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$switch$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Thumb"], {
            className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("pointer-events-none block h-5 w-5 rounded-full bg-card shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0")
        }, void 0, false, {
            fileName: "[project]/components/ui/switch.tsx",
            lineNumber: 20,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false, {
        fileName: "[project]/components/ui/switch.tsx",
        lineNumber: 11,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
Switch.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$switch$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"].displayName;
;
}),
"[project]/components/ui/tabs.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Tabs",
    ()=>Tabs,
    "TabsContent",
    ()=>TabsContent,
    "TabsList",
    ()=>TabsList,
    "TabsTrigger",
    ()=>TabsTrigger
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@radix-ui/react-tabs/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
const Tabs = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ dir = "rtl", ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"], {
        ref: ref,
        dir: dir,
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/tabs.tsx",
        lineNumber: 11,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
Tabs.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Root"].displayName;
const TabsList = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["List"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("inline-flex items-center justify-center rounded-lg bg-secondary/75 p-1 text-muted-foreground", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/tabs.tsx",
        lineNumber: 19,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
TabsList.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["List"].displayName;
const TabsTrigger = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Trigger"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs cursor-pointer", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/tabs.tsx",
        lineNumber: 34,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
TabsTrigger.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Trigger"].displayName;
const TabsContent = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Content"], {
        ref: ref,
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/tabs.tsx",
        lineNumber: 49,
        columnNumber: 3
    }, ("TURBOPACK compile-time value", void 0)));
TabsContent.displayName = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$radix$2d$ui$2f$react$2d$tabs$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Content"].displayName;
;
}),
"[project]/components/ui/textarea.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Textarea",
    ()=>Textarea
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-ssr] (ecmascript)");
;
;
;
const Textarea = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["forwardRef"](({ className, ...props }, ref)=>{
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
        className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["cn"])("flex min-h-[88px] w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-base sm:text-sm text-foreground leading-relaxed placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className),
        ref: ref,
        ...props
    }, void 0, false, {
        fileName: "[project]/components/ui/textarea.tsx",
        lineNumber: 9,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
});
Textarea.displayName = "Textarea";
;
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
"[project]/components/workspace/research-desk.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ResearchDesk",
    ()=>ResearchDesk
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/image.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/motion/dist/es/react.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/triangle-alert.js [app-ssr] (ecmascript) <export default as AlertTriangle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpLeft$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-up-left.js [app-ssr] (ecmascript) <export default as ArrowUpLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$at$2d$sign$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AtSign$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/at-sign.js [app-ssr] (ecmascript) <export default as AtSign>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-open.js [app-ssr] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/brain.js [app-ssr] (ecmascript) <export default as Brain>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calculator$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Calculator$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/calculator.js [app-ssr] (ecmascript) <export default as Calculator>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-ssr] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.js [app-ssr] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-down.js [app-ssr] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-left.js [app-ssr] (ecmascript) <export default as ChevronLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronUp$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-up.js [app-ssr] (ecmascript) <export default as ChevronUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/compass.js [app-ssr] (ecmascript) <export default as Compass>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/copy.js [app-ssr] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye-off.js [app-ssr] (ecmascript) <export default as EyeOff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder.js [app-ssr] (ecmascript) <export default as Folder>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderLock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder-lock.js [app-ssr] (ecmascript) <export default as FolderLock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-ssr] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/image.js [app-ssr] (ecmascript) <export default as Image>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/message-square-plus.js [app-ssr] (ecmascript) <export default as MessageSquarePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Mic$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/mic.js [app-ssr] (ecmascript) <export default as Mic>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mic$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MicOff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/mic-off.js [app-ssr] (ecmascript) <export default as MicOff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pencil$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pencil$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pencil.js [app-ssr] (ecmascript) <export default as Pencil>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-ccw.js [app-ssr] (ecmascript) <export default as RotateCcw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$send$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Send$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/send.js [app-ssr] (ecmascript) <export default as Send>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-alert.js [app-ssr] (ecmascript) <export default as ShieldAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-ssr] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Square$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/square.js [app-ssr] (ecmascript) <export default as Square>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-ssr] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wand$2d$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wand2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/wand-sparkles.js [app-ssr] (ecmascript) <export default as Wand2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.js [app-ssr] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/checkbox.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/dialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/input.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$scroll$2d$area$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/scroll-area.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/separator.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$switch$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/switch.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/tabs.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$textarea$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/textarea.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/filename-label.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$format$2d$icon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/format-icon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/corpus-resolver.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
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
const STARTER_PROMPTS = [
    "شرایط فسخ قرارداد و جریمه تأخیر چیست؟",
    "صرفه‌جویی مالی استقرار محلی در افق ۳۶ ماهه چقدر است؟",
    "سیاست خروج شبکه و رمزنگاری کلیدها در گزارش ممیزی چیست؟"
];
const ResearchDesk = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].memo(function ResearchDesk({ threads, activeThreadId, onSelectThread, onCreateThread, onRenameThread, onDeleteThread, documents, folders, scope, scopedReadyCount, onToggleDocumentScope, onToggleFolderScope, onToggleAllScope, onSendMessage, onStopGenerating, onRetryLastMessage, onDecideAgentStep, isSending, onInspectDocumentInVault, ragProfile = "balanced", onChangeRagProfile, globalDocuments = [], globalFolders = [], globalLibraryPolicy, globalEnabledInWorkspace = true, globalEnabledInThread = true, globalReadyCount = 0, excludedStagingCount = 0, onToggleWorkspaceGlobalLibrary, onToggleWorkspaceGlobalScopeAll, onToggleWorkspaceGlobalFolderScope, onToggleWorkspaceGlobalDocScope, onToggleThreadGlobalLibrary, onInspectGlobalDocument, onOpenGlobalLibrary }) {
    const activeThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>threads.find((t)=>t.id === activeThreadId) ?? threads[0], [
        threads,
        activeThreadId
    ]);
    const allCitations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const list = [];
        for (const msg of activeThread?.messages ?? []){
            if (msg.citations) {
                list.push(...msg.citations);
            }
        }
        return list;
    }, [
        activeThread
    ]);
    const [selectedCitationKey, setSelectedCitationKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [lensTab, setLensTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("evidence");
    // Responsive mobile/tablet sub-view switcher (< lg)
    const [mobilePanel, setMobilePanel] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("chat");
    const [composerText, setComposerText] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [mode, setMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(activeThread?.mode ?? "grounded");
    const [thinkingEnabled, setThinkingEnabled] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [attachedImageName, setAttachedImageName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [mentionedDocs, setMentionedDocs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [mentionedFolders, setMentionedFolders] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [mentionPickerOpen, setMentionPickerOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [mentionQuery, setMentionQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [isDictating, setIsDictating] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [collapsedScopeFolders, setCollapsedScopeFolders] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [expandedThinking, setExpandedThinking] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [formError, setFormError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [renameTarget, setRenameTarget] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [renameValue, setRenameValue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [hasMounted, setHasMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setHasMounted(true);
    }, []);
    const feedEndRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const imageInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const msgCount = activeThread?.messages.length ?? 0;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (msgCount > 2) {
            feedEndRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "end"
            });
        }
    }, [
        msgCount
    ]);
    const effectiveGlobalPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>globalLibraryPolicy ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])(), [
        globalLibraryPolicy
    ]);
    const shareableGlobalFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>globalFolders.filter((f)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(f.id, globalFolders)), [
        globalFolders
    ]);
    const shareableGlobalDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>globalDocuments.filter((d)=>!d.folderId || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(d.folderId, globalFolders)), [
        globalDocuments,
        globalFolders
    ]);
    const combinedFoldersForPaths = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>[
            ...folders,
            ...globalFolders
        ], [
        folders,
        globalFolders
    ]);
    const inScopeWorkspaceDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>documents.filter((d)=>d.status === "ready" && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isDocumentInScope"])(d, folders, scope)), [
        documents,
        folders,
        scope
    ]);
    const inScopeGlobalDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>globalEnabledInThread ? shareableGlobalDocs.filter((d)=>d.status === "ready" && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isDocumentInScope"])(d, globalFolders, effectiveGlobalPolicy.scope)) : [], [
        globalEnabledInThread,
        shareableGlobalDocs,
        globalFolders,
        effectiveGlobalPolicy.scope
    ]);
    const mentionableDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const pool = [
            ...inScopeWorkspaceDocs,
            ...inScopeGlobalDocs
        ];
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["filterMentionableDocuments"])(pool, mentionQuery);
    }, [
        inScopeWorkspaceDocs,
        inScopeGlobalDocs,
        mentionQuery
    ]);
    const mentionableFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const activeWorkspaceFolders = folders.filter((f)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderScopeState"])(f.id, documents, folders, scope) !== "unchecked");
        const activeGlobalFolders = globalEnabledInThread ? shareableGlobalFolders.filter((f)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderScopeState"])(f.id, shareableGlobalDocs, globalFolders, effectiveGlobalPolicy.scope) !== "unchecked") : [];
        const folderPool = [
            ...activeWorkspaceFolders,
            ...activeGlobalFolders
        ];
        const docPool = [
            ...inScopeWorkspaceDocs,
            ...inScopeGlobalDocs
        ];
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["filterMentionableFolders"])(folderPool, docPool, mentionQuery);
    }, [
        folders,
        documents,
        scope,
        globalEnabledInThread,
        shareableGlobalFolders,
        shareableGlobalDocs,
        globalFolders,
        effectiveGlobalPolicy.scope,
        inScopeWorkspaceDocs,
        inScopeGlobalDocs,
        mentionQuery
    ]);
    const globalFolderIdSet = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>new Set(globalFolders.map((f)=>f.id)), [
        globalFolders
    ]);
    // Auto-prune stale Global Library @mention chips if user disables Global Library for this workspace or thread
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].useEffect(()=>{
        if (!globalEnabledInThread) {
            setMentionedDocs((prev)=>prev.some((d)=>d.origin === "global") ? prev.filter((d)=>d.origin !== "global") : prev);
            setMentionedFolders((prev)=>prev.some((f)=>globalFolderIdSet.has(f.id)) ? prev.filter((f)=>!globalFolderIdSet.has(f.id)) : prev);
        }
    }, [
        globalEnabledInThread,
        globalFolderIdSet
    ]);
    const scopeFolderTree = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildFolderTree"])(folders, documents), [
        folders,
        documents
    ]);
    const globalScopeFolderTree = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildFolderTree"])(shareableGlobalFolders, shareableGlobalDocs), [
        shareableGlobalFolders,
        shareableGlobalDocs
    ]);
    const activeCitation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (selectedCitationKey) {
            const found = allCitations.find((c)=>`${c.chunkId}-${c.index}` === selectedCitationKey);
            if (found) return found;
        }
        const messages = activeThread?.messages ?? [];
        for(let i = messages.length - 1; i >= 0; i -= 1){
            const cites = messages[i].citations;
            if (cites && cites.length > 0) {
                return cites[0];
            }
        }
        return allCitations[0] ?? null;
    }, [
        allCitations,
        selectedCitationKey,
        activeThread
    ]);
    const handleCitationClick = (hit)=>{
        setSelectedCitationKey(`${hit.chunkId}-${hit.index}`);
        setLensTab("evidence");
        setMobilePanel("evidence");
    };
    const handleInsertMention = (doc)=>{
        const cleanName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatFilenameParts"])(doc.title).base;
        if (!mentionedDocs.some((d)=>d.id === doc.id)) {
            setMentionedDocs((prev)=>[
                    ...prev,
                    doc
                ]);
        }
        setComposerText((prev)=>{
            const cleaned = prev.replace(/@[^\s@]*$/, "").trimEnd();
            return `${cleaned ? `${cleaned} ` : ""}@${cleanName} `;
        });
        setMentionPickerOpen(false);
        setMentionQuery("");
    };
    const handleInsertFolderMention = (folder)=>{
        if (!mentionedFolders.some((f)=>f.id === folder.id)) {
            setMentionedFolders((prev)=>[
                    ...prev,
                    folder
                ]);
        }
        setComposerText((prev)=>{
            const cleaned = prev.replace(/@[^\s@]*$/, "").trimEnd();
            return `${cleaned ? `${cleaned} ` : ""}@${folder.name} `;
        });
        setMentionPickerOpen(false);
        setMentionQuery("");
    };
    const handleComposerChange = (value)=>{
        setComposerText(value);
        if (formError) setFormError(null);
        const match = value.match(/@([^\s@]*)$/);
        if (match) {
            setMentionPickerOpen(true);
            setMentionQuery(match[1]);
        } else if (mentionPickerOpen && !value.includes("@")) {
            setMentionPickerOpen(false);
        }
    };
    const handleToggleDictation = ()=>{
        if (isDictating) {
            setIsDictating(false);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("ضبط گفتار متوقف شد.");
            return;
        }
        setIsDictating(true);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("در حال شنیدن گفتار فارسی با موتور Whisper محلی…");
        window.setTimeout(()=>{
            setComposerText((prev)=>prev.trim() ? `${prev.trim()} شرایط فسخ قرارداد و سیاست خروج شبکه چیست؟` : "شرایط فسخ قرارداد و سیاست خروج شبکه چیست؟");
            setIsDictating(false);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("متن گفتار به کادر پرسش افزوده شد.");
        }, 900);
    };
    const handleSubmit = async (e)=>{
        if (e) e.preventDefault();
        const trimmed = composerText.trim();
        if (!trimmed) {
            setFormError("لطفاً پرسش پژوهشی خود را پیش از ارسال وارد کنید.");
            return;
        }
        setFormError(null);
        const imageToSend = attachedImageName ?? undefined;
        const activeMentionDocs = globalEnabledInThread ? mentionedDocs : mentionedDocs.filter((d)=>d.origin !== "global");
        const activeMentionFolders = globalEnabledInThread ? mentionedFolders : mentionedFolders.filter((f)=>!globalFolderIdSet.has(f.id));
        const mentionDocIds = activeMentionDocs.map((d)=>d.id);
        const mentionTitles = activeMentionDocs.map((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatFilenameParts"])(d.title).base);
        const folderIds = activeMentionFolders.map((f)=>f.id);
        const folderPaths = activeMentionFolders.map((f)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(f.id, combinedFoldersForPaths) || f.name);
        setComposerText("");
        setAttachedImageName(null);
        setMentionedDocs([]);
        setMentionedFolders([]);
        setMentionPickerOpen(false);
        await onSendMessage(trimmed, {
            mode,
            thinkingEnabled,
            attachedImageName: imageToSend,
            mentionedDocIds: mentionDocIds.length > 0 ? mentionDocIds : undefined,
            mentionedDocTitles: mentionTitles.length > 0 ? mentionTitles : undefined,
            mentionedFolderIds: folderIds.length > 0 ? folderIds : undefined,
            mentionedFolderPaths: folderPaths.length > 0 ? folderPaths : undefined
        });
    };
    const renderMessageContent = (content, citations)=>{
        const paragraphs = content.split("\n\n").filter(Boolean);
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-3 text-[14px] sm:text-[15px] leading-7 sm:leading-8 text-foreground/95",
            children: paragraphs.map((para, pIdx)=>{
                const segments = para.split(/(\[[۰-۹0-9]+\]|\*\*[^*]+\*\*)/g);
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "whitespace-pre-line break-words",
                    children: segments.map((seg, sIdx)=>{
                        const boldMatch = seg.match(/^\*\*([^*]+)\*\*$/);
                        if (boldMatch) {
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                className: "font-semibold text-foreground",
                                children: boldMatch[1]
                            }, sIdx, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 489,
                                columnNumber: 21
                            }, this);
                        }
                        const citeMatch = seg.match(/^\[([۰-۹0-9]+)\]$/);
                        if (citeMatch && citations) {
                            const ascii = citeMatch[1].replace(/[۰-۹]/g, (d)=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
                            const idx = Number(ascii);
                            const matchedHit = citations.find((c)=>c.index === idx);
                            if (matchedHit) {
                                const isFocused = activeCitation?.chunkId === matchedHit.chunkId && activeCitation?.index === matchedHit.index;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>handleCitationClick(matchedHit),
                                    "aria-label": `مشاهده استناد ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(idx)}: ${matchedHit.documentTitle}`,
                                    className: `mx-1 inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-semibold transition-colors cursor-pointer persian-nums align-baseline ${isFocused ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground"}`,
                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(idx)
                                }, sIdx, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 507,
                                    columnNumber: 23
                                }, this);
                            }
                        }
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].Fragment, {
                            children: seg
                        }, sIdx, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 524,
                            columnNumber: 24
                        }, this);
                    })
                }, pIdx, false, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 484,
                    columnNumber: 13
                }, this);
            })
        }, void 0, false, {
            fileName: "[project]/components/workspace/research-desk.tsx",
            lineNumber: 480,
            columnNumber: 7
        }, this);
    };
    const renderEvidenceContent = ()=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-4 sm:p-5 space-y-5",
            children: activeCitation ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between gap-2 text-xs text-muted-foreground",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-semibold text-primary persian-nums",
                                        children: [
                                            "استناد شماره ",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeCitation.index)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 539,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: activeCitation.pageLabel
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 542,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 538,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-sm sm:text-base font-bold text-foreground leading-snug",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                    title: activeCitation.documentTitle
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 545,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 544,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground",
                                children: [
                                    activeCitation.sourceOrigin === "global" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "inline-flex items-center gap-1 font-medium text-primary",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                                                className: "h-3.5 w-3.5 shrink-0"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 550,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "مخزن سراسری"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 551,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 549,
                                        columnNumber: 17
                                    }, this),
                                    activeCitation.sourceOrigin === "global" && activeCitation.folderPath && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        "aria-hidden": "true",
                                        children: "·"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 555,
                                        columnNumber: 17
                                    }, this),
                                    activeCitation.folderPath && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "inline-flex items-center gap-1.5 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                                className: "h-3.5 w-3.5 text-primary/80 shrink-0"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 559,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "truncate",
                                                children: activeCitation.folderPath
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 560,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 558,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 547,
                                columnNumber: 13
                            }, this),
                            (activeCitation.jalaliDate || activeCitation.isoDate) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground persian-nums",
                                children: [
                                    activeCitation.jalaliDate && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "تاریخ شمسی: ",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeCitation.jalaliDate)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 567,
                                        columnNumber: 19
                                    }, this),
                                    activeCitation.jalaliDate && activeCitation.isoDate && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        "aria-hidden": "true",
                                        children: "·"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 570,
                                        columnNumber: 19
                                    }, this),
                                    activeCitation.isoDate && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-mono text-[10.5px]",
                                        dir: "ltr",
                                        children: activeCitation.isoDate
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 573,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 565,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-xs text-muted-foreground",
                                children: activeCitation.headingPath || activeCitation.section
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 579,
                                columnNumber: 13
                            }, this),
                            activeCitation.supersededByTitle && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-[11.5px] leading-relaxed text-amber-950 dark:text-amber-200 flex items-start gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                        className: "h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 584,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-semibold",
                                                children: "هشدار نسخه جدیدتر / الحاقیه: "
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 586,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "این سند توسط «",
                                                    activeCitation.supersededByTitle,
                                                    "» اصلاح یا جایگزین شده است؛ پیش از استناد نهایی، نسخه جدیدتر را نیز بررسی کنید."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 587,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 585,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 583,
                                columnNumber: 15
                            }, this),
                            activeCitation.llmContext && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-1.5 rounded-lg bg-primary/6 border border-primary/15 px-2.5 py-2 text-[11px] leading-relaxed text-foreground/85",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "font-semibold text-primary",
                                        children: "بافت زمینه‌ای بازیابی: "
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 595,
                                        columnNumber: 17
                                    }, this),
                                    activeCitation.llmContext
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 594,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 537,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 601,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-3",
                        children: [
                            activeCitation.contextBefore && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-0.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-[10.5px] font-medium text-muted-foreground",
                                        children: "قطعه همسایه پیشین:"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 606,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs leading-6 text-muted-foreground/85",
                                        children: activeCitation.contextBefore
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 609,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 605,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("blockquote", {
                                className: "rounded-xl border border-saffron/30 bg-accent/70 p-4 text-sm leading-7 text-foreground whitespace-pre-wrap",
                                children: activeCitation.excerpt
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 615,
                                columnNumber: 13
                            }, this),
                            activeCitation.contextAfter && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-0.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-[10.5px] font-medium text-muted-foreground",
                                        children: "قطعه همسایه پسین:"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 621,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-xs leading-6 text-muted-foreground/85",
                                        children: activeCitation.contextAfter
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 624,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 620,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 603,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-2 flex flex-wrap items-center justify-between gap-2",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                type: "button",
                                variant: "outline",
                                size: "sm",
                                className: "min-h-10",
                                onClick: ()=>{
                                    if (activeCitation.sourceOrigin === "global" && onInspectGlobalDocument) {
                                        onInspectGlobalDocument(activeCitation.documentId);
                                    } else {
                                        onInspectDocumentInVault(activeCitation.documentId);
                                    }
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 648,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: activeCitation.sourceOrigin === "global" ? "مشاهده در مخزن سراسری" : "مطالعه کامل سند"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 649,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 632,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground persian-nums",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "امتیاز: ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                className: "text-foreground",
                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(Math.round(activeCitation.score))
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 657,
                                                columnNumber: 25
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 656,
                                        columnNumber: 15
                                    }, this),
                                    activeCitation.semanticScore !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "· معنایی ",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeCitation.semanticScore),
                                            "٪"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 660,
                                        columnNumber: 17
                                    }, this),
                                    activeCitation.lexicalScore !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "· واژگانی ",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeCitation.lexicalScore),
                                            "٪"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 663,
                                        columnNumber: 17
                                    }, this),
                                    activeCitation.rerankScore !== undefined && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            "· Rerank ",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeCitation.rerankScore),
                                            "٪"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 666,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 655,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 631,
                        columnNumber: 11
                    }, this),
                    allCitations.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-4 border-t border-border space-y-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-xs font-medium text-muted-foreground",
                                children: "سایر استنادهای این گفت‌وگو"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 673,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-1.5",
                                children: allCitations.map((hit)=>{
                                    const key = `${hit.chunkId}-${hit.index}`;
                                    const selected = activeCitation.chunkId === hit.chunkId && activeCitation.index === hit.index;
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setSelectedCitationKey(key),
                                        className: `w-full rounded-lg border px-3 py-2.5 text-right transition-colors cursor-pointer ${selected ? "border-primary bg-primary/8 text-foreground" : "border-transparent bg-muted/50 text-foreground/80 hover:bg-muted"}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between gap-2 text-xs",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-semibold truncate",
                                                        children: [
                                                            "[",
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(hit.index),
                                                            "] ",
                                                            hit.section
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 694,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-muted-foreground shrink-0",
                                                        children: hit.pageLabel
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 697,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 693,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-0.5 text-xs text-muted-foreground truncate",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                        title: hit.documentTitle,
                                                        showExtension: false
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 702,
                                                        columnNumber: 25
                                                    }, this),
                                                    hit.sourceOrigin === "global" ? " · مخزن سراسری" : "",
                                                    hit.folderPath ? ` · ${hit.folderPath}` : "",
                                                    hit.jalaliDate ? ` · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(hit.jalaliDate)}` : "",
                                                    hit.supersededByTitle ? " · (دارای الحاقیه)" : ""
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 701,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, key, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 683,
                                        columnNumber: 21
                                    }, this);
                                })
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 676,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 672,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "py-10 text-center space-y-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                        className: "h-6 w-6 mx-auto text-primary/70"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 717,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm font-medium text-foreground",
                        children: "هنوز استنادی انتخاب نشده است"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 718,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-muted-foreground leading-relaxed",
                        children: "پس از ارسال پرسش، روی شماره‌های استناد درون پاسخ کلیک کنید تا متن اصلی منبع اینجا نمایش داده شود."
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 721,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/research-desk.tsx",
                lineNumber: 716,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/workspace/research-desk.tsx",
            lineNumber: 534,
            columnNumber: 5
        }, this);
    const renderScopeTreeNode = (node)=>{
        const { folder, children, depth, recursiveDocCount } = node;
        const directDocs = documents.filter((d)=>d.folderId === folder.id);
        if (recursiveDocCount === 0 && children.length === 0) return null;
        const folderState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderScopeState"])(folder.id, documents, folders, scope);
        const isCollapsed = Boolean(collapsedScopeFolders[folder.id]);
        const hasExpandableContent = children.length > 0 || directDocs.length > 0;
        const isLocked = folder.allowUploads === false;
        const indentLevel = Math.max(0, depth - 1);
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-1.5",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center gap-1.5 rounded-xl bg-secondary/45 px-2.5 py-2 min-h-10 text-xs font-semibold text-foreground transition-colors",
                    style: {
                        marginRight: `${indentLevel * 12}px`
                    },
                    children: [
                        hasExpandableContent ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>setCollapsedScopeFolders((prev)=>({
                                        ...prev,
                                        [folder.id]: !prev[folder.id]
                                    })),
                            "aria-label": isCollapsed ? `باز کردن زیرمجموعه‌های ${folder.name}` : `بستن زیرمجموعه‌های ${folder.name}`,
                            className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer",
                            children: isCollapsed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                className: "h-3.5 w-3.5"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 769,
                                columnNumber: 17
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                className: "h-3.5 w-3.5"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 771,
                                columnNumber: 17
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 753,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "h-6 w-4 shrink-0",
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 775,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "flex min-w-0 flex-1 items-center gap-2 cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Checkbox"], {
                                    checked: folderState === "indeterminate" ? "indeterminate" : folderState === "checked",
                                    onCheckedChange: ()=>onToggleFolderScope(folder.id),
                                    "aria-label": `انتخاب پوشه ${folder.name}`
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 779,
                                    columnNumber: 13
                                }, this),
                                isLocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderLock$3e$__["FolderLock"], {
                                    className: "h-3.5 w-3.5 text-saffron shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 789,
                                    columnNumber: 15
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                    className: "h-3.5 w-3.5 text-primary shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 791,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "truncate flex-1",
                                    children: folder.name
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 793,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[11px] font-normal text-muted-foreground persian-nums shrink-0",
                                    children: [
                                        "(",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(recursiveDocCount),
                                        ")"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 794,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 778,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 748,
                    columnNumber: 9
                }, this),
                !isCollapsed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-1",
                    children: [
                        directDocs.map((doc)=>{
                            const checked = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isDocumentInScope"])(doc, folders, scope);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                style: {
                                    marginRight: `${(indentLevel + 1) * 12}px`
                                },
                                className: "flex items-start gap-2.5 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Checkbox"], {
                                        checked: checked,
                                        onCheckedChange: ()=>onToggleDocumentScope(doc.id),
                                        "aria-label": `انتخاب منبع ${doc.title}`,
                                        className: "mt-0.5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 810,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0 flex-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-1.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$format$2d$icon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FormatIcon"], {
                                                        format: doc.format
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 818,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                        title: doc.title,
                                                        className: "text-xs font-medium text-foreground"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 819,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 817,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-[11px] text-muted-foreground mt-0.5 truncate",
                                                children: [
                                                    doc.updatedAt,
                                                    " · ",
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(doc.chunks.length),
                                                    " قطعه نمایه"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 824,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 816,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, doc.id, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 805,
                                columnNumber: 17
                            }, this);
                        }),
                        children.map((child)=>renderScopeTreeNode(child))
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 801,
                    columnNumber: 11
                }, this)
            ]
        }, folder.id, true, {
            fileName: "[project]/components/workspace/research-desk.tsx",
            lineNumber: 747,
            columnNumber: 7
        }, this);
    };
    const renderGlobalScopeTreeNode = (node)=>{
        const { folder, children, depth, recursiveDocCount } = node;
        const directDocs = shareableGlobalDocs.filter((d)=>d.folderId === folder.id);
        if (recursiveDocCount === 0 && children.length === 0) return null;
        const folderState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderScopeState"])(folder.id, shareableGlobalDocs, shareableGlobalFolders, effectiveGlobalPolicy.scope);
        const collapseKey = `global:${folder.id}`;
        const isCollapsed = Boolean(collapsedScopeFolders[collapseKey]);
        const hasExpandableContent = children.length > 0 || directDocs.length > 0;
        const isLocked = folder.allowUploads === false || Boolean(folder.policy?.readOnly);
        const indentLevel = Math.max(0, depth - 1);
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-1.5",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center gap-1.5 rounded-xl bg-secondary/45 px-2.5 py-2 min-h-10 text-xs font-semibold text-foreground transition-colors",
                    style: {
                        marginRight: `${indentLevel * 12}px`
                    },
                    children: [
                        hasExpandableContent ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>setCollapsedScopeFolders((prev)=>({
                                        ...prev,
                                        [collapseKey]: !prev[collapseKey]
                                    })),
                            "aria-label": isCollapsed ? `باز کردن زیرمجموعه‌های سراسری ${folder.name}` : `بستن زیرمجموعه‌های سراسری ${folder.name}`,
                            className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer",
                            children: isCollapsed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                className: "h-3.5 w-3.5"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 879,
                                columnNumber: 17
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                className: "h-3.5 w-3.5"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 881,
                                columnNumber: 17
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 863,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "h-6 w-4 shrink-0",
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 885,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "flex min-w-0 flex-1 items-center gap-2 cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Checkbox"], {
                                    checked: folderState === "indeterminate" ? "indeterminate" : folderState === "checked",
                                    onCheckedChange: ()=>onToggleWorkspaceGlobalFolderScope?.(folder.id),
                                    "aria-label": `انتخاب پوشه سراسری ${folder.name}`
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 889,
                                    columnNumber: 13
                                }, this),
                                isLocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderLock$3e$__["FolderLock"], {
                                    className: "h-3.5 w-3.5 text-saffron shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 901,
                                    columnNumber: 15
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                    className: "h-3.5 w-3.5 text-primary shrink-0"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 903,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "truncate flex-1",
                                    children: folder.name
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 905,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[11px] font-normal text-muted-foreground persian-nums shrink-0",
                                    children: [
                                        "(",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(recursiveDocCount),
                                        ")"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 906,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 888,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 858,
                    columnNumber: 9
                }, this),
                !isCollapsed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-1",
                    children: [
                        directDocs.map((doc)=>{
                            const checked = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isDocumentInScope"])(doc, shareableGlobalFolders, effectiveGlobalPolicy.scope);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                style: {
                                    marginRight: `${(indentLevel + 1) * 12}px`
                                },
                                className: "flex items-start gap-2.5 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Checkbox"], {
                                        checked: checked,
                                        onCheckedChange: ()=>onToggleWorkspaceGlobalDocScope?.(doc.id),
                                        "aria-label": `انتخاب سند سراسری ${doc.title}`,
                                        className: "mt-0.5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 926,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0 flex-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-1.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$format$2d$icon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FormatIcon"], {
                                                        format: doc.format
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 934,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                        title: doc.title,
                                                        className: "text-xs font-medium text-foreground"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 935,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 933,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-[11px] text-muted-foreground mt-0.5 truncate",
                                                children: [
                                                    "مخزن سراسری · ",
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(doc.chunks.length),
                                                    " قطعه نمایه"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 940,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 932,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, doc.id, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 921,
                                columnNumber: 17
                            }, this);
                        }),
                        children.map((child)=>renderGlobalScopeTreeNode(child))
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 913,
                    columnNumber: 11
                }, this)
            ]
        }, folder.id, true, {
            fileName: "[project]/components/workspace/research-desk.tsx",
            lineNumber: 857,
            columnNumber: 7
        }, this);
    };
    const renderScopeContent = ()=>{
        const allGlobalSelected = effectiveGlobalPolicy.scope.all && effectiveGlobalPolicy.scope.excludedDocumentIds.length === 0 && effectiveGlobalPolicy.scope.excludedFolderIds.length === 0;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-4 sm:p-5 space-y-5",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center justify-between gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "text-sm font-semibold text-foreground",
                                            children: "اسناد این فضای کاری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 965,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-muted-foreground mt-0.5",
                                            children: "تیک زدن هر پوشه، تمام زیرپوشه‌ها و اسناد درون آن را یکجا تغییر می‌دهد."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 968,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 964,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "button",
                                    variant: "outline",
                                    size: "sm",
                                    className: "min-h-9 shrink-0",
                                    onClick: onToggleAllScope,
                                    children: scope.all && scope.excludedDocumentIds.length === 0 && scope.excludedFolderIds.length === 0 ? "لغو همه" : "انتخاب همه"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 972,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 963,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 987,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-3",
                            children: [
                                scopeFolderTree.map((node)=>renderScopeTreeNode(node)),
                                documents.some((d)=>d.folderId === null) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-2 pt-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs font-semibold text-muted-foreground",
                                            children: "سایر اسناد کتابخانه (ریشه)"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 994,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1 pr-1",
                                            children: documents.filter((d)=>d.folderId === null).map((doc)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "flex items-start gap-3 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Checkbox"], {
                                                            checked: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isDocumentInScope"])(doc, folders, scope),
                                                            onCheckedChange: ()=>onToggleDocumentScope(doc.id),
                                                            "aria-label": `انتخاب منبع ${doc.title}`,
                                                            className: "mt-0.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1005,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "min-w-0 flex-1",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                                    title: doc.title,
                                                                    className: "text-xs font-medium text-foreground"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1012,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "block text-[11px] text-muted-foreground",
                                                                    children: doc.updatedAt
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1016,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1011,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, doc.id, true, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1001,
                                                    columnNumber: 23
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 997,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 993,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 989,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 962,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$separator$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Separator"], {}, void 0, false, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 1028,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start justify-between gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-1.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                                                    className: "h-4 w-4 text-primary shrink-0"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1035,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    className: "text-sm font-semibold text-foreground",
                                                    children: "مخزن سراسری در این فضای کاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1036,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1034,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-muted-foreground mt-0.5 persian-nums",
                                            children: globalEnabledInWorkspace ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(globalReadyCount)} سند سراسری فعال در این فضا` : "در این فضای کاری غیرفعال است"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1040,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1033,
                                    columnNumber: 13
                                }, this),
                                onToggleWorkspaceGlobalLibrary && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$switch$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Switch"], {
                                    checked: globalEnabledInWorkspace,
                                    onCheckedChange: (checked)=>onToggleWorkspaceGlobalLibrary(checked),
                                    "aria-label": "استفاده از مخزن سراسری در این فضای کاری"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1047,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1032,
                            columnNumber: 11
                        }, this),
                        globalEnabledInWorkspace ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between gap-2",
                                    children: [
                                        onOpenGlobalLibrary ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: onOpenGlobalLibrary,
                                            className: "text-xs font-medium text-primary hover:underline cursor-pointer",
                                            children: "مدیریت مخزن سراسری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1061,
                                            columnNumber: 19
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {}, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1069,
                                            columnNumber: 19
                                        }, this),
                                        onToggleWorkspaceGlobalScopeAll && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "button",
                                            variant: "outline",
                                            size: "sm",
                                            className: "min-h-8 text-xs shrink-0",
                                            onClick: onToggleWorkspaceGlobalScopeAll,
                                            children: allGlobalSelected ? "لغو همه سراسری" : "انتخاب همه سراسری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1072,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1059,
                                    columnNumber: 15
                                }, this),
                                !globalEnabledInThread && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-saffron/35 bg-saffron/10 px-3 py-2 text-[11px] text-foreground leading-relaxed",
                                    children: "توجه: استفاده از مخزن سراسری برای گفت‌وگوی فعلی خاموش شده است؛ از نوار پایین کادر پرسش می‌توانید دوباره فعالش کنید."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1085,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-2.5",
                                    children: [
                                        globalScopeFolderTree.map((node)=>renderGlobalScopeTreeNode(node)),
                                        shareableGlobalDocs.some((d)=>d.folderId === null) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5 pt-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs font-semibold text-muted-foreground",
                                                    children: "اسناد ریشه مخزن سراسری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1098,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-1 pr-1",
                                                    children: shareableGlobalDocs.filter((d)=>d.folderId === null).map((doc)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "flex items-start gap-2.5 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$checkbox$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Checkbox"], {
                                                                    checked: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isDocumentInScope"])(doc, shareableGlobalFolders, effectiveGlobalPolicy.scope),
                                                                    onCheckedChange: ()=>onToggleWorkspaceGlobalDocScope?.(doc.id),
                                                                    "aria-label": `انتخاب سند سراسری ${doc.title}`,
                                                                    className: "mt-0.5"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1109,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "min-w-0 flex-1",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                                            title: doc.title,
                                                                            className: "text-xs font-medium text-foreground"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                                            lineNumber: 1122,
                                                                            columnNumber: 31
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "block text-[11px] text-muted-foreground",
                                                                            children: [
                                                                                "مخزن سراسری · ",
                                                                                doc.updatedAt
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                                            lineNumber: 1126,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1121,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, doc.id, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1105,
                                                            columnNumber: 27
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1101,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1097,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1091,
                                    columnNumber: 15
                                }, this),
                                excludedStagingCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "flex items-center gap-1.5 text-[11px] text-muted-foreground persian-nums",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__["EyeOff"], {
                                            className: "h-3.5 w-3.5 shrink-0"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1139,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(excludedStagingCount),
                                                " سند در پوشه‌های پیش‌نویس/آزمایشی به‌صورت خودکار از اشتراک مستثنی هستند."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1140,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1138,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1058,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "rounded-xl border border-border bg-muted/40 p-3.5 space-y-2 text-xs text-muted-foreground",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "leading-relaxed",
                                    children: "مخزن سراسری در این فضای کاری غیرفعال است. گفت‌وگوها، کارگاه تولید و ابزارهای این فضا فقط از اسناد اختصاصی همین فضای کاری استفاده می‌کنند."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1149,
                                    columnNumber: 15
                                }, this),
                                onOpenGlobalLibrary && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: onOpenGlobalLibrary,
                                    className: "text-xs font-medium text-primary hover:underline cursor-pointer",
                                    children: "مشاهده مخزن سراسری"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1155,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1148,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 1031,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workspace/research-desk.tsx",
            lineNumber: 961,
            columnNumber: 7
        }, this);
    };
    const renderThreadsContent = ()=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-4 sm:p-5 space-y-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                    type: "button",
                    onClick: ()=>{
                        onCreateThread();
                        setMobilePanel("chat");
                    },
                    className: "w-full min-h-10",
                    variant: "outline",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__["MessageSquarePlus"], {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1181,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "شروع گفت‌وگوی پژوهشی تازه"
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1182,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 1172,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-2",
                    children: threads.map((thread)=>{
                        const isCurrent = thread.id === activeThread?.id;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: `rounded-xl border p-3 transition-colors ${isCurrent ? "border-primary bg-primary/8" : "border-border bg-background/60 hover:bg-muted/60"}`,
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-start justify-between gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>{
                                            onSelectThread(thread.id);
                                            setMobilePanel("chat");
                                        },
                                        className: "min-w-0 flex-1 text-right cursor-pointer",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-sm font-medium text-foreground line-clamp-2",
                                                children: thread.title
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1206,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1.5 flex items-center gap-2 text-xs text-muted-foreground persian-nums",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: thread.updatedAt
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1210,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        children: "·"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1211,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: [
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(thread.messages.length),
                                                            " پیام"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1212,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1209,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1198,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1 shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon-sm",
                                                "aria-label": `تغییر نام گفت‌وگو ${thread.title}`,
                                                onClick: ()=>{
                                                    setRenameTarget(thread);
                                                    setRenameValue(thread.title);
                                                },
                                                className: "text-muted-foreground hover:text-foreground",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pencil$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Pencil$3e$__["Pencil"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1228,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1217,
                                                columnNumber: 19
                                            }, this),
                                            threads.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon-sm",
                                                "aria-label": `حذف گفت‌وگو ${thread.title}`,
                                                onClick: ()=>onDeleteThread(thread.id),
                                                className: "text-muted-foreground hover:text-destructive",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1239,
                                                    columnNumber: 23
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1231,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1216,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1197,
                                columnNumber: 15
                            }, this)
                        }, thread.id, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1189,
                            columnNumber: 13
                        }, this);
                    })
                }, void 0, false, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 1185,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workspace/research-desk.tsx",
            lineNumber: 1171,
            columnNumber: 5
        }, this);
    const lastMessage = activeThread?.messages[activeThread.messages.length - 1];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-col lg:grid lg:h-full lg:min-h-0 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "tablist",
                "aria-label": "بخش‌های میز پژوهش",
                className: "grid grid-cols-4 gap-1 rounded-xl bg-secondary/80 p-1 lg:hidden",
                children: [
                    {
                        id: "chat",
                        label: "گفت‌وگو"
                    },
                    {
                        id: "evidence",
                        label: "شواهد"
                    },
                    {
                        id: "scope",
                        label: `منابع (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(scopedReadyCount)})`
                    },
                    {
                        id: "threads",
                        label: "تاریخچه"
                    }
                ].map((tab)=>{
                    const active = mobilePanel === tab.id;
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        role: "tab",
                        "aria-selected": active,
                        onClick: ()=>setMobilePanel(tab.id),
                        className: `min-h-11 rounded-lg px-1.5 sm:px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer persian-nums active:scale-[0.98] ${active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
                        children: tab.label
                    }, tab.id, false, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 1271,
                        columnNumber: 13
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/components/workspace/research-desk.tsx",
                lineNumber: 1256,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                "aria-label": "صفحه گفت‌وگو و پژوهش مستند",
                className: `${mobilePanel === "chat" ? "flex" : "hidden lg:flex"} lg:col-span-7 xl:col-span-8 h-[calc(100dvh-11.25rem-env(safe-area-inset-bottom,0px))] sm:h-[calc(100dvh-13.25rem-env(safe-area-inset-bottom,0px))] lg:h-auto lg:min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative h-[74px] sm:h-28 w-full shrink-0 overflow-hidden border-b border-border",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                src: "/images/persian-atelier-banner.jpg",
                                alt: "بافت معماری کاشی فیروزه‌ای ایرانی",
                                fill: true,
                                sizes: "(max-width: 1024px) 100vw, 66vw",
                                priority: true,
                                referrerPolicy: "no-referrer",
                                className: "object-cover object-[75%_45%] scale-110"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1298,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "absolute inset-0 bg-gradient-to-l from-[#0A1D24]/92 via-[#0A1D24]/68 to-[#0A1D24]/78"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1307,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative z-10 flex h-full items-end justify-between px-3.5 sm:px-6 py-2.5 sm:py-4 gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-0.5 sm:space-y-1 min-w-0 flex-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-[11px] sm:text-xs font-medium text-[#9EE4E2] truncate",
                                                children: "میز پژوهش مستند · جست‌وجوی ترکیبی محلی"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1310,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                                className: "editorial-headline text-sm sm:text-lg xl:text-xl font-bold text-white line-clamp-1",
                                                children: activeThread?.title ?? "پژوهش تازه در اسناد محرمانه"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1313,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1309,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "hidden sm:flex items-center gap-3 text-xs text-white/85 persian-nums shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(scopedReadyCount),
                                                    " منبع فعال"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1318,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1319,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeThread?.messages.length ?? 0),
                                                    " پیام"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1320,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1317,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1308,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 1297,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$scroll$2d$area$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollArea"], {
                        className: "flex-1 min-h-0",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mx-auto max-w-3xl px-4 sm:px-7 py-5 sm:py-6 space-y-6 sm:space-y-7",
                            children: [
                                (activeThread?.messages ?? []).length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "py-4 sm:py-8 space-y-5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    className: "text-base sm:text-lg font-semibold text-foreground",
                                                    children: "از اسناد محرمانه خود بپرسید"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1333,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl",
                                                    children: [
                                                        "پاسخ‌ها به‌صورت مستقیم بر پایه پاراگراف‌های نمایه‌شده شما تولید می‌شوند. با تایپ ",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                            className: "font-mono text-primary",
                                                            children: "@"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1338,
                                                            columnNumber: 38
                                                        }, this),
                                                        " ",
                                                        "می‌توانید سند مشخصی را در پرسش نشانه بگیرید."
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1336,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1332,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "grid grid-cols-1 gap-2.5",
                                            children: STARTER_PROMPTS.map((prompt)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setComposerText(prompt),
                                                    className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-4 py-3 text-right text-xs sm:text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/60 cursor-pointer min-h-11",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: prompt
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1350,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$left$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpLeft$3e$__["ArrowUpLeft"], {
                                                            className: "h-4 w-4 text-primary shrink-0"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1351,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, prompt, true, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1344,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1342,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1331,
                                    columnNumber: 15
                                }, this) : activeThread.messages.map((msg)=>{
                                    const isUser = msg.role === "user";
                                    const isThinkingOpen = Boolean(expandedThinking[msg.id]);
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].article, {
                                        initial: hasMounted ? {
                                            opacity: 0,
                                            y: 8
                                        } : false,
                                        animate: {
                                            opacity: 1,
                                            y: 0
                                        },
                                        transition: {
                                            duration: 0.2,
                                            ease: [
                                                0.16,
                                                1,
                                                0.3,
                                                1
                                            ]
                                        },
                                        className: isUser ? "rounded-xl bg-secondary/65 px-4 sm:px-5 py-3.5 sm:py-4 space-y-2" : "space-y-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between gap-3 text-xs text-muted-foreground",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-semibold text-foreground/85 truncate",
                                                        children: isUser ? "پرسش پژوهشگر" : msg.engineLabel ?? "دستیار پژوهش لنز"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1374,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center gap-2 shrink-0",
                                                        children: [
                                                            !isUser && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                onClick: ()=>{
                                                                    void navigator.clipboard?.writeText(msg.content);
                                                                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("متن پاسخ در حافظه کپی شد.");
                                                                },
                                                                "aria-label": "کپی متن این پاسخ",
                                                                className: "inline-flex min-h-9 min-w-9 sm:min-h-7 sm:min-w-0 items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                                        className: "h-3.5 w-3.5 sm:h-3 sm:w-3"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1390,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "hidden sm:inline",
                                                                        children: "کپی"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1391,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1381,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "persian-nums",
                                                                children: msg.createdAt
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1394,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1379,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1373,
                                                columnNumber: 21
                                            }, this),
                                            isUser && (msg.attachedImageName || msg.mentionedFolderPaths && msg.mentionedFolderPaths.length > 0 || msg.mentionedDocTitles && msg.mentionedDocTitles.length > 0) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-wrap items-center gap-2 text-xs text-primary",
                                                children: [
                                                    msg.attachedImageName && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "inline-flex items-center gap-1 rounded-md bg-card px-2 py-0.5 border border-border",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__["Image"], {
                                                                className: "h-3 w-3"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1407,
                                                                columnNumber: 31
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "truncate max-w-[180px]",
                                                                children: msg.attachedImageName
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1408,
                                                                columnNumber: 31
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1406,
                                                        columnNumber: 29
                                                    }, this),
                                                    msg.mentionedFolderPaths?.map((folderPath)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                                                    className: "h-3 w-3 shrink-0"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1418,
                                                                    columnNumber: 31
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "truncate max-w-[240px]",
                                                                    children: folderPath
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1419,
                                                                    columnNumber: 31
                                                                }, this)
                                                            ]
                                                        }, folderPath, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1414,
                                                            columnNumber: 29
                                                        }, this)),
                                                    msg.mentionedDocTitles?.map((title)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$at$2d$sign$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AtSign$3e$__["AtSign"], {
                                                                    className: "h-3 w-3"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1429,
                                                                    columnNumber: 31
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "truncate max-w-[200px]",
                                                                    children: title
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1430,
                                                                    columnNumber: 31
                                                                }, this)
                                                            ]
                                                        }, title, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1425,
                                                            columnNumber: 29
                                                        }, this))
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1404,
                                                columnNumber: 25
                                            }, this),
                                            !isUser && msg.thinkingSummary && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        "aria-expanded": isThinkingOpen,
                                                        onClick: ()=>setExpandedThinking((prev)=>({
                                                                    ...prev,
                                                                    [msg.id]: !prev[msg.id]
                                                                })),
                                                        className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer min-h-8",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"], {
                                                                className: "h-3.5 w-3.5 text-primary"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1449,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "مسیر بازیابی و استناد"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1450,
                                                                columnNumber: 27
                                                            }, this),
                                                            isThinkingOpen ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$up$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronUp$3e$__["ChevronUp"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1452,
                                                                columnNumber: 29
                                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1454,
                                                                columnNumber: 29
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1438,
                                                        columnNumber: 25
                                                    }, this),
                                                    isThinkingOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "mt-2 rounded-lg bg-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground space-y-1.5",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                children: msg.thinkingSummary
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1459,
                                                                columnNumber: 29
                                                            }, this),
                                                            msg.multiHopTrace && msg.multiHopTrace.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                                                                className: "space-y-1 border-t border-border/60 pt-1.5 text-[11px] text-foreground/80",
                                                                children: msg.multiHopTrace.map((step)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "font-semibold",
                                                                                children: [
                                                                                    "گام ",
                                                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(step.stepNumber),
                                                                                    " (",
                                                                                    step.label,
                                                                                    "):",
                                                                                    " "
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                lineNumber: 1464,
                                                                                columnNumber: 37
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                children: step.detail
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                lineNumber: 1467,
                                                                                columnNumber: 37
                                                                            }, this)
                                                                        ]
                                                                    }, step.stepNumber, true, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1463,
                                                                        columnNumber: 35
                                                                    }, this))
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1461,
                                                                columnNumber: 31
                                                            }, this),
                                                            msg.queryPlan && msg.queryPlan.lexicalVariants.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-[11px] text-foreground/80",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "font-semibold",
                                                                        children: "کلیدواژه‌های برنامه‌ریز: "
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1474,
                                                                        columnNumber: 33
                                                                    }, this),
                                                                    msg.queryPlan.lexicalVariants.slice(0, 6).join(" · ")
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1473,
                                                                columnNumber: 31
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1458,
                                                        columnNumber: 27
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1437,
                                                columnNumber: 23
                                            }, this),
                                            !isUser && msg.abstained && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-foreground flex items-start gap-2.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                                        className: "h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1486,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-1",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "font-semibold",
                                                                children: "دروازه اطمینان فعال شد (پاسخ بدون سند مسدود گردید)"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1488,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-muted-foreground leading-relaxed",
                                                                children: msg.abstentionReason
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1491,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1487,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1485,
                                                columnNumber: 23
                                            }, this),
                                            !isUser && msg.mathComputations && msg.mathComputations.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-xl border border-primary/25 bg-primary/5 p-3.5 space-y-2.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center gap-2 text-xs font-semibold text-primary",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$calculator$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Calculator$3e$__["Calculator"], {
                                                                className: "h-4 w-4 shrink-0"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1502,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "محاسبه ریاضی قطعی روی کل رکوردهای استخراج‌شده"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1503,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1501,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-2",
                                                        children: msg.mathComputations.map((calc, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "rounded-lg border border-border/70 bg-card px-3 py-2.5 space-y-1 text-xs",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "flex flex-wrap items-baseline justify-between gap-2",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "font-semibold text-foreground",
                                                                                children: calc.metricLabel
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                lineNumber: 1512,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "font-mono font-bold text-primary text-sm",
                                                                                dir: "ltr",
                                                                                children: calc.formattedValue
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                lineNumber: 1515,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1511,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                        className: "text-[11px] text-muted-foreground",
                                                                        children: [
                                                                            calc.formulaSummary,
                                                                            " · بررسی",
                                                                            " ",
                                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(calc.matchedCount),
                                                                            " رکورد منطبق از کل",
                                                                            " ",
                                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(calc.totalScanned),
                                                                            " فکت"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1519,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    calc.currencyWarning && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                        className: "text-[11px] text-amber-700 dark:text-amber-400 pt-0.5",
                                                                        children: calc.currencyWarning
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1525,
                                                                        columnNumber: 33
                                                                    }, this)
                                                                ]
                                                            }, `${calc.metricLabel}-${idx}`, true, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1507,
                                                                columnNumber: 29
                                                            }, this))
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1505,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1500,
                                                columnNumber: 23
                                            }, this),
                                            renderMessageContent(msg.content, msg.citations),
                                            !isUser && msg.numericAudit && msg.numericAudit.totalNumbersChecked > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: `rounded-lg border px-3 py-2 text-[11px] flex items-start gap-2 ${msg.numericAudit.passed ? "border-emerald-500/30 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-300"}`,
                                                children: [
                                                    msg.numericAudit.passed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                        className: "h-3.5 w-3.5 shrink-0 mt-0.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1549,
                                                        columnNumber: 29
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$triangle$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertTriangle$3e$__["AlertTriangle"], {
                                                        className: "h-3.5 w-3.5 shrink-0 mt-0.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1551,
                                                        columnNumber: 29
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-0.5",
                                                        children: msg.numericAudit.passed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: [
                                                                "ممیزی عددی: هر ",
                                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(msg.numericAudit.groundedCount),
                                                                " عدد بررسی‌شده در پاسخ با منابع بازیابی‌شده یا ماشین‌حساب دقیق تطابق کامل دارد."
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1555,
                                                            columnNumber: 31
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "font-semibold block",
                                                                children: [
                                                                    "هشدار ممیزی عددی: ",
                                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(msg.numericAudit.ungroundedIssues.length),
                                                                    " عدد در پاسخ نیازمند بررسی دستی است (",
                                                                    msg.numericAudit.ungroundedIssues.map((i)=>i.numberText).join("، "),
                                                                    ")."
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1560,
                                                                columnNumber: 33
                                                            }, this)
                                                        }, void 0, false)
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1553,
                                                        columnNumber: 27
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1541,
                                                columnNumber: 25
                                            }, this),
                                            !isUser && msg.agentSteps && msg.agentSteps.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-xl border border-border bg-background/70 p-3.5 space-y-2.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs font-semibold text-foreground",
                                                        children: "گام‌های اجرایی عامل هوشمند"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1576,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-2",
                                                        children: msg.agentSteps.map((step)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "rounded-lg border border-border/80 bg-card p-3 space-y-2",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "flex items-start justify-between gap-2",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "flex items-start gap-2 min-w-0",
                                                                            children: [
                                                                                step.status === "done" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                                                    className: "h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                    lineNumber: 1588,
                                                                                    columnNumber: 37
                                                                                }, this) : step.status === "needs-approval" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
                                                                                    className: "h-4 w-4 text-saffron shrink-0 mt-0.5"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                    lineNumber: 1590,
                                                                                    columnNumber: 37
                                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                                                    className: "h-4 w-4 text-muted-foreground shrink-0 mt-0.5"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                    lineNumber: 1592,
                                                                                    columnNumber: 37
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                    className: "min-w-0",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                            className: "text-xs font-semibold text-foreground",
                                                                                            children: step.toolName
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                            lineNumber: 1595,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                            className: "text-xs text-muted-foreground mt-0.5 leading-relaxed",
                                                                                            children: step.summary
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                            lineNumber: 1598,
                                                                                            columnNumber: 37
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                    lineNumber: 1594,
                                                                                    columnNumber: 35
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                                            lineNumber: 1586,
                                                                            columnNumber: 33
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1585,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    step.status === "needs-approval" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "flex flex-wrap items-center gap-2 pt-1",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                                                type: "button",
                                                                                size: "sm",
                                                                                className: "min-h-9",
                                                                                onClick: ()=>{
                                                                                    onDecideAgentStep(msg.id, step.id, "done");
                                                                                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("اجازه اجرا برای این گام تأیید و نسخه کپی آماده شد.");
                                                                                },
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                                                        className: "h-3.5 w-3.5"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                        lineNumber: 1618,
                                                                                        columnNumber: 37
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                        children: "تأیید یک‌بار و اجرا"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                        lineNumber: 1619,
                                                                                        columnNumber: 37
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                lineNumber: 1607,
                                                                                columnNumber: 35
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                                                type: "button",
                                                                                size: "sm",
                                                                                variant: "outline",
                                                                                className: "min-h-9",
                                                                                onClick: ()=>{
                                                                                    onDecideAgentStep(msg.id, step.id, "rejected");
                                                                                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("اجرای این ابزار توسط شما لغو شد.");
                                                                                },
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                                                        className: "h-3.5 w-3.5"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                        lineNumber: 1631,
                                                                                        columnNumber: 37
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                        children: "رد مجوز"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                        lineNumber: 1632,
                                                                                        columnNumber: 37
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                                lineNumber: 1621,
                                                                                columnNumber: 35
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                                        lineNumber: 1606,
                                                                        columnNumber: 33
                                                                    }, this)
                                                                ]
                                                            }, step.id, true, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1581,
                                                                columnNumber: 29
                                                            }, this))
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1579,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1575,
                                                columnNumber: 23
                                            }, this),
                                            !isUser && msg.citations && msg.citations.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "pt-2 border-t border-border/70 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-muted-foreground",
                                                        children: "منابع استنادشده:"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1644,
                                                        columnNumber: 25
                                                    }, this),
                                                    msg.citations.map((hit)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>handleCitationClick(hit),
                                                            title: hit.folderPath ? `${hit.folderPath} / ${hit.documentTitle}` : hit.documentTitle,
                                                            className: "inline-flex items-center gap-1.5 text-primary hover:underline cursor-pointer max-w-[280px]",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "font-semibold persian-nums shrink-0",
                                                                    children: [
                                                                        "[",
                                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(hit.index),
                                                                        "]"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1657,
                                                                    columnNumber: 29
                                                                }, this),
                                                                hit.sourceOrigin === "global" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                                                                    className: "h-3 w-3 shrink-0 text-primary/80"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1661,
                                                                    columnNumber: 31
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                                    title: hit.documentTitle,
                                                                    showExtension: false
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1663,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, `${hit.chunkId}-${hit.index}`, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1646,
                                                            columnNumber: 27
                                                        }, this))
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1643,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, msg.id, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1362,
                                        columnNumber: 19
                                    }, this);
                                }),
                                isSending && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3.5 text-xs sm:text-sm text-muted-foreground",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "در حال جست‌وجوی قطعات مرتبط و تنظیم پاسخ مستند…"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1675,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "button",
                                            size: "sm",
                                            variant: "outline",
                                            onClick: onStopGenerating,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$square$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Square$3e$__["Square"], {
                                                    className: "h-3 w-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1682,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "توقف"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1683,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 1676,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1674,
                                    columnNumber: 15
                                }, this),
                                !isSending && lastMessage?.role === "assistant" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex justify-end",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                        type: "button",
                                        variant: "ghost",
                                        size: "sm",
                                        onClick: ()=>void onRetryLastMessage(),
                                        className: "text-xs text-muted-foreground hover:text-foreground",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                                className: "h-3.5 w-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1697,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "تولید مجدد پاسخ"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1698,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1690,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1689,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    ref: feedEndRef
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 1703,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 1329,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 1328,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        onSubmit: handleSubmit,
                        className: "relative shrink-0 border-t border-border bg-background/70 p-3 sm:p-4 space-y-2.5",
                        children: [
                            mentionPickerOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-xl border border-border bg-popover p-2 shadow-lg space-y-2 max-h-[260px] overflow-y-auto",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between px-2 py-1 text-[11px] text-muted-foreground",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "انتخاب پوشه یا سند با @ برای تمرکز مستقیم جست‌وجو"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1716,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>setMentionPickerOpen(false),
                                                className: "text-muted-foreground hover:text-foreground cursor-pointer",
                                                "aria-label": "بستن فهرست منابع",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1723,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1717,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1715,
                                        columnNumber: 15
                                    }, this),
                                    mentionableFolders.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-0.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "px-2 pt-0.5 text-[10.5px] font-semibold text-muted-foreground",
                                                children: "پوشه‌ها و زیرپوشه‌ها"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1729,
                                                columnNumber: 19
                                            }, this),
                                            mentionableFolders.map(({ folder, path, readyDocCount })=>{
                                                const isGlobalFolder = globalFolders.some((gf)=>gf.id === folder.id);
                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>handleInsertFolderMention(folder),
                                                    className: "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-right text-xs hover:bg-secondary/80 cursor-pointer",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "flex items-center gap-2 min-w-0",
                                                            children: [
                                                                folder.allowUploads === false ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderLock$3e$__["FolderLock"], {
                                                                    className: "h-3.5 w-3.5 text-saffron shrink-0"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1745,
                                                                    columnNumber: 29
                                                                }, this) : isGlobalFolder ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                                                                    className: "h-3.5 w-3.5 text-primary shrink-0"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1747,
                                                                    columnNumber: 29
                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                                                    className: "h-3.5 w-3.5 text-primary shrink-0"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1749,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "truncate font-medium text-foreground",
                                                                    children: path
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1751,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1743,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "shrink-0 text-[11px] text-muted-foreground persian-nums",
                                                            children: [
                                                                isGlobalFolder ? "سراسری · " : "",
                                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(readyDocCount),
                                                                " سند"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1755,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, folder.id, true, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1737,
                                                    columnNumber: 23
                                                }, this);
                                            })
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1728,
                                        columnNumber: 17
                                    }, this),
                                    mentionableDocs.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-0.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "px-2 pt-0.5 text-[10.5px] font-semibold text-muted-foreground",
                                                children: "اسناد آماده"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1767,
                                                columnNumber: 19
                                            }, this),
                                            mentionableDocs.map((doc)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>handleInsertMention(doc),
                                                    className: "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-right text-xs hover:bg-secondary/80 cursor-pointer",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "flex items-center gap-2 min-w-0",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$format$2d$icon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FormatIcon"], {
                                                                    format: doc.format
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1778,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$filename$2d$label$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FilenameLabel"], {
                                                                    title: doc.title,
                                                                    className: "text-foreground"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                                    lineNumber: 1779,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1777,
                                                            columnNumber: 23
                                                        }, this),
                                                        doc.origin === "global" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "shrink-0 text-[10.5px] text-primary",
                                                            children: "مخزن سراسری"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                                            lineNumber: 1782,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, doc.id, true, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1771,
                                                    columnNumber: 21
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1766,
                                        columnNumber: 17
                                    }, this),
                                    mentionableFolders.length === 0 && mentionableDocs.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "px-2 py-2 text-xs text-muted-foreground",
                                        children: "پوشه یا سند آماده‌ای با این نام یافت نشد."
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1792,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1714,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1 sm:gap-2 shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                role: "group",
                                                "aria-label": "حالت پاسخ‌گویی",
                                                className: "inline-flex items-center rounded-lg bg-secondary/80 p-0.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>setMode("grounded"),
                                                        className: `inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-md px-2 sm:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${mode === "grounded" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                                                                className: "h-3.5 w-3.5 shrink-0"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1816,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "sm:hidden",
                                                                children: "پژوهش"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1817,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "hidden sm:inline",
                                                                children: "پژوهش مستند"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1818,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1807,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>setMode("agentic"),
                                                        className: `inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-md px-2 sm:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${mode === "agentic" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$wand$2d$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Wand2$3e$__["Wand2"], {
                                                                className: "h-3.5 w-3.5 shrink-0"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1829,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "sm:hidden",
                                                                children: "عامل"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1830,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "hidden sm:inline",
                                                                children: "عامل ویرایشگر"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                                lineNumber: 1831,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1820,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1802,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "aria-pressed": thinkingEnabled,
                                                onClick: ()=>setThinkingEnabled((v)=>!v),
                                                className: `inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${thinkingEnabled ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground"}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$brain$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Brain$3e$__["Brain"], {
                                                        className: "h-3.5 w-3.5 shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1845,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "sm:hidden",
                                                        children: "تأمل"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1846,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "hidden sm:inline",
                                                        children: "تأمل عمیق"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1847,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1835,
                                                columnNumber: 15
                                            }, this),
                                            onChangeRagProfile && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                role: "group",
                                                "aria-label": "پروفایل دقت و سرعت بازیابی فارسی",
                                                className: "hidden md:inline-flex items-center rounded-lg border border-border bg-card p-0.5",
                                                children: [
                                                    {
                                                        id: "fast",
                                                        label: "سریع"
                                                    },
                                                    {
                                                        id: "balanced",
                                                        label: "متعادل"
                                                    },
                                                    {
                                                        id: "max_precision",
                                                        label: "حداکثر دقت"
                                                    }
                                                ].map((p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>onChangeRagProfile(p.id),
                                                        className: `rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${ragProfile === p.id ? "bg-primary/12 text-primary" : "text-muted-foreground hover:text-foreground"}`,
                                                        children: p.label
                                                    }, p.id, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1863,
                                                        columnNumber: 21
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1851,
                                                columnNumber: 17
                                            }, this),
                                            activeThread && onToggleThreadGlobalLibrary && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                disabled: !globalEnabledInWorkspace,
                                                "aria-pressed": globalEnabledInThread,
                                                title: !globalEnabledInWorkspace ? "مخزن سراسری در تنظیمات این فضای کاری غیرفعال شده است" : globalEnabledInThread ? "خاموش کردن اسناد مخزن سراسری فقط برای این گفت‌وگو" : "روشن کردن اسناد مخزن سراسری برای این گفت‌وگو",
                                                onClick: ()=>onToggleThreadGlobalLibrary(activeThread.id, !(activeThread.includeGlobalLibrary ?? true)),
                                                className: `inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${!globalEnabledInWorkspace ? "border-border/60 bg-muted/40 text-muted-foreground/60 cursor-not-allowed" : globalEnabledInThread ? "border-primary/40 bg-primary/10 text-primary cursor-pointer" : "border-border bg-card text-muted-foreground hover:text-foreground cursor-pointer"}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"], {
                                                        className: "h-3.5 w-3.5 shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1905,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "sm:hidden",
                                                        children: "سراسری"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1906,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "hidden sm:inline",
                                                        children: !globalEnabledInWorkspace ? "سراسری غیرفعال" : globalEnabledInThread ? "مخزن سراسری" : "بدون سراسری"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 1907,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1880,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1801,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-0.5 sm:gap-1 shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                ref: imageInputRef,
                                                type: "file",
                                                accept: "image/*",
                                                className: "hidden",
                                                onChange: (e)=>{
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        setAttachedImageName(file.name);
                                                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`تصویر «${file.name}» برای تحلیل پیوست شد.`);
                                                        e.target.value = "";
                                                    }
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1920,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon-sm",
                                                onClick: ()=>setMentionPickerOpen((v)=>!v),
                                                "aria-label": "نشانه گرفتن سند با @",
                                                title: "نشانه گرفتن سند با @",
                                                className: "h-10 w-10 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$at$2d$sign$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AtSign$3e$__["AtSign"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1943,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1934,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon-sm",
                                                onClick: ()=>imageInputRef.current?.click(),
                                                "aria-label": "پیوست تصویر برای مدل بینایی",
                                                title: "پیوست تصویر",
                                                className: "h-10 w-10 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__["Image"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1954,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1945,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon-sm",
                                                onClick: handleToggleDictation,
                                                "aria-label": "ورود گفتاری فارسی",
                                                title: "ورود گفتاری (Whisper محلی)",
                                                className: `h-10 w-10 sm:h-9 sm:w-9 ${isDictating ? "text-destructive bg-destructive/10" : "text-muted-foreground hover:text-foreground"}`,
                                                children: isDictating ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mic$2d$off$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MicOff$3e$__["MicOff"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1970,
                                                    columnNumber: 19
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$mic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Mic$3e$__["Mic"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1972,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1956,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1919,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1800,
                                columnNumber: 11
                            }, this),
                            (attachedImageName || mentionedFolders.length > 0 || mentionedDocs.length > 0) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center gap-2 text-xs",
                                children: [
                                    attachedImageName && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-foreground",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__["Image"], {
                                                className: "h-3.5 w-3.5 text-primary"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1985,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "truncate max-w-[160px]",
                                                children: attachedImageName
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1986,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>setAttachedImageName(null),
                                                "aria-label": "حذف تصویر پیوست",
                                                className: "text-muted-foreground hover:text-destructive cursor-pointer",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                    className: "h-3 w-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 1993,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 1987,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 1984,
                                        columnNumber: 17
                                    }, this),
                                    mentionedFolders.map((folder)=>{
                                        const pathLabel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(folder.id, combinedFoldersForPaths) || folder.name;
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "inline-flex items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1 text-primary",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"], {
                                                    className: "h-3 w-3 shrink-0"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 2005,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "truncate max-w-[200px]",
                                                    children: pathLabel
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 2006,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setMentionedFolders((prev)=>prev.filter((f)=>f.id !== folder.id)),
                                                    "aria-label": `حذف ارجاع پوشه ${folder.name}`,
                                                    className: "hover:text-destructive cursor-pointer",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                        className: "h-3 w-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 2017,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 2007,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, folder.id, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 2001,
                                            columnNumber: 19
                                        }, this);
                                    }),
                                    mentionedDocs.map((doc)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/8 px-2.5 py-1 text-primary",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$at$2d$sign$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__AtSign$3e$__["AtSign"], {
                                                    className: "h-3 w-3"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 2027,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "truncate max-w-[160px]",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatFilenameParts"])(doc.title).base
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 2028,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setMentionedDocs((prev)=>prev.filter((d)=>d.id !== doc.id)),
                                                    "aria-label": "حذف ارجاع سند",
                                                    className: "hover:text-destructive cursor-pointer",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                        className: "h-3 w-3"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                                        lineNumber: 2039,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                                    lineNumber: 2031,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, doc.id, true, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 2023,
                                            columnNumber: 17
                                        }, this))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 1982,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-end gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex-1 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                htmlFor: "research-composer",
                                                className: "sr-only",
                                                children: "پرسش پژوهشی خود را بنویسید"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 2049,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$textarea$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Textarea"], {
                                                id: "research-composer",
                                                value: composerText,
                                                onChange: (e)=>handleComposerChange(e.target.value),
                                                onKeyDown: (e)=>{
                                                    if (e.key === "Enter" && !e.shiftKey) {
                                                        e.preventDefault();
                                                        void handleSubmit();
                                                    }
                                                },
                                                placeholder: "از اسناد فعال بپرسید یا @ بزنید…",
                                                className: "min-h-[48px] sm:min-h-[52px] max-h-[128px] resize-none bg-card text-base sm:text-sm leading-6 py-2.5"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 2052,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 2048,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                        type: "submit",
                                        disabled: isSending,
                                        className: "h-[48px] sm:h-[52px] w-12 sm:w-auto sm:px-5 shrink-0",
                                        "aria-label": "ارسال پرسش پژوهشی",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$send$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Send$3e$__["Send"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 2072,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "hidden sm:inline",
                                                children: "ارسال"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/research-desk.tsx",
                                                lineNumber: 2073,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 2066,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2047,
                                columnNumber: 11
                            }, this),
                            formError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                role: "alert",
                                className: "text-xs text-destructive",
                                children: formError
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2077,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/research-desk.tsx",
                        lineNumber: 1708,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/research-desk.tsx",
                lineNumber: 1290,
                columnNumber: 7
            }, this),
            mobilePanel !== "chat" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "lg:hidden rounded-2xl border border-border bg-card overflow-hidden",
                children: [
                    mobilePanel === "evidence" && renderEvidenceContent(),
                    mobilePanel === "scope" && renderScopeContent(),
                    mobilePanel === "threads" && renderThreadsContent()
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/research-desk.tsx",
                lineNumber: 2086,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                "aria-label": "لنز شواهد و دامنه منابع",
                className: "hidden lg:flex lg:col-span-5 xl:col-span-4 min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Tabs"], {
                    value: lensTab,
                    onValueChange: setLensTab,
                    className: "flex h-full min-h-0 flex-col",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "shrink-0 border-b border-border px-4 py-3",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsList"], {
                                className: "grid w-full grid-cols-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsTrigger"], {
                                        value: "evidence",
                                        children: "شواهد و استناد"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 2105,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsTrigger"], {
                                        value: "scope",
                                        children: [
                                            "منابع (",
                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(scopedReadyCount),
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 2106,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsTrigger"], {
                                        value: "threads",
                                        children: "گفت‌وگوها"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/research-desk.tsx",
                                        lineNumber: 2109,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2104,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 2103,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsContent"], {
                            value: "evidence",
                            className: "flex-1 min-h-0 overflow-hidden mt-0",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$scroll$2d$area$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollArea"], {
                                className: "h-full",
                                children: renderEvidenceContent()
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2114,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 2113,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsContent"], {
                            value: "scope",
                            className: "flex-1 min-h-0 overflow-hidden mt-0",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$scroll$2d$area$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollArea"], {
                                className: "h-full",
                                children: renderScopeContent()
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2118,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 2117,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tabs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TabsContent"], {
                            value: "threads",
                            className: "flex-1 min-h-0 overflow-hidden mt-0",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$scroll$2d$area$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ScrollArea"], {
                                className: "h-full",
                                children: renderThreadsContent()
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2122,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 2121,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 2098,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/research-desk.tsx",
                lineNumber: 2094,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Dialog"], {
                open: renameTarget !== null,
                onOpenChange: (open)=>{
                    if (!open) setRenameTarget(null);
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogContent"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogHeader"], {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                children: "تغییر نام گفت‌وگوی پژوهشی"
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/research-desk.tsx",
                                lineNumber: 2136,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 2135,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: (e)=>{
                                e.preventDefault();
                                if (renameTarget && renameValue.trim()) {
                                    onRenameThread(renameTarget.id, renameValue.trim());
                                    setRenameTarget(null);
                                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("عنوان گفت‌وگو به‌روزرسانی شد.");
                                }
                            },
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                    value: renameValue,
                                    onChange: (e)=>setRenameValue(e.target.value),
                                    placeholder: "عنوان تازه برای این گفت‌وگو…"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 2149,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "button",
                                            variant: "outline",
                                            onClick: ()=>setRenameTarget(null),
                                            children: "انصراف"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 2155,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            children: "ذخیره عنوان"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/research-desk.tsx",
                                            lineNumber: 2162,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/research-desk.tsx",
                                    lineNumber: 2154,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/research-desk.tsx",
                            lineNumber: 2138,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/research-desk.tsx",
                    lineNumber: 2134,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/workspace/research-desk.tsx",
                lineNumber: 2128,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/research-desk.tsx",
        lineNumber: 1254,
        columnNumber: 5
    }, this);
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api-client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/global-library-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/trash-manager.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-ssr] (ecmascript)");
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
function useGlobalLibraryActions({ globalLibrary, setGlobalLibrary, selectedGlobalDocId, setSelectedGlobalDocId, activeWorkspace, airGapped, ragConfig, uid, vaultStatus, getVaultEncryptionContext, logSecurityEvent, requestStepUp, rotateGlobalLibraryDek }) {
    const [pendingDuplicateQueue, setPendingDuplicateQueue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const libraryRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(globalLibrary);
    libraryRef.current = globalLibrary;
    const pendingDuplicateUpload = pendingDuplicateQueue[0] ?? null;
    const commitUploadedGlobalFile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (params)=>{
        const { file, targetFolderId, sha256, foldersSnapshot } = params;
        const safeName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeSafeFilename"])(file.name).sanitized;
        const format = guessFormat(safeName);
        const docTitle = (params.titleOverride ?? safeName.replace(/\.[^.]+$/, "")).trim() || safeName;
        const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, foldersSnapshot) || undefined;
        const tempId = `gdoc-up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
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
            summary: `در حال استخراج ساختار و نمایه‌سازی در مخزن سراسری (${safeName})…`,
            chunks: []
        };
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                documents: [
                    optimisticDoc,
                    ...prev.documents
                ]
            }));
        setSelectedGlobalDocId(tempId);
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postUploadBinaryFile"])({
                file,
                folderId: targetFolderId,
                folders: foldersSnapshot,
                ragConfig,
                airGapped,
                isGlobal: true,
                quotaLimitBytes: libraryRef.current.quotaLimitBytes,
                supersedesDocId: params.supersedesDocId
            });
            const finalDoc = {
                ...res.document,
                id: res.document.id || tempId,
                title: params.titleOverride ?? res.document.title,
                folderId: targetFolderId,
                folderPath,
                origin: "global",
                originLabel: "مخزن سراسری",
                contentSha256: res.document.contentSha256 ?? sha256,
                supersedesDocId: params.supersedesDocId ?? res.document.supersedesDocId
            };
            setGlobalLibrary((prev)=>({
                    ...prev,
                    updatedAt: "هم‌اکنون",
                    documents: prev.documents.map((d)=>d.id === tempId ? finalDoc : d)
                }));
            setSelectedGlobalDocId(finalDoc.id);
            void logSecurityEvent("global_file_uploaded", "info", `سند «${finalDoc.title}» در ${folderPath ?? "ریشه مخزن سراسری"} بارگذاری شد.`);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${finalDoc.title}» در مخزن سراسری آماده است.`);
        } catch (err) {
            const reason = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "بارگذاری سند در مخزن سراسری با خطا مواجه شد.";
            setGlobalLibrary((prev)=>({
                    ...prev,
                    documents: prev.documents.map((d)=>d.id === tempId ? {
                            ...d,
                            status: "failed",
                            updatedAt: "خطا در پردازش",
                            summary: reason
                        } : d)
                }));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(reason);
        }
    }, [
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    // ─── Directory Governance CRUD ──────────────────────────────────────────────
    const addGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        const current = libraryRef.current;
        if (current.folders.length >= __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]) {
            const error = `حداکثر تعداد پوشه‌های مخزن سراسری (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"])}) تکمیل شده است.`;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(error);
            return {
                ok: false,
                error
            };
        }
        if (input.parentId) {
            const parentCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(input.parentId, current.folders, "create_child");
            if (!parentCheck.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(parentCheck.reason);
                return {
                    ok: false,
                    error: parentCheck.reason
                };
            }
        }
        const normalizedPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])({
            ...input.policy,
            allowUploads: input.policy?.allowUploads ?? input.allowUploads ?? true
        });
        const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateAndCreateFolder"])(current.folders, {
            name: input.name,
            parentId: input.parentId,
            description: input.description,
            allowUploads: normalizedPolicy.allowUploads,
            policy: normalizedPolicy,
            maxFolders: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]
        });
        if (!localCheck.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(localCheck.error ?? "ایجاد پوشه ممکن نیست.");
            return {
                ok: false,
                error: localCheck.error
            };
        }
        let createdFolder = localCheck.data.folder;
        let nextFolders = localCheck.data.folders;
        try {
            const apiRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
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
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err.message);
                return {
                    ok: false,
                    error: err.message
                };
            }
        }
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                folders: nextFolders,
                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents, nextFolders)
            }));
        void logSecurityEvent("global_folder_policy_changed", "info", `پوشه سراسری «${createdFolder.name}» ایجاد شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`پوشه «${createdFolder.name}» در مخزن سراسری ایجاد شد.`);
        return {
            ok: true,
            folder: createdFolder
        };
    }, [
        logSecurityEvent,
        setGlobalLibrary
    ]);
    const updateGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        const current = libraryRef.current;
        const existing = current.folders.find((f)=>f.id === input.folderId);
        if (!existing) {
            return {
                ok: false,
                error: "پوشه انتخاب‌شده یافت نشد."
            };
        }
        const prevPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])(existing.policy, existing.allowUploads);
        const nextPolicy = input.policy ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])({
            ...prevPolicy,
            ...input.policy,
            allowUploads: input.policy.allowUploads ?? input.allowUploads ?? prevPolicy.allowUploads
        }, input.allowUploads ?? prevPolicy.allowUploads) : input.allowUploads !== undefined ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeDirectoryPolicy"])({
            ...prevPolicy,
            allowUploads: input.allowUploads
        }, input.allowUploads) : prevPolicy;
        // Require step-up auth when relaxing Read-Only freeze or Legal Hold protection
        const relaxingGuard = prevPolicy.readOnly && !nextPolicy.readOnly || prevPolicy.preventDelete && !nextPolicy.preventDelete;
        if (relaxingGuard && (uid || vaultStatus === "unlocked")) {
            const approved = await requestStepUp(`تغییر سیاست محافظتی پوشه «${existing.name}»`);
            if (!approved) {
                return {
                    ok: false,
                    error: "تأیید هویت مجدد لغو شد."
                };
            }
        }
        const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateAndUpdateFolder"])(current.folders, {
            folderId: input.folderId,
            name: input.name,
            parentId: input.parentId,
            description: input.description,
            allowUploads: nextPolicy.allowUploads,
            policy: nextPolicy
        });
        if (!localCheck.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(localCheck.error ?? "به‌روزرسانی پوشه ناموفق بود.");
            return {
                ok: false,
                error: localCheck.error
            };
        }
        let nextFolders = localCheck.data.folders;
        try {
            const apiRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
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
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err.message);
                return {
                    ok: false,
                    error: err.message
                };
            }
        }
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                folders: nextFolders,
                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents, nextFolders)
            }));
        void logSecurityEvent("global_folder_policy_changed", relaxingGuard ? "warning" : "info", `سیاست‌ها و تنظیمات پوشه سراسری «${input.name ?? existing.name}» به‌روزرسانی شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("تنظیمات و سیاست‌های پوشه ذخیره شد.");
        return {
            ok: true
        };
    }, [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const trashGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId, mode = "move_up")=>{
        const current = libraryRef.current;
        const folder = current.folders.find((f)=>f.id === folderId);
        const trashMode = mode === "cascade" ? "trash_subtree" : "move_up";
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["moveFolderToGlobalTrash"])(current, folderId, trashMode);
        if (!res.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error ?? "انتقال پوشه به سطل بازیافت ممکن نیست.");
            return {
                ok: false,
                error: res.error
            };
        }
        const nextState = res.data.state;
        setGlobalLibrary(nextState);
        if (selectedGlobalDocId && !nextState.documents.some((d)=>d.id === selectedGlobalDocId)) {
            setSelectedGlobalDocId(nextState.documents[0]?.id ?? null);
        }
        void logSecurityEvent("global_file_trashed", "warning", `پوشه سراسری «${folder?.name ?? folderId}» به سطل بازیافت منتقل شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`پوشه «${folder?.name ?? ""}» به سطل بازیافت منتقل و از دسترسی تمام فضاهای کاری خارج شد.`);
        return {
            ok: true
        };
    }, [
        logSecurityEvent,
        selectedGlobalDocId,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const restoreGlobalFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>{
        const current = libraryRef.current;
        const target = current.trashedFolders.find((f)=>f.id === folderId);
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["restoreFolderFromGlobalTrash"])(current, folderId);
        if (!res.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error ?? "بازیابی پوشه ناموفق بود.");
            return {
                ok: false,
                error: res.error
            };
        }
        setGlobalLibrary(res.data.state);
        void logSecurityEvent("global_file_restored", "info", `پوشه سراسری «${target?.name ?? folderId}» از سطل بازیافت بازیابی شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`پوشه «${target?.name ?? ""}» بازیابی شد.`);
        return {
            ok: true
        };
    }, [
        logSecurityEvent,
        setGlobalLibrary
    ]);
    // ─── Global File Operations ─────────────────────────────────────────────────
    const uploadGlobalFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (files, targetFolderId = null)=>{
        const list = Array.from(files);
        if (list.length === 0) return;
        const baseFolderId = targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
        const current = libraryRef.current;
        // Plan nested folders automatically for OS directory upload
        const relativePaths = list.map((f)=>f.webkitRelativePath ?? "");
        const hasRelativePaths = relativePaths.some((p)=>p.includes("/"));
        let workingFolders = current.folders;
        let folderByIndex = list.map(()=>baseFolderId);
        if (hasRelativePaths) {
            if (baseFolderId) {
                const parentCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(baseFolderId, current.folders, "create_child");
                if (!parentCheck.allowed) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(parentCheck.reason);
                    return;
                }
            }
            const planned = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["planRelativePathFolders"])(current.folders, baseFolderId, relativePaths);
            if (planned.createdFolders.length > 0) {
                workingFolders = planned.folders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
                setGlobalLibrary((prev)=>({
                        ...prev,
                        updatedAt: "هم‌اکنون",
                        folders: workingFolders,
                        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents, workingFolders)
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(planned.createdFolders.length)} زیرپوشه از ساختار سیستم‌عامل ایجاد شد.`);
            }
            folderByIndex = relativePaths.map((relPath)=>{
                const segments = relPath.replace(/\\/g, "/").split("/").map((s)=>s.trim()).filter(Boolean);
                const dirKey = segments.length > 1 ? segments.slice(0, -1).join("/") : "";
                return planned.pathToFolderId.get(dirKey) ?? baseFolderId;
            });
        }
        let blockedCount = 0;
        let lastBlockedReason = "";
        const newDuplicatePrompts = [];
        for(let idx = 0; idx < list.length; idx += 1){
            const file = list[idx];
            const destFolderId = folderByIndex[idx] ?? baseFolderId;
            const safeName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeSafeFilename"])(file.name).sanitized;
            const format = guessFormat(safeName);
            const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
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
                lastBlockedReason = policyCheck.reason ?? "سیاست پوشه مقصد اجازه بارگذاری نداد.";
                continue;
            }
            const arrayBuf = await file.arrayBuffer();
            const sha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSha256Hex"])(new Uint8Array(arrayBuf));
            const dup = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["findDuplicateBySha256"])(sha256, libraryRef.current.documents, libraryRef.current.trashedDocuments);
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
            setPendingDuplicateQueue((prev)=>[
                    ...prev,
                    ...newDuplicatePrompts
                ]);
        }
        if (blockedCount > 0) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(blockedCount === 1 ? lastBlockedReason : `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(blockedCount)} فایل به دلیل قوانین امنیتی پوشه رد شد (${lastBlockedReason})`);
        }
    }, [
        commitUploadedGlobalFile,
        setGlobalLibrary
    ]);
    const resolvePendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (choice)=>{
        const currentItem = pendingDuplicateQueue[0];
        if (!currentItem) return;
        setPendingDuplicateQueue((prev)=>prev.slice(1));
        if (choice === "skip") {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`بارگذاری فایل تکراری «${currentItem.file.name}» صرف‌نظر شد.`);
            return;
        }
        const baseTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeSafeFilename"])(currentItem.file.name).sanitized.replace(/\.[^.]+$/, "");
        await commitUploadedGlobalFile({
            file: currentItem.file,
            targetFolderId: currentItem.targetFolderId,
            sha256: currentItem.sha256,
            foldersSnapshot: libraryRef.current.folders,
            titleOverride: choice === "keep_both" ? `${baseTitle} (نسخه کپی)` : `${baseTitle} (نسخه جدید)`,
            supersedesDocId: choice === "new_version" ? currentItem.matchedDoc.id : undefined
        });
    }, [
        commitUploadedGlobalFile,
        pendingDuplicateQueue
    ]);
    const cancelPendingDuplicateUpload = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        setPendingDuplicateQueue((prev)=>prev.slice(1));
    }, []);
    const addGlobalNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (title, content, folderId)=>{
        const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
        const current = libraryRef.current;
        const sizeBytes = new Blob([
            content
        ]).size;
        const safeVirtualNoteName = `${title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") || "note"}.md`;
        const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(policyCheck.reason);
            return {
                ok: false,
                error: policyCheck.reason
            };
        }
        const sha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSha256Hex"])(content);
        const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, current.folders) || undefined;
        const docId = `gdoc-note-${Date.now()}`;
        const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(content, {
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
            chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
            chunks: structuredChunks.length > 0 ? structuredChunks : [
                {
                    id: `gch-note-${Date.now()}`,
                    position: 0,
                    section: "متن کامل یادداشت سراسری",
                    pageLabel: "مخزن سراسری",
                    text: content
                }
            ]
        };
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                documents: [
                    newDoc,
                    ...prev.documents
                ]
            }));
        setSelectedGlobalDocId(docId);
        void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postIngestDocument"])({
            title: title.trim(),
            format: "note",
            rawText: content,
            folderId: targetFolderId,
            folders: current.folders,
            ragConfig,
            airGapped,
            isGlobal: true
        }).then((res)=>{
            setGlobalLibrary((prev)=>({
                    ...prev,
                    documents: prev.documents.map((d)=>d.id === docId ? {
                            ...res.document,
                            id: docId,
                            folderId: targetFolderId,
                            folderPath,
                            origin: "global",
                            originLabel: "مخزن سراسری",
                            contentSha256: res.document.contentSha256 ?? sha256
                        } : d)
                }));
        }).catch(()=>{
        // Local structure-aware chunks already persisted
        });
        void logSecurityEvent("global_file_uploaded", "info", `یادداشت سراسری «${title.trim()}» ثبت شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`یادداشت «${title.trim()}» در مخزن سراسری ذخیره شد.`);
        return {
            ok: true
        };
    }, [
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const importGlobalWebLink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (url, title, folderId)=>{
        const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
        const current = libraryRef.current;
        const safeVirtualWebName = title && title.trim() ? title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") : "web-source.html";
        const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(policyCheck.reason);
            return {
                ok: false,
                error: policyCheck.reason
            };
        }
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postImportWebLink"])({
                url,
                title,
                folderId: targetFolderId,
                folders: current.folders,
                airGapped
            });
            const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, current.folders) || undefined;
            const docId = `gdoc-web-${Date.now()}`;
            const rawBody = `${res.title}\nنشانی منبع: ${res.url}\n\n${res.summary}`;
            const sha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSha256Hex"])(rawBody);
            const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(rawBody, {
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
                chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                chunks: structuredChunks.length > 0 ? structuredChunks : [
                    {
                        id: `gch-web-${Date.now()}`,
                        position: 0,
                        section: res.isYouTube ? "خلاصه ویدیو" : "متن استخراج‌شده وب",
                        pageLabel: "منبع وب سراسری",
                        text: rawBody
                    }
                ]
            };
            setGlobalLibrary((prev)=>({
                    ...prev,
                    updatedAt: "هم‌اکنون",
                    documents: [
                        globalDoc,
                        ...prev.documents
                    ]
                }));
            setSelectedGlobalDocId(globalDoc.id);
            // Background contextual enrichment + active-index embedding for Global Library web imports
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                title: res.title,
                format: "web",
                rawText: rawBody,
                folderId: targetFolderId,
                folders: current.folders,
                ragConfig,
                airGapped,
                isGlobal: true
            }).then((ingestRes)=>{
                setGlobalLibrary((prev)=>({
                        ...prev,
                        documents: prev.documents.map((d)=>d.id === docId ? {
                                ...ingestRes.document,
                                id: docId,
                                origin: "global",
                                originLabel: "مخزن سراسری",
                                sourceUrl: res.url,
                                contentSha256: sha256,
                                folderId: d.folderId,
                                folderPath: d.folderPath
                            } : d)
                    }));
            }).catch(()=>{
            // Structured local chunks remain ready immediately
            });
            void logSecurityEvent("global_file_uploaded", "info", `صفحه وب «${globalDoc.title}» در مخزن سراسری وارد شد.`);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`لینک «${globalDoc.title}» به مخزن سراسری اضافه شد.`);
            return {
                ok: true
            };
        } catch (err) {
            const reason = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "وارد کردن لینک وب در مخزن سراسری ناموفق بود.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(reason);
            return {
                ok: false,
                error: reason
            };
        }
    }, [
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const renameGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, newTitle)=>{
        const cleaned = newTitle.trim();
        if (!cleaned) return {
            ok: false,
            error: "عنوان نمی‌تواند خالی باشد."
        };
        const current = libraryRef.current;
        const target = current.documents.find((d)=>d.id === docId);
        if (!target) return {
            ok: false,
            error: "سند یافت نشد."
        };
        const mutationCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(target.folderId ?? null, current.folders, "edit");
        if (!mutationCheck.allowed) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(mutationCheck.reason);
            return {
                ok: false,
                error: mutationCheck.reason
            };
        }
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                documents: prev.documents.map((d)=>d.id === docId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renameDocumentMetadata"])(d, cleaned) : d)
            }));
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("نام سند سراسری به‌روزرسانی شد.");
        return {
            ok: true
        };
    }, [
        setGlobalLibrary
    ]);
    const moveGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, targetFolderId)=>{
        const destId = targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
        const current = libraryRef.current;
        const target = current.documents.find((d)=>d.id === docId);
        if (!target) return {
            ok: false,
            error: "سند یافت نشد."
        };
        if ((target.folderId ?? null) === destId) return {
            ok: true
        };
        // Check source folder is not read-only
        const sourceCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(target.folderId ?? null, current.folders, "edit");
        if (!sourceCheck.allowed) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(sourceCheck.reason);
            return {
                ok: false,
                error: sourceCheck.reason
            };
        }
        // Check destination folder allows this format/size/count (excluding moving doc itself)
        const destCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
            folderId: destId,
            folders: current.folders,
            existingDocuments: current.documents.filter((d)=>d.id !== docId),
            trashedDocuments: current.trashedDocuments,
            fileName: target.title,
            format: target.format,
            sizeBytes: target.sizeBytes,
            quotaLimitBytes: current.quotaLimitBytes
        });
        if (!destCheck.allowed) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(destCheck.reason);
            return {
                ok: false,
                error: destCheck.reason
            };
        }
        const nextPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(destId, current.folders) || undefined;
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(prev.documents.map((d)=>d.id === docId ? {
                        ...d,
                        folderId: destId,
                        updatedAt: "هم‌اکنون"
                    } : d), prev.folders)
            }));
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${target.title}» به «${nextPath ?? "ریشه مخزن سراسری"}» منتقل شد.`);
        return {
            ok: true
        };
    }, [
        setGlobalLibrary
    ]);
    const bulkMoveGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docIds, targetFolderId)=>{
        let moved = 0;
        let failed = 0;
        for (const id of docIds){
            const res = moveGlobalDocument(id, targetFolderId);
            if (res.ok) moved += 1;
            else failed += 1;
        }
        if (moved > 0 && failed === 0) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(moved)} سند با موفقیت منتقل شد.`);
        }
        return {
            moved,
            failed
        };
    }, [
        moveGlobalDocument
    ]);
    const toggleGlobalDocumentLegalHold = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId)=>{
        const current = libraryRef.current;
        const target = current.documents.find((d)=>d.id === docId);
        if (!target) return false;
        const nextHold = !target.preventDelete;
        if (!nextHold && (uid || vaultStatus === "unlocked")) {
            const approved = await requestStepUp(`لغو محافظت نگهداری قانونی (Legal Hold) برای سند «${target.title}»`);
            if (!approved) return false;
        }
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                documents: prev.documents.map((d)=>d.id === docId ? {
                        ...d,
                        preventDelete: nextHold
                    } : d)
            }));
        void logSecurityEvent("global_folder_policy_changed", nextHold ? "info" : "warning", nextHold ? `محافظت حذف‌ناپذیر (Legal Hold) برای سند سراسری «${target.title}» فعال شد.` : `محافظت حذف‌ناپذیر (Legal Hold) برای سند سراسری «${target.title}» غیرفعال شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(nextHold ? `محافظت نگهداری قانونی (Legal Hold) برای «${target.title}» فعال شد.` : `محافظت نگهداری قانونی برای «${target.title}» برداشته شد.`);
        return true;
    }, [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const trashGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        const current = libraryRef.current;
        const target = current.documents.find((d)=>d.id === docId);
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["moveDocumentToGlobalTrash"])(current, docId);
        if (!res.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error ?? "انتقال سند به سطل بازیافت ممکن نیست.");
            return {
                ok: false,
                error: res.error
            };
        }
        const nextState = res.data.state;
        setGlobalLibrary(nextState);
        if (selectedGlobalDocId === docId) {
            setSelectedGlobalDocId(nextState.documents[0]?.id ?? null);
        }
        void logSecurityEvent("global_file_trashed", "warning", `سند سراسری «${target?.title ?? docId}» به سطل بازیافت منتقل شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`سند «${target?.title ?? ""}» به سطل بازیافت منتقل و فوراً از دسترسی تمام چت‌ها خارج شد.`);
        return {
            ok: true
        };
    }, [
        logSecurityEvent,
        selectedGlobalDocId,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const bulkTrashGlobalDocuments = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docIds)=>{
        let trashed = 0;
        let blocked = 0;
        let state = libraryRef.current;
        for (const id of docIds){
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["moveDocumentToGlobalTrash"])(state, id);
            if (res.ok) {
                state = res.data.state;
                trashed += 1;
            } else {
                blocked += 1;
            }
        }
        if (trashed > 0) {
            setGlobalLibrary(state);
            if (selectedGlobalDocId && !state.documents.some((d)=>d.id === selectedGlobalDocId)) {
                setSelectedGlobalDocId(state.documents[0]?.id ?? null);
            }
            void logSecurityEvent("global_file_trashed", "warning", `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(trashed)} سند سراسری به‌صورت گروهی به سطل بازیافت منتقل شد.`);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(trashed)} سند به سطل بازیافت منتقل شد${blocked > 0 ? ` (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(blocked)} سند محافظت‌شده رد شد)` : "."}`);
        } else if (blocked > 0) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("اسناد انتخاب‌شده دارای محافظت حذف (Legal Hold یا فقط‌خواندنی) هستند.");
        }
        return {
            trashed,
            blocked
        };
    }, [
        logSecurityEvent,
        selectedGlobalDocId,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const restoreGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        const current = libraryRef.current;
        const target = current.trashedDocuments.find((d)=>d.id === docId);
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["restoreDocumentFromGlobalTrash"])(current, docId);
        if (!res.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error ?? "بازیابی سند ناموفق بود.");
            return {
                ok: false,
                error: res.error
            };
        }
        setGlobalLibrary(res.data.state);
        setSelectedGlobalDocId(docId);
        void logSecurityEvent("global_file_restored", "info", `سند سراسری «${target?.title ?? docId}» از سطل بازیافت بازیابی شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${target?.title ?? ""}» به مخزن سراسری بازگردانده شد.`);
        return {
            ok: true
        };
    }, [
        logSecurityEvent,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const purgeGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (docId)=>{
        const current = libraryRef.current;
        const target = current.trashedDocuments.find((d)=>d.id === docId);
        if (!target) return false;
        if (uid || vaultStatus === "unlocked") {
            const approved = await requestStepUp(`حذف دائمی و برگشت‌ناپذیر سند سراسری «${target.title}»`);
            if (!approved) return false;
        }
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["purgeDocumentFromGlobalTrash"])(current, docId);
        if (!res.ok) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error ?? "حذف دائمی ممکن نیست.");
            return false;
        }
        setGlobalLibrary(res.data.state);
        if (uid) {
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["purgeGlobalDocumentFromFirestore"])(docId).catch(()=>{
            // Structured error logged in repository
            });
        }
        void logSecurityEvent("global_file_purged", "critical", `سند سراسری «${target.title}» برای همیشه از سطل بازیافت و پایگاه داده پاک‌سازی شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`سند «${target.title}» برای همیشه پاک‌سازی شد.`);
        return true;
    }, [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const emptyGlobalTrash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const current = libraryRef.current;
        if (current.trashedDocuments.length === 0 && current.trashedFolders.length === 0) {
            return false;
        }
        if (uid || vaultStatus === "unlocked") {
            const approved = await requestStepUp(`تخلیه کامل سطل بازیافت مخزن سراسری (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(current.trashedDocuments.length)} سند)`);
            if (!approved) return false;
        }
        const { state: nextState, purgedDocIds } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$trash$2d$manager$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["purgeAllGlobalTrash"])(current);
        setGlobalLibrary(nextState);
        if (uid) {
            for (const id of purgedDocIds){
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["purgeGlobalDocumentFromFirestore"])(id).catch(()=>{
                // Logged in repository
                });
            }
        }
        void logSecurityEvent("global_file_purged", "critical", `سطل بازیافت مخزن سراسری با ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(purgedDocIds.length)} سند به‌صورت کامل تخلیه شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("سطل بازیافت مخزن سراسری به‌طور کامل تخلیه شد.");
        return true;
    }, [
        logSecurityEvent,
        requestStepUp,
        setGlobalLibrary,
        uid,
        vaultStatus
    ]);
    const promoteWorkspaceDocToGlobal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (workspaceDocId, targetGlobalFolderId)=>{
        const sourceDoc = activeWorkspace.documents.find((d)=>d.id === workspaceDocId);
        if (!sourceDoc) {
            return {
                ok: false,
                error: "سند مبدأ در فضای کاری یافت نشد."
            };
        }
        const destId = targetGlobalFolderId && targetGlobalFolderId !== "__root__" ? targetGlobalFolderId : null;
        const current = libraryRef.current;
        const policyCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(policyCheck.reason);
            return {
                ok: false,
                error: policyCheck.reason
            };
        }
        const contentForHash = sourceDoc.chunks.map((c)=>c.text).join("\n") || sourceDoc.summary || sourceDoc.title;
        const sha256 = sourceDoc.contentSha256 ?? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSha256Hex"])(contentForHash);
        const dup = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["findDuplicateBySha256"])(sha256, current.documents, current.trashedDocuments);
        if (dup.matched && dup.document) {
            const msg = `این سند پیش‌تر با عنوان «${dup.document.title}» در مخزن سراسری وجود دارد.`;
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(msg);
            return {
                ok: false,
                error: msg
            };
        }
        const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(destId, current.folders) || undefined;
        const promotedId = `gdoc-prom-${Date.now()}`;
        const promotedDraft = {
            ...sourceDoc,
            id: promotedId,
            folderId: destId,
            // Retain old folderPath briefly so refreshDocumentFolderPaths rewrites chunk.headingPath cleanly
            folderPath: sourceDoc.folderPath,
            origin: "global",
            originLabel: "مخزن سراسری",
            contentSha256: sha256,
            updatedAt: "هم‌اکنون",
            chunks: sourceDoc.chunks.map((ch, idx)=>({
                    ...ch,
                    id: `${promotedId}-ch-${idx}`
                })),
            extractedTables: sourceDoc.extractedTables?.map((t, idx)=>({
                    ...t,
                    id: `${promotedId}-tbl-${idx}`,
                    documentId: promotedId
                })),
            extractedFacts: sourceDoc.extractedFacts?.map((f, idx)=>({
                    ...f,
                    id: `${promotedId}-fact-${idx}`,
                    documentId: promotedId
                }))
        };
        const [promoted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
            promotedDraft
        ], current.folders);
        promoted.folderPath = folderPath;
        setGlobalLibrary((prev)=>({
                ...prev,
                updatedAt: "هم‌اکنون",
                documents: [
                    promoted,
                    ...prev.documents
                ]
            }));
        setSelectedGlobalDocId(promotedId);
        // Re-embed the promoted document under its new Global Library folderPath if an embedding index is active
        const activeIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getActiveEmbeddingIndex"])(ragConfig);
        const needsReembed = Boolean(activeIndex) && activeIndex.runnerKind !== "local_lexical_fallback" && promoted.chunks.length > 0 && (promoted.folderPath !== sourceDoc.folderPath || promoted.chunks.some((c)=>!Array.isArray(c.embedding) || c.embedding.length === 0 || c.embeddingIndexId !== activeIndex.id));
        if (needsReembed && activeIndex) {
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postReembedWorkspace"])({
                documents: [
                    promoted
                ],
                targetIndex: activeIndex,
                airGapped
            }).then((reembedRes)=>{
                const updatedDoc = reembedRes.ok ? reembedRes.documents[0] : undefined;
                if (!updatedDoc) return;
                setGlobalLibrary((prev)=>({
                        ...prev,
                        documents: prev.documents.map((d)=>d.id === promotedId ? {
                                ...d,
                                embeddingIndexId: updatedDoc.embeddingIndexId,
                                chunks: updatedDoc.chunks
                            } : d)
                    }));
            }).catch(()=>{
            // Promoted chunks remain searchable lexically and via on-demand embedding
            });
        }
        void logSecurityEvent("global_file_uploaded", "info", `سند «${promoted.title}» از فضای کاری «${activeWorkspace.name}» به مخزن سراسری ارتقا یافت.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${promoted.title}» به «${folderPath ?? "ریشه مخزن سراسری"}» کپی شد و در تمام فضاهای کاری در دسترس است.`);
        return {
            ok: true
        };
    }, [
        activeWorkspace.documents,
        activeWorkspace.name,
        airGapped,
        logSecurityEvent,
        ragConfig,
        setGlobalLibrary,
        setSelectedGlobalDocId
    ]);
    const rotateGlobalLibraryEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if (vaultStatus !== "unlocked") {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("برای چرخش کلید مخزن سراسری، ابتدا گاوصندوق را فعال و باز کنید.");
            return false;
        }
        try {
            const rotated = await rotateGlobalLibraryDek();
            if (!rotated) return false;
            if (uid) {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["syncGlobalLibraryToFirestore"])(libraryRef.current, getVaultEncryptionContext());
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`کلید اختصاصی مخزن سراسری (Global DEK) به نسخه ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.newDekVersion)} چرخش یافت و تمام اسناد سراسری بازرمزنگاری شدند.`);
            return true;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "چرخش کلید مخزن سراسری تکمیل نشد.");
            return false;
        }
    }, [
        getVaultEncryptionContext,
        rotateGlobalLibraryDek,
        uid,
        vaultStatus
    ]);
    const getEffectivePolicyForFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(folderId, globalLibrary.folders), [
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
}),
"[project]/components/workspace/use-workspace-store.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useWorkspaceStore",
    ()=>useWorkspaceStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api-client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/workspace-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/global-library-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/corpus-resolver.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/seed.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/global-library/use-global-library-actions.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/encrypted-local-cache.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-ssr] (ecmascript)");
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
    id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
    name: "مخزن سراسری (قفل‌شده)",
    description: "برای دسترسی به اسناد رمزنگاری‌شده مخزن سراسری، گاوصندوق را باز کنید.",
    updatedAt: "قفل‌شده",
    quotaLimitBytes: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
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
    const { user, authReady } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
    const { status: vaultStatus, ownerId: vaultOwnerId, keyVersion: vaultKeyVersion, isLoadingKeyring: vaultIsLoadingKeyring, getLocalCacheDek, getVaultEncryptionContext, ensureWorkspaceDek, ensureGlobalLibraryDek, logSecurityEvent, requestStepUp, rotateActiveWorkspaceDek, rotateGlobalLibraryDek } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVault"])();
    const [darkMode, setDarkMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [cloudSyncedKey, setCloudSyncedKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [workspaces, setWorkspaces] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
    const [globalLibrary, setGlobalLibrary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
    const [selectedGlobalDocId, setSelectedGlobalDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]?.id ?? null);
    const [activeWorkspaceId, setActiveWorkspaceId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
    const [activeThreadId, setActiveThreadId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
    const [selectedVaultDocId, setSelectedVaultDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]?.id ?? null);
    // Async API pending flags
    const [isSending, setIsSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isGeneratingArtifact, setIsGeneratingArtifact] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isTransformingDoc, setIsTransformingDoc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningQuestionnaire, setIsRunningQuestionnaire] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [testingConnectionId, setTestingConnectionId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [systemStatus, setSystemStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const researchAbortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    // Global App Settings (across workspaces)
    const [airGapped, setAirGapped] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [selectedModelsBySlot, setSelectedModelsBySlot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        text_gen: "qwen3-8b-local",
        image_gen: "flux-schnell-local",
        audio_gen: "kokoro-82m-local",
        speech_to_text: "whisper-v3-turbo",
        embedder: "bge-m3-embedder"
    });
    const [connections, setConnections] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_CONNECTIONS"]);
    const [egressHosts, setEgressHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_EGRESS_HOSTS"]);
    const [searxUrl, setSearxUrl] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("https://search.internal.local");
    const [officeSupportEnabled, setOfficeSupportEnabled] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [plugins, setPlugins] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_PLUGINS"]);
    const [jobPacks, setJobPacks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_JOB_PACKS"]);
    const [reduceMotion, setReduceMotion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("system");
    const [ragConfig, setRagConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"]);
    const [lastEvalReport, setLastEvalReport] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isProbingEmbedding, setIsProbingEmbedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isReembedding, setIsReembedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningEval, setIsRunningEval] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [hydrated, setHydrated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const applyParsedSnapshot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((parsed)=>{
        if (Array.isArray(parsed.workspaces)) {
            const validList = parsed.workspaces.filter(isValidWorkspaceRecord).map((w)=>{
                const normalizedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(w.folders);
                return {
                    ...w,
                    folders: normalizedFolders,
                    documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(w.documents, normalizedFolders)
                };
            });
            if (validList.length > 0) {
                setWorkspaces(validList);
                const targetWs = validList.find((w)=>w.id === parsed.activeWorkspaceId) ?? validList[0];
                setActiveWorkspaceId(targetWs.id);
                if (targetWs.threads[0]) {
                    setActiveThreadId(targetWs.threads[0].id);
                }
                setSelectedVaultDocId(targetWs.documents[0]?.id ?? null);
            }
        }
        if (parsed.globalLibrary && typeof parsed.globalLibrary === "object" && Array.isArray(parsed.globalLibrary.documents) && Array.isArray(parsed.globalLibrary.folders)) {
            const normalizedGlobalFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(parsed.globalLibrary.folders, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
            const normalizedTrashedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(parsed.globalLibrary.trashedFolders) ? parsed.globalLibrary.trashedFolders : [], __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
            const hydratedGlobal = {
                id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                name: parsed.globalLibrary.name || "مخزن سراسری",
                description: parsed.globalLibrary.description || "",
                updatedAt: parsed.globalLibrary.updatedAt || "هم‌اکنون",
                quotaLimitBytes: typeof parsed.globalLibrary.quotaLimitBytes === "number" && parsed.globalLibrary.quotaLimitBytes > 0 ? parsed.globalLibrary.quotaLimitBytes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
                folders: normalizedGlobalFolders,
                trashedFolders: normalizedTrashedFolders,
                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(parsed.globalLibrary.documents.map((d)=>({
                        ...d,
                        origin: "global",
                        originLabel: "مخزن سراسری"
                    })), normalizedGlobalFolders),
                trashedDocuments: Array.isArray(parsed.globalLibrary.trashedDocuments) ? parsed.globalLibrary.trashedDocuments.map((d)=>({
                        ...d,
                        origin: "global",
                        originLabel: "مخزن سراسری"
                    })) : []
            };
            setGlobalLibrary(hydratedGlobal);
            setSelectedGlobalDocId(hydratedGlobal.documents[0]?.id ?? null);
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
            setRagConfig((prev)=>({
                    ...prev,
                    ...parsed.ragConfig,
                    embeddingIndexes: Array.isArray(parsed.ragConfig?.embeddingIndexes) && parsed.ragConfig.embeddingIndexes.length > 0 ? parsed.ragConfig.embeddingIndexes : prev.embeddingIndexes,
                    utilityLlm: parsed.ragConfig?.utilityLlm ?? prev.utilityLlm,
                    visionParseLlm: parsed.ragConfig?.visionParseLlm ?? prev.visionParseLlm,
                    reranker: parsed.ragConfig?.reranker ?? prev.reranker
                }));
        }
    }, []);
    // Hydrate persisted state safely + load server system status
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        try {
            const savedTheme = window.localStorage.getItem("lenz-theme");
            if (savedTheme === "dark") {
                setDarkMode(true);
                document.documentElement.classList.add("dark");
            }
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedLocalCacheString"])(raw)) {
                const parsed = JSON.parse(raw);
                applyParsedSnapshot(parsed);
            }
        } catch  {
        // Ignore malformed storage gracefully
        } finally{
            setHydrated(true);
        }
        let cancelled = false;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchSystemStatus"])().then((status)=>{
            if (!cancelled) setSystemStatus(status);
        }).catch(()=>{
        // Non-blocking status check
        });
        return ()=>{
            cancelled = true;
        };
    }, [
        applyParsedSnapshot
    ]);
    // Wipe sensitive plaintext workspaces from RAM whenever the Zero-Knowledge Vault is locked,
    // and decrypt localStorage cache automatically as soon as the Vault is unlocked.
    const prevVaultStatusRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(vaultStatus);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const prevStatus = prevVaultStatusRef.current;
        prevVaultStatusRef.current = vaultStatus;
        if (vaultStatus === "locked") {
            researchAbortRef.current?.abort();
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
            const restoreEncryptedLocal = async ()=>{
                try {
                    const raw = window.localStorage.getItem(STORAGE_KEY);
                    if (raw && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedLocalCacheString"])(raw) && localCacheDek) {
                        const decrypted = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["decryptLocalCachePayload"])({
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
                        setWorkspaces(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
                        setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                        setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                        setSelectedVaultDocId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]?.id ?? null);
                        setGlobalLibrary(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
                        setSelectedGlobalDocId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]?.id ?? null);
                    }
                } catch  {
                    if (!cancelled && !user) {
                        setWorkspaces(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
                        setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                        setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                        setGlobalLibrary(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
                        setSelectedGlobalDocId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]?.id ?? null);
                    }
                }
            };
            void restoreEncryptedLocal();
            return ()=>{
                cancelled = true;
            };
        }
    }, [
        vaultStatus,
        vaultOwnerId,
        getLocalCacheDek,
        user,
        applyParsedSnapshot
    ]);
    // Debounced persistence to localStorage (AES-256-GCM encrypted when Zero-Knowledge Vault is unlocked)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!hydrated || vaultStatus === "locked") return;
        if (workspaces[0]?.id === LOCKED_PLACEHOLDER_WORKSPACE.id) return;
        const timer = window.setTimeout(()=>{
            const compactDoc = (d)=>({
                    ...d,
                    chunks: d.chunks.map((c)=>{
                        const copy = {
                            ...c
                        };
                        delete copy.embedding;
                        return copy;
                    }),
                    extractedTables: d.extractedTables?.map((t)=>({
                            ...t,
                            rows: t.rows.slice(0, 500)
                        })),
                    extractedFacts: d.extractedFacts?.slice(0, 400)
                });
            const compactWorkspaces = workspaces.map((ws)=>({
                    ...ws,
                    documents: ws.documents.map(compactDoc)
                }));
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
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$encrypted$2d$local$2d$cache$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptLocalCachePayload"])({
                    cacheDek: localDek,
                    uid: vaultOwnerId,
                    storageKey: STORAGE_KEY,
                    payload: snapshot,
                    keyVersion: vaultKeyVersion || 1
                }).then((ciphertext)=>{
                    window.localStorage.setItem(STORAGE_KEY, ciphertext);
                }).catch(()=>{
                // Ignore quota or Web Crypto errors
                });
            } else if (vaultStatus === "uninitialized") {
                try {
                    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
                } catch  {
                // Ignore storage quota errors
                }
            }
        }, 350);
        return ()=>window.clearTimeout(timer);
    }, [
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
    const activeWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>workspaces.find((w)=>w.id === activeWorkspaceId) ?? workspaces[0], [
        workspaces,
        activeWorkspaceId
    ]);
    // Hydrate workspaces from Firestore once authenticated user & vault state are ready,
    // and purge cached confidential data from localStorage & memory upon sign-out.
    const uid = user?.uid ?? null;
    const previousUidRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authReady || vaultIsLoadingKeyring) return;
        const prevUid = previousUidRef.current;
        previousUidRef.current = uid;
        if (prevUid && !uid) {
            researchAbortRef.current?.abort();
            researchAbortRef.current = null;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clearKnownFirestoreDocPaths"])();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clearKnownGlobalDocPaths"])();
            setCloudSyncedKey(null);
            setWorkspaces(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]);
            setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
            setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
            setSelectedVaultDocId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]?.id ?? null);
            setGlobalLibrary(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]);
            setSelectedGlobalDocId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"].documents[0]?.id ?? null);
            setRagConfig(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"]);
            try {
                window.localStorage.removeItem(STORAGE_KEY);
            } catch  {
            // Ignore storage errors
            }
            return;
        }
        if (!uid) return;
        if (vaultStatus === "locked") return;
        const targetSyncKey = `${uid}:${vaultStatus}:${vaultKeyVersion}`;
        if (cloudSyncedKey === targetSyncKey) return;
        let cancelled = false;
        const vaultCtx = getVaultEncryptionContext();
        Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadUserWorkspacesFromFirestore"])(uid, vaultCtx),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadGlobalLibraryFromFirestore"])(uid, vaultCtx).catch(()=>null)
        ]).then(([res, loadedGlobal])=>{
            if (cancelled) return;
            setCloudSyncedKey(targetSyncKey);
            if (res.workspaces.length > 0) {
                setWorkspaces(res.workspaces);
                setActiveWorkspaceId(res.workspaces[0].id);
                setActiveThreadId(res.workspaces[0].threads[0]?.id ?? "");
                setSelectedVaultDocId(res.workspaces[0].documents[0]?.id ?? null);
                if (res.ragConfig) {
                    setRagConfig(res.ragConfig);
                }
            } else {
                setWorkspaces((prev)=>{
                    if (prev[0]?.id !== LOCKED_PLACEHOLDER_WORKSPACE.id) return prev;
                    setActiveWorkspaceId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].id);
                    setActiveThreadId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].threads[0].id);
                    setSelectedVaultDocId(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"][0].documents[0]?.id ?? null);
                    return __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"];
                });
            }
            if (loadedGlobal) {
                setGlobalLibrary(loadedGlobal);
                setSelectedGlobalDocId(loadedGlobal.documents[0]?.id ?? null);
            } else {
                setGlobalLibrary((prev)=>prev.updatedAt === "قفل‌شده" ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"] : prev);
            }
        }).catch(()=>{
            if (!cancelled) setCloudSyncedKey(targetSyncKey);
        });
        return ()=>{
            cancelled = true;
        };
    }, [
        authReady,
        uid,
        vaultIsLoadingKeyring,
        vaultStatus,
        vaultKeyVersion,
        getVaultEncryptionContext,
        cloudSyncedKey
    ]);
    // Debounced Firestore persistence for authenticated users (encrypted when vault is unlocked)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authReady || !uid || !hydrated || vaultStatus === "locked") return;
        if (activeWorkspace.id === LOCKED_PLACEHOLDER_WORKSPACE.id) return;
        const expectedKey = `${uid}:${vaultStatus}:${vaultKeyVersion}`;
        if (cloudSyncedKey !== expectedKey) return;
        const timer = window.setTimeout(()=>{
            const runSync = async ()=>{
                if (vaultStatus === "unlocked") {
                    await ensureWorkspaceDek(activeWorkspace.id);
                }
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["syncWorkspaceToFirestore"])(activeWorkspace, ragConfig, getVaultEncryptionContext());
            };
            void runSync().catch(()=>{
            // Structured error already logged via handleFirestoreError
            });
        }, 1500);
        return ()=>window.clearTimeout(timer);
    }, [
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
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!authReady || !uid || !hydrated || vaultStatus === "locked") return;
        if (globalLibrary.updatedAt === "قفل‌شده") return;
        const expectedKey = `${uid}:${vaultStatus}:${vaultKeyVersion}`;
        if (cloudSyncedKey !== expectedKey) return;
        const timer = window.setTimeout(()=>{
            const runGlobalSync = async ()=>{
                if (vaultStatus === "unlocked") {
                    await ensureGlobalLibraryDek();
                }
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$global$2d$library$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["syncGlobalLibraryToFirestore"])(globalLibrary, getVaultEncryptionContext());
            };
            void runGlobalSync().catch(()=>{
            // Structured error already logged via handleFirestoreError
            });
        }, 1600);
        return ()=>window.clearTimeout(timer);
    }, [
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
    const activeWorkspaceIdRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(activeWorkspace.id);
    activeWorkspaceIdRef.current = activeWorkspace.id;
    const updateActiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((updater)=>{
        const targetId = activeWorkspaceIdRef.current;
        setWorkspaces((prev)=>prev.map((ws)=>ws.id === targetId ? updater(ws) : ws));
    }, []);
    const effectiveThreadId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (activeWorkspace.threads.some((t)=>t.id === activeThreadId)) {
            return activeThreadId;
        }
        return activeWorkspace.threads[0]?.id ?? "";
    }, [
        activeWorkspace.threads,
        activeThreadId
    ]);
    const activeThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>activeWorkspace.threads.find((t)=>t.id === effectiveThreadId) ?? activeWorkspace.threads[0], [
        activeWorkspace.threads,
        effectiveThreadId
    ]);
    const effectiveCorpus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveKnowledgeCorpus"])({
            workspace: activeWorkspace,
            globalLibrary,
            thread: activeThread
        }), [
        activeWorkspace,
        globalLibrary,
        activeThread
    ]);
    const resolvedScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const excludedStagingCount = Math.max(0, globalLibrary.documents.filter((d)=>!d.deletedAt).length - effectiveCorpus.allGlobalShareableDocs.length);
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
    }, [
        effectiveCorpus,
        globalLibrary.documents
    ]);
    const globalActions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$global$2d$library$2f$use$2d$global$2d$library$2d$actions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useGlobalLibraryActions"])({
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
    const toggleTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        setDarkMode((prev)=>{
            const next = !prev;
            document.documentElement.classList.toggle("dark", next);
            try {
                window.localStorage.setItem("lenz-theme", next ? "dark" : "light");
            } catch  {
            // Ignore
            }
            return next;
        });
    }, []);
    // Workspace management
    const selectWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((wsId)=>{
        const target = workspaces.find((w)=>w.id === wsId);
        if (!target) return;
        setActiveWorkspaceId(target.id);
        setActiveThreadId(target.threads[0]?.id ?? "");
        setSelectedVaultDocId(target.documents[0]?.id ?? null);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`فضای کاری به «${target.name}» تغییر یافت.`);
    }, [
        workspaces
    ]);
    const createWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((name, description)=>{
        const cleaned = name.trim();
        if (!cleaned) return;
        const freshThreadId = `thread-${Date.now()}`;
        const created = {
            id: `ws-${Date.now()}`,
            name: cleaned,
            description: description.trim() || "فضای کاری پژوهشی مستقل",
            updatedAt: "هم‌اکنون",
            folders: [
                {
                    id: `folder-${Date.now()}`,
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
        setWorkspaces((prev)=>[
                created,
                ...prev
            ]);
        setActiveWorkspaceId(created.id);
        setActiveThreadId(freshThreadId);
        setSelectedVaultDocId(null);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`فضای کاری «${cleaned}» ایجاد شد.`);
    }, []);
    const renameActiveWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((name, description)=>{
        const cleaned = name.trim();
        if (!cleaned) return;
        updateActiveWorkspace((ws)=>({
                ...ws,
                name: cleaned,
                description: description.trim() || ws.description
            }));
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("نام فضای کاری به‌روزرسانی شد.");
    }, [
        updateActiveWorkspace
    ]);
    const deleteWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((wsId)=>{
        if (workspaces.length <= 1) return;
        const target = workspaces.find((w)=>w.id === wsId);
        const executeDelete = ()=>{
            setWorkspaces((prev)=>{
                if (prev.length <= 1) return prev;
                const remaining = prev.filter((w)=>w.id !== wsId);
                if (activeWorkspaceId === wsId && remaining[0]) {
                    setActiveWorkspaceId(remaining[0].id);
                    setActiveThreadId(remaining[0].threads[0]?.id ?? "");
                    setSelectedVaultDocId(remaining[0].documents[0]?.id ?? null);
                }
                return remaining;
            });
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteWorkspaceFromFirestore"])(wsId).catch(()=>{
            // Logged via handleFirestoreError
            });
            void logSecurityEvent("workspace_deleted", "warning", `فضای کاری «${target?.name ?? wsId}» به‌صورت دائمی حذف شد.`);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("فضای کاری انتخاب‌شده حذف شد.");
        };
        if (uid || vaultStatus === "unlocked") {
            void requestStepUp(`حذف دائمی فضای کاری «${target?.name ?? wsId}»`).then((approved)=>{
                if (approved) executeDelete();
            });
        } else {
            executeDelete();
        }
    }, [
        workspaces,
        activeWorkspaceId,
        uid,
        vaultStatus,
        logSecurityEvent,
        requestStepUp
    ]);
    const rotateActiveWorkspaceEncryptionKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if (vaultStatus !== "unlocked") {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("برای چرخش کلید فضای کاری، ابتدا گاوصندوق را فعال و باز کنید.");
            return false;
        }
        try {
            const rotated = await rotateActiveWorkspaceDek(activeWorkspace.id);
            if (!rotated) return false;
            if (uid) {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["syncWorkspaceToFirestore"])(activeWorkspace, ragConfig, getVaultEncryptionContext());
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`کلید رمزنگاری فضای کاری «${activeWorkspace.name}» به نسخه ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(rotated.newDekVersion)} چرخش یافت و تمام اسناد با کلید تازه همگام شدند.`);
            return true;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "چرخش کلید فضای کاری تکمیل نشد.");
            return false;
        }
    }, [
        vaultStatus,
        rotateActiveWorkspaceDek,
        getVaultEncryptionContext,
        activeWorkspace,
        uid,
        ragConfig
    ]);
    const wipeEncryptedLocalCache = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch  {
        // Ignore storage errors
        }
        await logSecurityEvent("local_cache_wiped", "warning", "حافظه نهان محلی مرورگر به‌صورت دستی پاک‌سازی شد.");
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("حافظه نهان محلی مرورگر با موفقیت پاک‌سازی شد.");
    }, [
        logSecurityEvent
    ]);
    // Scope handlers
    const toggleDocumentScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleDocumentInScope"])(ws.scope, docId, ws.documents, ws.folders)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const toggleFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleFolderInScope"])(ws.scope, folderId, ws.documents, ws.folders)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const toggleAllScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        updateActiveWorkspace((ws)=>{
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
        });
    }, [
        updateActiveWorkspace
    ]);
    const focusScopeOnDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        updateActiveWorkspace((ws)=>({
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
            }));
    }, [
        updateActiveWorkspace
    ]);
    // Workspace & Thread Global Library Access Policies
    const toggleWorkspaceGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((enabled)=>{
        const wsName = activeWorkspace.name;
        updateActiveWorkspace((ws)=>{
            const current = ws.globalLibraryPolicy ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
            return {
                ...ws,
                globalLibraryPolicy: {
                    ...current,
                    enabled,
                    updatedAt: new Date().toISOString()
                }
            };
        });
        void logSecurityEvent("workspace_global_toggle", "info", enabled ? `استفاده از مخزن سراسری در فضای کاری «${wsName}» فعال شد.` : `استفاده از مخزن سراسری در فضای کاری «${wsName}» غیرفعال شد.`);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(enabled ? `مخزن سراسری برای فضای کاری «${wsName}» فعال شد.` : `مخزن سراسری برای فضای کاری «${wsName}» غیرفعال شد؛ چت‌ها و ابزارها فقط از اسناد این فضا استفاده می‌کنند.`);
    }, [
        activeWorkspace.name,
        logSecurityEvent,
        updateActiveWorkspace
    ]);
    const toggleWorkspaceGlobalScopeAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        updateActiveWorkspace((ws)=>{
            const current = ws.globalLibraryPolicy ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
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
        });
    }, [
        updateActiveWorkspace
    ]);
    const toggleWorkspaceGlobalFolderScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((folderId)=>{
        updateActiveWorkspace((ws)=>{
            const current = ws.globalLibraryPolicy ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
            return {
                ...ws,
                globalLibraryPolicy: {
                    ...current,
                    scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleFolderInScope"])(current.scope, folderId, globalLibrary.documents, globalLibrary.folders),
                    updatedAt: new Date().toISOString()
                }
            };
        });
    }, [
        globalLibrary.documents,
        globalLibrary.folders,
        updateActiveWorkspace
    ]);
    const toggleWorkspaceGlobalDocScope = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        updateActiveWorkspace((ws)=>{
            const current = ws.globalLibraryPolicy ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$corpus$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createDefaultWorkspaceGlobalPolicy"])();
            return {
                ...ws,
                globalLibraryPolicy: {
                    ...current,
                    scope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toggleDocumentInScope"])(current.scope, docId, globalLibrary.documents, globalLibrary.folders),
                    updatedAt: new Date().toISOString()
                }
            };
        });
    }, [
        globalLibrary.documents,
        globalLibrary.folders,
        updateActiveWorkspace
    ]);
    const toggleThreadGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((threadId, includeGlobal)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>t.id === threadId ? {
                        ...t,
                        includeGlobalLibrary: includeGlobal
                    } : t)
            }));
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(includeGlobal ? "اسناد مخزن سراسری در این گفت‌وگو فعال شد." : "اسناد مخزن سراسری فقط در این گفت‌وگو غیرفعال شد.");
    }, [
        updateActiveWorkspace
    ]);
    // Thread handlers
    const createThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        const newThread = {
            id: `thread-${Date.now()}`,
            title: "پژوهش تازه در اسناد محرمانه",
            updatedAt: "هم‌اکنون",
            mode: "grounded",
            messages: []
        };
        updateActiveWorkspace((ws)=>({
                ...ws,
                threads: [
                    newThread,
                    ...ws.threads
                ]
            }));
        setActiveThreadId(newThread.id);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("گفت‌وگوی پژوهشی تازه ایجاد شد.");
        return newThread.id;
    }, [
        updateActiveWorkspace
    ]);
    const renameThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((threadId, newTitle)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>t.id === threadId ? {
                        ...t,
                        title: newTitle
                    } : t)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const deleteThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((threadId)=>{
        updateActiveWorkspace((ws)=>{
            if (ws.threads.length <= 1) return ws;
            const nextThreads = ws.threads.filter((t)=>t.id !== threadId);
            if (effectiveThreadId === threadId) {
                setActiveThreadId(nextThreads[0].id);
            }
            return {
                ...ws,
                threads: nextThreads
            };
        });
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("گفت‌وگو حذف شد.");
    }, [
        updateActiveWorkspace,
        effectiveThreadId
    ]);
    // Research API-backed send message with real AbortController cancellation
    const sendMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (query, options)=>{
        researchAbortRef.current?.abort();
        const controller = new AbortController();
        researchAbortRef.current = controller;
        const nowTime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(new Date().toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit"
        }));
        const targetThreadId = effectiveThreadId;
        const priorMessages = activeWorkspace.threads.find((t)=>t.id === targetThreadId)?.messages.slice(-4).map((m)=>({
                role: m.role,
                content: m.content.slice(0, 480)
            })) ?? [];
        const userMessage = {
            id: `u-${Date.now()}`,
            role: "user",
            content: query,
            createdAt: nowTime,
            attachedImageName: options.attachedImageName,
            mentionedDocIds: options.mentionedDocIds,
            mentionedDocTitles: options.mentionedDocTitles,
            mentionedFolderIds: options.mentionedFolderIds,
            mentionedFolderPaths: options.mentionedFolderPaths
        };
        updateActiveWorkspace((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>{
                    if (t.id !== targetThreadId) return t;
                    const shouldRename = t.messages.length === 0;
                    return {
                        ...t,
                        title: shouldRename ? query.slice(0, 56) : t.title,
                        updatedAt: `امروز · ${nowTime}`,
                        mode: options.mode,
                        messages: [
                            ...t.messages,
                            userMessage
                        ]
                    };
                })
            }));
        setIsSending(true);
        try {
            const useRemoteModel = !airGapped && selectedModelsBySlot.text_gen === "gemini-4-hydrogen";
            const payload = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postResearchQuery"])({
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
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    threads: ws.threads.map((t)=>t.id === targetThreadId ? {
                            ...t,
                            messages: [
                                ...t.messages,
                                {
                                    id: `a-${Date.now()}`,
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
                        } : t)
                }));
        } catch (err) {
            if (err?.name === "AbortError") {
                return;
            }
            const message = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "ارتباط با سرویس پژوهش برقرار نشد؛ لطفاً دوباره تلاش کنید.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(message);
        } finally{
            if (researchAbortRef.current === controller) {
                researchAbortRef.current = null;
            }
            setIsSending(false);
        }
    }, [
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
    const stopGenerating = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        researchAbortRef.current?.abort();
        researchAbortRef.current = null;
        setIsSending(false);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("تولید پاسخ متوقف شد.");
    }, []);
    const retryLastMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const thread = activeWorkspace.threads.find((t)=>t.id === effectiveThreadId);
        if (!thread) return;
        const lastUser = [
            ...thread.messages
        ].reverse().find((m)=>m.role === "user");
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
    }, [
        activeWorkspace.threads,
        effectiveThreadId,
        sendMessage
    ]);
    const decideAgentStep = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((messageId, stepId, decision)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                threads: ws.threads.map((t)=>t.id === effectiveThreadId ? {
                        ...t,
                        messages: t.messages.map((m)=>m.id === messageId && m.agentSteps ? {
                                ...m,
                                agentSteps: m.agentSteps.map((s)=>s.id === stepId ? {
                                        ...s,
                                        status: decision
                                    } : s)
                            } : m)
                    } : t)
            }));
    }, [
        updateActiveWorkspace,
        effectiveThreadId
    ]);
    // Vault handlers (Zero-Normalization Structure-Aware Chunking + Async Contextual Enrichment)
    const addNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((title, content, folderId)=>{
        const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
        const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canUploadToFolder"])(targetFolderId, activeWorkspace.folders);
        if (!policy.allowed) {
            const reason = policy.reason ?? "بارگذاری یا ثبت سند در این پوشه غیرفعال است.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(reason);
            return {
                ok: false,
                error: reason
            };
        }
        const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, activeWorkspace.folders) || undefined;
        const docId = `doc-note-${Date.now()}`;
        const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(content, {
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
            chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
            chunks: structuredChunks.length > 0 ? structuredChunks : [
                {
                    id: `ch-note-${Date.now()}`,
                    position: 0,
                    section: "متن کامل یادداشت",
                    pageLabel: "یادداشت داخلی",
                    text: content
                }
            ]
        };
        updateActiveWorkspace((ws)=>({
                ...ws,
                documents: [
                    newDoc,
                    ...ws.documents
                ]
            }));
        setSelectedVaultDocId(newDoc.id);
        // Run background server ingest (LLM Contextual Enrichment + Active Index Embedding)
        void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postIngestDocument"])({
            title,
            format: "note",
            rawText: content,
            folderId: targetFolderId,
            folders: activeWorkspace.folders,
            ragConfig,
            airGapped
        }).then((res)=>{
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    documents: ws.documents.map((d)=>d.id === docId ? {
                            ...res.document,
                            id: docId,
                            folderPath: res.document.folderPath ?? ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(d.folderId, ws.folders) || undefined)
                        } : d)
                }));
        }).catch(()=>{
        // Local structured chunks are already indexed & ready
        });
        return {
            ok: true
        };
    }, [
        activeWorkspace.folders,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    const editNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, title, content)=>{
        const editStamp = `هم‌اکنون · ویرایش‌شده`;
        const existing = activeWorkspace.documents.find((d)=>d.id === docId);
        const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(content, {
            documentId: docId,
            documentTitle: title
        });
        updateActiveWorkspace((ws)=>({
                ...ws,
                documents: ws.documents.map((d)=>d.id === docId ? {
                        ...d,
                        title,
                        updatedAt: editStamp,
                        sizeBytes: new Blob([
                            content
                        ]).size,
                        summary: content.slice(0, 140),
                        chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                        chunks: structuredChunks.length > 0 ? structuredChunks : [
                            {
                                id: `ch-note-ed-${Date.now()}`,
                                position: 0,
                                section: "متن کامل یادداشت",
                                pageLabel: "یادداشت داخلی",
                                text: content
                            }
                        ]
                    } : d)
            }));
        // Refresh LLM contextual enrichment and active index embeddings for the edited note
        void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postIngestDocument"])({
            title,
            format: "note",
            rawText: content,
            folderId: existing?.folderId ?? null,
            folders: activeWorkspace.folders,
            ragConfig,
            airGapped
        }).then((res)=>{
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    documents: ws.documents.map((d)=>d.id === docId && d.title === title ? {
                            ...res.document,
                            id: docId,
                            folderId: d.folderId,
                            folderPath: d.folderPath,
                            updatedAt: editStamp
                        } : d)
                }));
        }).catch(()=>{
        // Local structured chunks are already applied
        });
    }, [
        activeWorkspace.documents,
        activeWorkspace.folders,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    const renameDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, newTitle)=>{
        const cleaned = newTitle.trim();
        if (!cleaned) return;
        updateActiveWorkspace((ws)=>({
                ...ws,
                documents: ws.documents.map((d)=>d.id === docId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["renameDocumentMetadata"])(d, cleaned) : d)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const moveDocumentToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId, folderId)=>{
        const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
        const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canUploadToFolder"])(targetFolderId, activeWorkspace.folders);
        if (!policy.allowed) {
            const reason = policy.reason ?? "انتقال سند به این پوشه مجاز نیست زیرا بارگذاری در آن غیرفعال است.";
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(reason);
            return {
                ok: false,
                error: reason
            };
        }
        updateActiveWorkspace((ws)=>({
                ...ws,
                documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents.map((d)=>d.id === docId ? {
                        ...d,
                        folderId: targetFolderId
                    } : d), ws.folders)
            }));
        return {
            ok: true
        };
    }, [
        activeWorkspace.folders,
        updateActiveWorkspace
    ]);
    const retryOrCompleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                documents: ws.documents.map((d)=>d.id === docId ? {
                        ...d,
                        status: "ready",
                        progressPercent: 100,
                        updatedAt: "هم‌اکنون · تکمیل‌شده"
                    } : d)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const importWebLinkViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (url, customTitle, folderId = null)=>{
        const targetFolderId = folderId && folderId !== "__root__" ? folderId : null;
        const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canUploadToFolder"])(targetFolderId, activeWorkspace.folders);
        if (!policy.allowed) {
            const reason = policy.reason ?? "بارگذاری منبع وب در این پوشه غیرفعال است.";
            return {
                ok: false,
                error: reason
            };
        }
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postImportWebLink"])({
                url,
                title: customTitle,
                airGapped,
                folderId: targetFolderId,
                folders: activeWorkspace.folders
            });
            const folderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, activeWorkspace.folders) || undefined;
            const docId = `doc-web-${Date.now()}`;
            const rawBody = `${res.title}\nنشانی منبع: ${res.url}\n\n${res.summary}`;
            const structuredChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(rawBody, {
                documentId: docId,
                documentTitle: folderPath ? `${folderPath} / ${res.title}` : res.title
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
                chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                chunks: structuredChunks.length > 0 ? structuredChunks : [
                    {
                        id: `ch-web-${Date.now()}`,
                        position: 0,
                        section: res.isYouTube ? "رونوشت استخراج‌شده ویدیو" : "بخش اصلی منبع وب",
                        pageLabel: "منبع وب",
                        text: rawBody
                    }
                ]
            };
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    documents: [
                        newDoc,
                        ...ws.documents
                    ]
                }));
            setSelectedVaultDocId(newDoc.id);
            // Background contextual enrichment + active-index vector embedding for the imported web page
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postIngestDocument"])({
                title: res.title,
                format: "web",
                rawText: rawBody,
                folderId: targetFolderId,
                folders: activeWorkspace.folders,
                ragConfig,
                airGapped
            }).then((ingestRes)=>{
                updateActiveWorkspace((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === docId ? {
                                ...ingestRes.document,
                                id: docId,
                                sourceUrl: res.url,
                                folderId: d.folderId,
                                folderPath: d.folderPath
                            } : d)
                    }));
            }).catch(()=>{
            // Structured local chunks remain ready immediately
            });
            return {
                ok: true
            };
        } catch (err) {
            const msg = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "خطا در افزودن نشانی وب.";
            return {
                ok: false,
                error: msg
            };
        }
    }, [
        airGapped,
        activeWorkspace.folders,
        ragConfig,
        updateActiveWorkspace
    ]);
    const searchSearxViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (query)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postSearchSearx"])({
            query,
            searxUrl,
            airGapped
        });
    }, [
        searxUrl,
        airGapped
    ]);
    const addFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        const parentId = input.parentId && input.parentId !== "__root__" ? input.parentId : null;
        const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateAndCreateFolder"])(activeWorkspace.folders, {
            name: input.name,
            parentId,
            description: input.description,
            allowUploads: input.allowUploads ?? true
        });
        if (!localCheck.ok) {
            return {
                ok: false,
                error: localCheck.error
            };
        }
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                action: "create",
                folders: activeWorkspace.folders,
                name: input.name,
                parentId,
                description: input.description ?? "",
                allowUploads: input.allowUploads ?? true
            });
            const nextFolders = res.folders ?? localCheck.data.folders;
            const created = res.folder ?? localCheck.data.folder;
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    folders: nextFolders,
                    documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, nextFolders)
                }));
            return {
                ok: true,
                folder: created
            };
        } catch (err) {
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                return {
                    ok: false,
                    error: err.message
                };
            }
            // Fallback cleanly to locally validated state when offline
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    folders: localCheck.data.folders,
                    documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, localCheck.data.folders)
                }));
            return {
                ok: true,
                folder: localCheck.data.folder
            };
        }
    }, [
        activeWorkspace.folders,
        updateActiveWorkspace
    ]);
    const updateFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (input)=>{
        const normalizedParent = input.parentId === undefined ? undefined : input.parentId && input.parentId !== "__root__" ? input.parentId : null;
        const localCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateAndUpdateFolder"])(activeWorkspace.folders, {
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
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                action: "update",
                folders: activeWorkspace.folders,
                folderId: input.folderId,
                name: input.name,
                description: input.description,
                parentId: normalizedParent,
                allowUploads: input.allowUploads
            });
            const nextFolders = res.folders ?? localCheck.data.folders;
            const updated = res.folder ?? localCheck.data.folder;
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    folders: nextFolders,
                    documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, nextFolders)
                }));
            return {
                ok: true,
                folder: updated
            };
        } catch (err) {
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                return {
                    ok: false,
                    error: err.message
                };
            }
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    folders: localCheck.data.folders,
                    documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, localCheck.data.folders)
                }));
            return {
                ok: true,
                folder: localCheck.data.folder
            };
        }
    }, [
        activeWorkspace.folders,
        updateActiveWorkspace
    ]);
    const toggleFolderUploadPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (folderId)=>{
        const target = activeWorkspace.folders.find((f)=>f.id === folderId);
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
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(nextAllow ? `بارگذاری فایل در پوشه «${target.name}» فعال شد.` : `بارگذاری فایل در پوشه «${target.name}» قفل شد (ایجاد زیرپوشه همچنان مجاز است).`);
        } else if (res.error) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(res.error);
        }
        return res;
    }, [
        activeWorkspace.folders,
        updateFolder
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (folderId, mode)=>{
        const localRes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteFolderWithMode"])(activeWorkspace.folders, activeWorkspace.documents, activeWorkspace.scope, folderId, mode);
        if (!localRes.ok) {
            return {
                ok: false,
                error: localRes.error
            };
        }
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postDirectoryAction"])({
                action: "delete",
                folders: activeWorkspace.folders,
                documents: activeWorkspace.documents,
                scope: activeWorkspace.scope,
                folderId,
                deleteMode: mode
            });
        } catch (err) {
            if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status >= 400 && err.status < 500) {
                return {
                    ok: false,
                    error: err.message
                };
            }
        }
        const { folders: nextFolders, documents: nextDocuments, scope: nextScope, removedFolderIds, removedDocumentIds } = localRes.data;
        updateActiveWorkspace((ws)=>({
                ...ws,
                folders: nextFolders,
                documents: nextDocuments,
                scope: nextScope
            }));
        if (selectedVaultDocId && removedDocumentIds.includes(selectedVaultDocId)) {
            setSelectedVaultDocId(nextDocuments[0]?.id ?? null);
        }
        if (user && removedDocumentIds.length > 0) {
            removedDocumentIds.forEach((docId)=>{
                void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteDocumentFromFirestore"])(activeWorkspace.id, docId).catch(()=>{
                // Non-fatal cleanup
                });
            });
        }
        return {
            ok: true,
            removedFolderIds,
            removedDocumentIds
        };
    }, [
        activeWorkspace.documents,
        activeWorkspace.folders,
        activeWorkspace.id,
        activeWorkspace.scope,
        selectedVaultDocId,
        updateActiveWorkspace,
        user
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((files, targetFolderId = null)=>{
        const fileArray = Array.from(files);
        if (fileArray.length === 0) return;
        const normalizedTarget = targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
        // Detect OS directory import (webkitRelativePath with nested segments)
        const relativePaths = fileArray.map((f)=>f.webkitRelativePath ?? "");
        const hasRelativeHierarchy = relativePaths.some((p)=>p.includes("/") && p.split("/").filter(Boolean).length > 1);
        let workingFolders = activeWorkspace.folders;
        let folderIdPerFile = fileArray.map(()=>normalizedTarget);
        if (hasRelativeHierarchy) {
            const planned = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["planRelativePathFolders"])(activeWorkspace.folders, normalizedTarget, relativePaths);
            workingFolders = planned.folders;
            folderIdPerFile = relativePaths.map((rel)=>planned.pathToFolderId.get(rel) ?? normalizedTarget);
            if (planned.createdFolders.length > 0) {
                updateActiveWorkspace((ws)=>({
                        ...ws,
                        folders: workingFolders,
                        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, workingFolders)
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(planned.createdFolders.length)} زیرپوشه مطابق ساختار پوشه محلی ساخته شد.`);
            }
            if (planned.warnings.length > 0) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].warning(planned.warnings[0]);
            }
        } else {
            // Direct file upload into normalizedTarget: check upload policy before inserting placeholders
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canUploadToFolder"])(normalizedTarget, workingFolders);
            if (!policy.allowed) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(policy.reason ?? "بارگذاری فایل در این پوشه غیرفعال است؛ زیرپوشه‌ای مجاز انتخاب کنید.");
                return;
            }
        }
        let blockedCount = 0;
        fileArray.forEach((file, index)=>{
            const destFolderId = folderIdPerFile[index] ?? null;
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canUploadToFolder"])(destFolderId, workingFolders);
            if (!policy.allowed) {
                blockedCount += 1;
                return;
            }
            const format = guessFormat(file.name);
            const placeholderId = `doc-up-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;
            const destFolderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(destFolderId, workingFolders) || undefined;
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
                chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PERSIAN_CHUNKING_POLICY_VERSION"],
                summary: `در حال پارس واقعی قالب ${format.toUpperCase()} و استخراج جداول و فکت‌های عددی…`,
                chunks: []
            };
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    documents: [
                        pendingDoc,
                        ...ws.documents
                    ]
                }));
            setSelectedVaultDocId(placeholderId);
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postUploadBinaryFile"])({
                file,
                folderId: destFolderId,
                folders: workingFolders,
                ragConfig,
                airGapped
            }).then((res)=>{
                updateActiveWorkspace((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === placeholderId ? {
                                ...res.document,
                                id: placeholderId,
                                folderId: destFolderId,
                                folderPath: res.document.folderPath ?? ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(destFolderId, ws.folders) || undefined)
                            } : d)
                    }));
                const extraBits = [
                    res.tableCount ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.tableCount)} جدول` : "",
                    res.factCount ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.factCount)} فکت عددی` : "",
                    res.pageCount ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.pageCount)} صفحه` : ""
                ].filter(Boolean).join(" · ");
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`سند «${file.name}» با موفقیت پارس و نمایه شد${extraBits ? ` (${extraBits})` : ""}.`);
            }).catch((err)=>{
                const msg = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : `خطا در پارس فایل «${file.name}».`;
                if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] && err.status === 403) {
                    // Remove rejected placeholder if server blocked upload policy
                    updateActiveWorkspace((ws)=>({
                            ...ws,
                            documents: ws.documents.filter((d)=>d.id !== placeholderId)
                        }));
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
                    return;
                }
                updateActiveWorkspace((ws)=>({
                        ...ws,
                        documents: ws.documents.map((d)=>d.id === placeholderId ? {
                                ...d,
                                status: "failed",
                                errorReason: msg,
                                updatedAt: "خطا در پردازش"
                            } : d)
                    }));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(msg);
            });
        });
        if (blockedCount > 0) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(`${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(blockedCount)} فایل به دلیل قفل بودن بارگذاری در پوشه مقصد رد شد.`);
        }
    }, [
        activeWorkspace.folders,
        airGapped,
        ragConfig,
        updateActiveWorkspace
    ]);
    // API-backed PDF / Office Transform
    const runTransform = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (operation, docIds, customTitle)=>{
        const sourceDocs = activeWorkspace.documents.filter((d)=>docIds.includes(d.id));
        const targetDocs = sourceDocs.length > 0 ? sourceDocs : activeWorkspace.documents.slice(0, 2);
        if (targetDocs.length === 0) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("سندی برای اجرای تبدیل در این فضای کاری موجود نیست.");
            return false;
        }
        const normalizeTransformedDoc = (doc, wsFolders)=>{
            const safeFolderId = doc.folderId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canUploadToFolder"])(doc.folderId, wsFolders).allowed ? doc.folderId : null;
            const [refreshed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
                {
                    ...doc,
                    folderId: safeFolderId,
                    origin: "workspace"
                }
            ], wsFolders);
            return refreshed;
        };
        setIsTransformingDoc(true);
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postTransformDocuments"])({
                operation,
                customTitle,
                documents: targetDocs
            });
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    documents: [
                        normalizeTransformedDoc(res.document, ws.folders),
                        ...ws.documents
                    ]
                }));
            setSelectedVaultDocId(res.document.id);
            return true;
        } catch  {
            const fallback = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createTransformedDocument"])(operation, targetDocs, customTitle);
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    documents: [
                        normalizeTransformedDoc(fallback, ws.folders),
                        ...ws.documents
                    ]
                }));
            setSelectedVaultDocId(fallback.id);
            return true;
        } finally{
            setIsTransformingDoc(false);
        }
    }, [
        activeWorkspace.documents,
        updateActiveWorkspace
    ]);
    const deleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        const target = activeWorkspace.documents.find((d)=>d.id === docId);
        const wsId = activeWorkspace.id;
        updateActiveWorkspace((ws)=>({
                ...ws,
                documents: ws.documents.filter((d)=>d.id !== docId)
            }));
        if (selectedVaultDocId === docId) {
            setSelectedVaultDocId(null);
        }
        if (uid) {
            void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deleteDocumentFromFirestore"])(wsId, docId).catch(()=>{
            // Structured error logged in repository
            });
        }
        if (target) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info(`سند «${target.title}» از کتابخانه حذف شد.`);
        }
    }, [
        activeWorkspace.documents,
        activeWorkspace.id,
        selectedVaultDocId,
        uid,
        updateActiveWorkspace
    ]);
    // API-backed Studio Artifact generation
    const generateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (kind, title)=>{
        setIsGeneratingArtifact(true);
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postGenerateArtifact"])({
                kind,
                title,
                documents: resolvedScope.readyDocs
            });
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    artifacts: [
                        res.artifact,
                        ...ws.artifacts
                    ]
                }));
            return res.artifact;
        } catch  {
            const created = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["synthesizeArtifactFromDocs"])(kind, title, resolvedScope.readyDocs);
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    artifacts: [
                        created,
                        ...ws.artifacts
                    ]
                }));
            return created;
        } finally{
            setIsGeneratingArtifact(false);
        }
    }, [
        resolvedScope.readyDocs,
        updateActiveWorkspace
    ]);
    const regenerateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (artifact)=>{
        return generateArtifact(artifact.kind, `${artifact.title} (نسخه تازه)`);
    }, [
        generateArtifact
    ]);
    const renameArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((artifactId, newTitle)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                artifacts: ws.artifacts.map((a)=>a.id === artifactId ? {
                        ...a,
                        title: newTitle
                    } : a)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const deleteArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((artifactId)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                artifacts: ws.artifacts.filter((a)=>a.id !== artifactId)
            }));
    }, [
        updateActiveWorkspace
    ]);
    // Jobs & Redline handlers (API-backed questionnaire)
    const decideClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((clauseId, decision)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                redlines: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["applyRedlineDecision"])(ws.redlines, clauseId, decision)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const resetRedlines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                redlines: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_REDLINE_CLAUSES"]
            }));
    }, [
        updateActiveWorkspace
    ]);
    const runQuestionnaire = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setIsRunningQuestionnaire(true);
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postRunQuestionnaire"])({
                rows: activeWorkspace.questionnaireRows,
                documents: resolvedScope.readyDocs
            });
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    questionnaireRows: res.rows
                }));
        } catch  {
            updateActiveWorkspace((ws)=>({
                    ...ws,
                    questionnaireRows: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["runSecurityQuestionnaire"])(ws.questionnaireRows, resolvedScope.readyDocs)
                }));
        } finally{
            setIsRunningQuestionnaire(false);
        }
    }, [
        activeWorkspace.questionnaireRows,
        resolvedScope.readyDocs,
        updateActiveWorkspace
    ]);
    const toggleConfirmRow = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((rowId)=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                questionnaireRows: ws.questionnaireRows.map((r)=>r.id === rowId ? {
                        ...r,
                        confirmed: !r.confirmed
                    } : r)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const confirmAllSuggestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        updateActiveWorkspace((ws)=>({
                ...ws,
                questionnaireRows: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["confirmAllQuestionnaireSuggestions"])(ws.questionnaireRows)
            }));
    }, [
        updateActiveWorkspace
    ]);
    const importJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((fileName)=>{
        setJobPacks((prev)=>[
                ...prev,
                {
                    id: `pack-${Date.now()}`,
                    name: fileName.replace(/\.zip$/i, ""),
                    kind: "word-clauses/1",
                    version: "۱.۰",
                    description: "بسته وظیفه سفارشی واردشده توسط کاربر.",
                    installedAt: "هم‌اکنون"
                }
            ]);
    }, []);
    // Settings & Connections (API-backed testConnection & system updates)
    const toggleAirGapped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((enabled)=>{
        setAirGapped(enabled);
        if (enabled) {
            setSelectedModelsBySlot((prev)=>prev.text_gen === "gemini-4-hydrogen" ? {
                    ...prev,
                    text_gen: "qwen3-8b-local"
                } : prev);
        }
    }, []);
    const selectModelForSlot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((slot, modelId)=>{
        setSelectedModelsBySlot((prev)=>({
                ...prev,
                [slot]: modelId
            }));
    }, []);
    const addConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((conn)=>{
        setConnections((prev)=>[
                ...prev,
                {
                    ...conn,
                    id: `conn-${Date.now()}`,
                    status: "untested"
                }
            ]);
    }, []);
    const testConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        const target = connections.find((c)=>c.id === id);
        if (!target) return;
        setTestingConnectionId(id);
        try {
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postTestConnection"])({
                name: target.name,
                baseUrl: target.baseUrl,
                kind: target.kind,
                airGapped
            });
            setConnections((prev)=>prev.map((c)=>c.id === id ? {
                        ...c,
                        status: result.status
                    } : c));
            if (result.status === "connected") {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(result.message);
            } else {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].warning(result.message);
            }
        } catch (err) {
            setConnections((prev)=>prev.map((c)=>c.id === id ? {
                        ...c,
                        status: "error"
                    } : c));
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "آزمایش اتصال با خطا مواجه شد.");
        } finally{
            setTestingConnectionId(null);
        }
    }, [
        connections,
        airGapped
    ]);
    const toggleConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        setConnections((prev)=>prev.map((c)=>c.id === id ? {
                    ...c,
                    enabled: !c.enabled
                } : c));
    }, []);
    const deleteConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        setConnections((prev)=>prev.filter((c)=>c.id !== id));
    }, []);
    const toggleEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        setEgressHosts((prev)=>prev.map((h)=>h.id === id ? {
                    ...h,
                    allowed: !h.allowed
                } : h));
    }, []);
    const togglePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        setPlugins((prev)=>prev.map((p)=>p.id === id ? {
                    ...p,
                    enabled: !p.enabled
                } : p));
    }, []);
    const addCustomPlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((name, url, description)=>{
        setPlugins((prev)=>[
                ...prev,
                {
                    id: `pl-${Date.now()}`,
                    name,
                    url,
                    description,
                    transport: "MCP · Streamable HTTP",
                    enabled: true,
                    verified: false
                }
            ]);
    }, []);
    const checkSystemUpdates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const status = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchSystemStatus"])();
        setSystemStatus(status);
        return status;
    }, []);
    // Persian RAG Config, URL+Dimensions Embedding Probe, Zero-Downtime Re-embed & Eval
    const updateRagConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((updater)=>{
        setRagConfig((prev)=>updater(prev));
    }, []);
    const setRagProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((profile)=>{
        setRagConfig((prev)=>({
                ...prev,
                profile,
                topK: profile === "max_precision" ? 6 : profile === "fast" ? 4 : 5
            }));
    }, []);
    const probeEmbeddingEndpointAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (draft)=>{
        setIsProbingEmbedding(true);
        try {
            return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postProbeEmbedding"])({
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
        // 1. Construct the `building` index synchronously BEFORE state update (safe under React 19 concurrent batching)
        const { newIndex } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createBuildingIndex"])(ragConfig, {
            ...draft,
            semanticWeight: 0.65
        });
        const createdIndexId = newIndex.id;
        setRagConfig((prev)=>({
                ...prev,
                embeddingIndexes: [
                    newIndex,
                    ...prev.embeddingIndexes
                ]
            }));
        const rollbackBuildingIndex = ()=>{
            setRagConfig((prev)=>({
                    ...prev,
                    embeddingIndexes: prev.embeddingIndexes.filter((idx)=>idx.id !== createdIndexId)
                }));
        };
        try {
            const allWorkspaceDocs = workspaces.flatMap((ws)=>ws.documents);
            const combinedDocs = [
                ...allWorkspaceDocs,
                ...globalLibrary.documents
            ];
            if (draft.runnerKind === "local_lexical_fallback") {
                setRagConfig((prev)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["promoteIndexAtomically"])(prev, createdIndexId, combinedDocs.reduce((acc, d)=>acc + d.chunks.length, 0)));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("ایندکس واژگانی بدون بردار فعال شد.");
                return;
            }
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postReembedWorkspace"])({
                documents: combinedDocs,
                targetIndex: newIndex,
                airGapped
            });
            if (res.ok) {
                const updatedById = new Map(res.documents.map((doc)=>[
                        doc.id,
                        doc
                    ]));
                setWorkspaces((prev)=>prev.map((ws)=>({
                            ...ws,
                            documents: ws.documents.map((d)=>updatedById.get(d.id) ?? d)
                        })));
                setGlobalLibrary((prev)=>({
                        ...prev,
                        documents: prev.documents.map((d)=>{
                            const updated = updatedById.get(d.id);
                            return updated ? {
                                ...updated,
                                origin: "global",
                                originLabel: "مخزن سراسری"
                            } : d;
                        })
                    }));
                setRagConfig((prev)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["promoteIndexAtomically"])({
                        ...prev,
                        embeddingIndexes: prev.embeddingIndexes.map((idx)=>idx.id === createdIndexId ? {
                                ...idx,
                                dimensions: res.actualDimensions
                            } : idx)
                    }, createdIndexId, res.embeddedChunkCount));
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`ایندکس جدید (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.actualDimensions)} بُعدی) با ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.embeddedChunkCount)} قطعه (تمام فضاهای کاری + مخزن سراسری) ساخته و بدون قطعی فعال شد.`);
            } else {
                rollbackBuildingIndex();
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].warning(res.error ?? "درگاه امبدینگ در دسترس نبود؛ ایندکس قبلی بدون قطعی فعال باقی ماند.");
            }
        } catch (err) {
            rollbackBuildingIndex();
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].warning(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? `${err.message} (ایندکس قبلی بدون قطعی فعال باقی ماند.)` : "بازبرداری‌سازی انجام نشد؛ ایندکس قبلی بدون قطعی فعال باقی ماند.");
        } finally{
            setIsReembedding(false);
        }
    }, [
        airGapped,
        globalLibrary.documents,
        ragConfig,
        workspaces
    ]);
    const activateExistingEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((indexId)=>{
        setRagConfig((prev)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["promoteIndexAtomically"])(prev, indexId));
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("ایندکس برداری انتخاب‌شده فعال شد.");
    }, []);
    const runPersianEvalAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        setIsRunningEval(true);
        try {
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postRunPersianEval"])({
                ragConfig,
                airGapped
            });
            setLastEvalReport(res.report);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success(`بنچمارک فارسی کامل شد · امتیاز کل: ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(res.report.overallScore)} از ۱۰۰`);
            return res.report;
        } catch (err) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error(err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiClientError"] ? err.message : "اجرای بنچمارک ارزیابی فارسی با خطا مواجه شد.");
            return null;
        } finally{
            setIsRunningEval(false);
        }
    }, [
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
        isRunningEval,
        probeEmbeddingEndpointAction,
        buildAndActivateEmbeddingIndex,
        activateExistingEmbeddingIndex,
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
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-ssr] (ecmascript)");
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
    const { user, signOutUser, authBusy } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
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
                                        lineNumber: 242,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 241,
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
                                            lineNumber: 245,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-muted-foreground leading-relaxed",
                                            children: lockReasonText
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 251,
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
                                    lineNumber: 268,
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
                                    lineNumber: 285,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                            lineNumber: 263,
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
                                            lineNumber: 306,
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
                                                    lineNumber: 315,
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
                                                        lineNumber: 353,
                                                        columnNumber: 25
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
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
                                    lineNumber: 363,
                                    columnNumber: 17
                                }, this),
                                unlockError && cooldownRemainingSec === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive",
                                    children: unlockError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 374,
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
                                                lineNumber: 389,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "در حال مشتق‌سازی کلید (PBKDF2)…"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 390,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2d$open$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Unlock$3e$__["Unlock"], {
                                                className: "h-4 w-4"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                lineNumber: 394,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                        user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "pt-3 border-t border-border flex items-center justify-between gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[11px] text-muted-foreground",
                                    children: "کلیدهای رمزنگاری تنها در حافظه موقت مرورگر بازگشایی می‌شوند."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 403,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                    type: "button",
                                    variant: "ghost",
                                    size: "sm",
                                    disabled: authBusy,
                                    onClick: ()=>{
                                        void signOutUser().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("خروج و پاک‌سازی حافظه مرورگر انجام شد.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                    },
                                    className: "text-xs text-muted-foreground hover:text-destructive shrink-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                            className: "h-3.5 w-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 420,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                            lineNumber: 439,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogDescription"], {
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
                                            lineNumber: 456,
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
                                                    lineNumber: 463,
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
                                                        lineNumber: 486,
                                                        columnNumber: 23
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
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
                                                            lineNumber: 497,
                                                            columnNumber: 23
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 495,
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
                                                                    lineNumber: 510,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 508,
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
                                                            lineNumber: 514,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 507,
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "setup-passphrase-confirm",
                                            className: "text-xs font-medium text-foreground",
                                            children: "تکرار عبارت عبور"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 529,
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
                                            lineNumber: 535,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 528,
                                    columnNumber: 15
                                }, this),
                                setupError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: setupError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 549,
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
                                            lineNumber: 555,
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
                                                        lineNumber: 573,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال ساخت کلیدها…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 574,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__["KeyRound"], {
                                                        className: "h-4 w-4"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 578,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                            lineNumber: 588,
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
                                                            lineNumber: 597,
                                                            columnNumber: 23
                                                        }, this),
                                                        idx < arr.length - 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("wbr", {}, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 601,
                                                            columnNumber: 48
                                                        }, this)
                                                    ]
                                                }, `${group}-${idx}`, true, {
                                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                    lineNumber: 596,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 591,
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
                                                            lineNumber: 621,
                                                            columnNumber: 23
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                            className: "h-3.5 w-3.5"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                            lineNumber: 623,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                                            lineNumber: 640,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                            lineNumber: 647,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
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
                                            lineNumber: 688,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                    children: [
                                        "برای اجرای «",
                                        vault.stepUpPrompt?.actionLabel ?? "عملیات حساس",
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
                        vault.stepUpPrompt?.mode === "google" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-xs text-muted-foreground leading-relaxed",
                                    children: "بیش از ۵ دقیقه از آخرین ورود گوگل شما گذشته است. با تأیید مجدد حساب گوگل، نشست امنیتی شما به‌روزرسانی می‌شود."
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 699,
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
                                            type: "button",
                                            disabled: stepUpBusy,
                                            onClick: ()=>void handleStepUpGoogle(),
                                            children: stepUpBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        className: "h-4 w-4 animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 727,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال تأیید با گوگل…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 728,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleStepUpPassphrase,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "stepup-passphrase",
                                            className: "text-xs font-medium text-foreground",
                                            children: "عبارت عبور فعلی گاوصندوق"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                            lineNumber: 739,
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
                                            lineNumber: 745,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 738,
                                    columnNumber: 15
                                }, this),
                                stepUpError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "alert",
                                    className: "text-xs text-destructive",
                                    children: stepUpError
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                    lineNumber: 757,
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
                                            lineNumber: 762,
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
                                                        lineNumber: 777,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "در حال بررسی…"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/vault-dialogs.tsx",
                                                        lineNumber: 778,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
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
}),
"[project]/components/workspace/lenz-shell.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LenzShell",
    ()=>LenzShell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/shared/lib/app-dynamic.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/motion/dist/es/react.mjs [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$MotionConfig$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/compass.js [app-ssr] (ecmascript) <export default as Compass>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock.js [app-ssr] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$in$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogIn$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-in.js [app-ssr] (ecmascript) <export default as LogIn>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.js [app-ssr] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/menu.js [app-ssr] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/message-square-plus.js [app-ssr] (ecmascript) <export default as MessageSquarePlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/plus.js [app-ssr] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.js [app-ssr] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/firebase-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/dialog.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/input.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tooltip$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/tooltip.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/nav-config.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$navigation$2d$rail$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/navigation-rail.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$research$2d$desk$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/research-desk.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$use$2d$workspace$2d$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/use-workspace-store.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$vault$2d$dialogs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/vault-dialogs.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-ssr] (ecmascript)");
;
;
;
;
;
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
function ViewLoadingSkeleton() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        role: "status",
        "aria-label": "در حال بارگذاری بخش",
        className: "flex flex-col gap-4 lg:h-full animate-pulse",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-24 rounded-2xl border border-border bg-card/80"
            }, void 0, false, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 49,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid flex-1 grid-cols-1 lg:grid-cols-12 gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "lg:col-span-8 min-h-[340px] rounded-2xl border border-border bg-card/70"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 51,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "hidden lg:block lg:col-span-4 rounded-2xl border border-border bg-card/70"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 52,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 50,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/workspace/lenz-shell.tsx",
        lineNumber: 44,
        columnNumber: 5
    }, this);
}
const DocumentVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/document-vault.tsx [app-ssr] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.DocumentVault), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/document-vault.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
const ArtifactAtelier = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/artifact-atelier.tsx [app-ssr] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.ArtifactAtelier), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/artifact-atelier.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
const RedlineStudio = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/redline-studio.tsx [app-ssr] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.RedlineStudio), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/redline-studio.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
const PrivacySettings = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/privacy-settings.tsx [app-ssr] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.PrivacySettings), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/privacy-settings.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
const GlobalLibraryView = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/components/workspace/global-library/global-library-view.tsx [app-ssr] (ecmascript, next/dynamic entry, async loader)").then((mod)=>mod.GlobalLibraryView), {
    loadableGenerated: {
        modules: [
            "[project]/components/workspace/global-library/global-library-view.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    loading: ViewLoadingSkeleton
});
function LenzShell() {
    const store = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$use$2d$workspace$2d$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWorkspaceStore"])();
    const { user, authReady, authBusy, signIn, signOutUser } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$firebase$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useFirebaseAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useVault"])();
    const [activeNav, setActiveNav] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("research");
    const [mobileMenuOpen, setMobileMenuOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [wsDialogMode, setWsDialogMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [wsNameInput, setWsNameInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [wsDescInput, setWsDescInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [newNoteSignal, setNewNoteSignal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [generateArtifactSignal, setGenerateArtifactSignal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [hasMounted, setHasMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setHasMounted(true);
    }, []);
    // Lock page scroll and allow Escape dismissal while the mobile drawer is open
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!mobileMenuOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKeyDown = (e)=>{
            if (e.key === "Escape") setMobileMenuOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return ()=>{
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [
        mobileMenuOpen
    ]);
    const handleOpenCreateWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        setWsNameInput("");
        setWsDescInput("");
        setWsDialogMode("create");
    }, []);
    const handleOpenRenameWorkspace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        setWsNameInput(store.activeWorkspace.name);
        setWsDescInput(store.activeWorkspace.description);
        setWsDialogMode("rename");
    }, [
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
    const handleInspectDocumentInVault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        store.setSelectedVaultDocId(docId);
        setActiveNav("vault");
    }, [
        store
    ]);
    const handleInspectGlobalDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((docId)=>{
        store.setSelectedGlobalDocId(docId);
        setActiveNav("global-library");
    }, [
        store
    ]);
    const handleAskAboutDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((doc)=>{
        store.focusScopeOnDocument(doc.id);
        setActiveNav("research");
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("دامنه پژوهش روی این سند متمرکز شد.");
    }, [
        store
    ]);
    const handleImportMarkdownArchive = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        store.addNote("یادداشت درون‌ریزی‌شده از آرشیو Markdown", "این یادداشت به‌صورت خودکار از بسته Markdown پیشین به فضای کاری فعلی وارد و در نمایه محلی ثبت شد.", null);
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("بسته Markdown با موفقیت وارد کتابخانه شد.");
    }, [
        store
    ]);
    const currentNavMeta = __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NAV_ITEMS"].find((n)=>n.id === activeNav) ?? __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NAV_ITEMS"][0];
    const reducedMotionSetting = store.reduceMotion === "on" ? "always" : store.reduceMotion === "off" ? "never" : "user";
    const renderPrimaryHeaderAction = ()=>{
        if (activeNav === "research") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                type: "button",
                size: "sm",
                onClick: ()=>{
                    store.createThread();
                    setActiveNav("research");
                },
                className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$message$2d$square$2d$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__MessageSquarePlus$3e$__["MessageSquarePlus"], {
                        className: "h-4 w-4"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 214,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "پژوهش تازه"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 215,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 205,
                columnNumber: 9
            }, this);
        }
        if (activeNav === "vault") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                type: "button",
                size: "sm",
                className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
                onClick: ()=>setNewNoteSignal((n)=>n + 1),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                        className: "h-4 w-4"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 227,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "یادداشت جدید"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 228,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 221,
                columnNumber: 9
            }, this);
        }
        if (activeNav === "atelier") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                type: "button",
                size: "sm",
                className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
                onClick: ()=>setGenerateArtifactSignal((n)=>n + 1),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                        className: "h-4 w-4"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 240,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "تولید خروجی"
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 241,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 234,
                columnNumber: 9
            }, this);
        }
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
            type: "button",
            size: "sm",
            className: "h-9 sm:h-9 px-3 whitespace-nowrap shrink-0",
            onClick: ()=>setActiveNav("research"),
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$compass$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Compass$3e$__["Compass"], {
                    className: "h-4 w-4"
                }, void 0, false, {
                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                    lineNumber: 252,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: "میز پژوهش"
                }, void 0, false, {
                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                    lineNumber: 253,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 246,
            columnNumber: 7
        }, this);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$MotionConfig$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MotionConfig"], {
        reducedMotion: hasMounted ? reducedMotionSetting : "never",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$tooltip$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["TooltipProvider"], {
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex min-h-dvh lg:h-screen w-full lg:overflow-hidden bg-background text-foreground",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "hidden lg:block lg:w-[236px] xl:w-[264px] shrink-0 border-l border-border bg-card",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$navigation$2d$rail$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NavigationRail"], {
                            activeNav: activeNav,
                            onSelectNav: setActiveNav,
                            workspaces: store.workspaces,
                            activeWorkspace: store.activeWorkspace,
                            onSelectWorkspace: store.selectWorkspace,
                            onOpenCreateWorkspace: handleOpenCreateWorkspace,
                            onOpenRenameWorkspace: handleOpenRenameWorkspace,
                            onDeleteWorkspace: store.deleteWorkspace,
                            darkMode: store.darkMode,
                            onToggleTheme: store.toggleTheme,
                            airGapped: store.airGapped,
                            globalDocCount: store.globalLibrary.documents.length
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 264,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 263,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                        children: mobileMenuOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            role: "dialog",
                            "aria-modal": "true",
                            "aria-label": "فهرست فضاهای کاری و ناوبری",
                            className: "fixed inset-0 z-50 flex lg:hidden",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].div, {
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
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$navigation$2d$rail$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["NavigationRail"], {
                                        activeNav: activeNav,
                                        onSelectNav: setActiveNav,
                                        workspaces: store.workspaces,
                                        activeWorkspace: store.activeWorkspace,
                                        onSelectWorkspace: store.selectWorkspace,
                                        onOpenCreateWorkspace: handleOpenCreateWorkspace,
                                        onOpenRenameWorkspace: handleOpenRenameWorkspace,
                                        onDeleteWorkspace: store.deleteWorkspace,
                                        darkMode: store.darkMode,
                                        onToggleTheme: store.toggleTheme,
                                        airGapped: store.airGapped,
                                        globalDocCount: store.globalLibrary.documents.length,
                                        onCloseMobileMenu: ()=>setMobileMenuOpen(false)
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 296,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 289,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].button, {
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
                                    lineNumber: 312,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 283,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 281,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex min-w-0 flex-1 flex-col lg:overflow-hidden",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                                className: "sticky top-0 z-30 flex h-12 lg:h-14 shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-card/92 px-2.5 sm:px-6 backdrop-blur-md",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1.5 sm:gap-3 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "ghost",
                                                size: "icon",
                                                onClick: ()=>setMobileMenuOpen(true),
                                                "aria-label": "باز کردن فهرست فضاهای کاری و تنظیمات ظاهری",
                                                className: "lg:hidden h-11 w-11 shrink-0 rounded-xl",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {
                                                    className: "h-5 w-5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 339,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 331,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-col sm:flex-row sm:items-center sm:gap-2 min-w-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-sm font-semibold text-foreground leading-tight whitespace-nowrap truncate",
                                                        children: currentNavMeta.label
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 343,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        className: "hidden sm:inline text-muted-foreground/60",
                                                        children: "/"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 346,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[11px] sm:text-xs text-muted-foreground leading-tight truncate max-w-[140px] sm:max-w-[240px]",
                                                        children: activeNav === "global-library" ? "سراسری در تمام فضاهای کاری" : store.activeWorkspace.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 352,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 342,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 330,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "hidden md:flex items-center gap-2 text-xs text-muted-foreground persian-nums whitespace-nowrap shrink-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                title: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.workspaceReadyDocs.length)} سند فضای کاری + ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.globalReadyDocs.length)} سند مخزن سراسری`,
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toPersianDigits"])(store.resolvedScope.counts.ready),
                                                    " منبع فعال"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 361,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                "aria-hidden": "true",
                                                children: "·"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 366,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: store.airGapped ? "حالت کاملاً آفلاین" : "اتصال کنترل‌شده"
                                            }, void 0, false, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 367,
                                                columnNumber: 17
                                            }, this),
                                            authReady && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        "aria-hidden": "true",
                                                        children: "·"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 372,
                                                        columnNumber: 21
                                                    }, this),
                                                    user ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                        type: "button",
                                                        variant: "ghost",
                                                        size: "sm",
                                                        disabled: authBusy,
                                                        onClick: ()=>{
                                                            void signOutUser().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("از حساب کاربری خارج شدید.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("خروج از حساب ناموفق بود."));
                                                        },
                                                        className: "h-7 px-2 text-xs text-muted-foreground hover:text-foreground",
                                                        title: user.email ?? user.displayName ?? "حساب کاربری",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 387,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "max-w-[110px] truncate",
                                                                children: user.displayName || "حساب فعال"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 388,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 374,
                                                        columnNumber: 23
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                        type: "button",
                                                        variant: "outline",
                                                        size: "sm",
                                                        disabled: authBusy,
                                                        onClick: ()=>{
                                                            void signIn().then(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].success("ورود انجام شد؛ فضاهای کاری شما ذخیره و همگام می‌شوند.")).catch(()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].error("ورود با حساب گوگل تکمیل نشد."));
                                                        },
                                                        className: "h-7 px-2.5 text-xs",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$in$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__LogIn$3e$__["LogIn"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 411,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "ورود برای ذخیره ابری"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                                lineNumber: 412,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 393,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 360,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2 shrink-0",
                                        children: [
                                            vault.status === "unlocked" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                type: "button",
                                                variant: "outline",
                                                size: "sm",
                                                onClick: ()=>{
                                                    vault.lockVault("manual");
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["toast"].info("گاوصندوق رمزنگاری قفل شد.");
                                                },
                                                "aria-label": "قفل گاوصندوق",
                                                className: "h-9 px-2.5 whitespace-nowrap shrink-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 432,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "hidden sm:inline",
                                                        children: "قفل گاوصندوق"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                        lineNumber: 433,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                lineNumber: 421,
                                                columnNumber: 19
                                            }, this),
                                            renderPrimaryHeaderAction()
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                                        lineNumber: 419,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                lineNumber: 329,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                                className: "flex-1 lg:min-h-0 lg:overflow-hidden px-2.5 pt-2.5 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] sm:p-5 sm:pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-5",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$motion$2f$dist$2f$es$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["motion"].div, {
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
                                    children: [
                                        activeNav === "research" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$research$2d$desk$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ResearchDesk"], {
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
                                            lineNumber: 450,
                                            columnNumber: 19
                                        }, this),
                                        activeNav === "vault" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(DocumentVault, {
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
                                            onPromoteDocToGlobal: store.promoteWorkspaceDocToGlobal
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 504,
                                            columnNumber: 19
                                        }, this),
                                        activeNav === "atelier" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ArtifactAtelier, {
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
                                            lineNumber: 542,
                                            columnNumber: 19
                                        }, this),
                                        activeNav === "redline" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(RedlineStudio, {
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
                                            lineNumber: 565,
                                            columnNumber: 19
                                        }, this),
                                        activeNav === "global-library" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(GlobalLibraryView, {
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
                                            onToggleWorkspaceGlobalLibrary: store.toggleWorkspaceGlobalLibrary
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 588,
                                            columnNumber: 19
                                        }, this),
                                        activeNav === "privacy" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(PrivacySettings, {
                                            airGapped: store.airGapped,
                                            onToggleAirGapped: store.toggleAirGapped,
                                            models: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["INITIAL_MODELS"],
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
                                            activeWorkspaceName: store.activeWorkspace.name,
                                            onRotateActiveWorkspaceDek: store.rotateActiveWorkspaceEncryptionKey,
                                            onRotateGlobalLibraryDek: store.rotateGlobalLibraryEncryptionKey,
                                            onWipeEncryptedLocalCache: store.wipeEncryptedLocalCache
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 624,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, `${store.activeWorkspace.id}-${activeNav}`, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 442,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/workspace/lenz-shell.tsx",
                                lineNumber: 441,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 327,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        "aria-label": "ناوبری پایین صفحه",
                        className: "lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur-md pb-safe",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid h-14 grid-cols-5 px-1",
                            children: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$nav$2d$config$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MOBILE_BOTTOM_NAV_ITEMS"].map((item)=>{
                                const Icon = item.icon;
                                const active = activeNav === item.id;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    "aria-current": active ? "page" : undefined,
                                    onClick: ()=>{
                                        setActiveNav(item.id);
                                        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
                                        ;
                                    },
                                    className: `relative flex flex-col items-center justify-center gap-1 min-h-12 rounded-xl transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"}`,
                                    children: [
                                        active && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            "aria-hidden": "true",
                                            className: "absolute top-0 h-0.5 w-7 rounded-full bg-primary"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 703,
                                            columnNumber: 23
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                            className: `h-5 w-5 shrink-0 transition-transform ${active ? "scale-105" : ""}`
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 708,
                                            columnNumber: 21
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[10.5px] leading-none whitespace-nowrap",
                                            children: item.shortLabel
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 713,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, item.id, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 686,
                                    columnNumber: 19
                                }, this);
                            })
                        }, void 0, false, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 681,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 677,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Dialog"], {
                        open: wsDialogMode !== null,
                        onOpenChange: (open)=>!open && setWsDialogMode(null),
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogContent"], {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogHeader"], {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                            children: wsDialogMode === "create" ? "ایجاد فضای کاری مستقل جدید" : "تغییر نام فضای کاری"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 729,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                            children: "هر فضای کاری دارای کتابخانه اسناد، گفت‌وگوها، کارگاه تولید و وظایف جداگانه است."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 734,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 728,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                    onSubmit: handleSaveWorkspaceDialog,
                                    className: "space-y-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "ws-name",
                                                    className: "text-xs font-medium text-foreground",
                                                    children: "نام فضای کاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 741,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "ws-name",
                                                    value: wsNameInput,
                                                    onChange: (e)=>setWsNameInput(e.target.value),
                                                    placeholder: "مثلاً: پرونده مناقصه زیرساخت ۱۴۰۶"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 747,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 740,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "ws-desc",
                                                    className: "text-xs font-medium text-foreground",
                                                    children: "توضیح کوتاه (اختیاری)"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 755,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "ws-desc",
                                                    value: wsDescInput,
                                                    onChange: (e)=>setWsDescInput(e.target.value),
                                                    placeholder: "توضیح مختصر درباره هدف این فضای کاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 761,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 754,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DialogFooter"], {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "button",
                                                    variant: "outline",
                                                    onClick: ()=>setWsDialogMode(null),
                                                    children: "انصراف"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 769,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Button"], {
                                                    type: "submit",
                                                    children: wsDialogMode === "create" ? "ایجاد فضای کاری" : "ذخیره تغییرات"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                                    lineNumber: 776,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                                            lineNumber: 768,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/lenz-shell.tsx",
                                    lineNumber: 739,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/lenz-shell.tsx",
                            lineNumber: 727,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 723,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$vault$2d$dialogs$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["VaultDialogs"], {
                        workspaceIds: store.workspaces.map((ws)=>ws.id)
                    }, void 0, false, {
                        fileName: "[project]/components/workspace/lenz-shell.tsx",
                        lineNumber: 787,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/workspace/lenz-shell.tsx",
                lineNumber: 261,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/workspace/lenz-shell.tsx",
            lineNumber: 260,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/workspace/lenz-shell.tsx",
        lineNumber: 259,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=components_17c0d657._.js.map