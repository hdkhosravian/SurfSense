module.exports = [
"[project]/.next-internal/server/app/api/v2/[...path]/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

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
            if (!HOP_BY_HOP_HEADERS.has(lower) && lower !== "set-cookie") {
                respHeaders.set(key, value);
            }
        });
        const setCookies = typeof upstream.headers.getSetCookie === "function" ? upstream.headers.getSetCookie() : [];
        for (const cookie of setCookies){
            respHeaders.append("Set-Cookie", cookie);
        }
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
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[externals]/node:fs [external] (node:fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:fs", () => require("node:fs"));

module.exports = mod;
}),
"[externals]/node:path [external] (node:path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),
"[project]/lib/seed-data.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INITIAL_ARTIFACTS",
    ()=>INITIAL_ARTIFACTS,
    "INITIAL_CONNECTIONS",
    ()=>INITIAL_CONNECTIONS,
    "INITIAL_DOCUMENTS",
    ()=>INITIAL_DOCUMENTS,
    "INITIAL_EGRESS_HOSTS",
    ()=>INITIAL_EGRESS_HOSTS,
    "INITIAL_FOLDERS",
    ()=>INITIAL_FOLDERS,
    "INITIAL_JOB_PACKS",
    ()=>INITIAL_JOB_PACKS,
    "INITIAL_MODELS",
    ()=>INITIAL_MODELS,
    "INITIAL_PERSIAN_RAG_CONFIG",
    ()=>INITIAL_PERSIAN_RAG_CONFIG,
    "INITIAL_PLUGINS",
    ()=>INITIAL_PLUGINS,
    "INITIAL_QUESTIONNAIRE_ROWS",
    ()=>INITIAL_QUESTIONNAIRE_ROWS,
    "INITIAL_REDLINE_CLAUSES",
    ()=>INITIAL_REDLINE_CLAUSES,
    "INITIAL_SELECTED_MODELS",
    ()=>INITIAL_SELECTED_MODELS,
    "INITIAL_THREADS",
    ()=>INITIAL_THREADS,
    "INITIAL_WORKSPACES",
    ()=>INITIAL_WORKSPACES
]);
const INITIAL_FOLDERS = [
    {
        id: "folder-legal",
        name: "قراردادها و اسناد حقوقی",
        parentId: null,
        description: "پوشه والد دسته‌بندی حقوقی — بارگذاری مستقیم قفل است؛ اسناد را در زیرپوشه‌ها بارگذاری کنید",
        allowUploads: false
    },
    {
        id: "folder-legal-contracts",
        name: "قراردادهای توسعه و پیمانکاری",
        parentId: "folder-legal",
        description: "پیش‌نویس توافق‌نامه‌ها، بندهای محرمانگی و سطح خدمات",
        allowUploads: true
    },
    {
        id: "folder-legal-governance",
        name: "حاکمیت داده و مقررات",
        parentId: "folder-legal",
        description: "استانداردها و دستورالعمل‌های تطبیق قانونی",
        allowUploads: true
    },
    {
        id: "folder-arch",
        name: "معماری و امنیت محلی",
        parentId: null,
        description: "سیاست‌های آفلاین، رمزنگاری کلیدها و پایش زیرساخت",
        allowUploads: true
    },
    {
        id: "folder-arch-audits",
        name: "ممیزی و مصوبات نهایی‌شده",
        parentId: "folder-arch",
        description: "بایگانی ممیزی‌های تأییدشده (بارگذاری جدید غیرفعال)",
        allowUploads: false
    },
    {
        id: "folder-arch-notes",
        name: "جلسات و یادداشت‌های فنی",
        parentId: "folder-arch",
        description: "رونوشت جلسات راهبردی و یادداشت‌های معماری",
        allowUploads: true
    },
    {
        id: "folder-finance",
        name: "بودجه و گزارش‌های مالی",
        parentId: null,
        description: "جداول هزینه‌های سخت‌افزاری و مقایسه راهکارهای پردازشی",
        allowUploads: true
    }
];
const INITIAL_DOCUMENTS = [
    {
        id: "doc-contract-1405",
        title: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
        format: "docx",
        folderId: "folder-legal-contracts",
        folderPath: "قراردادها و اسناد حقوقی / قراردادهای توسعه و پیمانکاری",
        status: "ready",
        sizeBytes: 1_842_000,
        updatedAt: "امروز · ۱۴:۲۰",
        summary: "توافق‌نامه جامع پیاده‌سازی موتور جست‌وجو و دستیار اسناد محلی شامل تعهدات محرمانگی، مالکیت فکری، شرایط فسخ و جریمه تأخیر.",
        chunks: [
            {
                id: "ch-c1",
                section: "ماده ۴ — محرمانگی و پردازش کاملاً محلی",
                pageLabel: "صفحه ۳ · بند ۴-۲",
                text: "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی، تبدیل متن به بردار و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه متن یا سند محرمانه بدون تأیید کتبی کارفرما به سرویس‌های خارجی ارسال نشود."
            },
            {
                id: "ch-c2",
                section: "ماده ۷ — شرایط فسخ و جریمه تأخیر",
                pageLabel: "صفحه ۶ · بند ۷-۱",
                text: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود؛ تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه را برای کارفرما ایجاد می‌کند."
            },
            {
                id: "ch-c3",
                section: "ماده ۹ — مالکیت فکری و کد منبع",
                pageLabel: "صفحه ۸ · بند ۹-۳",
                text: "کلیه حقوق مالکیت فکری مدل‌های تنظیم‌شده، قالب‌های خروجی و افزونه‌های اختصاصی توسعه‌یافته در چارچوب این قرارداد پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل می‌گردد."
            }
        ]
    },
    {
        id: "doc-security-audit",
        title: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        format: "pdf",
        folderId: "folder-arch-audits",
        folderPath: "معماری و امنیت محلی / ممیزی و مصوبات نهایی‌شده",
        status: "ready",
        sizeBytes: 3_410_500,
        updatedAt: "دیروز · ۱۸:۰۵",
        summary: "ارزیابی معماری بدون خروج داده (Air-Gapped)، ذخیره کلیدها با رمزنگاری پوششی و جداسازی صف پردازش اسناد.",
        chunks: [
            {
                id: "ch-s1",
                section: "بخش ۲ — سیاست پیش‌فرض قطع خروج شبکه",
                pageLabel: "صفحه ۵ · جدول ۱",
                text: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود."
            },
            {
                id: "ch-s2",
                section: "بخش ۴ — رمزنگاری کلیدها و ذخیره SQLite",
                pageLabel: "صفحه ۱۱ · بند ۴-۴",
                text: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند و کلیدهای API احتمالی با رمزنگاری پوششی متصل به کلیددان سیستم‌عامل محافظت می‌گردند."
            }
        ]
    },
    {
        id: "doc-budget-q4",
        title: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx",
        format: "xlsx",
        folderId: "folder-finance",
        folderPath: "بودجه و گزارش‌های مالی",
        status: "ready",
        sizeBytes: 648_200,
        updatedAt: "۲ روز پیش",
        summary: "مقایسه هزینه سه‌ساله اجرای مدل‌های GGUF روی ایستگاه کاری محلی در برابر اشتراک‌های ابری سازمانی برای تیم ۴۰ نفره.",
        chunks: [
            {
                id: "ch-b1",
                section: "شیت مقایسه — صرفه‌جویی سه‌ساله",
                pageLabel: "برگ ۱ · ردیف ۱۴",
                text: "استقرار سرور محلی با دو کارت گرافیک ۲۴ گیگابایتی در افق ۳۶ ماهه حدود ۶۴ درصد هزینه کمتری نسبت به اشتراک‌های ابری پرمصرف دارد و ریسک خروج اطلاعات تجاری را به صفر می‌رساند."
            },
            {
                id: "ch-b2",
                section: "شیت زمان‌بندی — نقطه سر‌به‌سر",
                pageLabel: "برگ ۲ · ردیف ۶",
                text: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزاری برای تیمی با میانگین ۱۲۰ پژوهش مستند در روز، ماه یازدهم پس از راه‌اندازی برآورد شده است."
            }
        ]
    },
    {
        id: "doc-meeting-audio",
        title: "ضبط جلسه کمیته راهبردی محصول — آذر ۱۴۰۵.mp3",
        format: "audio",
        folderId: "folder-arch-notes",
        folderPath: "معماری و امنیت محلی / جلسات و یادداشت‌های فنی",
        status: "ready",
        sizeBytes: 18_250_000,
        updatedAt: "۳ روز پیش",
        durationLabel: "۲۴ دقیقه · پیاده‌سازی کامل (Whisper)",
        summary: "رونوشت خودکار جلسه مدیران محصول و حقوقی درباره اولویت‌بندی قابلیت ویرایش قرارداد با ردیابی تغییرات و پشتیبانی کامل از فارسی.",
        chunks: [
            {
                id: "ch-a1",
                section: "دقیقه ۰۶:۱۲ — تمایز کلیدی از ابزارهای مشابه",
                pageLabel: "زمان ۰۶:۱۲ تا ۰۸:۴۰",
                text: "بزرگ‌ترین مزیت ما این است که فقط به اسناد پاسخ نمی‌دهیم؛ کاربر می‌تواند نسخه ویرایشی قرارداد را با حاشیه‌نویسی و ردیابی تغییرات بسازد، بدون آن‌که فایل اصلی دست‌کاری شود."
            }
        ]
    },
    {
        id: "doc-deck-board",
        title: "ارائه راهبردی استقرار هوش مصنوعی محلی.pptx",
        format: "pptx",
        folderId: "folder-finance",
        folderPath: "بودجه و گزارش‌های مالی",
        status: "ready",
        sizeBytes: 4_120_000,
        updatedAt: "۳ روز پیش",
        summary: "اسلایدهای هیئت‌مدیره درباره نقشه راه مهاجرت از ابزارهای ابری به میز کار محلی و شاخص‌های کنترل ریسک.",
        chunks: [
            {
                id: "ch-p1",
                section: "اسلاید ۵ — برنامه مهاجرت سه‌مرحله‌ای",
                pageLabel: "اسلاید ۵",
                text: "فاز اول شامل انتقال اسناد حقوقی و قراردادها، فاز دوم راه‌اندازی بسته‌های وظایف خودکار و فاز سوم اتصال افزونه‌های داخلی MCP است."
            }
        ]
    },
    {
        id: "doc-note-design",
        title: "یادداشت اصول طراحی رابط کاربری فارسی",
        format: "note",
        folderId: "folder-arch-notes",
        folderPath: "معماری و امنیت محلی / جلسات و یادداشت‌های فنی",
        status: "ready",
        sizeBytes: 14_800,
        updatedAt: "۴ روز پیش",
        summary: "یادداشت داخلی درباره طراحی میز کار راست‌به‌چپ با پالت فیروزه‌ای نیشابوری، کاغذ آهارمهره و حذف ساختار تکراری سه‌ستونه.",
        chunks: [
            {
                id: "ch-n1",
                section: "اصل ۱ — میز کار پژوهش به‌جای ستون‌های فشرده",
                pageLabel: "یادداشت شخصی",
                text: "چیدمان پژوهش باید فضای خوانش آرام و گسترده در سمت راست داشته باشد و لنز شواهد در سمت چپ تنها هنگام بررسی استناد یا پیش‌نمایش سند تمرکز کاربر را همراهی کند."
            }
        ]
    },
    {
        id: "doc-web-searx",
        title: "راهنمای استاندارد حاکمیت داده در سازمان‌های مالی",
        format: "web",
        folderId: "folder-legal-governance",
        folderPath: "قراردادها و اسناد حقوقی / حاکمیت داده و مقررات",
        status: "ready",
        sizeBytes: 92_400,
        updatedAt: "هفته گذشته",
        sourceUrl: "https://standards.local-privacy.org/data-sovereignty",
        summary: "مقاله وب ذخیره‌شده درباره الزامات نگهداری داده‌های حساس در داخل مرز شبکه سازمانی و ثبت گزارش استنادها.",
        chunks: [
            {
                id: "ch-w1",
                section: "الزام استنادپذیری پاسخ‌های هوشمند",
                pageLabel: "منبع وب · بند ۳",
                text: "هر پاسخ تولیدشده توسط دستیار سازمانی باید به قطعه دقیق منبع، شماره صفحه و نسخه سند ارجاع دهد تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد."
            }
        ]
    },
    {
        id: "doc-ocr-scan",
        title: "اسکن مصوبه کمیته امنیت اطلاعات (OCR).png",
        format: "image",
        folderId: "folder-arch-audits",
        folderPath: "معماری و امنیت محلی / ممیزی و مصوبات نهایی‌شده",
        status: "transcribing",
        progressPercent: 68,
        sizeBytes: 2_910_000,
        updatedAt: "در حال پردازش",
        summary: "استخراج متن فارسی از تصویر اسکن‌شده با موتور بینایی محلی (در حال نمایه‌سازی · ۶۸٪).",
        chunks: [
            {
                id: "ch-img1",
                section: "بخش استخراج‌شده اولیه",
                pageLabel: "تصویر ۱",
                text: "مصوبه شماره ۴۱۲: کلیه مکاتبات و فایل‌های قراردادی باید صرفاً در محیط ایزوله بررسی و نگهداری شوند."
            }
        ]
    }
];
const INITIAL_THREADS = [
    {
        id: "thread-main",
        title: "تحلیل تعهدات محرمانگی، فسخ قرارداد و توجیه مالی",
        updatedAt: "امروز · ۱۴:۳۵",
        mode: "grounded",
        messages: [
            {
                id: "msg-u1",
                role: "user",
                content: "تعهدات کلیدی محرمانگی در قرارداد ۱۴۰۵ چیست و چگونه با گزارش ممیزی امنیت ایزوله و برآورد مالی هم‌خوانی دارد؟",
                createdAt: "۱۴:۳۲"
            },
            {
                id: "msg-a1",
                role: "assistant",
                mode: "grounded",
                engineLabel: "موتور محلی Qwen3-8B · استناد دقیق",
                thinkingSummary: "جست‌وجوی ترکیبی روی اسناد فعال انجام شد و ۳ قطعه با بالاترین هم‌راستایی حقوقی، امنیتی و مالی استخراج گردید.",
                content: "بر اساس بررسی مستقیم اسناد فعال در مخزن محلی شما، سه محور حقوقی، امنیتی و مالی کاملاً یکدیگر را پشتیبانی می‌کنند:\n\n• **الزام پردازش درون‌سازمانی:** در قرارداد ۱۴۰۵ تصریح شده است که تمام مراحل نمایه‌سازی، برداری‌سازی و تولید پاسخ باید روی سرورهای کارفرما انجام شود و هیچ سندی بدون اجازه کتبی به بیرون ارسال نگردد [۱].\n\n• **تطابق کامل با معماری ایزوله:** گزارش ممیزی امنیت تأیید می‌کند که لنز به‌طور پیش‌فرض خروج شبکه را مسدود نگه می‌دارد و نمایه‌های FTS5 و sqlite-vec را به‌صورت یکپارچه روی دیسک محلی ذخیره می‌کند [۲].\n\n• **توجیه اقتصادی در افق ۳۶ ماهه:** برآورد مالی نشان می‌دهد استقرار ایستگاه کاری محلی علاوه بر صفر کردن ریسک افشای داده، حدود ۶۴ درصد هزینه کمتری نسبت به سرویس‌های ابری دارد و در ماه یازدهم به نقطه سر‌به‌سر می‌رسد [۳].",
                createdAt: "۱۴:۳۳",
                citations: [
                    {
                        index: 1,
                        chunkId: "ch-c1",
                        documentId: "doc-contract-1405",
                        documentTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
                        folderId: "folder-legal-contracts",
                        folderPath: "قراردادها و اسناد حقوقی / قراردادهای توسعه و پیمانکاری",
                        format: "docx",
                        section: "ماده ۴ — محرمانگی و پردازش کاملاً محلی",
                        pageLabel: "صفحه ۳ · بند ۴-۲",
                        excerpt: "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی، تبدیل متن به بردار و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه متن یا سند محرمانه بدون تأیید کتبی کارفرما به سرویس‌های خارجی ارسال نشود.",
                        contextAfter: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود.",
                        score: 14
                    },
                    {
                        index: 2,
                        chunkId: "ch-s1",
                        documentId: "doc-security-audit",
                        documentTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
                        folderId: "folder-arch-audits",
                        folderPath: "معماری و امنیت محلی / ممیزی و مصوبات نهایی‌شده",
                        format: "pdf",
                        section: "بخش ۲ — سیاست پیش‌فرض قطع خروج شبکه",
                        pageLabel: "صفحه ۵ · جدول ۱",
                        excerpt: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
                        contextAfter: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند.",
                        score: 12
                    },
                    {
                        index: 3,
                        chunkId: "ch-b1",
                        documentId: "doc-budget-q4",
                        documentTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx",
                        folderId: "folder-finance",
                        folderPath: "بودجه و گزارش‌های مالی",
                        format: "xlsx",
                        section: "شیت مقایسه — صرفه‌جویی سه‌ساله",
                        pageLabel: "برگ ۱ · ردیف ۱۴",
                        excerpt: "استقرار سرور محلی با دو کارت گرافیک ۲۴ گیگابایتی در افق ۳۶ ماهه حدود ۶۴ درصد هزینه کمتری نسبت به اشتراک‌های ابری پرمصرف دارد و ریسک خروج اطلاعات تجاری را به صفر می‌رساند.",
                        contextAfter: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزاری برای تیمی با میانگین ۱۲۰ پژوهش مستند در روز، ماه یازدهم پس از راه‌اندازی برآورد شده است.",
                        score: 11
                    }
                ]
            }
        ]
    },
    {
        id: "thread-redline-prep",
        title: "بررسی ریسک‌های بند فسخ و جریمه تأخیر",
        updatedAt: "دیروز · ۱۶:۱۰",
        mode: "agentic",
        messages: [
            {
                id: "msg-u2",
                role: "user",
                content: "سقف جریمه تأخیر و شرط فسخ یک‌طرفه در قرارداد فعلی چقدر است؟",
                createdAt: "۱۶:۰۸"
            },
            {
                id: "msg-a2",
                role: "assistant",
                mode: "agentic",
                engineLabel: "عامل ویرایشگر اسناد · بررسی حقوقی",
                thinkingSummary: "تطبیق ماده ۷ قرارداد با استانداردهای کمیته حقوقی انجام شد.",
                content: "مطابق ماده ۷ قرارداد ۱۴۰۵، تأخیر بیش از ۱۵ روز کاری مشمول جریمه ۰.۵ درصد در هفته تا سقف ۱۰ درصد مبلغ فاز است و پس از ۴۵ روز حق فسخ یک‌طرفه برای کارفرما ایجاد می‌شود [۱]. پیشنهاد می‌شود پیش‌نویس اصلاحی این بند را در بخش «وظایف و ویرایش اسناد» بازبینی کنید.",
                createdAt: "۱۶:۰۹",
                agentSteps: [
                    {
                        id: "st-init-1",
                        toolName: "بازیابی بندهای مرتبط از فایل Word",
                        summary: "ماده ۷ (بند ۷-۱) از قرارداد ۱۴۰۵ بازیابی شد.",
                        status: "done"
                    },
                    {
                        id: "st-init-2",
                        toolName: "تطبیق با دستورالعمل ریسک حقوقی",
                        summary: "نبود دوره تنفس اخطار کتبی به عنوان ریسک متوسط علامت‌گذاری شد.",
                        status: "done"
                    }
                ],
                citations: [
                    {
                        index: 1,
                        chunkId: "ch-c2",
                        documentId: "doc-contract-1405",
                        documentTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
                        format: "docx",
                        section: "ماده ۷ — شرایط فسخ و جریمه تأخیر",
                        pageLabel: "صفحه ۶ · بند ۷-۱",
                        excerpt: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود؛ تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه را برای کارفرما ایجاد می‌کند.",
                        score: 15
                    }
                ]
            }
        ]
    }
];
const INITIAL_ARTIFACTS = [
    {
        id: "art-mindmap-1",
        kind: "mindmap",
        title: "نقشه ذهنی معماری و حاکمیت اسناد",
        createdAt: "امروز · ۱۳:۴۰",
        sourceCount: 5,
        summary: "نمای یکپارچه از پیوند میان الزامات حقوقی، امنیت محلی و اقتصاد زیرساخت",
        mindmap: {
            root: "سامانه پژوهش محرمانه لنز (Lenz Research)",
            branches: [
                {
                    id: "b-1",
                    label: "تعهدات حقوقی قرارداد ۱۴۰۵",
                    detail: "چارچوب محرمانگی، مالکیت فکری و شرایط فسخ",
                    children: [
                        "پردازش ۱۰۰٪ درون‌سازمانی",
                        "سقف ۱۰٪ جریمه تأخیر",
                        "انتقال مالکیت فکری پس از تسویه"
                    ]
                },
                {
                    id: "b-2",
                    label: "امنیت ایزوله و رمزنگاری",
                    detail: "جلوگیری پیش‌فرض از خروج داده",
                    children: [
                        "قطع پیش‌فرض ارتباط خروجی",
                        "نمایه‌سازی محلی FTS5 + sqlite-vec",
                        "کلیددان پوششی سیستم‌عامل"
                    ]
                },
                {
                    id: "b-3",
                    label: "توجیه مالی و سخت‌افزار",
                    detail: "بهینه‌سازی هزینه سه‌ساله تیم ۴۰ نفره",
                    children: [
                        "صرفه‌جویی ۶۴ درصدی",
                        "نقطه سر‌به‌سر در ماه ۱۱",
                        "دو کارت گرافیک ۲۴ گیگابایتی"
                    ]
                },
                {
                    id: "b-4",
                    label: "ویرایش و تولید خروجی",
                    detail: "تمایز اجرایی نسبت به ابزارهای خواندنی",
                    children: [
                        "ردیابی تغییرات بدون دست‌کاری اصل فایل",
                        "تولید پادکست محلی با رونوشت",
                        "آزمون، فلش‌کارت، صفحه وب و اسناد اداری"
                    ]
                }
            ]
        }
    },
    {
        id: "art-podcast-1",
        kind: "podcast",
        title: "پادکست تحلیلی: چرا هوش مصنوعی محلی برنده است؟",
        createdAt: "امروز · ۱۲:۱۵",
        sourceCount: 4,
        summary: "گفت‌وگوی صوتی دوگوینده ساخته‌شده از گزارش ممیزی امنیت و جدول مالی",
        podcast: {
            duration: "۰۳:۴۸",
            voiceModel: "Kokoro-82M محلی · استودیوی آفلاین",
            lines: [
                {
                    id: "p1",
                    speaker: "سارا (میزبان)",
                    timestamp: "۰۰:۰۰",
                    text: "خوش آمدید به نشست صوتی لنز. امروز سه سند حساس سازمانی را کنار هم گذاشته‌ایم: قرارداد ۱۴۰۵، گزارش ممیزی امنیت و برآورد سه‌ساله مالی."
                },
                {
                    id: "p2",
                    speaker: "آرش (تحلیل‌گر)",
                    timestamp: "۰۰:۴۲",
                    text: "عدد شگفت‌انگیز این بررسی در جدول مالی است؛ تیم ۴۰ نفره با استقرار سرور محلی حدود ۶۴ درصد نسبت به سرویس‌های ابری صرفه‌جویی می‌کند و در ماه یازدهم به نقطه سر‌به‌سر می‌رسد."
                },
                {
                    id: "p3",
                    speaker: "سارا (میزبان)",
                    timestamp: "۰۱:۳۵",
                    text: "و مهم‌تر از هزینه، الزام ماده ۴ قرارداد است: هیچ سندی نباید بدون اجازه کتبی از شبکه سازمان خارج شود. سیاست پیش‌فرض قطع خروج شبکه دقیقاً همین نگرانی را حل کرده است."
                },
                {
                    id: "p4",
                    speaker: "آرش (تحلیل‌گر)",
                    timestamp: "۰۲:۵۰",
                    text: "درست است؛ علاوه بر این، امکان ویرایش نسخه‌ای قرارداد با ردیابی تغییرات باعث می‌شود تیم حقوقی مستقیم در همین فضا به تصمیم نهایی برسد."
                }
            ]
        }
    },
    {
        id: "art-webpage-1",
        kind: "webpage",
        title: "صفحه وب تعاملی گزارش توجیهی هیئت‌مدیره",
        createdAt: "امروز · ۱۱:۰۰",
        sourceCount: 4,
        summary: "خروجی صفحه وب آماده بازبینی و ارائه درون‌سازمانی با کارت‌های کلیدی",
        webpage: {
            htmlTitle: "گزارش جامع استقرار سامانه پژوهش محلی لنز (Lenz Research)",
            tagline: "تلفیق الزامات امنیتی، حقوقی و مالی برای تیم‌های حساس",
            kpis: [
                {
                    label: "صرفه‌جویی ۳ ساله",
                    value: "۶۴٪"
                },
                {
                    label: "نقطه سر‌به‌سر",
                    value: "ماه ۱۱"
                },
                {
                    label: "خروج داده پیش‌فرض",
                    value: "صفر"
                }
            ],
            sections: [
                {
                    heading: "حاکمیت کامل داده در مرز سازمان",
                    body: "نمایه‌های متنی و برداری در SQLite محلی ذخیره شده و تمام ارتباطات خروجی تا زمان تأیید صریح کاربر مسدود باقی می‌مانند."
                },
                {
                    heading: "پاسخ‌گویی مستند و ویرایش غیرمخرب اسناد",
                    body: "پژوهشگران می‌توانند علاوه بر جست‌وجوی مستند، قراردادهای Word و پرسش‌نامه‌های Excel را با حفظ نسخه اصلی اصلاح کنند."
                }
            ]
        }
    },
    {
        id: "art-flashcards-1",
        kind: "flashcards",
        title: "فلش‌کارت‌های مرور بندهای کلیدی قرارداد و امنیت",
        createdAt: "دیروز · ۱۷:۲۰",
        sourceCount: 3,
        summary: "۴ کارت تعاملی برای مرور سریع اعداد، بندها و الزامات فنی پیش از جلسه",
        flashcards: [
            {
                id: "f1",
                front: "نقطه سر‌به‌سر و درصد صرفه‌جویی سرور محلی در افق ۳۶ ماهه چقدر است؟",
                back: "صرفه‌جویی ۶۴ درصدی در افق ۳۶ ماهه و رسیدن به نقطه سر‌به‌سر در ماه یازدهم با میانگین ۱۲۰ پژوهش روزانه.",
                sourceTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx"
            },
            {
                id: "f2",
                front: "شرط اعمال حق فسخ یک‌طرفه کارفرما در ماده ۷ چیست؟",
                back: "تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز عملیاتی حق فسخ یک‌طرفه را ایجاد می‌کند (جریمه تأخیر از روز پانزدهم با نرخ ۰.۵٪ هفتگی تا سقف ۱۰٪ محاسبه می‌شود).",
                sourceTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx"
            },
            {
                id: "f3",
                front: "موتور جست‌وجوی محلی لنز از چه دو نمایه‌ای در SQLite استفاده می‌کند؟",
                back: "نمایه‌سازی واژگانی FTS5 در کنار جست‌وجوی برداری sqlite-vec در حالت WAL بدون نیاز به سرور پایگاه‌داده جداگانه.",
                sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf"
            },
            {
                id: "f4",
                front: "قانون طلایی لنز هنگام ویرایش اسناد ورد و اکسل چیست؟",
                back: "تمامی ویرایش‌ها و ردیابی تغییرات همیشه روی یک نسخه کپی تازه ذخیره می‌شوند و فایل اصلی کاربر هرگز تغییر نمی‌کند.",
                sourceTitle: "ضبط جلسه کمیته راهبردی محصول — آذر ۱۴۰۵.mp3"
            }
        ]
    },
    {
        id: "art-quiz-1",
        kind: "quiz",
        title: "آزمون سنجش آمادگی ممیزی امنیت و قرارداد",
        createdAt: "دیروز · ۱۵:۰۰",
        sourceCount: 3,
        summary: "۳ پرسش چهارگزینه‌ای با تحلیل مستند برای بررسی تسلط تیم",
        quiz: [
            {
                id: "q1",
                question: "مطابق گزارش ممیزی امنیت، وضعیت ارتباطات خروجی شبکه در پیکربندی پیش‌فرض چگونه است؟",
                options: [
                    "همه ارتباطات خروجی به‌طور پیش‌فرض مسدود هستند و تنها با رضایت صریح برای هر میزبان باز می‌شوند.",
                    "تمامی اسناد برای نمایه‌سازی سریع‌تر به‌صورت خودکار به ابر ارسال می‌شوند.",
                    "تنها افزونه‌های شخص ثالث بدون اجازه کاربر به اینترنت متصل می‌شوند.",
                    "گزارش‌های تله‌متری و متن گفتگوها روزانه همگام‌سازی می‌گردند."
                ],
                correctIndex: 0,
                explanation: "در بخش ۲ گزارش ممیزی تصریح شده که سیاست پیش‌فرض خروج شبکه (Egress) کاملاً بسته است.",
                sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf"
            },
            {
                id: "q2",
                question: "سقف جریمه تأخیر در ماده ۷ قرارداد ۱۴۰۵ چه میزان تعیین شده است؟",
                options: [
                    "۵ درصد کل مبلغ قرارداد",
                    "۱۰ درصد مبلغ همان فاز عملیاتی",
                    "۲۰ درصد مبلغ فاز نهایی",
                    "بدون سقف و به‌صورت نامحدود"
                ],
                correctIndex: 1,
                explanation: "بند ۷-۱ جریمه را معادل ۰.۵ درصد هفتگی تا سقف ۱۰ درصد مبلغ همان فاز تعیین کرده است.",
                sourceTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx"
            },
            {
                id: "q3",
                question: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزار محلی در چه ماهی پیش‌بینی شده است؟",
                options: [
                    "ماه چهارم",
                    "ماه هفتم",
                    "ماه یازدهم",
                    "ماه بیست‌وچهارم"
                ],
                correctIndex: 2,
                explanation: "در شیت زمان‌بندی فایل برآورد مالی، ماه یازدهم به عنوان نقطه سر‌به‌سر ثبت شده است.",
                sourceTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx"
            }
        ]
    },
    {
        id: "art-slides-1",
        kind: "slides",
        title: "اسلایدهای جلسه هیئت‌مدیره — طرح استقرار محلی",
        createdAt: "۲ روز پیش",
        sourceCount: 4,
        summary: "ارائه ۳ اسلایدی فشرده برای تصویب بودجه و سیاست امنیت اسناد",
        slides: [
            {
                id: "s1",
                title: "چرا استقرار کاملاً محلی؟",
                subtitle: "اسلاید ۱ از ۳ · حاکمیت داده",
                bullets: [
                    "اجرای موتور جست‌وجو، برداری‌سازی و مدل زبانی روی سرور داخلی",
                    "عدم خروج هیچ سند حقوقی یا مالی از مرز شبکه سازمانی",
                    "استناد دقیق به شماره صفحه و بند اصلی برای هر پاسخ"
                ],
                takeaway: "امنیت پیش‌فرض بدون کاهش بهره‌وری پژوهشگران"
            },
            {
                id: "s2",
                title: "بازگشت سرمایه در کمتر از یک سال",
                subtitle: "اسلاید ۲ از ۳ · تحلیل مالی",
                bullets: [
                    "کاهش ۶۴ درصدی هزینه‌های سه‌ساله برای تیم ۴۰ نفره",
                    "رسیدن به نقطه سر‌به‌سر در ماه یازدهم پس از بهره‌برداری",
                    "حذف هزینه‌های توکن متغیر و وابستگی به یک فروشنده"
                ],
                takeaway: "هزینه پیش‌بینی‌پذیر و دارایی سخت‌افزاری پایدار"
            },
            {
                id: "s3",
                title: "فراتر از پرسش‌وپاسخ: ویرایش اسناد",
                subtitle: "اسلاید ۳ از ۳ · نقشه راه عملیاتی",
                bullets: [
                    "تولید نسخه اصلاحی قراردادهای Word با ردیابی تغییرات",
                    "تکمیل خودکار پرسش‌نامه‌های امنیتی Excel با نقل‌قول دقیق",
                    "حفظ همیشگی نسخه اصلی سند بدون بازنویسی مخرب"
                ],
                takeaway: "تبدیل مستقیم پژوهش به خروجی آماده تحویل"
            }
        ]
    }
];
const INITIAL_REDLINE_CLAUSES = [
    {
        id: "rc-1",
        clauseNumber: "۴-۲",
        heading: "محدوده پردازش محلی و استثنای مدل‌های تأییدشده",
        originalText: "پیمانکار مجاز است در موارد اضطراری جهت افزایش سرعت پاسخ‌گویی، بخشی از متون را از طریق سرویس‌های ابری بین‌المللی پردازش نماید.",
        proposedText: "کلیه مراحل پردازش، نمایه‌سازی و استنتاج مدل باید به‌صورت انحصاری روی زیرساخت درون‌سازمانی کارفرما انجام شود و هرگونه اتصال به درگاه خارجی منوط به ثبت در فهرست مجاز خروجی و تأیید کتبی واحد امنیت اطلاعات است.",
        rationale: "تطبیق مستقیم با بخش ۲ گزارش ممیزی امنیت و حذف ابهام عبارت «موارد اضطراری».",
        playbookRef: "شیوه‌نامه امنیت سازمانی · بند ۲-۱",
        riskLevel: "بالا",
        comment: "درخواست طرف مقابل: در صورت نیاز به مدل ابری، فقط از فهرست میزبان‌های تأییدشده استفاده شود.",
        internalNote: "یادداشت داخلی واحد امنیت: پذیرش این اصلاح برای عبور از ممیزی سالانه الزامی است.",
        decision: "pending"
    },
    {
        id: "rc-2",
        clauseNumber: "۷-۱",
        heading: "دوره تنفس رفع نقص پیش از اعمال حق فسخ",
        originalText: "تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز، حق فسخ فوری و بی‌قیدوشرط را برای کارفرما ایجاد می‌کند.",
        proposedText: "در صورت تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز، کارفرما پس از ارسال اخطار کتبی و اعطای مهلت ۱۰ روزه رفع نقص، حق فسخ یک‌طرفه قرارداد و مطالبه خسارت تا سقف ۱۰ درصد مبلغ همان فاز را خواهد داشت.",
        rationale: "ایجاد رویه شفاف اخطار کتبی و هم‌راستایی با سقف جریمه تأخیر مصوب هیئت‌مدیره.",
        playbookRef: "دستورالعمل قراردادهای فناوری · بند ۷",
        riskLevel: "متوسط",
        comment: "تیم حقوقی هر دو طرف با مهلت ۱۰ روزه رفع نقص موافقت اولیه دارند.",
        internalNote: "یادداشت داخلی حقوقی: مهلت کمتر از ۷ روز با فرآیند آزمایش پذیرش سازگار نیست.",
        decision: "pending"
    },
    {
        id: "rc-3",
        clauseNumber: "۹-۳",
        heading: "انتقال مالکیت فکری افزونه‌ها و قالب‌های خروجی",
        originalText: "کدهای توسعه‌یافته در پروژه تحت مالکیت مشترک کارفرما و پیمانکار باقی می‌ماند.",
        proposedText: "کلیه حقوق مالکیت فکری افزونه‌های اختصاصی، اسکریپت‌های تبدیل سند و مدل‌های تنظیم‌شده پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل شده و هسته متن‌باز تحت مجوز Apache-2.0 حفظ می‌شود.",
        rationale: "شفاف‌سازی مرز میان هسته متن‌باز لنز و سفارشی‌سازی‌های اختصاصی سازمان.",
        playbookRef: "سیاست مالکیت فکری · بند ۹",
        riskLevel: "بالا",
        comment: "تفکیک لایه متن‌باز از مالکیت اختصاصی از اختلافات آتی جلوگیری می‌کند.",
        internalNote: "یادداشت داخلی: مورد تأیید مدیر فنی و وکیل شرکت.",
        decision: "accepted"
    }
];
const INITIAL_QUESTIONNAIRE_ROWS = [
    {
        id: "qr-1",
        rowNumber: 1,
        category: "حاکمیت داده",
        question: "آیا تمام ارتباطات خروجی شبکه در پیکربندی پیش‌فرض مسدود هستند؟",
        answer: "بله",
        detail: "در حالت پیش‌فرض (Air-Gapped) هیچ ترافیک خروجی برقرار نمی‌شود و هر میزبان نیازمند رضایت صریح است.",
        quote: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        confidence: "بالا",
        confirmed: true,
        needsReview: false
    },
    {
        id: "qr-2",
        rowNumber: 2,
        category: "رمزنگاری و ذخیره‌سازی",
        question: "کلیدهای API و نمایه‌های برداری چگونه روی سیستم محلی محافظت می‌شوند؟",
        answer: "بله",
        detail: "نمایه‌ها در SQLite محلی (FTS5 + sqlite-vec) با WAL و کلیدها با رمزنگاری پوششی کلیددان سیستم‌عامل نگهداری می‌شوند.",
        quote: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند و کلیدهای API احتمالی با رمزنگاری پوششی متصل به کلیددان سیستم‌عامل محافظت می‌گردند.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        confidence: "بالا",
        confirmed: false,
        needsReview: false
    },
    {
        id: "qr-3",
        rowNumber: 3,
        category: "ممیزی و استنادپذیری",
        question: "آیا پاسخ‌های تولیدی به شماره صفحه و قطعه دقیق منبع ارجاع می‌دهند؟",
        answer: "بله",
        detail: "هر پاسخ به قطعه دقیق منبع، شماره صفحه و عنوان سند متصل است تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
        quote: "هر پاسخ تولیدشده توسط دستیار سازمانی باید به قطعه دقیق منبع، شماره صفحه و نسخه سند ارجاع دهد تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
        sourceTitle: "راهنمای استاندارد حاکمیت داده در سازمان‌های مالی",
        confidence: "بالا",
        confirmed: false,
        needsReview: false
    },
    {
        id: "qr-4",
        rowNumber: 4,
        category: "تداوم کسب‌وکار",
        question: "آیا پشتیبان‌گیری خودکار روزانه در منطقه جغرافیایی دوم تعریف شده است؟",
        answer: "نیاز به بررسی",
        detail: "در اسناد فعلی سیاست پشتیبان‌گیری برون‌سایت ذکر نشده و نیازمند تکمیل توسط واحد عملیات است.",
        quote: "قطعه صریحی درباره تکرارپذیری در منطقه جغرافیایی دوم در اسناد انتخابی یافت نشد.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        confidence: "نیاز به بازبینی",
        confirmed: false,
        needsReview: true
    }
];
const INITIAL_JOB_PACKS = [
    {
        id: "pack-contract-redline",
        name: "بسته بازبینی و اصلاح قرارداد (Word)",
        kind: "word-clauses/1",
        version: "۱.۴",
        description: "تحلیل بندبه‌بند قرارداد در برابر شیوه‌نامه حقوقی با ردیابی تغییرات و یادداشت داخلی.",
        installedAt: "بسته پیش‌فرض",
        builtIn: true
    },
    {
        id: "pack-security-q",
        name: "بسته پرسش‌نامه امنیتی (Excel)",
        kind: "workbook-rows/1",
        version: "۱.۲",
        description: "پاسخ‌گویی خودکار ردیف‌به‌ردیف به پرسش‌نامه‌های ارزیابی ریسک با نقل‌قول دقیق از اسناد سیاست.",
        installedAt: "بسته پیش‌فرض",
        builtIn: true
    }
];
const INITIAL_WORKSPACES = [
    {
        id: "ws-main",
        name: "پرونده قرارداد و امنیت ۱۴۰۵",
        description: "تحلیل حقوقی، ممیزی ایزوله و توجیه مالی استقرار محلی",
        updatedAt: "امروز · ۱۴:۳۵",
        folders: INITIAL_FOLDERS,
        documents: INITIAL_DOCUMENTS,
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        threads: INITIAL_THREADS,
        artifacts: INITIAL_ARTIFACTS,
        redlines: INITIAL_REDLINE_CLAUSES,
        questionnaireRows: INITIAL_QUESTIONNAIRE_ROWS
    },
    {
        id: "ws-product-research",
        name: "پژوهش محصول و معماری فنی",
        description: "یادداشت‌های طراحی رابط فارسی، ارزیابی مدل‌های GGUF و بازخورد کاربران",
        updatedAt: "دیروز · ۱۹:۱۰",
        folders: [
            {
                id: "folder-ux",
                name: "طراحی و تجربه کاربری",
                parentId: null,
                description: "اصول تایپوگرافی فارسی و واکنش‌گرایی موبایل",
                allowUploads: true
            }
        ],
        documents: [
            {
                id: "doc-ws2-1",
                title: "راهنمای طراحی واکنش‌گرا و راست‌به‌چپ.md",
                format: "markdown",
                folderId: "folder-ux",
                folderPath: "طراحی و تجربه کاربری",
                status: "ready",
                sizeBytes: 38_400,
                updatedAt: "دیروز",
                summary: "اصول طراحی میز کار پژوهشی در موبایل، تبلت و نمایشگرهای عریض با احترام به ناحیه لمس شست.",
                chunks: [
                    {
                        id: "ch-ws2-1",
                        section: "استاندارد موبایل و تبلت",
                        pageLabel: "بخش ۱",
                        text: "در صفحه‌نمایش‌های کوچک، جابه‌جایی میان گفت‌وگو، لنز شواهد و منابع فعال باید بدون فشرده‌سازی ارتفاع و با دکمه‌های حداقل ۴۴ پیکسلی انجام شود."
                    }
                ]
            }
        ],
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        threads: [
            {
                id: "thread-ws2-1",
                title: "چک‌لیست کیفیت رابط موبایل و تبلت",
                updatedAt: "دیروز · ۱۹:۱۰",
                mode: "grounded",
                messages: []
            }
        ],
        artifacts: [],
        redlines: [],
        questionnaireRows: []
    },
    {
        id: "ws-medical-clinical",
        name: "پرونده بالینی و آزمایش‌های پزشکی",
        description: "نتایج آزمایشگاه دو‌زبانه، نسخه‌های دارویی و گزارش تصویربرداری MRI",
        updatedAt: "امروز · ۱۰:۱۵",
        folders: [
            {
                id: "folder-lab",
                name: "آزمایشگاه و تصویربرداری",
                parentId: null,
                description: "گزارش‌های FBS، HbA1c، پروفایل چربی و MRI"
            },
            {
                id: "folder-rx",
                name: "خلاصه پرونده و داروها",
                parentId: null,
                description: "دوز مصرفی، تداخلات دارویی و پیگیری پزشک متخصص"
            }
        ],
        documents: [
            {
                id: "doc-med-lab-1405",
                title: "گزارش آزمایش خون و متابولیک — بیمار ۴۴۲۱.pdf",
                format: "pdf",
                folderId: "folder-lab",
                status: "ready",
                parseStrategy: "vlm_markdown",
                chunkingPolicyVersion: "persian-v3-deep-zero-norm",
                sizeBytes: 940_000,
                updatedAt: "امروز · ۱۰:۱۰",
                summary: "جدول نتایج آزمایش خون ناشتا شامل FBS، HbA1c، کراتینین، eGFR و TSH با بازه مرجع استاندارد.",
                chunks: [
                    {
                        id: "ch-med-1",
                        position: 0,
                        section: "جدول نتایج بیوشیمی و هماتولوژی",
                        headingPath: "گزارش آزمایش خون > بیوشیمی و قند",
                        pageLabel: "صفحه ۱ · جدول آزمایش",
                        isTable: true,
                        llmContext: "بخش آزمایش خون ناشتا و قند سه ماهه (FBS, HbA1c, fasting blood sugar, هموگلوبین گلیکوزیله) و عملکرد کلیه (Creatinine, eGFR) بیمار ۴۴۲۱.",
                        text: "| شاخص آزمایش | مقدار ثبت‌شده | واحد | بازه مرجع | وضعیت |\n| --- | --- | --- | --- | --- |\n| FBS (قند خون ناشتا) | 138 | mg/dL | 70 - 99 | بالا |\n| HbA1c (قند سه‌ماهه) | 6.9 | % | < 5.7 | بالا (پیش‌دیابت/کنترل مرزی) |\n| Creatinine (کراتینین) | 1.05 | mg/dL | 0.7 - 1.3 | طبیعی |\n| eGFR | 78 | mL/min/1.73m2 | > 60 | طبیعی |\n| TSH | 2.4 | mIU/L | 0.4 - 4.0 | طبیعی |"
                    },
                    {
                        id: "ch-med-2",
                        position: 1,
                        section: "توصیه دارویی و پیگیری متخصص غدد",
                        headingPath: "گزارش آزمایش خون > طرح درمان و داروها",
                        pageLabel: "صفحه ۲ · نسخه",
                        llmContext: "برنامه دارویی بیمار شامل قرص Metformin 500mg متفورمین، آتورواستاتین Atorvastatin 20mg و زمان تکرار آزمایش سه‌ماهه.",
                        text: "با توجه به افزایش HbA1c به ۶.۹ درصد و قند خون ناشتای ۱۳۸، شروع داروی Metformin 500mg روزی دو نوبت همراه وعده غذایی و ادامه Atorvastatin 20mg شب‌ها تجویز شد. در صورت بروز علائم گوارشی یا افت قند، دوز به ۵۰۰ میلی‌گرم شبانه کاهش یابد و آزمایش HbA1c پس از ۱۲ هفته تکرار گردد."
                    }
                ]
            },
            {
                id: "doc-med-mri-1405",
                title: "گزارش تصویربرداری MRI ستون فقرات کمری.md",
                format: "markdown",
                folderId: "folder-lab",
                status: "ready",
                parseStrategy: "text_layer",
                chunkingPolicyVersion: "persian-v3-deep-zero-norm",
                sizeBytes: 42_000,
                updatedAt: "دیروز",
                summary: "گزارش رادیولوژی دیسک‌های بین‌مهره‌ای L4-L5 و L5-S1 و توصیه فیزیوتراپی.",
                chunks: [
                    {
                        id: "ch-mri-1",
                        position: 0,
                        section: "یافته‌های MRI کمری (Lumbar Spine)",
                        headingPath: "گزارش رادیولوژی > یافته‌های مهره‌های کمری",
                        pageLabel: "صفحه ۱",
                        llmContext: "گزارش ام آر آی کمر و بیرون‌زدگی دیسک L4-L5 و L5-S1، تنگی کانال نخاعی (spinal canal stenosis) و درد سیاتیک.",
                        text: "در سطح L4-L5 بیرون‌زدگی خفیف دیسک (Mild posterior disc bulging) بدون فشار شدید روی ریشه عصبی مشاهده می‌شود. در سطح L5-S1 فتق مرکزی دیسک با تماس ملایم با ریشه S1 چپ وجود دارد. علائم شکستگی یا ضایعه فضاگیر مشاهده نشد و درمان محافظه‌کارانه با فیزیوتراپی و ورزش‌های تقویتی کمر توصیه می‌گردد."
                    }
                ]
            }
        ],
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        threads: [
            {
                id: "thread-med-1",
                title: "بررسی قند خون ناشتا، HbA1c و دوز متفورمین",
                updatedAt: "امروز · ۱۰:۱۵",
                mode: "grounded",
                messages: []
            }
        ],
        artifacts: [],
        redlines: [],
        questionnaireRows: []
    }
];
const INITIAL_MODELS = [
    {
        id: "qwen3-8b-local",
        slot: "text_gen",
        name: "Qwen3 8B Instruct (GGUF · Q4_K_M)",
        provider: "محلی (llama.cpp)",
        quantization: "۴ بیتی بهینه",
        ramRequirement: "۶.۲ گیگابایت رم",
        contextWindow: "۳۲٬۰۰۰ توکن",
        isLocal: true,
        recommended: true
    },
    {
        id: "gemma3-12b-local",
        slot: "text_gen",
        name: "Gemma 3 12B Persian-Ready (GGUF)",
        provider: "محلی (llama.cpp)",
        quantization: "۴ بیتی متعادل",
        ramRequirement: "۸.۸ گیگابایت رم",
        contextWindow: "۶۴٬۰۰۰ توکن",
        isLocal: true
    },
    {
        id: "gemini-4-hydrogen",
        slot: "text_gen",
        name: "درگاه امن ابری (Gemini 4 Hydrogen)",
        provider: "دور (API امن)",
        quantization: "دقیق ابری",
        ramRequirement: "صفر (اجرای سرور)",
        contextWindow: "۱٬۰۰۰٬۰۰۰ توکن",
        isLocal: false
    },
    {
        id: "flux-schnell-local",
        slot: "image_gen",
        name: "FLUX.1 Schnell (تولید تصویر محلی)",
        provider: "محلی (llama.cpp)",
        quantization: "۸ بیتی",
        ramRequirement: "۱۰ گیگابایت رم",
        contextWindow: "۱۰۲۴×۱۰۲۴",
        isLocal: true,
        recommended: true
    },
    {
        id: "kokoro-82m-local",
        slot: "audio_gen",
        name: "Kokoro-82M + استودیوی پادکست محلی",
        provider: "محلی (ONNX / Whisper)",
        quantization: "سبک و سریع",
        ramRequirement: "۱.۱ گیگابایت رم",
        contextWindow: "دوگوینده",
        isLocal: true,
        recommended: true
    },
    {
        id: "whisper-v3-turbo",
        slot: "speech_to_text",
        name: "Whisper Large v3 Turbo (فارسی دقیق)",
        provider: "محلی (ONNX / Whisper)",
        quantization: "GGML · Q5",
        ramRequirement: "۲.۴ گیگابایت رم",
        contextWindow: "چندزبانه + فارسی",
        isLocal: true,
        recommended: true
    },
    {
        id: "bge-m3-embedder",
        slot: "embedder",
        name: "BGE-M3 Multilingual (برداری‌سازی فارسی)",
        provider: "محلی (ONNX / Whisper)",
        quantization: "FP16 محلی",
        ramRequirement: "۱.۸ گیگابایت رم",
        contextWindow: "۸٬۱۹۲ توکن",
        isLocal: true,
        recommended: true
    }
];
const INITIAL_SELECTED_MODELS = {
    text_gen: "qwen3-8b-local",
    image_gen: "flux-schnell-local",
    audio_gen: "kokoro-82m-local",
    speech_to_text: "whisper-v3-turbo",
    embedder: "bge-m3-embedder"
};
const INITIAL_CONNECTIONS = [
    {
        id: "conn-ollama",
        name: "سرور محلی Ollama",
        kind: "ollama",
        baseUrl: "http://127.0.0.1:11434/v1",
        status: "connected",
        enabled: true,
        modelsCount: 4
    },
    {
        id: "conn-vllm",
        name: "درگاه سازمانی OpenAI-Compatible (vLLM)",
        kind: "openai-compatible",
        baseUrl: "https://llm.internal.corp/v1",
        status: "untested",
        enabled: false,
        modelsCount: 2
    },
    {
        id: "conn-chatgpt",
        name: "اشتراک ChatGPT / Codex (OAuth اختیاری)",
        kind: "chatgpt-subscription",
        baseUrl: "https://api.openai.com/v1",
        status: "untested",
        enabled: false,
        modelsCount: 3
    }
];
const INITIAL_EGRESS_HOSTS = [
    {
        id: "eg-hf",
        host: "huggingface.co",
        purpose: "جست‌وجو و دریافت وزن مدل‌های محلی GGUF",
        allowed: false
    },
    {
        id: "eg-searx",
        host: "search.internal.local",
        purpose: "جست‌وجوی وب خصوصی از طریق سرور SearXNG سازمان",
        allowed: true
    },
    {
        id: "eg-gh",
        host: "api.github.com",
        purpose: "بررسی نسخه‌های امضاشده به‌روزرسانی نرم‌افزار",
        allowed: false
    }
];
const INITIAL_PLUGINS = [
    {
        id: "pl-web",
        name: "خوانشگر وب و رونوشت ویدیو (داخلی)",
        description: "استخراج متن صفحات وب و زیرنویس ویدیوها با اتصال مستقیم کاربر",
        transport: "داخلی · بدون مجوز",
        enabled: true,
        verified: true
    },
    {
        id: "pl-deepwiki",
        name: "DeepWiki MCP",
        description: "جست‌وجوی مستندات مخازن کد و معماری نرم‌افزار در حالت عامل هوشمند",
        transport: "MCP · Streamable HTTP",
        url: "https://mcp.deepwiki.com/mcp",
        enabled: false,
        verified: true
    },
    {
        id: "pl-notion",
        name: "همگام‌ساز اسناد Notion",
        description: "ورود انتخابی یادداشت‌ها و ویکی تیمی به کتابخانه محلی",
        transport: "MCP · OAuth محلی",
        url: "https://mcp.notion.com/mcp",
        enabled: false,
        verified: true
    }
];
const INITIAL_PERSIAN_RAG_CONFIG = {
    profile: "balanced",
    activeIndexId: "idx-gemini-1536",
    embeddingIndexes: [
        {
            id: "idx-gemini-1536",
            label: "Gemini Embedding 2 (۱۵۳۶ بُعدی · چندزبانه)",
            runnerKind: "gemini",
            baseUrl: "https://generativelanguage.googleapis.com/v1beta",
            modelId: "gemini-embedding-2",
            dimensions: 1536,
            sendDimensionsParam: true,
            cosineFloor: 0.48,
            semanticWeight: 0.65,
            queryPrefix: "",
            documentPrefix: "",
            maxTokens: 2048,
            state: "active",
            chunkCount: 0,
            createdAt: "پیش‌فرض سامانه"
        },
        {
            id: "idx-local-qwen-1024",
            label: "Qwen3-Embedding محلی (Ollama / vLLM · ۱۰۲۴ بُعد)",
            runnerKind: "openai_compatible",
            baseUrl: "http://127.0.0.1:11434/v1",
            modelId: "qwen3-embedding:0.6b",
            dimensions: 1024,
            sendDimensionsParam: true,
            cosineFloor: 0.42,
            semanticWeight: 0.65,
            queryPrefix: "Instruct: Given a Persian search query, retrieve relevant passages\nQuery: ",
            documentPrefix: "",
            maxTokens: 8192,
            state: "retired",
            chunkCount: 0,
            createdAt: "پروفایل آماده محلی"
        }
    ],
    utilityLlm: {
        providerKind: "gemini",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "gemini-4-hydrogen",
        enabled: true
    },
    visionParseLlm: {
        providerKind: "gemini",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "gemini-4-hydrogen",
        enabled: true
    },
    reranker: {
        providerKind: "llm_listwise",
        baseUrl: "http://127.0.0.1:8080/rerank",
        modelId: "BAAI/bge-reranker-v2-m3",
        enabled: true,
        candidatePool: 16
    },
    enableContextualChunking: true,
    enableNeighborExpansion: true,
    neighborWindowSize: 1,
    topK: 5,
    parentMaxTokens: 1400,
    childMaxTokens: 340,
    enableSemanticBoundarySplit: true,
    enableFullSchemaExtraction: true,
    privacyCloudGate: "warn"
};
}),
"[project]/lib/directory-tree.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/lib/global-library/policy-engine.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ALL_DOCUMENT_FORMATS",
    ()=>ALL_DOCUMENT_FORMATS,
    "DEFAULT_DIRECTORY_POLICY",
    ()=>DEFAULT_DIRECTORY_POLICY,
    "DEFAULT_GLOBAL_QUOTA_BYTES",
    ()=>DEFAULT_GLOBAL_QUOTA_BYTES,
    "GLOBAL_LIBRARY_DEK_ID",
    ()=>GLOBAL_LIBRARY_DEK_ID,
    "GLOBAL_LIBRARY_DOC_ID",
    ()=>GLOBAL_LIBRARY_DOC_ID,
    "MAX_GLOBAL_DOCUMENTS",
    ()=>MAX_GLOBAL_DOCUMENTS,
    "MAX_GLOBAL_FOLDERS",
    ()=>MAX_GLOBAL_FOLDERS,
    "SYSTEM_MAX_SINGLE_FILE_MB",
    ()=>SYSTEM_MAX_SINGLE_FILE_MB,
    "computeGlobalStorageStats",
    ()=>computeGlobalStorageStats,
    "computeSha256Hex",
    ()=>computeSha256Hex,
    "evaluateGlobalMutationPolicy",
    ()=>evaluateGlobalMutationPolicy,
    "evaluateGlobalUploadPolicy",
    ()=>evaluateGlobalUploadPolicy,
    "findDuplicateBySha256",
    ()=>findDuplicateBySha256,
    "isGlobalFolderSharedToWorkspaces",
    ()=>isGlobalFolderSharedToWorkspaces,
    "resolveEffectiveFolderPolicy",
    ()=>resolveEffectiveFolderPolicy,
    "sanitizeDirectoryPolicy",
    ()=>sanitizeDirectoryPolicy,
    "sanitizeSafeFilename",
    ()=>sanitizeSafeFilename
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
;
const GLOBAL_LIBRARY_DEK_ID = "__global_library__";
const GLOBAL_LIBRARY_DOC_ID = "main";
const DEFAULT_GLOBAL_QUOTA_BYTES = 250 * 1024 * 1024; // 250 MB
const MAX_GLOBAL_FOLDERS = 150;
const MAX_GLOBAL_DOCUMENTS = 300;
const SYSTEM_MAX_SINGLE_FILE_MB = 50;
const DEFAULT_DIRECTORY_POLICY = {
    allowUploads: true,
    readOnly: false,
    preventDelete: false,
    allowedFormats: null,
    maxFileSizeMb: null,
    maxTotalSizeMb: null,
    maxFiles: null,
    defaultSharedToWorkspaces: true,
    inheritPoliciesToChildren: true
};
const ALL_DOCUMENT_FORMATS = [
    "pdf",
    "docx",
    "xlsx",
    "pptx",
    "csv",
    "image",
    "epub",
    "note",
    "audio",
    "web",
    "markdown"
];
const VALID_FORMAT_SET = new Set(ALL_DOCUMENT_FORMATS);
// Unicode BiDi override/isolate controls that enable Trojan Source / disguised filename extensions.
const BIDI_CONTROL_REGEX = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g;
function clampOptionalPositiveNumber(raw, min, max) {
    if (raw === null || raw === undefined || raw === "") return null;
    const n = typeof raw === "number" ? raw : Number(raw);
    if (!Number.isFinite(n) || n <= 0) return null;
    return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
}
function sanitizeSafeFilename(raw) {
    const input = typeof raw === "string" ? raw : "";
    const hadBidiSpoof = BIDI_CONTROL_REGEX.test(input);
    const hadTraversal = input.includes("..") || input.includes("/") || input.includes("\\") || input.includes("\0");
    const cleaned = input.replace(BIDI_CONTROL_REGEX, "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[\\/]+/g, "_").replace(/\.\.+/g, ".").replace(/\s+/g, " ").trim().slice(0, 220);
    return {
        ok: cleaned.length > 0 && !hadTraversal,
        sanitized: cleaned || "سند_بدون_نام",
        hadBidiSpoof,
        hadTraversal
    };
}
function sanitizeDirectoryPolicy(raw, fallbackAllowUploads = true) {
    const obj = raw && typeof raw === "object" ? raw : {};
    let allowedFormats = null;
    if (Array.isArray(obj.allowedFormats)) {
        const filtered = Array.from(new Set(obj.allowedFormats.filter((f)=>typeof f === "string" && VALID_FORMAT_SET.has(f))));
        allowedFormats = filtered.length > 0 ? filtered : null;
    }
    return {
        allowUploads: typeof obj.allowUploads === "boolean" ? obj.allowUploads : fallbackAllowUploads,
        readOnly: obj.readOnly === true,
        preventDelete: obj.preventDelete === true,
        allowedFormats,
        maxFileSizeMb: clampOptionalPositiveNumber(obj.maxFileSizeMb, 0.1, SYSTEM_MAX_SINGLE_FILE_MB),
        maxTotalSizeMb: clampOptionalPositiveNumber(obj.maxTotalSizeMb, 1, 1024),
        maxFiles: clampOptionalPositiveNumber(obj.maxFiles, 1, MAX_GLOBAL_DOCUMENTS),
        defaultSharedToWorkspaces: obj.defaultSharedToWorkspaces !== false,
        inheritPoliciesToChildren: obj.inheritPoliciesToChildren !== false
    };
}
function intersectFormats(parentFormats, childFormats) {
    if (!parentFormats && !childFormats) return null;
    if (!parentFormats) return childFormats;
    if (!childFormats) return parentFormats;
    const set = new Set(childFormats);
    return parentFormats.filter((f)=>set.has(f));
}
function minNullable(a, b) {
    if (a === null) return b;
    if (b === null) return a;
    return Math.min(a, b);
}
function resolveEffectiveFolderPolicy(folderId, folders) {
    const base = {
        allowUploads: true,
        readOnly: false,
        preventDelete: false,
        allowedFormats: null,
        maxFileSizeMb: null,
        maxTotalSizeMb: null,
        maxFiles: null,
        defaultSharedToWorkspaces: true,
        inheritPoliciesToChildren: true
    };
    if (!folderId) return base;
    const chain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders);
    if (chain.length === 0) return base;
    const effective = {
        ...base
    };
    for(let idx = 0; idx < chain.length; idx += 1){
        const node = chain[idx];
        const isTarget = idx === chain.length - 1;
        const pol = sanitizeDirectoryPolicy(node.policy, node.allowUploads !== false);
        if (!isTarget && pol.inheritPoliciesToChildren === false) {
            continue;
        }
        if (isTarget) {
            effective.allowUploads = pol.allowUploads !== false && !effective.readOnly && !pol.readOnly;
            effective.inheritPoliciesToChildren = pol.inheritPoliciesToChildren !== false;
        } else if (pol.readOnly) {
            effective.allowUploads = false;
        }
        if (pol.readOnly) {
            if (!effective.readOnly && !isTarget) {
                effective.inheritedFromFolderName = node.name;
            }
            effective.readOnly = true;
        }
        if (pol.preventDelete) {
            if (!effective.preventDelete && !isTarget) {
                effective.inheritedFromFolderName = effective.inheritedFromFolderName ?? node.name;
            }
            effective.preventDelete = true;
        }
        if (pol.defaultSharedToWorkspaces === false) {
            if (effective.defaultSharedToWorkspaces && !isTarget) {
                effective.inheritedFromFolderName = effective.inheritedFromFolderName ?? node.name;
            }
            effective.defaultSharedToWorkspaces = false;
        }
        effective.allowedFormats = intersectFormats(effective.allowedFormats, pol.allowedFormats ?? null);
        effective.maxFileSizeMb = minNullable(effective.maxFileSizeMb, pol.maxFileSizeMb ?? null);
        effective.maxTotalSizeMb = minNullable(effective.maxTotalSizeMb, pol.maxTotalSizeMb ?? null);
        effective.maxFiles = minNullable(effective.maxFiles, pol.maxFiles ?? null);
    }
    return effective;
}
function evaluateGlobalUploadPolicy(params) {
    const { folderId, folders, existingDocuments, trashedDocuments = [], fileName, format, sizeBytes, quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES } = params;
    const safeName = sanitizeSafeFilename(fileName);
    const effectivePolicy = resolveEffectiveFolderPolicy(folderId, folders);
    if (!safeName.ok) {
        return {
            allowed: false,
            status: 400,
            code: "INVALID_FILENAME",
            reason: "نام فایل شامل کاراکترهای مسیر نامعتبر یا پیمایش پوشه (..) است.",
            sanitizedFileName: safeName.sanitized,
            effectivePolicy
        };
    }
    if (folderId) {
        const folder = folders.find((f)=>f.id === folderId);
        if (!folder) {
            return {
                allowed: false,
                status: 404,
                code: "FOLDER_NOT_FOUND",
                reason: "پوشه مقصد در مخزن سراسری یافت نشد.",
                sanitizedFileName: safeName.sanitized,
                effectivePolicy
            };
        }
    }
    const folderPath = folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(folderId, folders) : "ریشه مخزن سراسری";
    if (effectivePolicy.readOnly) {
        const inheritNote = effectivePolicy.inheritedFromFolderName ? ` (به ارث رسیده از پوشه «${effectivePolicy.inheritedFromFolderName}»)` : "";
        return {
            allowed: false,
            status: 403,
            code: "DIRECTORY_READ_ONLY",
            reason: `پوشه «${folderPath}» در حالت فقط‌خواندنی (قفل تغییر) است${inheritNote}.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    if (!effectivePolicy.allowUploads) {
        return {
            allowed: false,
            status: 403,
            code: "DIRECTORY_UPLOAD_DISABLED",
            reason: `بارگذاری مستقیم فایل در پوشه «${folderPath}» غیرفعال است. زیرپوشه‌ای مجاز انتخاب کنید.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    if (effectivePolicy.allowedFormats !== null && !effectivePolicy.allowedFormats.includes(format)) {
        const allowedText = effectivePolicy.allowedFormats.length > 0 ? effectivePolicy.allowedFormats.map((f)=>f.toUpperCase()).join("، ") : "هیچ قالبی";
        return {
            allowed: false,
            status: 415,
            code: "FORMAT_NOT_ALLOWED",
            reason: `قالب ${format.toUpperCase()} در پوشه «${folderPath}» مجاز نیست. قالب‌های مجاز: ${allowedText}.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    const safeBytes = Math.max(0, Number(sizeBytes) || 0);
    const maxSingleMb = Math.min(effectivePolicy.maxFileSizeMb ?? SYSTEM_MAX_SINGLE_FILE_MB, SYSTEM_MAX_SINGLE_FILE_MB);
    if (safeBytes > maxSingleMb * 1024 * 1024) {
        return {
            allowed: false,
            status: 413,
            code: "FILE_TOO_LARGE",
            reason: `حجم فایل از سقف مجاز این پوشه (${maxSingleMb} مگابایت) بیشتر است.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    if (folderId) {
        // Enforce maxFiles and maxTotalSizeMb on the target folder AND every inheriting ancestor
        // across its entire subtree so creating subfolders cannot bypass parent quotas.
        const chain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders);
        for(let idx = 0; idx < chain.length; idx += 1){
            const node = chain[idx];
            const isTarget = idx === chain.length - 1;
            const nodePol = sanitizeDirectoryPolicy(node.policy, node.allowUploads !== false);
            if (!isTarget && nodePol.inheritPoliciesToChildren === false) continue;
            const subtreeIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(node.id, folders));
            const docsInSubtree = existingDocuments.filter((d)=>d.folderId !== null && subtreeIds.has(d.folderId) && !d.deletedAt);
            const nodePath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(node.id, folders) || node.name;
            if (typeof nodePol.maxFiles === "number" && docsInSubtree.length + 1 > nodePol.maxFiles) {
                return {
                    allowed: false,
                    status: 403,
                    code: "FOLDER_FILE_LIMIT_EXCEEDED",
                    reason: `سقف تعداد فایل‌های پوشه «${nodePath}» (${nodePol.maxFiles} فایل) تکمیل شده است.`,
                    sanitizedFileName: safeName.sanitized,
                    folderPath,
                    effectivePolicy
                };
            }
            if (typeof nodePol.maxTotalSizeMb === "number") {
                const currentSubtreeBytes = docsInSubtree.reduce((acc, d)=>acc + Math.max(0, d.sizeBytes || 0), 0);
                if (currentSubtreeBytes + safeBytes > nodePol.maxTotalSizeMb * 1024 * 1024) {
                    return {
                        allowed: false,
                        status: 413,
                        code: "FOLDER_QUOTA_EXCEEDED",
                        reason: `ظرفیت مجاز پوشه «${nodePath}» (${nodePol.maxTotalSizeMb} مگابایت) تکمیل می‌شود.`,
                        sanitizedFileName: safeName.sanitized,
                        folderPath,
                        effectivePolicy
                    };
                }
            }
        }
    }
    const totalUsedBytes = [
        ...existingDocuments,
        ...trashedDocuments
    ].reduce((acc, d)=>acc + Math.max(0, d.sizeBytes || 0), 0);
    if (totalUsedBytes + safeBytes > quotaLimitBytes) {
        const quotaMb = Math.round(quotaLimitBytes / (1024 * 1024));
        return {
            allowed: false,
            status: 413,
            code: "GLOBAL_QUOTA_EXCEEDED",
            reason: `سقف کل فضای مخزن سراسری (${quotaMb} مگابایت) تکمیل شده است. ابتدا فایل‌های غیرضروری یا سطل بازیافت را پاک‌سازی کنید.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    return {
        allowed: true,
        status: 200,
        sanitizedFileName: safeName.sanitized,
        folderPath,
        effectivePolicy
    };
}
function evaluateGlobalMutationPolicy(folderId, folders, action) {
    if (!folderId) return {
        allowed: true,
        status: 200
    };
    const folder = folders.find((f)=>f.id === folderId);
    if (!folder) {
        return {
            allowed: false,
            status: 404,
            code: "FOLDER_NOT_FOUND",
            reason: "پوشه مورد نظر یافت نشد."
        };
    }
    const effective = resolveEffectiveFolderPolicy(folderId, folders);
    if (effective.readOnly) {
        return {
            allowed: false,
            status: 403,
            code: "DIRECTORY_READ_ONLY",
            reason: `پوشه «${folder.name}» در حالت فقط‌خواندنی است؛ ابتدا قفل فقط‌خواندنی را باز کنید.`
        };
    }
    if (action === "delete" && effective.preventDelete) {
        return {
            allowed: false,
            status: 403,
            code: "LEGAL_HOLD_ACTIVE",
            reason: `محافظت حذف (Legal Hold) روی پوشه «${folder.name}» فعال است؛ ابتدا این محافظت را با تأیید هویت غیرفعال کنید.`
        };
    }
    return {
        allowed: true,
        status: 200
    };
}
async function computeSha256Hex(input) {
    const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
    const copy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(copy).set(bytes);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", copy);
    return Array.from(new Uint8Array(digest)).map((b)=>b.toString(16).padStart(2, "0")).join("");
}
function findDuplicateBySha256(sha256, activeDocuments, trashedDocuments) {
    if (!sha256) return {
        matched: false
    };
    const normalized = sha256.trim().toLowerCase();
    if (normalized.length < 16) return {
        matched: false
    };
    const activeHit = activeDocuments.find((d)=>d.contentSha256?.toLowerCase() === normalized);
    if (activeHit) {
        return {
            matched: true,
            location: "active",
            document: activeHit
        };
    }
    const trashHit = trashedDocuments.find((d)=>d.contentSha256?.toLowerCase() === normalized);
    if (trashHit) {
        return {
            matched: true,
            location: "trash",
            document: trashHit
        };
    }
    return {
        matched: false
    };
}
function isGlobalFolderSharedToWorkspaces(folderId, folders) {
    if (!folderId) return true;
    const effective = resolveEffectiveFolderPolicy(folderId, folders);
    return effective.defaultSharedToWorkspaces !== false;
}
function computeGlobalStorageStats(activeDocuments, trashedDocuments, folders, quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES) {
    const activeBytes = activeDocuments.reduce((sum, d)=>sum + Math.max(0, d.sizeBytes || 0), 0);
    const trashedBytes = trashedDocuments.reduce((sum, d)=>sum + Math.max(0, d.sizeBytes || 0), 0);
    const totalBytes = activeBytes + trashedBytes;
    const usagePercent = quotaLimitBytes > 0 ? Math.min(100, Math.round(totalBytes / quotaLimitBytes * 1000) / 10) : 0;
    let sharedDocCount = 0;
    let stagingDocCount = 0;
    const topFolderMap = new Map();
    for (const doc of activeDocuments){
        const shared = isGlobalFolderSharedToWorkspaces(doc.folderId, folders);
        if (shared) sharedDocCount += 1;
        else stagingDocCount += 1;
        const crumbs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(doc.folderId, folders);
        const rootFolder = crumbs[0] ?? null;
        const key = rootFolder ? rootFolder.id : "__root__";
        const entry = topFolderMap.get(key) ?? {
            folderId: rootFolder ? rootFolder.id : null,
            name: rootFolder ? rootFolder.name : "ریشه مخزن سراسری",
            bytes: 0,
            docCount: 0
        };
        entry.bytes += Math.max(0, doc.sizeBytes || 0);
        entry.docCount += 1;
        topFolderMap.set(key, entry);
    }
    const byTopFolder = Array.from(topFolderMap.values()).sort((a, b)=>b.bytes - a.bytes);
    return {
        activeBytes,
        trashedBytes,
        totalBytes,
        quotaLimitBytes,
        usagePercent,
        activeDocCount: activeDocuments.length,
        sharedDocCount,
        stagingDocCount,
        trashedDocCount: trashedDocuments.length,
        byTopFolder
    };
}
}),
"[project]/lib/global-library/seed.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INITIAL_GLOBAL_DOCUMENTS",
    ()=>INITIAL_GLOBAL_DOCUMENTS,
    "INITIAL_GLOBAL_FOLDERS",
    ()=>INITIAL_GLOBAL_FOLDERS,
    "INITIAL_GLOBAL_LIBRARY",
    ()=>INITIAL_GLOBAL_LIBRARY
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-route] (ecmascript)");
;
const INITIAL_GLOBAL_FOLDERS = [
    {
        id: "gfolder-policies",
        name: "سیاست‌ها و استانداردهای سازمانی",
        parentId: null,
        description: "پوشه والد مرجع سازمان — بارگذاری مستقیم قفل است؛ اسناد مصوب را در زیرپوشه‌ها نگهداری کنید.",
        allowUploads: false,
        policy: {
            allowUploads: false,
            readOnly: false,
            preventDelete: false,
            allowedFormats: null,
            maxFileSizeMb: 25,
            maxTotalSizeMb: null,
            maxFiles: null,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-policies-security",
        name: "امنیت اطلاعات و انطباق",
        parentId: "gfolder-policies",
        description: "آیین‌نامه‌های مصوب امنیت اطلاعات و حاکمیت داده (محافظت حذف فعال، فقط PDF و DOCX).",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: true,
            allowedFormats: [
                "pdf",
                "docx",
                "markdown",
                "note"
            ],
            maxFileSizeMb: 15,
            maxTotalSizeMb: 80,
            maxFiles: 40,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-policies-templates",
        name: "الگوهای قراردادی و حقوقی مرجع",
        parentId: "gfolder-policies",
        description: "بندهای استاندارد محرمانگی، مالکیت فکری و SLA قابل استناد در تمام پرونده‌ها.",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: false,
            allowedFormats: [
                "docx",
                "pdf",
                "markdown",
                "note"
            ],
            maxFileSizeMb: 20,
            maxTotalSizeMb: 100,
            maxFiles: 50,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-data",
        name: "داده‌های پایه و تعرفه‌ها",
        parentId: null,
        description: "جداول نرخ‌نامه، شاخص‌های مالی و فایل‌های اکسل مشترک بین فضاهای کاری.",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: false,
            allowedFormats: [
                "xlsx",
                "csv",
                "pdf",
                "markdown"
            ],
            maxFileSizeMb: 20,
            maxTotalSizeMb: 100,
            maxFiles: 60,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-staging",
        name: "پیش‌نویس و بررسی اولیه (غیرمشترک)",
        parentId: null,
        description: "منطقه قرنطینه و بازبینی: فایل‌های این پوشه تا پیش از انتقال به پوشه‌های اصلی وارد گفت‌وگوهای فضاهای کاری نمی‌شوند.",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: false,
            allowedFormats: null,
            maxFileSizeMb: 25,
            maxTotalSizeMb: 60,
            maxFiles: 30,
            defaultSharedToWorkspaces: false,
            inheritPoliciesToChildren: true
        }
    }
];
const INITIAL_GLOBAL_DOCUMENTS = [
    {
        id: "gdoc-iso27001-policy",
        title: "سیاست جامع امنیت اطلاعات و کنترل دسترسی سازمانی ۱۴۰۵.pdf",
        format: "pdf",
        folderId: "gfolder-policies-security",
        folderPath: "سیاست‌ها و استانداردهای سازمانی / امنیت اطلاعات و انطباق",
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: "7c8e9b4a2f1d6c5e8a3b7d9f0c2e4a6b8d1f3a5c7e9b2d4f6a8c0e2a4b6d8f01",
        preventDelete: true,
        status: "ready",
        sizeBytes: 1_240_000,
        updatedAt: "امروز · ۱۰:۱۵",
        jalaliDate: "۱۴۰۵/۰۱/۱۵",
        isoDate: "2026-04-04",
        documentCategory: "corporate",
        summary: "سند مرجع سازمانی شامل الزامات رمزنگاری AES-256-GCM، سیاست نگهداری ۳ ساله لاگ‌های ممیزی، تأیید هویت دومرحله‌ای و منع ارسال داده محرمانه به سرویس‌های عمومی.",
        chunks: [
            {
                id: "gch-sec-1",
                section: "ماده ۲ — رمزنگاری داده‌ها در حالت ذخیره و انتقال",
                pageLabel: "صفحه ۴ · بند ۲-۱",
                text: "کلیه اسناد طبقه‌بندی‌شده سازمانی باید با الگوریتم AES-256-GCM و کلید اختصاصی کاربر رمزنگاری شوند. دوره بازبینی و چرخش کلیدهای رمزنگاری (DEK) حداکثر ۹۰ روز است و هر چرخش باید در گزارش ممیزی غیرقابل‌تغییر ثبت گردد."
            },
            {
                id: "gch-sec-2",
                section: "ماده ۵ — قوانین نگهداری و حذف ایمن اسناد",
                pageLabel: "صفحه ۹ · بند ۵-۳",
                text: "حذف مستقیم اسناد مرجع مجاز نیست؛ تمامی اسناد ابتدا به سطل بازیافت منتقل می‌شوند و حذف دائمی اسناد دارای محافظت قانونی (Legal Hold) تنها پس از تأیید هویت مجدد (Step-Up) مجاز خواهد بود."
            }
        ]
    },
    {
        id: "gdoc-master-nda-playbook",
        title: "راهنمای استاندارد بندهای محرمانگی و مالکیت فکری (Playbook).docx",
        format: "docx",
        folderId: "gfolder-policies-templates",
        folderPath: "سیاست‌ها و استانداردهای سازمانی / الگوهای قراردادی و حقوقی مرجع",
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: "4a1f9c2e7b5d8a0c3e6f9b1d4a7c0e3f6b9d2a5c8e1f4a7b0d3e6f9a2c5b8d12",
        preventDelete: false,
        status: "ready",
        sizeBytes: 512_000,
        updatedAt: "دیروز · ۱۶:۴۰",
        jalaliDate: "۱۴۰۵/۰۲/۱۰",
        isoDate: "2026-04-30",
        documentCategory: "legal",
        summary: "الگوی مصوب کمیته حقوقی برای سقف خسارت قراردادی (۱۰۰٪ مبلغ قرارداد)، مهلت اعلان نقض امنیت (حداکثر ۲۴ ساعت) و مالکیت انحصاری کارفرما بر خروجی‌های مدل.",
        chunks: [
            {
                id: "gch-nda-1",
                section: "بند استاندارد ۳ — اعلان رخداد امنیتی",
                pageLabel: "صفحه ۲ · بند ۳-۱",
                text: "پیمانکار مکلف است هرگونه دسترسی غیرمجاز یا رخداد امنیتی مرتبط با داده‌های کارفرما را حداکثر ظرف ۲۴ ساعت به‌صورت کتبی به مدیر امنیت اطلاعات اعلام کند."
            },
            {
                id: "gch-nda-2",
                section: "بند استاندارد ۶ — سقف مسئولیت و جبران خسارت",
                pageLabel: "صفحه ۵ · بند ۶-۲",
                text: "سقف مسئولیت قراردادی پیمانکار در قبال نقض محرمانگی نباید کمتر از ۱۰۰ درصد مبلغ کل قرارداد باشد و موارد نقض عمدی یا افشای داده مشمول سقف محدودیت خسارت نخواهد بود."
            }
        ]
    },
    {
        id: "gdoc-staging-draft-note",
        title: "پیش‌نویس بخشنامه داخلی ذخیره ابری (در انتظار تصویب)",
        format: "note",
        folderId: "gfolder-staging",
        folderPath: "پیش‌نویس و بررسی اولیه (غیرمشترک)",
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: "9f2e1d0c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2910",
        preventDelete: false,
        status: "ready",
        sizeBytes: 18_400,
        updatedAt: "۲ روز پیش",
        summary: "این پیش‌نویس در پوشه غیرمشترک نگهداری می‌شود و تا زمان انتقال به پوشه سیاست‌های مصوب، در گفت‌وگوهای فضاهای کاری استفاده نخواهد شد.",
        chunks: [
            {
                id: "gch-stage-1",
                section: "یادداشت بازبینی داخلی",
                pageLabel: "پیش‌نویس",
                text: "این متن صرفاً برای بازبینی اولیه در مخزن سراسری ذخیره شده است و به دلیل قرارگیری در پوشه «پیش‌نویس و بررسی اولیه» به‌طور خودکار از دامنه پژوهش فضاهای کاری خارج است."
            }
        ]
    }
];
const INITIAL_GLOBAL_LIBRARY = {
    id: "main",
    name: "مخزن سراسری",
    description: "مرکز امن مدیریت فایل‌ها و پوشه‌های مشترک در دسترس تمامی فضاهای کاری، گفت‌وگوها و ابزارها",
    updatedAt: "هم‌اکنون",
    quotaLimitBytes: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
    folders: INITIAL_GLOBAL_FOLDERS,
    trashedFolders: [],
    documents: INITIAL_GLOBAL_DOCUMENTS,
    trashedDocuments: []
};
}),
"[project]/lib/v2-preview-runtime/store.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getPreviewState",
    ()=>getPreviewState,
    "isValidSafeId",
    ()=>isValidSafeId,
    "persistPreviewState",
    ()=>persistPreviewState,
    "randomId",
    ()=>randomId,
    "resetPreviewStateForTests",
    ()=>resetPreviewStateForTests,
    "seedNewUserData",
    ()=>seedNewUserData,
    "sha256Hex",
    ()=>sha256Hex,
    "validatePreviewEgressUrl",
    ()=>validatePreviewEgressUrl
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/seed.ts [app-route] (ecmascript)");
;
;
;
;
;
const STATE_FILE = process.env.LENZ_PREVIEW_STATE_FILE || "/tmp/lenz-v2-preview-state.json";
const globalForStore = globalThis;
function createEmptyState() {
    return {
        users: {},
        sessions: {},
        workspaces: {},
        globalLibraries: {},
        settingsByUser: {},
        keyringsByUser: {},
        auditEventsByUser: {},
        grants: {},
        shareLinks: {},
        jobs: {},
        evalReportsByUser: {}
    };
}
function getPreviewState() {
    if (globalForStore.__lenzV2PreviewState) {
        return globalForStore.__lenzV2PreviewState;
    }
    try {
        if (__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].existsSync(STATE_FILE)) {
            const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].readFileSync(STATE_FILE, "utf8");
            const parsed = JSON.parse(raw);
            globalForStore.__lenzV2PreviewState = {
                ...createEmptyState(),
                ...parsed
            };
            return globalForStore.__lenzV2PreviewState;
        }
    } catch  {
    // Fall back to fresh state if temp snapshot was corrupted.
    }
    globalForStore.__lenzV2PreviewState = createEmptyState();
    return globalForStore.__lenzV2PreviewState;
}
function persistPreviewState() {
    const state = getPreviewState();
    try {
        const dir = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].dirname(STATE_FILE);
        if (!__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].existsSync(dir)) __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].mkdirSync(dir, {
            recursive: true
        });
        const tmp = `${STATE_FILE}.${process.pid}.${Date.now()}.tmp`;
        __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].writeFileSync(tmp, JSON.stringify(state), "utf8");
        __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].renameSync(tmp, STATE_FILE);
    } catch  {
    // Best-effort persistence in read-only environments.
    }
}
function resetPreviewStateForTests() {
    globalForStore.__lenzV2PreviewState = createEmptyState();
    try {
        if (__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].existsSync(STATE_FILE)) __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].unlinkSync(STATE_FILE);
    } catch  {
    // Ignore cleanup errors.
    }
}
function seedNewUserData(userId) {
    const state = getPreviewState();
    const hasAnyWorkspace = Object.values(state.workspaces).some((w)=>w.ownerId === userId);
    if (!hasAnyWorkspace) {
        for (const ws of __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_WORKSPACES"]){
            const cloned = JSON.parse(JSON.stringify(ws));
            const scopedId = `${ws.id}_${userId.slice(-6)}`;
            cloned.id = scopedId;
            state.workspaces[scopedId] = {
                ...cloned,
                ownerId: userId,
                airGapped: true,
                vaultServerIndexingOptIn: false,
                piiRedactionMode: "none"
            };
        }
    }
    if (!state.globalLibraries[userId]) {
        state.globalLibraries[userId] = JSON.parse(JSON.stringify(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$seed$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_GLOBAL_LIBRARY"]));
    }
    if (!state.settingsByUser[userId]) {
        state.settingsByUser[userId] = {
            airGapped: true,
            selectedModelsBySlot: {
                ...__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_SELECTED_MODELS"]
            },
            searxUrl: "http://127.0.0.1:8080",
            officeSupportEnabled: true,
            reduceMotion: "system",
            ragConfig: JSON.parse(JSON.stringify(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"])),
            egressRules: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_EGRESS_HOSTS"].map((h)=>({
                    ...h,
                    createdAt: new Date().toISOString()
                })),
            jobPacks: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_JOB_PACKS"].map((jp)=>({
                    ...jp,
                    enabled: true,
                    manifest: {
                        name: jp.name,
                        kind: jp.kind,
                        version: jp.version,
                        description: jp.description
                    },
                    rules: jp.kind === "word-clauses/1" ? [
                        {
                            id: `${jp.id}_r1`,
                            title: "سقف مسئولیت قراردادی",
                            severity: "بالا",
                            pattern: "مسئولیت نامحدود|خسارت نامحدود",
                            guidance: "سقف مسئولیت طرفین را به ارزش کل قرارداد یا ۱۲ ماه حق‌الزحمه محدود کنید."
                        },
                        {
                            id: `${jp.id}_r2`,
                            title: "محرمانگی و مالکیت فکری",
                            severity: "متوسط",
                            pattern: "مالکیت فکری|محرمانگی|NDA",
                            guidance: "مدت تعهد محرمانگی را به ۳ تا ۵ سال پس از خاتمه قرارداد مشخص کنید."
                        }
                    ] : [
                        {
                            id: `${jp.id}_r1`,
                            title: "الزام پاسخ مستند در پرسشنامه امنیتی",
                            severity: "متوسط",
                            pattern: "ISO|رمزنگاری|دسترسی",
                            guidance: "هر پاسخ «بله» باید همراه با نقل‌قول مستقیم از سند سیاستی باشد."
                        }
                    ]
                })),
            mcpServers: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PLUGINS"].map((p)=>({
                    ...p,
                    url: p.url || "http://127.0.0.1:8787/mcp",
                    status: p.verified ? "connected" : "untested",
                    discoveredTools: p.verified ? [
                        {
                            name: p.id.includes("search") ? "search_web_index" : "inspect_document_structure",
                            description: p.description,
                            inputSchema: {
                                type: "object",
                                properties: {
                                    query: {
                                        type: "string"
                                    }
                                }
                            }
                        }
                    ] : [],
                    lastSyncedAt: p.verified ? new Date().toISOString() : null,
                    lastError: null
                })),
            connections: JSON.parse(JSON.stringify(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_CONNECTIONS"]))
        };
    }
    if (!state.auditEventsByUser[userId]) {
        state.auditEventsByUser[userId] = [];
    }
    persistPreviewState();
}
function randomId(prefix) {
    return `${prefix}_${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(8).toString("hex")}`;
}
function sha256Hex(value) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash("sha256").update(value).digest("hex");
}
function isValidSafeId(id) {
    return /^[a-zA-Z0-9_\-.]{1,128}$/.test(id);
}
const PRIVATE_IP_PATTERNS = [
    /^10\./,
    /^127\./,
    /^169\.254\./,
    /^172\.(1[6-9]|2\d|3[0-1])\./,
    /^192\.168\./,
    /^0\./,
    /^::1$/,
    /^fc/i,
    /^fd/i,
    /^fe80/i
];
function hostMatchesPattern(host, pattern) {
    const h = host.toLowerCase();
    const p = pattern.trim().toLowerCase();
    if (!p) return false;
    if (p.startsWith("*.")) {
        const suffix = p.slice(1);
        return h.endsWith(suffix) && h.length > suffix.length;
    }
    return h === p;
}
function validatePreviewEgressUrl(rawUrl, options = {}) {
    let parsed;
    try {
        parsed = new URL(rawUrl.trim());
    } catch  {
        return {
            valid: false,
            error: "نشانی URL معتبر نیست."
        };
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return {
            valid: false,
            error: "تنها پروتکل‌های http و https مجاز هستند."
        };
    }
    if (parsed.username || parsed.password) {
        return {
            valid: false,
            error: "اطلاعات احراز هویت درون URL مجاز نیست."
        };
    }
    const host = parsed.hostname.toLowerCase();
    const isLoopback = host === "localhost" || host === "127.0.0.1" || host === "::1";
    const isPrivateIp = PRIVATE_IP_PATTERNS.some((re)=>re.test(host));
    if (isPrivateIp && !(options.allowLoopback && isLoopback)) {
        return {
            valid: false,
            error: "دسترسی به نشانی‌های شبکه داخلی و متادیتا مسدود است (SSRF)."
        };
    }
    if (host === "metadata.google.internal" || host.endsWith(".internal")) {
        return {
            valid: false,
            error: "دسترسی به میزبان‌های داخلی زیرساخت مسدود است."
        };
    }
    const ceilingRaw = (options.serverCeilingEnv ? process.env[options.serverCeilingEnv] : "") || process.env.ALLOWED_OUTBOUND_HOSTS || "";
    const ceilingHosts = ceilingRaw.split(",").map((s)=>s.trim()).filter(Boolean);
    if (ceilingHosts.length > 0 && !ceilingHosts.some((pat)=>hostMatchesPattern(host, pat))) {
        return {
            valid: false,
            error: `میزبان «${host}» در فهرست سقف امنیتی سرور مجاز نیست.`
        };
    }
    if (options.userAllowlist && options.userAllowlist.length > 0) {
        const matched = options.userAllowlist.some((pat)=>hostMatchesPattern(host, pat));
        if (!matched && !(options.allowLoopback && isLoopback)) {
            return {
                valid: false,
                error: `میزبان «${host}» در فهرست خروج شبکه مجاز فعال نیست.`
            };
        }
    }
    return {
        valid: true,
        normalized: parsed.toString()
    };
}
}),
"[project]/lib/v2-preview-runtime/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "REFRESH_COOKIE_NAME",
    ()=>REFRESH_COOKIE_NAME,
    "handlePreviewAuthRoute",
    ()=>handlePreviewAuthRoute,
    "hashPassword",
    ()=>hashPassword,
    "issueAccessToken",
    ()=>issueAccessToken,
    "requireFreshPreviewUser",
    ()=>requireFreshPreviewUser,
    "requirePreviewUser",
    ()=>requirePreviewUser,
    "validatePasswordStrength",
    ()=>validatePasswordStrength,
    "verifyAccessToken",
    ()=>verifyAccessToken,
    "verifyPassword",
    ()=>verifyPassword
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/store.ts [app-route] (ecmascript)");
;
;
;
const REFRESH_COOKIE_NAME = "lenz_refresh_token";
const ACCESS_TTL_SEC = 900; // 15 minutes
const REFRESH_TTL_SEC = 14 * 24 * 3600; // 14 days
const STEP_UP_MAX_AGE_SEC = 600; // 10 minutes
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 32;
const globalSecretHolder = globalThis;
function getTokenSecret() {
    const fromEnv = process.env.AUTH_TOKEN_SECRET?.trim();
    if (fromEnv && fromEnv.length >= 16) return fromEnv;
    if (!globalSecretHolder.__lenzPreviewTokenSecret) {
        globalSecretHolder.__lenzPreviewTokenSecret = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash("sha256").update(`lenz-preview-secret:${process.cwd()}`).digest("hex");
    }
    return globalSecretHolder.__lenzPreviewTokenSecret;
}
function validatePasswordStrength(password) {
    if (!password || password.length < 10) {
        return "گذرواژه باید حداقل ۱۰ کاراکتر باشد.";
    }
    if (password.length > 128) {
        return "گذرواژه نمی‌تواند بیش از ۱۲۸ کاراکتر باشد.";
    }
    const classes = [
        /[a-z]/.test(password),
        /[A-Z]/.test(password),
        /\d/.test(password),
        /[^a-zA-Z0-9]/.test(password)
    ].filter(Boolean).length;
    if (classes < 3) {
        return "گذرواژه باید حداقل شامل ۳ گروه از حروف کوچک، بزرگ، اعداد و علائم باشد.";
    }
    return null;
}
function hashPassword(password) {
    const salt = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(16);
    const derived = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].scryptSync(password, salt, SCRYPT_KEYLEN, {
        N: SCRYPT_N,
        r: SCRYPT_R,
        p: SCRYPT_P
    });
    return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}
function verifyPassword(password, encoded) {
    try {
        const parts = encoded.split("$");
        if (parts.length !== 6 || parts[0] !== "scrypt") return false;
        const N = Number(parts[1]);
        const r = Number(parts[2]);
        const p = Number(parts[3]);
        const salt = Buffer.from(parts[4], "base64url");
        const expected = Buffer.from(parts[5], "base64url");
        const derived = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].scryptSync(password, salt, expected.length, {
            N,
            r,
            p
        });
        return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].timingSafeEqual(derived, expected);
    } catch  {
        return false;
    }
}
function issueAccessToken(user, sessionId) {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({
        alg: "HS256",
        typ: "JWT"
    })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({
        sub: user.id,
        email: user.email,
        name: user.displayName,
        role: user.systemRole,
        sid: sessionId,
        auth_time: user.lastAuthAt || now,
        iat: now,
        exp: now + ACCESS_TTL_SEC
    })).toString("base64url");
    const sig = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHmac("sha256", getTokenSecret()).update(`${header}.${payload}`).digest("base64url");
    return `${header}.${payload}.${sig}`;
}
function verifyAccessToken(token) {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const [header, payloadB64, sig] = parts;
        const expectedSig = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHmac("sha256", getTokenSecret()).update(`${header}.${payloadB64}`).digest("base64url");
        const a = Buffer.from(sig);
        const b = Buffer.from(expectedSig);
        if (a.length !== b.length || !__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].timingSafeEqual(a, b)) return null;
        const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
        const now = Math.floor(Date.now() / 1000);
        if (typeof payload.exp !== "number" || payload.exp <= now) return null;
        const uid = String(payload.sub || "");
        const sid = String(payload.sid || "");
        const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
        const user = state.users[uid];
        const session = state.sessions[sid];
        if (!user || !user.isActive || !session || session.revokedAt !== null || session.expiresAt <= now) {
            return null;
        }
        return {
            uid: user.id,
            email: user.email,
            displayName: user.displayName,
            systemRole: user.systemRole,
            sid: session.id,
            authTime: typeof payload.auth_time === "number" ? payload.auth_time : user.lastAuthAt,
            iat: Number(payload.iat || now),
            exp: payload.exp
        };
    } catch  {
        return null;
    }
}
function requirePreviewUser(request) {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
        return {
            error: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "احراز هویت الزامی است.",
                code: "AUTH_REQUIRED"
            }, {
                status: 401,
                headers: {
                    "Cache-Control": "no-store"
                }
            })
        };
    }
    const verified = verifyAccessToken(token);
    if (!verified) {
        return {
            error: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نشست شما منقضی شده است. لطفاً مجدداً وارد شوید.",
                code: "TOKEN_EXPIRED"
            }, {
                status: 401,
                headers: {
                    "Cache-Control": "no-store"
                }
            })
        };
    }
    return {
        user: verified
    };
}
function requireFreshPreviewUser(request) {
    const base = requirePreviewUser(request);
    if ("error" in base) return base;
    const now = Math.floor(Date.now() / 1000);
    if (now - base.user.authTime > STEP_UP_MAX_AGE_SEC) {
        return {
            error: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "برای این عملیات حساس، تأیید هویت مجدد الزامی است.",
                code: "STEP_UP_REQUIRED"
            }, {
                status: 403,
                headers: {
                    "Cache-Control": "no-store"
                }
            })
        };
    }
    return base;
}
function setRefreshCookie(resp, request, refreshToken) {
    const isHttps = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
    resp.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        path: "/api/v2/auth",
        maxAge: REFRESH_TTL_SEC,
        sameSite: isHttps ? "none" : "lax",
        secure: isHttps
    });
}
function clearRefreshCookie(resp) {
    resp.cookies.set(REFRESH_COOKIE_NAME, "", {
        httpOnly: true,
        path: "/api/v2/auth",
        maxAge: 0,
        sameSite: "lax"
    });
}
function serializeUser(user) {
    return {
        uid: user.id,
        email: user.email,
        displayName: user.displayName,
        systemRole: user.systemRole,
        authTime: user.lastAuthAt,
        createdAt: user.createdAt
    };
}
function createSessionAndToken(request, user) {
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    const refreshToken = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(32).toString("base64url");
    const sessionId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("sess");
    const nowSec = Math.floor(Date.now() / 1000);
    state.sessions[sessionId] = {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(refreshToken),
        userAgent: (request.headers.get("user-agent") || "").slice(0, 240),
        ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
        expiresAt: nowSec + REFRESH_TTL_SEC,
        revokedAt: null,
        createdAt: new Date().toISOString()
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
    const accessToken = issueAccessToken(user, sessionId);
    return {
        accessToken,
        refreshToken,
        sessionId
    };
}
async function handlePreviewAuthRoute(request, subPath) {
    const method = request.method.toUpperCase();
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    const allowRegistration = (process.env.ALLOW_SELF_REGISTRATION ?? "true").trim().toLowerCase() !== "false";
    if (subPath === "/auth/bootstrap-status" && method === "GET") {
        const userCount = Object.keys(state.users).length;
        const hasSessionCookie = Boolean(request.cookies.get(REFRESH_COOKIE_NAME)?.value?.trim());
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            needsBootstrap: userCount === 0,
            allowSelfRegistration: allowRegistration,
            userCount,
            hasSessionCookie
        }, {
            headers: {
                "Cache-Control": "no-store"
            }
        });
    }
    if (subPath === "/auth/bootstrap-admin" && method === "POST") {
        if (Object.keys(state.users).length > 0) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "مدیر اولیه سامانه قبلاً ایجاد شده است."
            }, {
                status: 409,
                headers: {
                    "Cache-Control": "no-store"
                }
            });
        }
        const body = await request.json().catch(()=>({}));
        const email = String(body.email || "").trim().toLowerCase();
        const displayName = String(body.displayName || body.display_name || "").trim() || "مدیر سامانه";
        const password = String(body.password || "");
        if (!email.includes("@") || email.length < 5) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نشانی ایمیل معتبر نیست."
            }, {
                status: 400
            });
        }
        const pwErr = validatePasswordStrength(password);
        if (pwErr) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: pwErr
            }, {
                status: 400
            });
        }
        const nowSec = Math.floor(Date.now() / 1000);
        const user = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("usr"),
            email,
            displayName: displayName.slice(0, 120),
            passwordHash: hashPassword(password),
            systemRole: "admin",
            isActive: true,
            lastAuthAt: nowSec,
            createdAt: new Date().toISOString()
        };
        state.users[user.id] = user;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(user.id);
        const { accessToken, refreshToken } = createSessionAndToken(request, user);
        const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            accessToken,
            expiresIn: ACCESS_TTL_SEC,
            user: serializeUser(user)
        }, {
            status: 201,
            headers: {
                "Cache-Control": "no-store"
            }
        });
        setRefreshCookie(resp, request, refreshToken);
        return resp;
    }
    if (subPath === "/auth/register" && method === "POST") {
        if (Object.keys(state.users).length === 0) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "ابتدا حساب مدیر اولیه سامانه را ایجاد کنید."
            }, {
                status: 409
            });
        }
        if (!allowRegistration) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "ثبت‌نام آزاد توسط مدیر سامانه غیرفعال شده است."
            }, {
                status: 403
            });
        }
        const body = await request.json().catch(()=>({}));
        const email = String(body.email || "").trim().toLowerCase();
        const displayName = String(body.displayName || body.display_name || "").trim() || email.split("@")[0];
        const password = String(body.password || "");
        if (!email.includes("@") || email.length < 5) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نشانی ایمیل معتبر نیست."
            }, {
                status: 400
            });
        }
        if (Object.values(state.users).some((u)=>u.email === email)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "این نشانی ایمیل قبلاً ثبت شده است."
            }, {
                status: 409
            });
        }
        const pwErr = validatePasswordStrength(password);
        if (pwErr) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: pwErr
            }, {
                status: 400
            });
        }
        const nowSec = Math.floor(Date.now() / 1000);
        const user = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("usr"),
            email,
            displayName: displayName.slice(0, 120),
            passwordHash: hashPassword(password),
            systemRole: "member",
            isActive: true,
            lastAuthAt: nowSec,
            createdAt: new Date().toISOString()
        };
        state.users[user.id] = user;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(user.id);
        const { accessToken, refreshToken } = createSessionAndToken(request, user);
        const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            accessToken,
            expiresIn: ACCESS_TTL_SEC,
            user: serializeUser(user)
        }, {
            status: 201,
            headers: {
                "Cache-Control": "no-store"
            }
        });
        setRefreshCookie(resp, request, refreshToken);
        return resp;
    }
    if (subPath === "/auth/login" && method === "POST") {
        const body = await request.json().catch(()=>({}));
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");
        const user = Object.values(state.users).find((u)=>u.email === email);
        if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "ایمیل یا گذرواژه نادرست است."
            }, {
                status: 401,
                headers: {
                    "Cache-Control": "no-store"
                }
            });
        }
        user.lastAuthAt = Math.floor(Date.now() / 1000);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(user.id);
        const { accessToken, refreshToken } = createSessionAndToken(request, user);
        const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            accessToken,
            expiresIn: ACCESS_TTL_SEC,
            user: serializeUser(user)
        }, {
            headers: {
                "Cache-Control": "no-store"
            }
        });
        setRefreshCookie(resp, request, refreshToken);
        return resp;
    }
    if (subPath === "/auth/refresh" && method === "POST") {
        const rawCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value || "";
        if (!rawCookie) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "کوکی نشست یافت نشد."
            }, {
                status: 401
            });
        }
        const tokenHash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(rawCookie);
        const nowSec = Math.floor(Date.now() / 1000);
        const existing = Object.values(state.sessions).find((s)=>s.refreshTokenHash === tokenHash);
        if (!existing || existing.revokedAt !== null || existing.expiresAt <= nowSec) {
            const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نشست منقضی یا ابطال شده است."
            }, {
                status: 401
            });
            clearRefreshCookie(resp);
            return resp;
        }
        const user = state.users[existing.userId];
        if (!user || !user.isActive) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "حساب کاربری غیرفعال است."
            }, {
                status: 401
            });
        }
        // Rotate refresh token on every refresh
        existing.revokedAt = nowSec;
        const { accessToken, refreshToken } = createSessionAndToken(request, user);
        const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            accessToken,
            expiresIn: ACCESS_TTL_SEC,
            user: serializeUser(user)
        }, {
            headers: {
                "Cache-Control": "no-store"
            }
        });
        setRefreshCookie(resp, request, refreshToken);
        return resp;
    }
    if (subPath === "/auth/logout" && method === "POST") {
        const rawCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value || "";
        if (rawCookie) {
            const tokenHash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(rawCookie);
            const sess = Object.values(state.sessions).find((s)=>s.refreshTokenHash === tokenHash);
            if (sess) {
                sess.revokedAt = Math.floor(Date.now() / 1000);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            }
        }
        const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            loggedOut: true
        }, {
            headers: {
                "Cache-Control": "no-store"
            }
        });
        clearRefreshCookie(resp);
        return resp;
    }
    if (subPath === "/auth/logout-all" && method === "POST") {
        const auth = requirePreviewUser(request);
        if ("error" in auth) return auth.error;
        const nowSec = Math.floor(Date.now() / 1000);
        let revokedCount = 0;
        for (const s of Object.values(state.sessions)){
            if (s.userId === auth.user.uid && s.revokedAt === null) {
                s.revokedAt = nowSec;
                revokedCount += 1;
            }
        }
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        const resp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            loggedOutAll: true,
            revokedSessions: revokedCount
        });
        clearRefreshCookie(resp);
        return resp;
    }
    if (subPath === "/auth/me" && method === "GET") {
        const auth = requirePreviewUser(request);
        if ("error" in auth) return auth.error;
        const user = state.users[auth.user.uid];
        if (!user) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "کاربر یافت نشد."
        }, {
            status: 404
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            user: serializeUser(user)
        });
    }
    if (subPath === "/auth/reauth" && method === "POST") {
        const auth = requirePreviewUser(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const password = String(body.password || "");
        const user = state.users[auth.user.uid];
        if (!user || !verifyPassword(password, user.passwordHash)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "گذرواژه وارد شده نادرست است."
            }, {
                status: 401
            });
        }
        user.lastAuthAt = Math.floor(Date.now() / 1000);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        const accessToken = issueAccessToken(user, auth.user.sid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            accessToken,
            expiresIn: ACCESS_TTL_SEC,
            user: serializeUser(user)
        });
    }
    if (subPath === "/auth/change-password" && method === "POST") {
        const auth = requireFreshPreviewUser(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const currentPassword = String(body.currentPassword || body.current_password || "");
        const newPassword = String(body.newPassword || body.new_password || "");
        const user = state.users[auth.user.uid];
        if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "گذرواژه فعلی نادرست است."
            }, {
                status: 401
            });
        }
        const pwErr = validatePasswordStrength(newPassword);
        if (pwErr) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: pwErr
        }, {
            status: 400
        });
        user.passwordHash = hashPassword(newPassword);
        user.lastAuthAt = Math.floor(Date.now() / 1000);
        const nowSec = Math.floor(Date.now() / 1000);
        for (const s of Object.values(state.sessions)){
            if (s.userId === user.id && s.id !== auth.user.sid && s.revokedAt === null) {
                s.revokedAt = nowSec;
            }
        }
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        const accessToken = issueAccessToken(user, auth.user.sid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            changed: true,
            accessToken,
            expiresIn: ACCESS_TTL_SEC,
            user: serializeUser(user)
        });
    }
    return null;
}
}),
"[project]/lib/research-engine.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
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
    const subtreeFolderIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, folders));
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
    const subtreeFolderIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, folders));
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
const NEGATIVE_COMPLIANCE_RE = /(?<![\u0600-\u06FF\u200c])(?:پشتیبانی\s*نمی‌?شود|انجام\s*نمی‌?شود|اعمال\s*نمی‌?شود|اجرا\s*نمی‌?شود|ارائه\s*نمی‌?شود|مجاز\s*نیست|ممنوع\s*است|ممنوعیت|فاقد\s+|عدم\s+(?:پشتیبانی|وجود|انطباق|تطابق)|ندارد|نمی‌?باشد|خیر)(?![\u0600-\u06FF\u200c])|\b(?:not\s+supported|prohibited|does\s+not|not\s+implemented|no\s+support)\b/i;
const PARTIAL_COMPLIANCE_RE = /(?<![\u0600-\u06FF\u200c])(?:به‌?صورت\s*محدود|به‌?طور\s*جزئی|در\s*حال\s*پیاده‌?سازی|در\s*نقشه\s*راه|فقط\s*در\s*نسخه|صرفاً\s*در\s*حالت|مشروط\s*به|بخشی\s*از)(?![\u0600-\u06FF\u200c])|\b(?:partially|planned|in\s+progress|optional)\b/i;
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
            summary: `برش و جداسازی بخش‌های کلیدی از «${baseName}» در یک نسخه تازه.`,
            section: "صفحات تفکیک‌شده"
        },
        "pdf-watermark": {
            title: customTitle?.trim() || `${baseName} (محرمانه · واترمارک).pdf`,
            format: "pdf",
            summary: "نسخه جدید با برچسب «محرمانه — استفاده داخلی» روی تمام بخش‌ها.",
            section: "نسخه محرمانه با واترمارک"
        },
        "pdf-page-numbers": {
            title: customTitle?.trim() || `${baseName} (شماره‌گذاری فارسی).pdf`,
            format: "pdf",
            summary: "افزودن شماره‌صفحه فارسی به بخش‌های سند بدون تغییر در متن اصلی.",
            section: "شماره‌گذاری صفحات"
        },
        "office-to-pdf": {
            title: customTitle?.trim() || `${baseName} (خروجی PDF).pdf`,
            format: "pdf",
            summary: "نسخه استاندارد آماده چاپ و ارائه استخراج‌شده از متن و جداول سند اداری.",
            section: "خروجی استاندارد سند"
        },
        "spreadsheet-analysis": {
            title: customTitle?.trim() || `تحلیل داده‌ها و شاخص‌ها — ${baseName}.xlsx`,
            format: "xlsx",
            summary: "کاربرگ تحلیلی شامل آمار واقعی ردیف‌ها، مجموع‌ها، میانگین‌ها و شاخص‌های استخراج‌شده.",
            section: "نتایج تحلیل صفحه‌گسترده"
        }
    };
    const chosen = configMap[operation];
    const isGlobalFirst = first?.origin === "global";
    const mergedTables = sourceDocs.flatMap((d)=>d.extractedTables ?? []).slice(0, 60);
    const mergedFacts = sourceDocs.flatMap((d)=>d.extractedFacts ?? []).slice(0, 500);
    const transformedChunks = [];
    if (operation === "spreadsheet-analysis") {
        const statLines = [
            `تعداد اسناد بررسی‌شده: ${toPersianDigits(sourceDocs.length)}`,
            `تعداد کل جداول استخراج‌شده: ${toPersianDigits(mergedTables.length)}`,
            `تعداد کل اقلام عددی ساختاریافته: ${toPersianDigits(mergedFacts.length)}`
        ];
        for (const tbl of mergedTables.slice(0, 12)){
            const colStats = [];
            for (const h of tbl.headers){
                const nums = [];
                for (const r of tbl.rows){
                    const rawVal = String(r[h] ?? "").replace(/[۰-۹]/g, (ch)=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(ch))).replace(/[٠-٩]/g, (ch)=>String("٠١٢٣٤٥٦٧٨٩".indexOf(ch))).replace(/[,٬\s]/g, "");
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
                    colStats.push(`${h}: تعداد=${toPersianDigits(nums.length)}، مجموع=${toPersianDigits(Number(sum.toFixed(2)).toLocaleString("en-US"))}، میانگین=${toPersianDigits(Number(avg.toFixed(2)).toLocaleString("en-US"))}، کمینه=${toPersianDigits(min)}، بیشینه=${toPersianDigits(max)}`);
                }
            }
            statLines.push(`جدول «${tbl.sheetName || tbl.documentTitle || tbl.id}» (${toPersianDigits(tbl.rows.length)} ردیف): ${colStats.length > 0 ? colStats.join(" | ") : "ستون عددی قابل‌تجمیع یافت نشد."}`);
        }
        transformedChunks.push({
            id: `ch-${id}-stats`,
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
            const prefix = operation === "pdf-watermark" ? "[محرمانه — استفاده داخلی] " : operation === "pdf-merge" ? `[منبع: ${formatFilenameParts(doc.title).base}] ` : "";
            const pageLabel = operation === "pdf-page-numbers" ? `صفحه ${toPersianDigits(runningPage)}` : chunk.pageLabel || `بخش ${toPersianDigits(runningPage)}`;
            transformedChunks.push({
                id: `ch-${id}-${runningPage}`,
                section: chunk.section || chosen.section,
                pageLabel,
                text: `${prefix}${chunk.text}`.slice(0, 6000)
            });
            runningPage += 1;
        }
    }
    if (transformedChunks.length === 0) {
        const combinedExcerpt = sourceDocs.slice(0, 3).map((d)=>`${formatFilenameParts(d.title).base}: ${d.summary}`).join(" | ") || "تبدیل محلی با موفقیت انجام شد.";
        transformedChunks.push({
            id: `ch-${id}-0`,
            section: chosen.section,
            pageLabel: "نسخه خروجی تازه",
            text: `${chosen.summary} منابع پایه: ${combinedExcerpt}`
        });
    }
    return {
        id,
        title: chosen.title,
        format: chosen.format,
        folderId: isGlobalFirst ? null : first?.folderId ?? null,
        folderPath: isGlobalFirst ? undefined : first?.folderPath,
        origin: "workspace",
        status: "ready",
        sizeBytes: Math.max(4096, transformedChunks.reduce((acc, c)=>acc + c.text.length * 2, 0)),
        updatedAt: "هم‌اکنون",
        summary: `${chosen.summary} (${toPersianDigits(transformedChunks.length)} بخش پردازش‌شده)`,
        chunks: transformedChunks,
        extractedTables: mergedTables.length > 0 ? mergedTables : undefined,
        extractedFacts: mergedFacts.length > 0 ? mergedFacts : undefined
    };
}
function filterVaultDocuments(documents, query, formatFilter, activeFolderId, folders = [], includeSubfolders = true) {
    const normQuery = normalizePersianText(query);
    const allowedSubtreeIds = activeFolderId && activeFolderId !== "__root__" ? new Set(includeSubfolders ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(activeFolderId, folders) : [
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
        const folderLabel = doc.folderPath || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(doc.folderId, folders);
        const haystack = normalizePersianText(`${doc.title} ${doc.summary} ${folderLabel} ${doc.chunks.map((c)=>`${c.section} ${c.text}`).join(" ")}`);
        return haystack.includes(normQuery);
    });
}
function synthesizeArtifactFromDocs(kind, title, scopedDocs) {
    const usableDocs = scopedDocs.filter((d)=>d.status === "ready" && !d.deletedAt);
    const firstDoc = usableDocs[0];
    const baseId = `art-${Date.now()}`;
    const createdAt = "هم‌اکنون";
    const totalChunks = usableDocs.reduce((sum, d)=>sum + d.chunks.length, 0);
    const totalTables = usableDocs.reduce((sum, d)=>sum + (d.extractedTables?.length ?? 0), 0);
    if (kind === "mindmap") {
        return {
            id: baseId,
            kind,
            title: title.trim() || "نقشه ذهنی ساختار دانش",
            createdAt,
            sourceCount: usableDocs.length,
            summary: `نقشه مفهومی مستخرج از ${toPersianDigits(usableDocs.length)} سند فعال (${toPersianDigits(totalChunks)} بخش)`,
            mindmap: {
                root: title.trim() || "هسته پژوهش محرمانه",
                branches: usableDocs.slice(0, 6).map((doc, idx)=>({
                        id: `branch-${idx}`,
                        label: formatFilenameParts(doc.title).base,
                        detail: doc.summary,
                        children: doc.chunks.slice(0, 4).map((c)=>c.section)
                    }))
            }
        };
    }
    if (kind === "flashcards") {
        const cards = usableDocs.flatMap((doc)=>doc.chunks.slice(0, 3).map((chunk)=>({
                    id: `fc-${chunk.id}`,
                    front: `نکته کلیدی بخش «${chunk.section}» در سند «${formatFilenameParts(doc.title).base}» چیست؟`,
                    back: chunk.text.slice(0, 450),
                    sourceTitle: doc.title
                })));
        return {
            id: baseId,
            kind,
            title: title.trim() || "مجموعه فلش‌کارت مرور سریع",
            createdAt,
            sourceCount: usableDocs.length,
            summary: `${toPersianDigits(cards.length)} کارت مرور مستند از اسناد انتخاب‌شده`,
            flashcards: cards.slice(0, 12)
        };
    }
    if (kind === "quiz") {
        const questions = usableDocs.slice(0, 5).map((doc, i)=>{
            const primaryChunk = doc.chunks[0];
            const otherChunks = usableDocs.filter((d)=>d.id !== doc.id && d.chunks[0]).map((d)=>d.chunks[0].text.slice(0, 95) + "…");
            const distractors = [
                otherChunks[0] ?? "در این سند هیچ بند یا شاخص اجرایی ثبت نشده است.",
                otherChunks[1] ?? "انتقال تمام داده‌های خام به خارج از سازمان بدون کنترل دسترسی",
                otherChunks[2] ?? "حذف کامل فرآیند بازبینی و ثبت مستندات ممیزی"
            ];
            return {
                id: `q-${doc.id}-${i}`,
                question: `مطابق سند «${formatFilenameParts(doc.title).base}»، محتوای اصلی بخش «${primaryChunk?.section ?? "مقدمه"}» کدام مورد است؟`,
                options: [
                    (primaryChunk?.text.slice(0, 110) ?? doc.summary.slice(0, 110)) + "…",
                    distractors[0],
                    distractors[1],
                    distractors[2]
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
        const lines = [
            {
                id: "pl-1",
                speaker: "سارا (میزبان)",
                timestamp: "۰۰:۰۰",
                text: `سلام به همراهان میز پژوهش. امروز ${toPersianDigits(usableDocs.length)} سند انتخاب‌شده با مجموع ${toPersianDigits(totalChunks)} بخش محتوایی را مرور می‌کنیم.`
            },
            ...usableDocs.slice(0, 4).flatMap((doc, idx)=>{
                const min = Math.floor((idx + 1) * 45 / 60);
                const sec = (idx + 1) * 45 % 60;
                const ts = `${toPersianDigits(String(min).padStart(2, "0"))}:${toPersianDigits(String(sec).padStart(2, "0"))}`;
                const speaker = idx % 2 === 0 ? "آرش (تحلیل‌گر)" : "سارا (میزبان)";
                return [
                    {
                        id: `pl-doc-${idx}-a`,
                        speaker,
                        timestamp: ts,
                        text: `در سند «${formatFilenameParts(doc.title).base}» می‌بینیم: ${doc.chunks[0]?.text.slice(0, 260) ?? doc.summary}`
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
                duration: `${toPersianDigits(durMin)}:${toPersianDigits(durSec)}`,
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
            summary: `ارائه ${toPersianDigits(Math.max(1, usableDocs.slice(0, 6).length))} اسلایدی آماده برای جلسه تصمیم‌گیری`,
            slides: usableDocs.slice(0, 6).map((doc, index)=>({
                    id: `sl-${index}`,
                    title: formatFilenameParts(doc.title).base,
                    subtitle: `اسلاید ${toPersianDigits(index + 1)} · خلاصه تحلیلی`,
                    bullets: doc.chunks.slice(0, 3).map((c)=>`${c.section}: ${c.text.slice(0, 120)}…`),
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
                tagline: `تولیدشده از ${toPersianDigits(usableDocs.length)} سند تأییدشده (${toPersianDigits(totalChunks)} بخش)`,
                kpis: [
                    {
                        label: "اسناد مبنا",
                        value: `${toPersianDigits(usableDocs.length)} سند`
                    },
                    {
                        label: "بخش‌های نمایه‌شده",
                        value: `${toPersianDigits(totalChunks)} بخش`
                    },
                    {
                        label: "جداول ساختاریافته",
                        value: totalTables > 0 ? `${toPersianDigits(totalTables)} جدول` : "متن‌محور"
                    }
                ],
                sections: usableDocs.slice(0, 5).map((doc)=>({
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
                points: usableDocs.slice(0, 5).map((doc)=>({
                        metric: `${toPersianDigits(doc.chunks.length)} بخش`,
                        title: formatFilenameParts(doc.title).base,
                        detail: doc.chunks[0]?.text.slice(0, 180) ?? doc.summary
                    }))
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
                fileName: `${safeSlug}.docx`,
                version: "نسخه ۱.۰ · OOXML استاندارد",
                outline: usableDocs.slice(0, 6).map((d)=>formatFilenameParts(d.title).base),
                previewText: usableDocs.slice(0, 6).map((d, i)=>`## ${toPersianDigits(i + 1)}. ${formatFilenameParts(d.title).base}\n${d.summary}\n${d.chunks.slice(0, 2).map((c)=>c.text).join("\n")}`).join("\n\n")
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
            sections: usableDocs.slice(0, 6).map((doc)=>({
                    heading: formatFilenameParts(doc.title).base,
                    body: `${doc.summary}\n${doc.chunks[0]?.text ?? ""}`
                }))
        }
    };
}
}),
"[project]/lib/v2-preview-runtime/access-gate.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "compilePreviewWorkspaceGate",
    ()=>compilePreviewWorkspaceGate,
    "isPreviewDocumentAccessible",
    ()=>isPreviewDocumentAccessible,
    "isPreviewFolderAccessible",
    ()=>isPreviewFolderAccessible,
    "resolvePreviewResearchCorpus",
    ()=>resolvePreviewResearchCorpus
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-route] (ecmascript)");
;
;
;
const ROLE_RANK = {
    viewer: 1,
    editor: 2,
    admin: 3,
    owner: 4
};
const DEFAULT_SCOPE = {
    all: true,
    folderIds: [],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: []
};
function expandSubtrees(folders, seedIds) {
    const out = new Set();
    for (const id of seedIds){
        if (!id) continue;
        for (const subId of (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(id, folders)){
            out.add(subId);
        }
    }
    return out;
}
function compilePreviewWorkspaceGate(params) {
    const { workspace, userId, userEmail, grants } = params;
    if (workspace.ownerId === userId) {
        return {
            role: "owner",
            isOwner: true,
            allowedFolderIds: new Set(),
            deniedFolderIds: new Set(),
            allowedDocumentIds: new Set(),
            deniedDocumentIds: new Set()
        };
    }
    const emailLower = userEmail.toLowerCase();
    const validFolderIds = new Set(workspace.folders.map((f)=>f.id));
    const validDocIds = new Set(workspace.documents.map((d)=>d.id));
    const active = grants.filter((g)=>{
        if (g.status !== "accepted") return false;
        if (g.workspaceId && g.workspaceId !== workspace.id) return false;
        const matchesUser = g.memberUid === userId || g.memberEmail.toLowerCase() === emailLower;
        if (!matchesUser) return false;
        if (g.targetType === "workspace" && g.targetId === workspace.id) return true;
        if (g.targetType === "folder" && validFolderIds.has(g.targetId)) return true;
        if (g.targetType === "document" && validDocIds.has(g.targetId)) return true;
        return false;
    });
    const wsAllows = active.filter((g)=>g.targetType === "workspace" && g.targetId === workspace.id && g.effect === "allow");
    const folderAllows = active.filter((g)=>g.targetType === "folder" && g.effect === "allow");
    const docAllows = active.filter((g)=>g.targetType === "document" && g.effect === "allow");
    const allAllows = [
        ...wsAllows,
        ...folderAllows,
        ...docAllows
    ];
    if (allAllows.length === 0) return null;
    let highestRole = "viewer";
    for (const grant of allAllows){
        if (ROLE_RANK[grant.role] > ROLE_RANK[highestRole]) {
            highestRole = grant.role;
        }
    }
    const deniedFolderIds = expandSubtrees(workspace.folders, active.filter((g)=>g.targetType === "folder" && g.effect === "deny").map((g)=>g.targetId));
    const deniedDocumentIds = new Set(active.filter((g)=>g.targetType === "document" && g.effect === "deny").map((g)=>g.targetId));
    let allowedFolderIds = new Set();
    let allowedDocumentIds = new Set();
    if (wsAllows.length === 0 || folderAllows.length > 0 || docAllows.length > 0) {
        const expandedAllowed = expandSubtrees(workspace.folders, folderAllows.map((g)=>g.targetId));
        allowedFolderIds = new Set(Array.from(expandedAllowed).filter((fid)=>!deniedFolderIds.has(fid)));
        allowedDocumentIds = new Set(docAllows.map((g)=>g.targetId).filter((did)=>!deniedDocumentIds.has(did)));
        if (allowedFolderIds.size === 0 && allowedDocumentIds.size === 0) {
            return null;
        }
    }
    return {
        role: highestRole,
        isOwner: false,
        allowedFolderIds,
        deniedFolderIds,
        allowedDocumentIds,
        deniedDocumentIds
    };
}
function isPreviewFolderAccessible(gate, folderId, folders) {
    if (gate.isOwner) return true;
    const chainIds = folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders).map((f)=>f.id) : [];
    if (folderId) {
        if (gate.deniedFolderIds.has(folderId) || chainIds.some((id)=>gate.deniedFolderIds.has(id))) {
            return false;
        }
    }
    if (gate.allowedFolderIds.size > 0 || gate.allowedDocumentIds.size > 0) {
        if (!folderId) return false;
        return gate.allowedFolderIds.has(folderId) || chainIds.some((id)=>gate.allowedFolderIds.has(id));
    }
    return true;
}
function isPreviewDocumentAccessible(gate, documentId, folderId, folders) {
    if (gate.isOwner) return true;
    if (gate.deniedDocumentIds.has(documentId)) return false;
    if (folderId) {
        const chainIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders).map((f)=>f.id);
        if (gate.deniedFolderIds.has(folderId) || chainIds.some((id)=>gate.deniedFolderIds.has(id))) {
            return false;
        }
    }
    if (gate.allowedFolderIds.size > 0 || gate.allowedDocumentIds.size > 0) {
        if (gate.allowedDocumentIds.has(documentId)) return true;
        if (folderId) {
            const chainIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders).map((f)=>f.id);
            if (gate.allowedFolderIds.has(folderId) || chainIds.some((id)=>gate.allowedFolderIds.has(id))) {
                return true;
            }
        }
        return false;
    }
    return true;
}
function resolvePreviewResearchCorpus(params) {
    const { workspace, globalLibrary, gate, includeGlobal, mentionedDocIds = [], mentionedFolderIds = [] } = params;
    // 1. Workspace branch: RBAC gate -> workspace SourceScope -> ready docs.
    const accessibleWsDocs = workspace.documents.filter((d)=>isPreviewDocumentAccessible(gate, d.id, d.folderId, workspace.folders));
    const wsScope = workspace.scope || DEFAULT_SCOPE;
    const scopedWsDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])(accessibleWsDocs, workspace.folders, wsScope).readyDocs;
    // 2. Global Library branch: strictly caller's own library, respecting workspace policy & folder sharing.
    const glPolicy = workspace.globalLibraryPolicy;
    const glEnabled = includeGlobal && glPolicy?.enabled !== false;
    let scopedGlobalDocs = [];
    if (glEnabled && globalLibrary) {
        const sharedGlobalDocs = globalLibrary.documents.filter((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(d.folderId, globalLibrary.folders));
        const glScope = glPolicy?.scope || DEFAULT_SCOPE;
        scopedGlobalDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])(sharedGlobalDocs, globalLibrary.folders, glScope).readyDocs;
    }
    const combined = [
        ...scopedWsDocs,
        ...scopedGlobalDocs
    ];
    // 3. Explicit @doc and #folder mentions (union of doc IDs & expanded folder subtrees; fail-closed if empty).
    const cleanDocIds = mentionedDocIds.filter(Boolean);
    const cleanFolderIds = mentionedFolderIds.filter(Boolean);
    if (cleanDocIds.length === 0 && cleanFolderIds.length === 0) {
        return combined;
    }
    const allFolders = [
        ...workspace.folders,
        ...globalLibrary?.folders || []
    ];
    const expandedMentionFolders = expandSubtrees(allFolders, cleanFolderIds);
    const mentionDocSet = new Set(cleanDocIds);
    return combined.filter((doc)=>{
        if (mentionDocSet.has(doc.id)) return true;
        if (doc.folderId && expandedMentionFolders.has(doc.folderId)) return true;
        return false;
    });
}
}),
"[project]/lib/v2-preview-runtime/workspaces-and-docs.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildChunksFromText",
    ()=>buildChunksFromText,
    "handlePreviewWorkspacesAndDocsRoute",
    ()=>handlePreviewWorkspacesAndDocsRoute
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/store.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/access-gate.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-route] (ecmascript)");
;
;
;
;
;
;
function resolveWorkspaceGate(workspaceId, userId, userEmail) {
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    const ws = state.workspaces[workspaceId];
    if (!ws) return null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["compilePreviewWorkspaceGate"])({
        workspace: ws,
        userId,
        userEmail,
        grants: Object.values(state.grants)
    });
}
function buildFolderPath(folders, folderId) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(folderId, folders);
}
const HEADING_LINE_RE = /^(?:#{1,4}\s+.+|(?:ماده|فصل|بخش|تبصره|بند|اصل|قضیه|لم|تعریف|Theorem|Lemma|Definition|Section)\s+[\d۰-۹]+[^\n]{0,80})$/i;
function decodeTextSmart(buf) {
    const utf8 = buf.toString("utf8");
    const replacementCount = (utf8.match(/\uFFFD/g) || []).length;
    if (replacementCount === 0 || replacementCount / Math.max(1, utf8.length) < 0.02) {
        return utf8.replace(/^\uFEFF/, "");
    }
    try {
        return new TextDecoder("windows-1256").decode(buf);
    } catch  {
        return utf8;
    }
}
async function extractBinaryPreviewText(buf, format, title, mimeType) {
    if (format === "markdown" || format === "csv" || format === "note" || mimeType.startsWith("text/")) {
        return decodeTextSmart(buf);
    }
    try {
        if (format === "pdf") {
            const { extractText } = await __turbopack_context__.A("[project]/node_modules/unpdf/dist/index.mjs [app-route] (ecmascript, async loader)");
            const res = await extractText(new Uint8Array(buf), {
                mergePages: true
            });
            const text = Array.isArray(res.text) ? res.text.join("\n\n") : String(res.text || "");
            if (text.trim().length > 10) return text.trim();
        } else if (format === "docx") {
            const mammoth = await __turbopack_context__.A("[project]/node_modules/mammoth/lib/index.js [app-route] (ecmascript, async loader)");
            const res = await mammoth.extractRawText({
                buffer: buf
            });
            if (res.value.trim().length > 10) return res.value.trim();
        } else if (format === "xlsx" || format === "pptx" || format === "epub") {
            const JSZip = (await __turbopack_context__.A("[project]/node_modules/jszip/lib/index.js [app-route] (ecmascript, async loader)")).default;
            const zip = await JSZip.loadAsync(buf);
            const xmlNames = Object.keys(zip.files).filter((name)=>format === "xlsx" ? /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/i.test(name) : format === "pptx" ? /^ppt\/slides\/slide\d+\.xml$/i.test(name) : /\.(x?html|xml)$/i.test(name)).sort();
            const parts = [];
            for (const name of xmlNames.slice(0, 40)){
                const xml = await zip.files[name].async("string");
                const stripped = xml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
                if (stripped) parts.push(stripped);
            }
            if (parts.length > 0) return parts.join("\n\n");
        }
    } catch  {
    // Fall through to safe fallback text if binary archive is corrupted or encrypted.
    }
    const fallback = decodeTextSmart(buf).replace(/[^\u0600-\u06FF\u0020-\u007E\n\r\t]/g, " ").replace(/\s{3,}/g, "\n").trim();
    if (fallback.length >= 40) return fallback;
    return `سند ${title} با قالب ${format.toUpperCase()} در حجم ${buf.length} بایت دریافت و نمایه شد.`;
}
function buildChunksFromText(docId, title, rawText) {
    const paragraphs = rawText.replace(/\r\n/g, "\n").split(/\n{2,}/).map((p)=>p.trim()).filter(Boolean);
    const items = paragraphs.length > 0 ? paragraphs : [
        rawText.trim() || title
    ];
    let currentHeading = "بخش آغازین";
    return items.slice(0, 500).map((text, idx)=>{
        const firstLine = text.split("\n")[0]?.trim() || "";
        if (HEADING_LINE_RE.test(firstLine)) {
            currentHeading = firstLine.replace(/^#+\s*/, "").slice(0, 120);
        }
        return {
            id: `${docId}_c${idx + 1}`,
            section: currentHeading,
            pageLabel: `صفحه ${Math.floor(idx / 3) + 1}`,
            text: text.slice(0, 2400),
            position: idx,
            headingPath: `${title} > ${currentHeading}`
        };
    });
}
function detectFormat(fileName, fallback = "note") {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (ext === "pdf") return "pdf";
    if (ext === "docx" || ext === "doc") return "docx";
    if (ext === "xlsx" || ext === "xls") return "xlsx";
    if (ext === "pptx" || ext === "ppt") return "pptx";
    if (ext === "csv") return "csv";
    if ([
        "png",
        "jpg",
        "jpeg",
        "webp"
    ].includes(ext)) return "image";
    if (ext === "epub") return "epub";
    if ([
        "mp3",
        "wav",
        "m4a",
        "ogg"
    ].includes(ext)) return "audio";
    if (ext === "md" || ext === "markdown") return "markdown";
    return fallback;
}
function serializeWorkspace(ws, gateOrRole) {
    const accessRole = typeof gateOrRole === "string" ? gateOrRole : gateOrRole.role;
    if (typeof gateOrRole === "string" || gateOrRole.isOwner) {
        return {
            ...ws,
            accessRole
        };
    }
    const visibleFolders = ws.folders.filter((f)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(gateOrRole, f.id, ws.folders));
    const visibleDocs = ws.documents.filter((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gateOrRole, d.id, d.folderId, ws.folders));
    return {
        ...ws,
        folders: visibleFolders,
        documents: visibleDocs,
        accessRole
    };
}
async function handlePreviewWorkspacesAndDocsRoute(request, subPath) {
    const method = request.method.toUpperCase();
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    // --- WORKSPACES ---
    if (subPath === "/workspaces" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const visible = Object.values(state.workspaces).map((ws)=>{
            const gate = resolveWorkspaceGate(ws.id, auth.user.uid, auth.user.email);
            return gate ? serializeWorkspace(ws, gate) : null;
        }).filter((x)=>x !== null).sort((a, b)=>(b.updatedAt || "").localeCompare(a.updatedAt || ""));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            workspaces: visible
        });
    }
    if (subPath === "/workspaces" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const name = String(body.name || "").trim();
        if (!name) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "نام فضای کاری الزامی است."
        }, {
            status: 400
        });
        const id = typeof body.id === "string" && body.id.trim() ? body.id.trim() : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("ws");
        const now = new Date().toISOString();
        const ws = {
            id,
            ownerId: auth.user.uid,
            name: name.slice(0, 240),
            description: String(body.description || "").slice(0, 2000),
            updatedAt: now,
            airGapped: body.airGapped !== false,
            vaultServerIndexingOptIn: false,
            piiRedactionMode: "none",
            folders: Array.isArray(body.folders) ? body.folders : [],
            documents: [],
            scope: body.scope || {
                all: true,
                folderIds: [],
                excludedFolderIds: [],
                documentIds: [],
                excludedDocumentIds: []
            },
            globalLibraryPolicy: body.globalLibraryPolicy || {
                enabled: true,
                scope: {
                    all: true,
                    folderIds: [],
                    excludedFolderIds: [],
                    documentIds: [],
                    excludedDocumentIds: []
                }
            },
            threads: [
                {
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("thr"),
                    title: "پژوهش اولیه",
                    updatedAt: now,
                    mode: "grounded",
                    messages: []
                }
            ],
            artifacts: [],
            redlines: [],
            questionnaireRows: []
        };
        state.workspaces[id] = ws;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            workspace: serializeWorkspace(ws, "owner")
        }, {
            status: 201
        });
    }
    // Directory actions (workspace or global library)
    if (subPath === "/workspaces/directories/action" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const action = String(body.action || "");
        const isGlobal = Boolean(body.isGlobal || body.is_global);
        const workspaceId = String(body.workspaceId || body.workspace_id || "");
        let folders;
        let existingDocs = [];
        let trashedDocs = [];
        let quotaLimitBytes = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"];
        let wsGate = null;
        let saveFolders;
        if (isGlobal) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
            const lib = state.globalLibraries[auth.user.uid];
            folders = [
                ...lib.folders
            ];
            existingDocs = lib.documents;
            trashedDocs = lib.trashedDocuments;
            quotaLimitBytes = lib.quotaLimitBytes || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"];
            saveFolders = (next)=>{
                lib.folders = next;
                lib.documents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(lib.documents, next);
                lib.updatedAt = new Date().toISOString();
            };
        } else {
            wsGate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
            if (!wsGate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "فضای کاری یافت نشد."
            }, {
                status: 404
            });
            if (action !== "validate_upload" && wsGate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "فقط مالک یا ویرایشگر می‌تواند پوشه‌ها را تغییر دهد."
                }, {
                    status: 403
                });
            }
            const ws = state.workspaces[workspaceId];
            folders = [
                ...ws.folders
            ];
            existingDocs = ws.documents;
            quotaLimitBytes = 500 * 1024 * 1024;
            saveFolders = (next)=>{
                ws.folders = next;
                ws.documents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, next);
                ws.updatedAt = new Date().toISOString();
            };
        }
        if (action === "validate_upload") {
            const folderId = body.folderId || body.folder_id || null;
            if (wsGate && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(wsGate, folderId, folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز دسترسی یا بارگذاری در این پوشه برای شما محدود شده است."
                }, {
                    status: 403
                });
            }
            const fileName = String(body.fileName || body.file_name || "sample.pdf");
            const format = body.format || detectFormat(fileName, "pdf");
            const sizeBytes = Number(body.sizeBytes ?? body.size_bytes ?? 0);
            const verdict = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId,
                folders,
                existingDocuments: existingDocs,
                trashedDocuments: trashedDocs,
                fileName,
                format,
                sizeBytes,
                quotaLimitBytes
            });
            if (!verdict.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: verdict.reason || "بارگذاری در این پوشه مجاز نیست."
                }, {
                    status: verdict.status
                });
            }
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                allowed: true,
                folderPath: verdict.folderPath || buildFolderPath(folders, folderId),
                effectivePolicy: verdict.effectivePolicy
            });
        }
        if (action === "create") {
            const parentId = body.parentId || body.parent_id || null;
            if (wsGate && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(wsGate, parentId, folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز ایجاد زیرپوشه در این مسیر را ندارید."
                }, {
                    status: 403
                });
            }
            if (parentId) {
                const parentPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(parentId, folders, "create_child");
                if (!parentPolicy.allowed) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: parentPolicy.reason
                    }, {
                        status: parentPolicy.status
                    });
                }
            }
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateAndCreateFolder"])(folders, {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("fld"),
                name: String(body.name || "پوشه جدید"),
                description: String(body.description || ""),
                parentId,
                allowUploads: body.allowUploads !== false,
                policy: body.policy || undefined,
                maxFolders: isGlobal ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"] : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MAX_FOLDERS_PER_WORKSPACE"]
            });
            if (!res.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: res.error
                }, {
                    status: res.status
                });
            }
            saveFolders(res.data.folders);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                folder: res.data.folder,
                folders: res.data.folders
            });
        }
        if (action === "update") {
            const folderId = String(body.folderId || body.folder_id || "");
            const candidateParent = body.parentId !== undefined ? body.parentId : body.parent_id !== undefined ? body.parent_id : undefined;
            if (wsGate && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(wsGate, folderId, folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز ویرایش این پوشه را ندارید."
                }, {
                    status: 403
                });
            }
            if (wsGate && candidateParent !== undefined && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(wsGate, candidateParent, folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز انتقال پوشه به مسیر مقصد را ندارید."
                }, {
                    status: 403
                });
            }
            const existing = folders.find((f)=>f.id === folderId);
            if (!existing) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "پوشه یافت نشد."
            }, {
                status: 404
            });
            const incomingPolicy = body.policy;
            const unlockingReadOnly = incomingPolicy !== undefined && existing.policy?.readOnly === true && incomingPolicy?.readOnly === false;
            if (!unlockingReadOnly) {
                const mutCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(folderId, folders, "edit");
                if (!mutCheck.allowed) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: mutCheck.reason
                    }, {
                        status: mutCheck.status
                    });
                }
            }
            if (candidateParent && candidateParent !== existing.parentId) {
                const destCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(candidateParent, folders, "create_child");
                if (!destCheck.allowed) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: destCheck.reason
                    }, {
                        status: destCheck.status
                    });
                }
            }
            const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateAndUpdateFolder"])(folders, {
                folderId,
                name: body.name !== undefined ? String(body.name) : undefined,
                description: body.description !== undefined ? String(body.description) : undefined,
                parentId: candidateParent,
                allowUploads: body.allowUploads !== undefined ? Boolean(body.allowUploads) : undefined,
                policy: incomingPolicy
            });
            if (!res.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: res.error
                }, {
                    status: res.status
                });
            }
            saveFolders(res.data.folders);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                folder: res.data.folder,
                folders: res.data.folders
            });
        }
        if (action === "delete") {
            const folderId = String(body.folderId || body.folder_id || "");
            const target = folders.find((f)=>f.id === folderId);
            if (!target) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "پوشه یافت نشد."
            }, {
                status: 404
            });
            if (wsGate && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(wsGate, folderId, folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز حذف این پوشه را ندارید."
                }, {
                    status: 403
                });
            }
            const delCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(folderId, folders, "delete");
            if (!delCheck.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: delCheck.reason
                }, {
                    status: delCheck.status
                });
            }
            const deleteMode = String(body.deleteMode || body.delete_mode || "move_up") === "cascade" ? "cascade" : "move_up";
            const wsScope = !isGlobal && state.workspaces[workspaceId] ? state.workspaces[workspaceId].scope : {
                all: true,
                folderIds: [],
                excludedFolderIds: [],
                documentIds: [],
                excludedDocumentIds: []
            };
            const delRes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["deleteFolderWithMode"])(folders, existingDocs, wsScope, folderId, deleteMode);
            if (!delRes.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: delRes.error
                }, {
                    status: delRes.status
                });
            }
            if (isGlobal) {
                const lib = state.globalLibraries[auth.user.uid];
                lib.folders = delRes.data.folders;
                lib.documents = delRes.data.documents;
                lib.updatedAt = new Date().toISOString();
            } else if (state.workspaces[workspaceId]) {
                const ws = state.workspaces[workspaceId];
                ws.folders = delRes.data.folders;
                ws.documents = delRes.data.documents;
                ws.scope = delRes.data.scope;
                ws.updatedAt = new Date().toISOString();
            }
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                removedFolderIds: delRes.data.removedFolderIds,
                folders: delRes.data.folders
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "عملیات پوشه پشتیبانی نمی‌شود."
        }, {
            status: 400
        });
    }
    // Single workspace PATCH / DELETE
    const wsMatch = subPath.match(/^\/workspaces\/([^/]+)$/);
    if (wsMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(wsMatch[1]);
        const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
        if (!gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        const ws = state.workspaces[wsId];
        if (method === "PATCH") {
            if (gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی ویرایش فضای کاری ندارید."
                }, {
                    status: 403
                });
            }
            const body = await request.json().catch(()=>({}));
            if (typeof body.name === "string" && body.name.trim()) ws.name = body.name.trim().slice(0, 240);
            if (typeof body.description === "string") ws.description = body.description.slice(0, 2000);
            if (typeof body.airGapped === "boolean") ws.airGapped = body.airGapped;
            if (Array.isArray(body.folders)) {
                ws.folders = body.folders;
                ws.documents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(ws.documents, ws.folders);
            }
            if (body.scope && typeof body.scope === "object") ws.scope = body.scope;
            if (body.globalLibraryPolicy && typeof body.globalLibraryPolicy === "object") {
                ws.globalLibraryPolicy = body.globalLibraryPolicy;
            }
            ws.updatedAt = new Date().toISOString();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                workspace: serializeWorkspace(ws, gate)
            });
        }
        if (method === "DELETE") {
            if (gate.role !== "owner") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "فقط مالک می‌تواند فضای کاری را حذف کند."
                }, {
                    status: 403
                });
            }
            delete state.workspaces[wsId];
            for (const [gid, g] of Object.entries(state.grants)){
                if (g.workspaceId === wsId) delete state.grants[gid];
            }
            for (const [lid, l] of Object.entries(state.shareLinks)){
                if (l.workspaceId === wsId) delete state.shareLinks[lid];
            }
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                deleted: true,
                workspaceId: wsId
            });
        }
    }
    // Workspace documents list
    const wsDocsMatch = subPath.match(/^\/workspaces\/([^/]+)\/documents$/);
    if (wsDocsMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(wsDocsMatch[1]);
        const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
        if (!gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        const ws = state.workspaces[wsId];
        const visibleDocs = ws.documents.filter((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, d.id, d.folderId, ws.folders));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            documents: visibleDocs
        });
    }
    // Single document GET / PATCH
    const wsDocMatch = subPath.match(/^\/workspaces\/([^/]+)\/documents\/([^/]+)$/);
    if (wsDocMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(wsDocMatch[1]);
        const docId = decodeURIComponent(wsDocMatch[2]);
        const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
        if (!gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        const ws = state.workspaces[wsId];
        const docIdx = ws.documents.findIndex((d)=>d.id === docId);
        if (docIdx === -1) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "سند یافت نشد."
        }, {
            status: 404
        });
        let doc = ws.documents[docIdx];
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, doc.id, doc.folderId, ws.folders)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "مجوز دسترسی به این سند یا پوشه والد آن را ندارید."
            }, {
                status: 403
            });
        }
        if (method === "GET") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                document: {
                    ...doc,
                    rawText: doc.chunks.map((c)=>c.text).join("\n\n")
                }
            });
        }
        if (method === "PATCH") {
            if (gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی ویرایش سند ندارید."
                }, {
                    status: 403
                });
            }
            if (doc.folderId) {
                const srcPol = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(doc.folderId, ws.folders, "edit");
                if (!srcPol.allowed) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: srcPol.reason
                    }, {
                        status: srcPol.status
                    });
                }
            }
            const body = await request.json().catch(()=>({}));
            if (body.folderId !== undefined || body.folder_id !== undefined) {
                const nextFolder = body.folderId ?? body.folder_id ?? null;
                if (nextFolder !== doc.folderId) {
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(gate, nextFolder, ws.folders)) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            detail: "مجوز انتقال سند به پوشه مقصد را ندارید."
                        }, {
                            status: 403
                        });
                    }
                    const destPol = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                        folderId: nextFolder,
                        folders: ws.folders,
                        existingDocuments: ws.documents.filter((d)=>d.id !== doc.id),
                        fileName: doc.title,
                        format: doc.format,
                        sizeBytes: doc.sizeBytes || 0,
                        quotaLimitBytes: 500 * 1024 * 1024
                    });
                    if (!destPol.allowed) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            detail: destPol.reason
                        }, {
                            status: destPol.status
                        });
                    }
                    doc = {
                        ...doc,
                        folderId: nextFolder,
                        folderPath: buildFolderPath(ws.folders, nextFolder)
                    };
                }
            }
            if (typeof body.title === "string" && body.title.trim()) {
                doc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["renameDocumentMetadata"])(doc, body.title.trim().slice(0, 320));
            }
            if (typeof body.summary === "string") doc = {
                ...doc,
                summary: body.summary.slice(0, 1200)
            };
            if (typeof body.rawText === "string" || typeof body.raw_text === "string") {
                const text = String(body.rawText ?? body.raw_text ?? "");
                doc = {
                    ...doc,
                    chunks: buildChunksFromText(doc.id, doc.title, text),
                    sizeBytes: Buffer.byteLength(text, "utf8"),
                    summary: text.slice(0, 220)
                };
            }
            const now = new Date().toISOString();
            doc = {
                ...doc,
                updatedAt: now
            };
            ws.documents[docIdx] = doc;
            ws.updatedAt = now;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                document: doc
            });
        }
    }
    // Document trash / restore / purge
    const docActionMatch = subPath.match(/^\/workspaces\/([^/]+)\/documents\/([^/]+)\/(trash|restore|purge)$/);
    if (docActionMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(docActionMatch[1]);
        const docId = decodeURIComponent(docActionMatch[2]);
        const action = docActionMatch[3];
        const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
        if (!gate || gate.role === "viewer") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی تغییر وضعیت سند ندارید."
            }, {
                status: 403
            });
        }
        const ws = state.workspaces[wsId];
        if (!Array.isArray(ws.trashedDocuments)) ws.trashedDocuments = [];
        const targetDoc = ws.documents.find((d)=>d.id === docId);
        const trashedTarget = ws.trashedDocuments.find((d)=>d.id === docId);
        if (action === "restore") {
            if (!trashedTarget) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "سند مورد نظر در سطل بازیافت یافت نشد."
                }, {
                    status: 404
                });
            }
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, trashedTarget.id, trashedTarget.folderId, ws.folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز بازیابی این سند را ندارید."
                }, {
                    status: 403
                });
            }
            const restored = {
                ...trashedTarget,
                deletedAt: undefined
            };
            ws.trashedDocuments = ws.trashedDocuments.filter((d)=>d.id !== docId);
            ws.documents = [
                restored,
                ...ws.documents.filter((d)=>d.id !== docId)
            ];
            ws.updatedAt = new Date().toISOString();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                restored: true,
                documentId: docId,
                document: restored
            });
        }
        const activeOrTrashed = targetDoc || trashedTarget;
        if (!activeOrTrashed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "سند مورد نظر یافت نشد."
            }, {
                status: 404
            });
        }
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, activeOrTrashed.id, activeOrTrashed.folderId, ws.folders)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "مجوز تغییر وضعیت این سند را ندارید."
            }, {
                status: 403
            });
        }
        if (activeOrTrashed.preventDelete) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "این سند تحت قفل حقوقی (Legal Hold) است."
            }, {
                status: 403
            });
        }
        if (activeOrTrashed.folderId) {
            const delCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(activeOrTrashed.folderId, ws.folders, "delete");
            if (!delCheck.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: delCheck.reason
                }, {
                    status: delCheck.status
                });
            }
        }
        const now = new Date().toISOString();
        if (action === "trash") {
            if (targetDoc) {
                ws.documents = ws.documents.filter((d)=>d.id !== docId);
                ws.trashedDocuments = [
                    {
                        ...targetDoc,
                        deletedAt: now
                    },
                    ...ws.trashedDocuments.filter((d)=>d.id !== docId)
                ];
            }
            ws.updatedAt = now;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                trashed: true,
                documentId: docId
            });
        }
        ws.documents = ws.documents.filter((d)=>d.id !== docId);
        ws.trashedDocuments = ws.trashedDocuments.filter((d)=>d.id !== docId);
        ws.updatedAt = now;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            purged: true,
            documentId: docId
        });
    }
    // --- INGESTION UPLOAD / TEXT + JOB SSE ---
    if ((subPath === "/ingestion/upload" || subPath === "/ingestion/text") && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const contentType = (request.headers.get("content-type") || "").toLowerCase();
        let title = "سند جدید";
        let rawText = "";
        let format = "note";
        let sizeBytes = 0;
        let workspaceId = "";
        let folderId = null;
        let isGlobal = false;
        let sourceUrl;
        if (contentType.includes("multipart/form-data")) {
            const form = await request.formData();
            workspaceId = String(form.get("workspaceId") || form.get("workspace_id") || "");
            folderId = form.get("folderId") || form.get("folder_id") || null;
            isGlobal = String(form.get("isGlobal") || form.get("is_global") || "") === "true";
            const file = form.get("file");
            if (file instanceof File) {
                title = String(form.get("title") || file.name).trim() || file.name;
                format = detectFormat(file.name, "markdown");
                sizeBytes = file.size;
                const buf = Buffer.from(await file.arrayBuffer());
                rawText = await extractBinaryPreviewText(buf, format, title, file.type || "");
            } else {
                title = String(form.get("title") || "یادداشت جدید").trim();
                rawText = String(form.get("rawText") || form.get("raw_text") || "");
                sizeBytes = Buffer.byteLength(rawText, "utf8");
            }
        } else {
            const body = await request.json().catch(()=>({}));
            workspaceId = String(body.workspaceId || body.workspace_id || "");
            folderId = body.folderId || body.folder_id || null;
            isGlobal = Boolean(body.isGlobal || body.is_global);
            title = String(body.title || "یادداشت جدید").trim();
            rawText = String(body.rawText || body.raw_text || body.content || "");
            format = body.format || detectFormat(title, "note");
            sizeBytes = Number(body.sizeBytes || Buffer.byteLength(rawText, "utf8"));
            sourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl : undefined;
        }
        const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("doc");
        const now = new Date().toISOString();
        const chunks = buildChunksFromText(docId, title, rawText);
        const newDoc = {
            id: docId,
            title: title.slice(0, 320),
            format,
            folderId: folderId || null,
            origin: isGlobal ? "global" : "workspace",
            originLabel: isGlobal ? "کتابخانه سراسری" : undefined,
            contentSha256: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(rawText || title),
            status: "ready",
            progressPercent: 100,
            sizeBytes: Math.max(sizeBytes, Buffer.byteLength(rawText, "utf8")),
            updatedAt: now,
            summary: (rawText.replace(/\s+/g, " ").trim() || title).slice(0, 220),
            sourceUrl,
            parseStrategy: format === "pdf" ? "text_layer" : format === "docx" ? "docx_native" : "manual",
            triageScore: 96,
            sectionCount: Math.max(1, Math.ceil(chunks.length / 2)),
            extractionStatus: "complete",
            chunks
        };
        if (isGlobal) {
            const lib = state.globalLibraries[auth.user.uid];
            const verdict = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: newDoc.folderId,
                folders: lib.folders,
                existingDocuments: lib.documents,
                trashedDocuments: lib.trashedDocuments,
                fileName: newDoc.title,
                format: newDoc.format,
                sizeBytes: newDoc.sizeBytes,
                quotaLimitBytes: lib.quotaLimitBytes || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"]
            });
            if (!verdict.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: verdict.reason || "بارگذاری مجاز نیست."
                }, {
                    status: verdict.status
                });
            }
            newDoc.folderPath = verdict.folderPath || buildFolderPath(lib.folders, newDoc.folderId);
            lib.documents = [
                newDoc,
                ...lib.documents
            ];
            lib.updatedAt = now;
        } else {
            const gate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
            if (!gate || gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی بارگذاری در این فضای کاری ندارید."
                }, {
                    status: 403
                });
            }
            const ws = state.workspaces[workspaceId];
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(gate, newDoc.folderId, ws.folders)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "مجوز بارگذاری در این پوشه برای شما محدود شده است."
                }, {
                    status: 403
                });
            }
            const verdict = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: newDoc.folderId,
                folders: ws.folders,
                existingDocuments: ws.documents,
                fileName: newDoc.title,
                format: newDoc.format,
                sizeBytes: newDoc.sizeBytes,
                quotaLimitBytes: 500 * 1024 * 1024
            });
            if (!verdict.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: verdict.reason || "بارگذاری در این پوشه مجاز نیست."
                }, {
                    status: verdict.status
                });
            }
            newDoc.folderPath = verdict.folderPath || buildFolderPath(ws.folders, newDoc.folderId);
            ws.documents = [
                newDoc,
                ...ws.documents
            ];
            ws.updatedAt = now;
        }
        const jobId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("job");
        state.jobs[jobId] = {
            id: jobId,
            ownerId: auth.user.uid,
            workspaceId: isGlobal ? null : workspaceId,
            isGlobal,
            documentId: docId,
            title: newDoc.title,
            status: "completed",
            stage: "indexed",
            progressPercent: 100,
            error: null,
            createdAt: now,
            updatedAt: now
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            jobId,
            documentId: docId,
            document: newDoc,
            status: "queued"
        }, {
            status: 202
        });
    }
    // Job status + SSE progress stream
    const jobSseMatch = subPath.match(/^\/ingestion\/jobs\/([^/]+)\/events$/);
    if (jobSseMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const jobId = decodeURIComponent(jobSseMatch[1]);
        const job = state.jobs[jobId];
        if (!job || job.ownerId !== auth.user.uid) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "وظیفه یافت نشد."
            }, {
                status: 404
            });
        }
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
            async start (controller) {
                const stages = [
                    {
                        stage: "extracting",
                        label: "استخراج متن و ساختار سند",
                        progress: 30
                    },
                    {
                        stage: "chunking",
                        label: "بخش‌بندی سلسله‌مراتبی و جداول",
                        progress: 65
                    },
                    {
                        stage: "embedding",
                        label: "برداری‌سازی ۳-لایه در Qdrant",
                        progress: 90
                    },
                    {
                        stage: "completed",
                        label: "سند آماده پژوهش است",
                        progress: 100,
                        status: "completed"
                    }
                ];
                for (const s of stages){
                    controller.enqueue(encoder.encode(`event: progress\ndata: ${JSON.stringify({
                        jobId,
                        documentId: job.documentId,
                        ...s
                    })}\n\n`));
                    await new Promise((r)=>setTimeout(r, 90));
                }
                controller.enqueue(encoder.encode(`event: done\ndata: ${JSON.stringify({
                    jobId,
                    documentId: job.documentId,
                    status: "completed"
                })}\n\n`));
                controller.close();
            }
        });
        return new Response(stream, {
            headers: {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache, no-store",
                "X-Accel-Buffering": "no"
            }
        });
    }
    const jobMatch = subPath.match(/^\/ingestion\/jobs\/([^/]+)$/);
    if (jobMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const job = state.jobs[decodeURIComponent(jobMatch[1])];
        if (!job || job.ownerId !== auth.user.uid) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "وظیفه یافت نشد."
            }, {
                status: 404
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            job
        });
    }
    // Document reindex / retry-sections
    const docReindexMatch = subPath.match(/^\/ingestion\/documents\/([^/]+)\/(reindex|retry-sections)$/);
    if (docReindexMatch && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const docId = decodeURIComponent(docReindexMatch[1]);
        const now = new Date().toISOString();
        let targetDoc = null;
        let targetWsId = null;
        let isGlobal = false;
        for (const ws of Object.values(state.workspaces)){
            const gate = resolveWorkspaceGate(ws.id, auth.user.uid, auth.user.email);
            if (!gate || gate.role === "viewer") continue;
            const found = ws.documents.find((d)=>d.id === docId);
            if (found) {
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, found.id, found.folderId, ws.folders)) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: "مجوز بازنمایه‌سازی این سند را ندارید."
                    }, {
                        status: 403
                    });
                }
                targetDoc = found;
                targetWsId = ws.id;
                ws.updatedAt = now;
                break;
            }
        }
        if (!targetDoc) {
            const lib = state.globalLibraries[auth.user.uid];
            const found = lib?.documents.find((d)=>d.id === docId);
            if (found) {
                targetDoc = found;
                isGlobal = true;
                lib.updatedAt = now;
            }
        }
        if (!targetDoc) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "سند موردنظر برای بازنمایه‌سازی یافت نشد."
            }, {
                status: 404
            });
        }
        const rawText = targetDoc.chunks.map((c)=>c.text).join("\n\n") || targetDoc.summary || targetDoc.title;
        targetDoc.chunks = buildChunksFromText(targetDoc.id, targetDoc.title, rawText);
        targetDoc.status = "ready";
        targetDoc.progressPercent = 100;
        targetDoc.extractionStatus = "complete";
        targetDoc.updatedAt = now;
        const jobId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("job");
        state.jobs[jobId] = {
            id: jobId,
            ownerId: auth.user.uid,
            workspaceId: targetWsId,
            isGlobal,
            documentId: targetDoc.id,
            title: targetDoc.title,
            status: "completed",
            stage: "indexed",
            progressPercent: 100,
            error: null,
            createdAt: now,
            updatedAt: now
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            jobId,
            documentId: targetDoc.id,
            status: "completed",
            document: targetDoc
        });
    }
    // Embedding index registry (GET / POST activate)
    if (subPath === "/ingestion/indexes" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const rag = state.settingsByUser[auth.user.uid].ragConfig;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            activeIndexId: rag.activeIndexId,
            indexes: rag.embeddingIndexes || []
        });
    }
    if (subPath === "/ingestion/indexes/activate" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const rag = state.settingsByUser[auth.user.uid].ragConfig;
        const requestedId = typeof body.indexId === "string" ? body.indexId.trim() : "";
        const activeExisting = rag.embeddingIndexes.find((idx)=>idx.id === rag.activeIndexId) || rag.embeddingIndexes[0];
        const modelId = String(body.modelId || activeExisting?.modelId || "bge-m3").trim();
        const dimensions = Number(body.dimensions || activeExisting?.dimensions || 1024);
        const label = String(body.label || `${modelId} (${dimensions}d)`).trim();
        const runnerKind = body.runnerKind === "gemini" || body.runnerKind === "local_lexical_fallback" ? body.runnerKind : "openai_compatible";
        const baseUrl = String(body.baseUrl || activeExisting?.baseUrl || "http://127.0.0.1:11434/v1").trim();
        const now = new Date().toISOString();
        let nextId = requestedId;
        const existingList = [
            ...rag.embeddingIndexes || []
        ];
        const existing = nextId ? existingList.find((idx)=>idx.id === nextId) : undefined;
        if (existing) {
            rag.embeddingIndexes = existingList.map((idx)=>({
                    ...idx,
                    state: idx.id === existing.id ? "active" : "retired"
                }));
            rag.activeIndexId = existing.id;
        } else {
            nextId = nextId || `idx_${modelId.replace(/[^a-zA-Z0-9_-]/g, "_")}_${dimensions}d`;
            const created = {
                id: nextId,
                label,
                runnerKind: runnerKind,
                baseUrl,
                modelId,
                dimensions,
                sendDimensionsParam: Boolean(body.sendDimensionsParam),
                cosineFloor: Number(body.cosineFloor ?? 0.32),
                semanticWeight: Number(body.semanticWeight ?? 0.65),
                queryPrefix: typeof body.queryPrefix === "string" ? body.queryPrefix : undefined,
                documentPrefix: typeof body.documentPrefix === "string" ? body.documentPrefix : undefined,
                maxTokens: Number(body.maxTokens ?? 8192),
                state: "active",
                chunkCount: Object.values(state.workspaces).reduce((acc, ws)=>acc + ws.documents.reduce((s, d)=>s + d.chunks.length, 0), 0),
                createdAt: now
            };
            rag.embeddingIndexes = [
                created,
                ...existingList.filter((idx)=>idx.id !== nextId).map((idx)=>({
                        ...idx,
                        state: "retired"
                    }))
            ];
            rag.activeIndexId = nextId;
        }
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            activeIndexId: rag.activeIndexId,
            indexes: rag.embeddingIndexes
        });
    }
    // --- WEB SEARCH (SEARXNG) ---
    if (subPath === "/web-import/search" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const body = await request.json().catch(()=>({}));
        const query = String(body.query || "").trim();
        const limit = Math.min(20, Math.max(1, Number(body.limit || 8)));
        const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? s?.airGapped);
        if (!query) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "عبارت جست‌وجو خالی است."
            }, {
                status: 400
            });
        }
        if (airGapped) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "جست‌وجوی وب در حالت ایزوله (Air-Gapped) غیرفعال است."
            }, {
                status: 403
            });
        }
        const searxUrl = (s?.searxUrl || process.env.SEARXNG_URL || "").trim().replace(/\/+$/, "");
        if (!searxUrl) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نشانی موتور جست‌وجوی SearxNG در تنظیمات پیکربندی نشده است."
            }, {
                status: 503
            });
        }
        const allowedHosts = s?.egressRules.filter((r)=>r.allowed).map((r)=>r.host) || null;
        const check = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validatePreviewEgressUrl"])(searxUrl, {
            allowLoopback: true,
            serverCeilingEnv: "ALLOWED_WEB_IMPORT_HOSTS",
            userAllowlist: allowedHosts
        });
        if (!check.valid || !check.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: check.error || "نشانی SearxNG توسط گارد امنیتی رد شد."
            }, {
                status: 400
            });
        }
        try {
            const searchUrl = `${check.normalized}/search?q=${encodeURIComponent(query)}&format=json&language=fa`;
            const res = await fetch(searchUrl, {
                signal: AbortSignal.timeout(10_000),
                headers: {
                    Accept: "application/json",
                    "User-Agent": "LenzResearchBot/2.0"
                }
            });
            if (!res.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: `خطای SearxNG (HTTP ${res.status}).`
                }, {
                    status: 502
                });
            }
            const data = await res.json();
            const results = (Array.isArray(data.results) ? data.results : []).slice(0, limit).map((item)=>({
                    title: String(item.title || item.url || "بدون عنوان"),
                    url: String(item.url || ""),
                    snippet: String(item.content || "").slice(0, 320),
                    engine: String(item.engine || "searxng")
                }));
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                results,
                sourceNode: "searxng"
            });
        } catch (err) {
            const msg = err instanceof Error ? err.message : "خطای اتصال به SearxNG";
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: `اتصال واقعی به SearxNG برقرار نشد: ${msg}`
            }, {
                status: 502
            });
        }
    }
    // --- WEB IMPORT ---
    if (subPath === "/web-import/fetch" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const url = String(body.url || "").trim();
        const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? state.settingsByUser[auth.user.uid]?.airGapped);
        if (airGapped) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "درون‌ریزی وب در حالت ایزوله (Air-Gapped) مسدود است."
            }, {
                status: 403
            });
        }
        const settings = state.settingsByUser[auth.user.uid];
        const allowedHosts = settings?.egressRules.filter((r)=>r.allowed).map((r)=>r.host) || null;
        const check = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validatePreviewEgressUrl"])(url, {
            allowLoopback: false,
            serverCeilingEnv: "ALLOWED_WEB_IMPORT_HOSTS",
            userAllowlist: allowedHosts
        });
        if (!check.valid || !check.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: check.error || "نشانی وب مسدود شد."
            }, {
                status: 400
            });
        }
        try {
            const res = await fetch(check.normalized, {
                redirect: "manual",
                signal: AbortSignal.timeout(10_000),
                headers: {
                    "User-Agent": "LenzResearchBot/2.0"
                }
            });
            if (!res.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: `خطای دریافت صفحه وب (HTTP ${res.status}).`
                }, {
                    status: 502
                });
            }
            const html = (await res.text()).slice(0, 300_000);
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            const cleanText = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 40_000);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                sourceType: "web",
                url: check.normalized,
                title: titleMatch?.[1]?.trim() || new URL(check.normalized).hostname,
                content: cleanText || `محتوای استخراج‌شده از ${check.normalized}`,
                format: "web"
            });
        } catch (err) {
            const msg = err instanceof Error ? err.message : "خطای شبکه هنگام دریافت صفحه وب";
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: `دریافت واقعی صفحه وب ناموفق بود: ${msg}`
            }, {
                status: 502
            });
        }
    }
    // --- TRANSFORMS ---
    if ((subPath === "/transforms/run" || subPath === "/transforms/execute") && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const workspaceId = String(body.workspaceId || body.workspace_id || "");
        const operation = String(body.operation || "pdf-merge");
        const documentIds = Array.isArray(body.documentIds) ? body.documentIds : [];
        const customTitle = typeof body.outputTitle === "string" && body.outputTitle.trim() ? body.outputTitle.trim() : "";
        const gate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
        if (!gate || gate.role === "viewer") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی اجرای تبدیل اسناد ندارید."
            }, {
                status: 403
            });
        }
        const ws = state.workspaces[workspaceId];
        const sources = ws.documents.filter((d)=>documentIds.includes(d.id) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, d.id, d.folderId, ws.folders));
        const outFolderId = !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(gate, null, ws.folders) && sources[0]?.folderId ? sources[0].folderId : null;
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewFolderAccessible"])(gate, outFolderId, ws.folders)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "مجوز ذخیره خروجی تبدیل در پوشه مقصد را ندارید."
            }, {
                status: 403
            });
        }
        const combinedText = sources.map((s)=>`## ${s.title}\n${s.chunks.map((c)=>c.text).join("\n")}`).join("\n\n") || `خروجی عملیات تبدیل ${operation}`;
        const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("doc");
        const now = new Date().toISOString();
        const outTitle = customTitle || `خروجی ${operation} (${sources.length || 1} سند)`;
        const outDoc = {
            id: docId,
            title: outTitle.slice(0, 320),
            format: "markdown",
            folderId: outFolderId,
            folderPath: buildFolderPath(ws.folders, outFolderId),
            status: "ready",
            sizeBytes: Buffer.byteLength(combinedText, "utf8"),
            updatedAt: now,
            summary: `تولیدشده توسط عملیات تبدیل ${operation} از ${sources.length} سند منتخب.`,
            chunks: buildChunksFromText(docId, outTitle, combinedText)
        };
        ws.documents = [
            outDoc,
            ...ws.documents
        ];
        ws.updatedAt = now;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            document: outDoc,
            output: outDoc,
            operation
        }, {
            status: 201
        });
    }
    // --- GLOBAL LIBRARY ---
    if (subPath === "/global-library" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            globalLibrary: state.globalLibraries[auth.user.uid]
        });
    }
    if (subPath === "/global-library" && method === "PATCH") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const lib = state.globalLibraries[auth.user.uid];
        const body = await request.json().catch(()=>({}));
        if (typeof body.name === "string") lib.name = body.name.slice(0, 200);
        if (typeof body.description === "string") lib.description = body.description.slice(0, 1000);
        if (Array.isArray(body.folders)) lib.folders = body.folders;
        if (Array.isArray(body.trashedFolders)) lib.trashedFolders = body.trashedFolders;
        if (Array.isArray(body.documents)) lib.documents = body.documents;
        if (Array.isArray(body.trashedDocuments)) lib.trashedDocuments = body.trashedDocuments;
        lib.updatedAt = new Date().toISOString();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            globalLibrary: lib
        });
    }
    if (subPath === "/global-library/promote" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const workspaceId = String(body.workspaceId || body.workspace_id || "");
        const documentId = String(body.documentId || body.document_id || "");
        const targetFolderId = body.targetFolderId ?? body.target_folder_id ?? null;
        const ws = state.workspaces[workspaceId];
        const gate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        const src = ws.documents.find((d)=>d.id === documentId);
        if (!src) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "سند یافت نشد."
        }, {
            status: 404
        });
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, src.id, src.folderId, ws.folders)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "مجوز ارتقا یا دسترسی به این سند را ندارید."
            }, {
                status: 403
            });
        }
        const lib = state.globalLibraries[auth.user.uid];
        const destPol = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
            folderId: targetFolderId,
            folders: lib.folders,
            existingDocuments: lib.documents,
            trashedDocuments: lib.trashedDocuments,
            fileName: src.title,
            format: src.format,
            sizeBytes: src.sizeBytes || 0,
            quotaLimitBytes: lib.quotaLimitBytes || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"]
        });
        if (!destPol.allowed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: destPol.reason || "پوشه مقصد کتابخانه سراسری مجاز نیست."
            }, {
                status: destPol.status
            });
        }
        const cloned = {
            ...JSON.parse(JSON.stringify(src)),
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("gdoc"),
            origin: "global",
            originLabel: "کتابخانه سراسری",
            folderId: targetFolderId,
            folderPath: destPol.folderPath || buildFolderPath(lib.folders, targetFolderId),
            updatedAt: new Date().toISOString()
        };
        lib.documents = [
            cloned,
            ...lib.documents
        ];
        lib.updatedAt = cloned.updatedAt;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            document: cloned,
            globalLibrary: lib
        }, {
            status: 201
        });
    }
    const globalDocAction = subPath.match(/^\/global-library\/documents\/([^/]+)\/(trash|restore|purge)$/);
    if (globalDocAction) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const lib = state.globalLibraries[auth.user.uid];
        const docId = decodeURIComponent(globalDocAction[1]);
        const action = globalDocAction[2];
        const now = new Date().toISOString();
        if (action === "trash") {
            const target = lib.documents.find((d)=>d.id === docId);
            if (!target) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "سند یافت نشد."
            }, {
                status: 404
            });
            if (target.preventDelete) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "این سند تحت قفل حقوقی (Legal Hold) است."
                }, {
                    status: 403
                });
            }
            if (target.folderId) {
                const delCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(target.folderId, lib.folders, "delete");
                if (!delCheck.allowed) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: delCheck.reason
                    }, {
                        status: delCheck.status
                    });
                }
            }
            lib.documents = lib.documents.filter((d)=>d.id !== docId);
            lib.trashedDocuments = [
                {
                    ...target,
                    deletedAt: now,
                    originalFolderId: target.folderId,
                    originalFolderPath: target.folderPath
                },
                ...lib.trashedDocuments
            ];
        } else if (action === "restore") {
            const target = lib.trashedDocuments.find((d)=>d.id === docId);
            if (!target) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "سند در سطل بازیافت یافت نشد."
            }, {
                status: 404
            });
            lib.trashedDocuments = lib.trashedDocuments.filter((d)=>d.id !== docId);
            const restored = {
                ...target
            };
            delete restored.deletedAt;
            lib.documents = [
                restored,
                ...lib.documents
            ];
        } else if (action === "purge") {
            const activeTarget = lib.documents.find((d)=>d.id === docId);
            const trashedTarget = lib.trashedDocuments.find((d)=>d.id === docId);
            const checkTarget = activeTarget || trashedTarget;
            if (checkTarget?.preventDelete) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "این سند تحت قفل حقوقی (Legal Hold) است."
                }, {
                    status: 403
                });
            }
            if (activeTarget?.folderId) {
                const delCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalMutationPolicy"])(activeTarget.folderId, lib.folders, "delete");
                if (!delCheck.allowed) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: delCheck.reason
                    }, {
                        status: delCheck.status
                    });
                }
            }
            lib.trashedDocuments = lib.trashedDocuments.filter((d)=>d.id !== docId);
            lib.documents = lib.documents.filter((d)=>d.id !== docId);
        }
        lib.updatedAt = now;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: true,
            globalLibrary: lib
        });
    }
    if (subPath === "/global-library/trash/empty" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const lib = state.globalLibraries[auth.user.uid];
        lib.trashedDocuments = [];
        lib.trashedFolders = [];
        lib.updatedAt = new Date().toISOString();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            emptied: true,
            globalLibrary: lib
        });
    }
    return null;
}
}),
"[project]/lib/v2-preview-runtime/research-and-studio.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "auditNumericGroundingPreview",
    ()=>auditNumericGroundingPreview,
    "handlePreviewResearchAndStudioRoute",
    ()=>handlePreviewResearchAndStudioRoute
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/store.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/access-gate.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-route] (ecmascript)");
;
;
;
;
;
function getWorkspaceGateForUser(workspaceId, userId, userEmail) {
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    const ws = state.workspaces[workspaceId];
    if (!ws) return null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["compilePreviewWorkspaceGate"])({
        workspace: ws,
        userId,
        userEmail,
        grants: Object.values(state.grants)
    });
}
function collectWorkspaceDocs(userId, userEmail, workspaceId, includeGlobal, mentionedDocIds = [], mentionedFolderIds = []) {
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    const ws = state.workspaces[workspaceId];
    if (!ws) return [];
    const gate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["compilePreviewWorkspaceGate"])({
        workspace: ws,
        userId,
        userEmail,
        grants: Object.values(state.grants)
    });
    if (!gate) return [];
    // Strictly isolate Global Library to the calling user (never expose workspace owner's private library).
    const callerLib = state.globalLibraries[userId] || null;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolvePreviewResearchCorpus"])({
        workspace: ws,
        globalLibrary: callerLib,
        gate,
        includeGlobal,
        mentionedDocIds,
        mentionedFolderIds
    });
}
function normalizeDigitsAscii(text) {
    return text.replace(/[۰-۹]/g, (d)=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d)=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[٬,]/g, "").replace(/٫/g, ".");
}
function extractAuditableNumbers(text) {
    const withoutCitations = text.replace(/\[[۰-۹0-9]+\]/g, " ");
    const ascii = normalizeDigitsAscii(withoutCitations);
    const matches = ascii.match(/\b\d+(?:\.\d+)?\b/g) || [];
    return matches.filter((num)=>{
        const val = Number(num);
        if (!Number.isFinite(val)) return false;
        // Ignore tiny ordinal numbers (1..10) and standard Jalali/Gregorian years unless significant.
        if (val >= 0 && val <= 10 && !num.includes(".")) return false;
        return true;
    });
}
function auditNumericGroundingPreview(answerText, citations) {
    const sourceNumbers = new Set();
    for (const hit of citations){
        for (const num of extractAuditableNumbers(hit.excerpt)){
            sourceNumbers.add(num);
        }
    }
    const answerNumbers = Array.from(new Set(extractAuditableNumbers(answerText)));
    const ungroundedIssues = [];
    let groundedCount = 0;
    for (const num of answerNumbers){
        if (sourceNumbers.has(num)) {
            groundedCount += 1;
        } else {
            ungroundedIssues.push({
                numberText: num,
                contextSnippet: `عدد ${num} در متن پاسخ`,
                reason: "این عدد در متن استنادهای بازیابی‌شده مشاهده نشد."
            });
        }
    }
    return {
        passed: ungroundedIssues.length === 0,
        totalNumbersChecked: answerNumbers.length,
        groundedCount,
        ungroundedIssues
    };
}
function buildGroundedAnswer(query, docs, mcpServerNames, modelName, options) {
    const mode = options?.mode === "agentic" ? "agentic" : "grounded";
    const history = Array.isArray(options?.history) ? options.history : [];
    let effectiveQuery = query;
    if (query.length < 36 && history.length > 0) {
        const lastUserTurn = [
            ...history
        ].reverse().find((h)=>h.role === "user" && h.content);
        if (lastUserTurn?.content) {
            effectiveQuery = `${query} ${lastUserTurn.content.slice(0, 140)}`;
        }
    }
    const citations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrievePassages"])(effectiveQuery, docs, 6);
    const hasHits = citations.length > 0;
    const lines = [];
    if (!hasHits) {
        lines.push("در اسناد فعال این فضای کاری، شواهد مستقیم و کافی برای پاسخ قطعی به این پرسش یافت نشد (دروازه مستندسازی فعال است).");
        lines.push("پیشنهاد: دامنه اسناد یا کتابخانه سراسری را بررسی کرده یا سند مرتبط را بارگذاری کنید.");
    } else {
        lines.push(mode === "agentic" ? `گزارش تحلیل عاملی مستند بر پایه ${citations.length} بخش مرتبط از اسناد منتخب:` : `بر اساس تحلیل مستند ${citations.length} بخش مرتبط از اسناد منتخب:`);
        lines.push("");
        citations.slice(0, 4).forEach((hit, idx)=>{
            lines.push(`- **یافته ${idx + 1}** [${idx + 1}] (از «${hit.documentTitle}» — ${hit.section}): ${hit.excerpt.slice(0, 260)}`);
        });
        lines.push("");
        lines.push(`جمع‌بندی: تمام نکات بالا مستقیماً به بخش‌های بازیابی‌شده مستند شده‌اند و از مدل فعال «${modelName}» استفاده شده است.`);
    }
    const content = lines.join("\n");
    const numericAudit = auditNumericGroundingPreview(content, citations);
    const agentSteps = [
        ...mode === "agentic" ? [
            {
                id: "agent_plan_1",
                toolName: "HybridRetriever",
                summary: `بازیابی و رتبه‌بندی ${citations.length} شاهد مستند برای پرسش در حالت عاملی`,
                status: "done"
            }
        ] : [],
        ...mcpServerNames.slice(0, 2).map((name, i)=>({
                id: `mcp_step_${i + 1}`,
                toolName: `MCP:${name}`,
                summary: `بررسی ابزار متصل «${name}» برای تکمیل شواهد پژوهشی`,
                status: "done"
            }))
    ];
    return {
        content,
        citations,
        abstained: !hasHits,
        abstentionReason: hasHits ? undefined : "شواهد مستقیم کافی در اسناد منتخب یافت نشد.",
        engineLabel: `Lenz V2 Hybrid RAG (${mode === "agentic" ? "Agentic" : "Grounded"}) · ${modelName}`,
        agentSteps,
        numericAudit
    };
}
function buildStudioArtifact(kind, title, docs) {
    const id = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("art");
    const createdAt = new Date().toISOString();
    const topDocs = docs.slice(0, 5);
    const firstSnippet = topDocs[0]?.chunks[0]?.text?.slice(0, 180) || "محتوای مستند از فضای کاری";
    const base = {
        id,
        kind,
        title: title || `خروجی ${kind}`,
        createdAt,
        sourceCount: docs.length,
        summary: `تولیدشده از ${docs.length} سند فعال فضای کاری.`
    };
    if (kind === "mindmap") {
        base.mindmap = {
            root: base.title,
            branches: (topDocs.length > 0 ? topDocs : [
                {
                    id: "d1",
                    title: "محور اصلی",
                    summary: firstSnippet
                }
            ]).map((d, i)=>({
                    id: `b_${i + 1}`,
                    label: d.title,
                    detail: d.summary || firstSnippet,
                    children: [
                        d.chunks?.[0]?.section || "نکته کلیدی ۱",
                        d.chunks?.[1]?.section || "نتیجه‌گیری اجرایی"
                    ]
                }))
        };
    } else if (kind === "flashcards") {
        base.flashcards = (topDocs.length > 0 ? topDocs : [
            {
                title: "سند پایه",
                summary: firstSnippet
            }
        ]).map((d, i)=>({
                id: `fc_${i + 1}`,
                front: `مهم‌ترین محور مطرح‌شده در «${d.title}» چیست؟`,
                back: d.summary || d.chunks?.[0]?.text?.slice(0, 180) || firstSnippet,
                sourceTitle: d.title
            }));
    } else if (kind === "quiz") {
        base.quiz = (topDocs.length > 0 ? topDocs : [
            {
                title: "سند پایه",
                summary: firstSnippet
            }
        ]).map((d, i)=>({
                id: `qz_${i + 1}`,
                question: `کدام گزاره با محتوای سند «${d.title}» هم‌راستاست؟`,
                options: [
                    d.summary?.slice(0, 90) || "مستندسازی کامل بندهای اصلی در فایل منبع",
                    "هیچ داده‌ای در این سند ثبت نشده است",
                    "سند صرفاً مربوط به خارج از دامنه پروژه است",
                    "تغییر خودکار بدون بازبینی کاربر مجاز است"
                ],
                correctIndex: 0,
                explanation: `برگرفته مستقیم از سند «${d.title}».`,
                sourceTitle: d.title
            }));
    } else if (kind === "podcast") {
        base.podcast = {
            duration: "۰۳:۴۰",
            voiceModel: "Lenz Persian Dual-Host",
            lines: [
                {
                    id: "p1",
                    speaker: "سارا (میزبان)",
                    timestamp: "00:00",
                    text: `خوش آمدید! امروز یافته‌های کلیدی ${docs.length} سند موجود در «${base.title}» را مرور می‌کنیم.`
                },
                {
                    id: "p2",
                    speaker: "آرش (تحلیل‌گر)",
                    timestamp: "00:35",
                    text: `نکته برجسته در سند «${topDocs[0]?.title || "اصلی"}» این است که: ${firstSnippet}`
                },
                {
                    id: "p3",
                    speaker: "سارا (میزبان)",
                    timestamp: "01:45",
                    text: "بسیار دقیق بود؛ پیشنهاد اجرایی نهایی برای تیم تصمیم‌گیرنده چیست؟"
                },
                {
                    id: "p4",
                    speaker: "آرش (تحلیل‌گر)",
                    timestamp: "02:30",
                    text: "تطبیق کامل تصمیم‌ها با شواهد مستند و ثبت بازبینی نهایی در فضای کاری لنز."
                }
            ]
        };
    } else if (kind === "slides") {
        base.slides = [
            {
                id: "sl_1",
                title: base.title,
                subtitle: `مرور اجرایی بر پایه ${docs.length} سند مستند`,
                bullets: topDocs.slice(0, 3).map((d)=>d.title),
                takeaway: "تمام نکات ارائه دارای ارجاع دقیق به اسناد منبع هستند."
            },
            {
                id: "sl_2",
                title: "یافته‌ها و اقدامات پیشنهادی",
                subtitle: "اولویت‌های کلیدی استخراج‌شده",
                bullets: [
                    firstSnippet.slice(0, 110),
                    "بازبینی بندهای حساس و تطبیق با خط‌مشی داخلی",
                    "ثبت مصوبات نهایی و پیگیری در چرخه بعدی"
                ],
                takeaway: "تصمیم‌گیری سریع و قابل ممیزی بر مبنای شواهد."
            }
        ];
    } else if (kind === "webpage") {
        base.webpage = {
            htmlTitle: base.title,
            tagline: `گزارش تعاملی مستند از ${docs.length} سند فضای کاری`,
            kpis: [
                {
                    label: "اسناد تحلیل‌شده",
                    value: String(docs.length)
                },
                {
                    label: "بخش‌های مستند",
                    value: String(docs.reduce((s, d)=>s + d.chunks.length, 0))
                },
                {
                    label: "وضعیت ممیزی",
                    value: "تأییدشده"
                }
            ],
            sections: topDocs.slice(0, 3).map((d)=>({
                    heading: d.title,
                    body: d.summary || d.chunks?.[0]?.text?.slice(0, 260) || firstSnippet
                }))
        };
    } else if (kind === "infographic") {
        base.infographic = {
            headline: base.title,
            subtitle: "نمای داده‌محور از اسناد فعال",
            points: topDocs.slice(0, 4).map((d, idx)=>({
                    metric: `${idx + 1} / ${Math.max(1, topDocs.length)}`,
                    title: d.title,
                    detail: d.summary?.slice(0, 140) || firstSnippet.slice(0, 140)
                }))
        };
    } else if (kind === "document") {
        base.documentOutput = {
            fileFormat: "docx",
            fileName: `${base.title.replace(/\s+/g, "_")}.docx`,
            version: "1.0",
            outline: [
                "۱. چکیده مدیریتی",
                "۲. تحلیل شواهد اسناد",
                "۳. جمع‌بندی و اقدامات بعدی"
            ],
            previewText: topDocs.map((d)=>`### ${d.title}\n${d.summary}`).join("\n\n") || firstSnippet
        };
    } else {
        base.brief = {
            sections: (topDocs.length > 0 ? topDocs : [
                {
                    title: "چکیده اجرایی",
                    summary: firstSnippet
                }
            ]).map((d)=>({
                    heading: d.title,
                    body: d.summary || d.chunks?.[0]?.text?.slice(0, 300) || firstSnippet
                }))
        };
    }
    return base;
}
async function handlePreviewResearchAndStudioRoute(request, subPath) {
    const method = request.method.toUpperCase();
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    // --- RESEARCH QUERY & LIVE SSE STREAM ---
    if ((subPath === "/research/query" || subPath === "/research/stream") && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const workspaceId = String(body.workspaceId || body.workspace_id || "");
        const threadId = typeof (body.threadId || body.thread_id) === "string" ? String(body.threadId || body.thread_id) : null;
        const query = String(body.query || "").trim();
        if (!query) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "متن پرسش نمی‌تواند خالی باشد."
        }, {
            status: 400
        });
        const ws = state.workspaces[workspaceId];
        const gate = getWorkspaceGateForUser(workspaceId, auth.user.uid, auth.user.email);
        if (!ws || !gate) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "فضای کاری یافت نشد یا دسترسی به آن محدود است."
            }, {
                status: 404
            });
        }
        const includeGlobal = body.includeGlobalLibrary !== false && body.include_global_library !== false;
        const mentionedDocIds = Array.isArray(body.mentionedDocIds || body.mentioned_doc_ids) ? body.mentionedDocIds || body.mentioned_doc_ids : [];
        const mentionedFolderIds = Array.isArray(body.mentionedFolderIds || body.mentioned_folder_ids) ? body.mentionedFolderIds || body.mentioned_folder_ids : [];
        const docs = collectWorkspaceDocs(auth.user.uid, auth.user.email, workspaceId, includeGlobal, mentionedDocIds, mentionedFolderIds);
        const settings = state.settingsByUser[auth.user.uid];
        const activeModel = settings?.selectedModelsBySlot.text_gen || "qwen3-14b-q4";
        const enabledMcps = (settings?.mcpServers || []).filter((m)=>m.enabled).map((m)=>m.name);
        const mode = typeof body.mode === "string" ? body.mode : "grounded";
        const history = Array.isArray(body.history) ? body.history : [];
        const result = buildGroundedAnswer(query, docs, enabledMcps, activeModel, {
            mode,
            history
        });
        const appendToThread = ()=>{
            if (!threadId) return;
            const thread = ws.threads.find((t)=>t.id === threadId);
            if (!thread) return;
            const now = new Date().toISOString();
            const userMsg = {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("msg"),
                role: "user",
                content: query,
                createdAt: now
            };
            const assistantMsg = {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("msg"),
                role: "assistant",
                content: result.content,
                createdAt: now,
                citations: result.citations,
                agentSteps: result.agentSteps,
                engineLabel: result.engineLabel,
                abstained: result.abstained,
                abstentionReason: result.abstentionReason,
                numericAudit: result.numericAudit
            };
            thread.messages = [
                ...thread.messages,
                userMsg,
                assistantMsg
            ];
            thread.updatedAt = now;
            ws.updatedAt = now;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        };
        if (subPath === "/research/query") {
            appendToThread();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(result);
        }
        // Live SSE stream with stage events + token deltas + final result
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
            async start (controller) {
                const stages = [
                    {
                        stage: "planned",
                        label: "تحلیل پرسش و دامنه امنیتی"
                    },
                    {
                        stage: "recalling",
                        label: "جست‌وجوی ترکیبی ۳-لایه Qdrant"
                    },
                    {
                        stage: "scoring",
                        label: "امتیازدهی ترکیبی و دروازه مستندسازی"
                    },
                    {
                        stage: "synthesizing",
                        label: "تولید پاسخ مستند و ممیزی عددی"
                    }
                ];
                for (const st of stages){
                    controller.enqueue(encoder.encode(`event: stage\ndata: ${JSON.stringify(st)}\n\n`));
                    await new Promise((r)=>setTimeout(r, 70));
                }
                const words = result.content.split(/(\s+)/);
                let acc = "";
                for(let i = 0; i < words.length; i += 6){
                    const delta = words.slice(i, i + 6).join("");
                    acc += delta;
                    controller.enqueue(encoder.encode(`event: token\ndata: ${JSON.stringify({
                        delta,
                        text: acc
                    })}\n\n`));
                    await new Promise((r)=>setTimeout(r, 25));
                }
                appendToThread();
                controller.enqueue(encoder.encode(`event: result\ndata: ${JSON.stringify(result)}\n\n`));
                controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
                controller.close();
            }
        });
        return new Response(stream, {
            headers: {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache, no-store",
                "X-Accel-Buffering": "no"
            }
        });
    }
    // Threads list, delete & upsert
    const threadsMatch = subPath.match(/^\/research\/threads\/([^/]+)$/);
    if (threadsMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(threadsMatch[1]);
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            threads: ws.threads
        });
    }
    if (threadsMatch && method === "DELETE") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const threadId = decodeURIComponent(threadsMatch[1]);
        for (const ws of Object.values(state.workspaces)){
            const idx = ws.threads.findIndex((t)=>t.id === threadId);
            if (idx === -1) continue;
            const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
            if (!gate || gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی حذف این گفت‌وگو را ندارید."
                }, {
                    status: 403
                });
            }
            ws.threads.splice(idx, 1);
            ws.updatedAt = new Date().toISOString();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                deleted: true,
                threadId
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "گفت‌وگوی پژوهشی یافت نشد."
        }, {
            status: 404
        });
    }
    if (subPath === "/research/threads" && method === "PUT") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const wsId = String(body.workspaceId || body.workspace_id || "");
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        if (gate.role === "viewer") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی ویرایش گفت‌وگوهای این فضای کاری را ندارید."
            }, {
                status: 403
            });
        }
        const id = typeof body.id === "string" && body.id ? body.id : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("thr");
        const now = new Date().toISOString();
        const existing = ws.threads.find((t)=>t.id === id);
        if (existing) {
            if (typeof body.title === "string") existing.title = body.title.slice(0, 240);
            if (Array.isArray(body.messages)) existing.messages = body.messages;
            if (body.mode === "grounded" || body.mode === "agentic") existing.mode = body.mode;
            if (body.includeGlobalLibrary !== undefined) {
                existing.includeGlobalLibrary = Boolean(body.includeGlobalLibrary);
            }
            existing.updatedAt = now;
        } else {
            const created = {
                id,
                title: String(body.title || "پژوهش جدید").slice(0, 240),
                updatedAt: now,
                mode: body.mode === "agentic" ? "agentic" : "grounded",
                includeGlobalLibrary: body.includeGlobalLibrary !== undefined ? Boolean(body.includeGlobalLibrary) : undefined,
                messages: Array.isArray(body.messages) ? body.messages : []
            };
            ws.threads = [
                created,
                ...ws.threads
            ];
        }
        ws.updatedAt = now;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            thread: ws.threads.find((t)=>t.id === id)
        });
    }
    // --- STUDIO (ALL 9 KINDS) ---
    if (subPath === "/studio/generate" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const wsId = String(body.workspaceId || body.workspace_id || "");
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        if (gate.role === "viewer") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی تولید خروجی کارگاه در این فضای کاری را ندارید."
            }, {
                status: 403
            });
        }
        const kind = body.kind || "summary";
        const title = String(body.title || "").trim();
        const docs = collectWorkspaceDocs(auth.user.uid, auth.user.email, wsId, true);
        const artifact = buildStudioArtifact(kind, title, docs);
        ws.artifacts = [
            artifact,
            ...ws.artifacts
        ];
        ws.updatedAt = new Date().toISOString();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            artifact
        }, {
            status: 201
        });
    }
    const studioWsMatch = subPath.match(/^\/studio\/workspaces\/([^/]+)$/);
    if (studioWsMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(studioWsMatch[1]);
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            artifacts: ws.artifacts
        });
    }
    const studioArtMatch = subPath.match(/^\/studio\/([^/]+)$/);
    if (studioArtMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const artId = decodeURIComponent(studioArtMatch[1]);
        for (const ws of Object.values(state.workspaces)){
            const idx = ws.artifacts.findIndex((a)=>a.id === artId);
            if (idx === -1) continue;
            const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
            if (!gate || gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی تغییر این خروجی کارگاه را ندارید."
                }, {
                    status: 403
                });
            }
            if (method === "PATCH") {
                const body = await request.json().catch(()=>({}));
                if (typeof body.title === "string" && body.title.trim()) {
                    ws.artifacts[idx].title = body.title.trim().slice(0, 240);
                }
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    artifact: ws.artifacts[idx]
                });
            }
            if (method === "DELETE") {
                ws.artifacts.splice(idx, 1);
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    deleted: true,
                    artifactId: artId
                });
            }
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "خروجی کارگاه یافت نشد."
        }, {
            status: 404
        });
    }
    // --- REDLINE (WITH ACTIVE JOB PACK RULES & EXPORT) ---
    if (subPath === "/redline/analyze" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const wsId = String(body.workspaceId || body.workspace_id || "");
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        if (gate.role === "viewer") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی اجرای تحلیل قرارداد را ندارید."
            }, {
                status: 403
            });
        }
        const accessibleDocs = ws.documents.filter((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$access$2d$gate$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPreviewDocumentAccessible"])(gate, d.id, d.folderId, ws.folders));
        const contractDocId = String(body.contractDocId || body.contract_doc_id || "");
        const contractDoc = accessibleDocs.find((d)=>d.id === contractDocId) || accessibleDocs[0];
        const settings = state.settingsByUser[auth.user.uid];
        const activePacks = (settings?.jobPacks || []).filter((jp)=>jp.enabled && jp.kind === "word-clauses/1");
        const clauses = [];
        const docChunks = contractDoc?.chunks && contractDoc.chunks.length > 0 ? contractDoc.chunks : [
            {
                id: "fallback_c1",
                section: "ماده ۱",
                pageLabel: "صفحه ۱",
                text: "طرف دوم مسئولیت کامل و نامحدود خسارات ناشی از اجرا را بر عهده دارد."
            }
        ];
        const findMatchingChunk = (rule, fallbackIdx)=>{
            const pattern = typeof rule.pattern === "string" ? rule.pattern.trim() : "";
            if (pattern) {
                try {
                    const re = new RegExp(pattern, "i");
                    const matched = docChunks.find((c)=>re.test(c.text) || re.test(c.section || ""));
                    if (matched) return matched;
                } catch  {
                // Ignore malformed regex patterns in custom packs.
                }
            }
            const keywords = `${String(rule.title || "")} ${String(rule.guidance || "")}`.split(/[\s،,.:؛\-]+/).map((w)=>w.trim()).filter((w)=>w.length >= 3);
            if (keywords.length > 0) {
                let bestChunk = docChunks[fallbackIdx % docChunks.length];
                let bestScore = -1;
                for (const ch of docChunks){
                    const hay = `${ch.section || ""} ${ch.text}`;
                    const score = keywords.reduce((acc, kw)=>acc + (hay.includes(kw) ? 1 : 0), 0);
                    if (score > bestScore) {
                        bestScore = score;
                        bestChunk = ch;
                    }
                }
                if (bestScore > 0) return bestChunk;
            }
            return docChunks[fallbackIdx % docChunks.length];
        };
        activePacks.forEach((pack, pIdx)=>{
            const rules = pack.rules.length > 0 ? pack.rules : [
                {
                    title: pack.name,
                    severity: "متوسط",
                    guidance: pack.description
                }
            ];
            rules.slice(0, 3).forEach((rule, rIdx)=>{
                const matchedChunk = findMatchingChunk(rule, pIdx * 3 + rIdx);
                const excerpt = matchedChunk.text.trim();
                clauses.push({
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("rl"),
                    clauseNumber: matchedChunk.section || `ماده ${pIdx * 3 + rIdx + 1}`,
                    heading: String(rule.title || "بند قراردادی"),
                    originalText: excerpt.slice(0, 260),
                    proposedText: `${excerpt.slice(0, 140)} — اصلاح پیشنهادی: ${String(rule.guidance || "تطبیق با استانداردهای حقوقی سازمان.")}`,
                    rationale: String(rule.guidance || "پیشنهاد اصلاح بر اساس بسته کاری فعال."),
                    playbookRef: `${pack.name} (v${pack.version})`,
                    riskLevel: rule.severity === "بالا" ? "بالا" : rule.severity === "کم" ? "کم" : "متوسط",
                    comment: `تولیدشده از قوانین فعال پک «${pack.name}»`,
                    internalNote: contractDoc ? `سند مبنا: ${contractDoc.title} (${matchedChunk.pageLabel || "صفحه ۱"})` : "",
                    decision: "pending"
                });
            });
        });
        if (clauses.length === 0) {
            const baseText = docChunks[0].text;
            clauses.push({
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("rl"),
                clauseNumber: docChunks[0].section || "ماده ۱",
                heading: "تعدیل سقف مسئولیت و محرمانگی",
                originalText: baseText.slice(0, 260),
                proposedText: "سقف مسئولیت کل طرفین محدود به ۱۰۰٪ مبلغ قرارداد بوده و محرمانگی به مدت ۳ سال معتبر است.",
                rationale: "کاهش ریسک حقوقی نامتناسب در قراردادهای سازمانی.",
                playbookRef: "دستورالعمل استاندارد لنز",
                riskLevel: "بالا",
                comment: "توصیه می‌شود پیش از امضا تایید حقوقی شود.",
                internalNote: contractDoc ? `سند مبنا: ${contractDoc.title}` : "",
                decision: "pending"
            });
        }
        ws.redlines = clauses;
        ws.updatedAt = new Date().toISOString();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            clauses,
            appliedJobPacks: activePacks.map((p)=>({
                    id: p.id,
                    name: p.name,
                    version: p.version
                }))
        });
    }
    const redlineWsMatch = subPath.match(/^\/redline\/workspaces\/([^/]+)$/);
    if (redlineWsMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(redlineWsMatch[1]);
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            clauses: ws.redlines
        });
    }
    const redlineExportMatch = subPath.match(/^\/redline\/workspaces\/([^/]+)\/export$/);
    if (redlineExportMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(redlineExportMatch[1]);
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        const md = [
            `# گزارش بازبینی و ویرایش قرارداد — ${ws.name}`,
            "",
            ...ws.redlines.map((c)=>`## ${c.clauseNumber}: ${c.heading} (${c.decision === "accepted" ? "پذیرفته‌شده" : c.decision === "rejected" ? "ردشده" : "در انتظار"})\n- **مرجع:** ${c.playbookRef}\n- **متن اصلی:** ${c.originalText}\n- **متن پیشنهادی:** ${c.proposedText}\n- **استدلال:** ${c.rationale}\n`)
        ].join("\n");
        return new Response(md, {
            headers: {
                "Content-Type": "text/markdown; charset=utf-8",
                "Content-Disposition": `attachment; filename="redline-${ws.id}.md"`,
                "Cache-Control": "no-store"
            }
        });
    }
    const redlineClauseMatch = subPath.match(/^\/redline\/([^/]+)$/);
    if (redlineClauseMatch && method === "PATCH") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const clauseId = decodeURIComponent(redlineClauseMatch[1]);
        const body = await request.json().catch(()=>({}));
        for (const ws of Object.values(state.workspaces)){
            const clause = ws.redlines.find((c)=>c.id === clauseId);
            if (!clause) continue;
            const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
            if (!gate || gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی ویرایش بند قرارداد را ندارید."
                }, {
                    status: 403
                });
            }
            if (body.decision === "pending" || body.decision === "accepted" || body.decision === "rejected") {
                clause.decision = body.decision;
            }
            if (typeof body.comment === "string") clause.comment = body.comment;
            if (typeof body.internalNote === "string") clause.internalNote = body.internalNote;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                clause
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "بند قرارداد یافت نشد."
        }, {
            status: 404
        });
    }
    // --- QUESTIONNAIRES ---
    if (subPath === "/questionnaires/run" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const wsId = String(body.workspaceId || body.workspace_id || "");
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        if (gate.role === "viewer") {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی اجرای پرسشنامه در این فضای کاری را ندارید."
            }, {
                status: 403
            });
        }
        const questions = Array.isArray(body.questions) ? body.questions : ws.questionnaireRows.map((r)=>({
                category: r.category,
                question: r.question
            }));
        const docs = collectWorkspaceDocs(auth.user.uid, auth.user.email, wsId, true);
        const rows = questions.map((item, idx)=>{
            const hits = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrievePassages"])(item.question, docs, 2);
            const top = hits[0];
            return {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("qrow"),
                rowNumber: idx + 1,
                category: item.category || "انطباق و امنیت",
                question: item.question,
                answer: top ? "بله" : "نیاز به بررسی",
                detail: top ? top.excerpt.slice(0, 220) : "شاهد مستقیمی در اسناد فعلی یافت نشد.",
                quote: top ? top.excerpt.slice(0, 140) : "",
                sourceTitle: top ? top.documentTitle : "نامشخص",
                confidence: top ? "بالا" : "نیاز به بازبینی",
                confirmed: false,
                needsReview: !top
            };
        });
        ws.questionnaireRows = rows;
        ws.updatedAt = new Date().toISOString();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            rows
        });
    }
    const qWsMatch = subPath.match(/^\/questionnaires\/workspaces\/([^/]+)$/);
    if (qWsMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const wsId = decodeURIComponent(qWsMatch[1]);
        const ws = state.workspaces[wsId];
        const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
        if (!ws || !gate) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "فضای کاری یافت نشد."
        }, {
            status: 404
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            rows: ws.questionnaireRows
        });
    }
    const qRowMatch = subPath.match(/^\/questionnaires\/([^/]+)$/);
    if (qRowMatch && method === "PATCH") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const rowId = decodeURIComponent(qRowMatch[1]);
        const body = await request.json().catch(()=>({}));
        for (const ws of Object.values(state.workspaces)){
            const row = ws.questionnaireRows.find((r)=>r.id === rowId);
            if (!row) continue;
            const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
            if (!gate || gate.role === "viewer") {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "دسترسی ویرایش ردیف پرسشنامه را ندارید."
                }, {
                    status: 403
                });
            }
            if (typeof body.confirmed === "boolean") row.confirmed = body.confirmed;
            if (typeof body.needsReview === "boolean") row.needsReview = body.needsReview;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                row
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "ردیف پرسشنامه یافت نشد."
        }, {
            status: 404
        });
    }
    // --- EVAL (LIVE RETRIEVAL BENCHMARK) ---
    if (subPath === "/eval/run" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const profile = body.profile || "balanced";
        const evalCorpus = [
            {
                id: "eval_legal",
                title: "قرارداد خدمات فناوری اطلاعات ۱۴۰۴",
                format: "pdf",
                folderId: null,
                status: "ready",
                sizeBytes: 1200,
                updatedAt: new Date().toISOString(),
                summary: "بند فسخ قرارداد و جریمه تأخیر",
                chunks: [
                    {
                        id: "ev_l1",
                        section: "ماده ۷: فسخ قرارداد",
                        pageLabel: "صفحه ۳",
                        text: "فسخ قرارداد با اخطار کتبی ۳۰ روزه و جریمه تأخیر ۰.۵ درصد روزانه تا سقف ۱۰ درصد مبلغ کل قرارداد مجاز است."
                    },
                    {
                        id: "ev_l2",
                        section: "ماده ۹: محرمانگی",
                        pageLabel: "صفحه ۴",
                        text: "تعهد محرمانگی داده‌های سازمانی تا ۵ سال پس از پایان قرارداد پابرجا خواهد بود."
                    }
                ]
            },
            {
                id: "eval_medical",
                title: "گزارش آزمایش بالینی بیمار",
                format: "pdf",
                folderId: null,
                status: "ready",
                sizeBytes: 980,
                updatedAt: new Date().toISOString(),
                summary: "مقادیر قند خون و HbA1c",
                chunks: [
                    {
                        id: "ev_m1",
                        section: "نتایج آزمایشگاه",
                        pageLabel: "صفحه ۱",
                        text: "سطح هموگلوبین گلیکوزیله HbA1c برابر 6.8 درصد و قند خون ناشتا 118 mg/dL گزارش شده است."
                    }
                ]
            },
            {
                id: "eval_bidi",
                title: "دستورالعمل نرمال‌سازی نیم‌فاصله",
                format: "markdown",
                folderId: null,
                status: "ready",
                sizeBytes: 850,
                updatedAt: new Date().toISOString(),
                summary: "نرمال‌سازی حروف عربی و نیم‌فاصله",
                chunks: [
                    {
                        id: "ev_b1",
                        section: "ضوابط نگارش فارسی",
                        pageLabel: "صفحه ۱",
                        text: "برنامه‌ریزی و پاسخ‌گویی در شرکت‌های دانش‌بنیان نیازمند یکسان‌سازی کاف و یای فارسی است."
                    }
                ]
            },
            {
                id: "eval_finance",
                title: "صورت سود و زیان سال ۱۴۰۳",
                format: "xlsx",
                folderId: null,
                status: "ready",
                sizeBytes: 1450,
                updatedAt: new Date().toISOString(),
                summary: "درآمد عملیاتی و سود خالص",
                chunks: [
                    {
                        id: "ev_f1",
                        section: "جدول صورت مالی",
                        pageLabel: "صفحه ۲",
                        text: "درآمد عملیاتی شرکت در سال ۱۴۰۳ معادل ۴٬۵۰۰ میلیارد ریال و سود خالص ۹۸۰ میلیارد ریال ثبت شده است."
                    }
                ]
            }
        ];
        const sliceSpecs = [
            {
                id: "legal",
                label: "اسناد حقوقی و قراردادها",
                notes: "ارزیابی زنده بازیابی مواد فسخ و محرمانگی",
                cases: [
                    {
                        query: "شرایط فسخ قرارداد و سقف جریمه تأخیر چیست؟",
                        expectedDocId: "eval_legal"
                    },
                    {
                        query: "مدت تعهد محرمانگی پس از پایان قرارداد چند سال است؟",
                        expectedDocId: "eval_legal"
                    }
                ]
            },
            {
                id: "medical",
                label: "متون بالینی و پزشکی",
                notes: "ارزیابی زنده تفکیک مقادیر آزمایشگاهی",
                cases: [
                    {
                        query: "مقدار HbA1c و قند خون ناشتا در آزمایش چقدر است؟",
                        expectedDocId: "eval_medical"
                    }
                ]
            },
            {
                id: "bidi_triage",
                label: "سلامت متن فارسی و BiDi",
                notes: "تطابق حروف عربی ي/ك با ی/ک فارسی",
                cases: [
                    {
                        query: "ضوابط شركت هاي دانش بنيان براي يكسان سازي",
                        expectedDocId: "eval_bidi"
                    }
                ]
            },
            {
                id: "colloquial_zwnj",
                label: "نیم‌فاصله و فارسی محاوره‌ای",
                notes: "بازیابی عبارت‌های بدون نیم‌فاصله",
                cases: [
                    {
                        query: "برنامه ریزی و پاسخ گویی دانش بنیان",
                        expectedDocId: "eval_bidi"
                    }
                ]
            },
            {
                id: "exact_math",
                label: "محاسبات دقیق جدولی",
                notes: "بازیابی ارقام مالی و ممیزی عددی",
                cases: [
                    {
                        query: "درآمد عملیاتی و سود خالص سال ۱۴۰۳ چقدر بوده است؟",
                        expectedDocId: "eval_finance"
                    }
                ]
            },
            {
                id: "abstention",
                label: "امتناع از پاسخ بی‌سند",
                notes: "بررسی عدم بازیابی کاذب در نبود شاهد",
                cases: [
                    {
                        query: "دمای سطح سیاره زحل در سال ۲۱۰۰ چقدر است؟",
                        expectedDocId: null
                    }
                ]
            }
        ];
        const t0 = performance.now();
        let totalCases = 0;
        const slices = sliceSpecs.map((spec)=>{
            let top1Hits = 0;
            let top5Hits = 0;
            let rrSum = 0;
            for (const tc of spec.cases){
                totalCases += 1;
                const hits = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrievePassages"])(tc.query, evalCorpus, 5);
                if (tc.expectedDocId === null) {
                    const abstainedCorrectly = hits.length === 0;
                    if (abstainedCorrectly) {
                        top1Hits += 1;
                        top5Hits += 1;
                        rrSum += 1;
                    }
                } else {
                    const rankIdx = hits.findIndex((h)=>h.documentId === tc.expectedDocId);
                    if (rankIdx === 0) top1Hits += 1;
                    if (rankIdx >= 0 && rankIdx < 5) {
                        top5Hits += 1;
                        rrSum += 1 / (rankIdx + 1);
                    }
                }
            }
            const mrr = Number((rrSum / Math.max(1, spec.cases.length)).toFixed(2));
            const scoreOutOf100 = Math.round((top1Hits / Math.max(1, spec.cases.length) * 0.5 + top5Hits / Math.max(1, spec.cases.length) * 0.3 + mrr * 0.2) * 100);
            return {
                id: spec.id,
                label: spec.label,
                casesTotal: spec.cases.length,
                top1Hits,
                top5Hits,
                mrr,
                scoreOutOf100,
                notes: spec.notes
            };
        });
        const elapsedMs = Math.max(1, Math.round(performance.now() - t0));
        const overallScore = Math.round(slices.reduce((sum, s)=>sum + s.scoreOutOf100, 0) / Math.max(1, slices.length));
        const report = {
            ranAt: new Date().toISOString(),
            profile,
            overallScore,
            passedTarget80: overallScore >= 80,
            avgLatencyMs: Math.max(1, Math.round(elapsedMs / Math.max(1, totalCases))),
            usedLiveLlm: false,
            slices
        };
        const list = state.evalReportsByUser[auth.user.uid] || [];
        state.evalReportsByUser[auth.user.uid] = [
            report,
            ...list
        ].slice(0, 10);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("eval"),
            report
        });
    }
    if (subPath === "/eval/reports" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            reports: state.evalReportsByUser[auth.user.uid] || []
        });
    }
    return null;
}
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[project]/lib/v2-preview-runtime/settings-access-vault.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "handlePreviewSettingsAccessVaultRoute",
    ()=>handlePreviewSettingsAccessVaultRoute
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/jszip/lib/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/store.ts [app-route] (ecmascript)");
;
;
;
;
;
const MAX_PACK_ZIP_BYTES = 10 * 1024 * 1024;
const MAX_PACK_UNCOMPRESSED_BYTES = 25 * 1024 * 1024;
const MAX_PACK_FILES = 100;
async function appendAuditEvent(userId, eventType, severity, summary) {
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    const list = state.auditEventsByUser[userId] || [];
    const prevHash = list.length > 0 ? list[list.length - 1].eventHash : "GENESIS";
    const createdAt = new Date().toISOString();
    const id = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("aud");
    const eventHash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(`${prevHash}|${id}|${eventType}|${severity}|${summary}|${createdAt}`);
    const ev = {
        id,
        ownerId: userId,
        eventType,
        severity,
        summary,
        clientTimestampIso: createdAt,
        prevHash,
        eventHash
    };
    state.auditEventsByUser[userId] = [
        ...list,
        ev
    ].slice(-200);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
    return ev;
}
async function handlePreviewSettingsAccessVaultRoute(request, subPath) {
    const method = request.method.toUpperCase();
    const state = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPreviewState"])();
    // ================= SETTINGS & 5 MODEL SLOTS =================
    if (subPath === "/settings" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const serverCeiling = (process.env.ALLOWED_OUTBOUND_HOSTS || "").split(",").map((x)=>x.trim()).filter(Boolean);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            settings: {
                airGapped: s.airGapped,
                selectedModelsBySlot: s.selectedModelsBySlot,
                searxUrl: s.searxUrl,
                officeSupportEnabled: s.officeSupportEnabled,
                reduceMotion: s.reduceMotion,
                ragConfig: s.ragConfig
            },
            egressHosts: s.egressRules,
            serverCeilingHosts: serverCeiling
        });
    }
    if (subPath === "/settings" && method === "PUT") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const body = await request.json().catch(()=>({}));
        if (typeof body.airGapped === "boolean") s.airGapped = body.airGapped;
        if (body.selectedModelsBySlot && typeof body.selectedModelsBySlot === "object") {
            s.selectedModelsBySlot = {
                ...s.selectedModelsBySlot,
                ...body.selectedModelsBySlot
            };
        }
        if (typeof body.searxUrl === "string") s.searxUrl = body.searxUrl.trim().slice(0, 500);
        if (typeof body.officeSupportEnabled === "boolean") s.officeSupportEnabled = body.officeSupportEnabled;
        if (body.reduceMotion === "system" || body.reduceMotion === "on" || body.reduceMotion === "off") {
            s.reduceMotion = body.reduceMotion;
        }
        if (body.ragConfig && typeof body.ragConfig === "object") {
            s.ragConfig = body.ragConfig;
        }
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            settings: {
                airGapped: s.airGapped,
                selectedModelsBySlot: s.selectedModelsBySlot,
                searxUrl: s.searxUrl,
                officeSupportEnabled: s.officeSupportEnabled,
                reduceMotion: s.reduceMotion,
                ragConfig: s.ragConfig
            }
        });
    }
    // ================= EGRESS ALLOWLIST =================
    if (subPath === "/settings/egress-hosts" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const serverCeiling = (process.env.ALLOWED_OUTBOUND_HOSTS || "").split(",").map((x)=>x.trim()).filter(Boolean);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            egressHosts: state.settingsByUser[auth.user.uid].egressRules,
            serverCeilingHosts: serverCeiling
        });
    }
    if (subPath === "/settings/egress-hosts" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const host = String(body.host || body.hostPattern || "").trim().toLowerCase();
        const blockedMetadata = new Set([
            "169.254.169.254",
            "169.254.170.2",
            "metadata.google.internal",
            "metadata",
            "100.100.100.200"
        ]);
        if (!host || !/^(\*\.)?[a-z0-9.-]{2,200}$/.test(host) || host.includes("..") || blockedMetadata.has(host)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "الگوی دامنه نامعتبر یا غیرمجاز است (مثال: api.openai.com یا *.example.org)."
            }, {
                status: 400
            });
        }
        const rule = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("egr"),
            host,
            purpose: String(body.purpose || "وب و API").slice(0, 120),
            allowed: body.allowed !== false,
            createdAt: new Date().toISOString()
        };
        const s = state.settingsByUser[auth.user.uid];
        s.egressRules = [
            ...s.egressRules,
            rule
        ];
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            egressHost: rule,
            egressHosts: s.egressRules
        }, {
            status: 201
        });
    }
    const egressMatch = subPath.match(/^\/settings\/egress-hosts\/([^/]+)$/);
    if (egressMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const id = decodeURIComponent(egressMatch[1]);
        const s = state.settingsByUser[auth.user.uid];
        const target = s.egressRules.find((r)=>r.id === id);
        if (!target) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "قانون خروج شبکه یافت نشد."
        }, {
            status: 404
        });
        if (method === "PATCH") {
            const body = await request.json().catch(()=>({}));
            if (typeof body.allowed === "boolean") target.allowed = body.allowed;
            if (typeof body.purpose === "string") target.purpose = body.purpose.slice(0, 120);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                egressHost: target,
                egressHosts: s.egressRules
            });
        }
        if (method === "DELETE") {
            s.egressRules = s.egressRules.filter((r)=>r.id !== id);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                deleted: true,
                egressHosts: s.egressRules
            });
        }
    }
    // ================= JOB PACKS (REAL ZIP UPLOAD + EXPORT) =================
    if (subPath === "/job-packs" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            jobPacks: state.settingsByUser[auth.user.uid].jobPacks
        });
    }
    if (subPath === "/job-packs/install" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const contentType = (request.headers.get("content-type") || "").toLowerCase();
        let name = "";
        let kind = "word-clauses/1";
        let version = "1.0.0";
        let description = "";
        let manifest = {};
        let rules = [];
        if (contentType.includes("multipart/form-data")) {
            const form = await request.formData();
            const file = form.get("file");
            if (!(file instanceof File)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "فایل ZIP بسته کاری ارسال نشده است."
                }, {
                    status: 400
                });
            }
            if (file.size > MAX_PACK_ZIP_BYTES) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "حجم فایل بسته کاری بیش از حد مجاز (۱۰ مگابایت) است."
                }, {
                    status: 413
                });
            }
            const ab = await file.arrayBuffer();
            const zip = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].loadAsync(ab);
            const entries = Object.values(zip.files);
            if (entries.length > MAX_PACK_FILES) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "تعداد فایل‌های درون آرشیو بیش از حد مجاز است."
                }, {
                    status: 400
                });
            }
            let totalUncompressed = 0;
            for (const entry of entries){
                if (entry.name.includes("..") || entry.name.startsWith("/") || entry.name.includes("\\")) {
                    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                        detail: "مسیر ناامن در فایل ZIP شناسایی و مسدود شد."
                    }, {
                        status: 400
                    });
                }
                if (!entry.dir) {
                    const data = await entry.async("uint8array");
                    totalUncompressed += data.byteLength;
                    if (totalUncompressed > MAX_PACK_UNCOMPRESSED_BYTES) {
                        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                            detail: "حجم بازشده آرشیو بیش از حد مجاز امنیتی است (Zip-Bomb)."
                        }, {
                            status: 400
                        });
                    }
                }
            }
            const manifestEntry = zip.file("manifest.json") || entries.find((e)=>!e.dir && e.name.endsWith("/manifest.json"));
            if (manifestEntry) {
                manifest = JSON.parse(await manifestEntry.async("string"));
            }
            const rulesEntry = zip.file("rules.json") || entries.find((e)=>!e.dir && e.name.endsWith("/rules.json"));
            if (rulesEntry) {
                const parsedRules = JSON.parse(await rulesEntry.async("string"));
                if (Array.isArray(parsedRules)) rules = parsedRules;
            }
            name = String(manifest.name || file.name.replace(/\.zip$/i, "")).slice(0, 160);
            kind = manifest.kind === "workbook-rows/1" ? "workbook-rows/1" : "word-clauses/1";
            version = String(manifest.version || "1.0.0").slice(0, 32);
            description = String(manifest.description || `نصب‌شده از بسته ${file.name}`).slice(0, 600);
        } else {
            const body = await request.json().catch(()=>({}));
            name = String(body.name || "").trim().slice(0, 160);
            if (!name) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نام بسته کاری الزامی است."
            }, {
                status: 400
            });
            kind = body.kind === "workbook-rows/1" ? "workbook-rows/1" : "word-clauses/1";
            version = String(body.version || "1.0.0").slice(0, 32);
            description = String(body.description || "بسته کاری سفارشی").slice(0, 600);
            manifest = {
                name,
                kind,
                version,
                description
            };
            rules = Array.isArray(body.rules) ? body.rules : [
                {
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("rule"),
                    title: `قاعده اصلی ${name}`,
                    severity: "متوسط",
                    guidance: description
                }
            ];
        }
        const pack = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("jp"),
            name,
            kind,
            version,
            description,
            installedAt: new Date().toISOString(),
            builtIn: false,
            enabled: true,
            manifest,
            rules
        };
        s.jobPacks = [
            pack,
            ...s.jobPacks
        ];
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            jobPack: pack,
            jobPacks: s.jobPacks
        }, {
            status: 201
        });
    }
    const jobPackExportMatch = subPath.match(/^\/job-packs\/([^/]+)\/export$/);
    if (jobPackExportMatch && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const id = decodeURIComponent(jobPackExportMatch[1]);
        const pack = state.settingsByUser[auth.user.uid].jobPacks.find((p)=>p.id === id);
        if (!pack) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "بسته کاری یافت نشد."
        }, {
            status: 404
        });
        const zip = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"]();
        zip.file("manifest.json", JSON.stringify({
            name: pack.name,
            kind: pack.kind,
            version: pack.version,
            description: pack.description
        }, null, 2));
        zip.file("rules.json", JSON.stringify(pack.rules, null, 2));
        const buf = await zip.generateAsync({
            type: "uint8array"
        });
        return new Response(Buffer.from(buf), {
            headers: {
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="${pack.id}.zip"`,
                "Cache-Control": "no-store"
            }
        });
    }
    const jobPackMatch = subPath.match(/^\/job-packs\/([^/]+)$/);
    if (jobPackMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const id = decodeURIComponent(jobPackMatch[1]);
        const s = state.settingsByUser[auth.user.uid];
        const pack = s.jobPacks.find((p)=>p.id === id);
        if (!pack) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "بسته کاری یافت نشد."
        }, {
            status: 404
        });
        if (method === "PATCH") {
            const body = await request.json().catch(()=>({}));
            if (typeof body.enabled === "boolean") pack.enabled = body.enabled;
            if (typeof body.name === "string" && body.name.trim()) pack.name = body.name.trim().slice(0, 160);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                jobPack: pack,
                jobPacks: s.jobPacks
            });
        }
        if (method === "DELETE") {
            s.jobPacks = s.jobPacks.filter((p)=>p.id !== id);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                deleted: true,
                jobPacks: s.jobPacks
            });
        }
    }
    // ================= MCP SERVERS (REAL JSON-RPC 2.0 + SSRF GUARD) =================
    if (subPath === "/mcp/servers" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            servers: state.settingsByUser[auth.user.uid].mcpServers
        });
    }
    if (subPath === "/mcp/servers" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const body = await request.json().catch(()=>({}));
        const name = String(body.name || "").trim().slice(0, 140);
        const url = String(body.url || "").trim();
        const description = String(body.description || "").trim().slice(0, 500);
        if (!name || !url) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "نام و نشانی سرور MCP الزامی است."
            }, {
                status: 400
            });
        }
        const allowedHosts = s.egressRules.filter((r)=>r.allowed).map((r)=>r.host);
        const check = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validatePreviewEgressUrl"])(url, {
            allowLoopback: true,
            serverCeilingEnv: "ALLOWED_MCP_HOSTS",
            userAllowlist: allowedHosts.length > 0 ? allowedHosts : null
        });
        if (!check.valid || !check.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: check.error || "نشانی MCP توسط گارد SSRF رد شد."
            }, {
                status: 400
            });
        }
        const server = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("mcp"),
            name,
            description: description || "سرور ابزار خارجی MCP (JSON-RPC 2.0)",
            transport: "streamable-http",
            url: check.normalized,
            enabled: body.enabled !== false,
            verified: false,
            status: "untested",
            discoveredTools: [],
            lastSyncedAt: null,
            lastError: null
        };
        s.mcpServers = [
            ...s.mcpServers,
            server
        ];
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            server,
            servers: s.mcpServers
        }, {
            status: 201
        });
    }
    const mcpActionMatch = subPath.match(/^\/mcp\/servers\/([^/]+)\/(sync-tools|invoke)$/);
    if (mcpActionMatch && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const id = decodeURIComponent(mcpActionMatch[1]);
        const action = mcpActionMatch[2];
        const srv = s.mcpServers.find((m)=>m.id === id);
        if (!srv) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "سرور MCP یافت نشد."
        }, {
            status: 404
        });
        const allowedHosts = s.egressRules.filter((r)=>r.allowed).map((r)=>r.host);
        const check = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validatePreviewEgressUrl"])(srv.url, {
            allowLoopback: true,
            serverCeilingEnv: "ALLOWED_MCP_HOSTS",
            userAllowlist: allowedHosts.length > 0 ? allowedHosts : null
        });
        if (!check.valid || !check.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: check.error || "نشانی سرور MCP مجاز نیست."
            }, {
                status: 403
            });
        }
        const body = await request.json().catch(()=>({}));
        const rpcMethod = action === "sync-tools" ? "tools/list" : "tools/call";
        const rpcParams = action === "sync-tools" ? {} : {
            name: String(body.toolName || body.tool_name || ""),
            arguments: body.arguments || {}
        };
        try {
            const rpcRes = await fetch(check.normalized, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("rpc"),
                    method: rpcMethod,
                    params: rpcParams
                }),
                signal: AbortSignal.timeout(8_000)
            });
            if (!rpcRes.ok) throw new Error(`HTTP ${rpcRes.status}`);
            const json = await rpcRes.json();
            if (json.error) throw new Error(json.error.message || "MCP JSON-RPC error");
            if (action === "sync-tools") {
                const tools = Array.isArray(json.result?.tools) ? json.result?.tools : [];
                srv.discoveredTools = tools;
                srv.verified = true;
                srv.status = "connected";
                srv.lastSyncedAt = new Date().toISOString();
                srv.lastError = null;
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
                await appendAuditEvent(auth.user.uid, "access_granted", "info", `همگام‌سازی ابزارهای MCP «${srv.name}» (${tools.length} ابزار).`);
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    server: srv,
                    tools
                });
            }
            await appendAuditEvent(auth.user.uid, "access_granted", "info", `فراخوانی ابزار MCP «${rpcParams.name}» روی «${srv.name}».`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: true,
                result: json.result
            });
        } catch (err) {
            const msg = err instanceof Error ? err.message : "خطای اتصال به سرور MCP";
            srv.status = "error";
            srv.lastError = msg;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: `اتصال واقعی JSON-RPC به «${srv.url}» برقرار نشد: ${msg}`,
                server: srv
            }, {
                status: 502
            });
        }
    }
    const mcpMatch = subPath.match(/^\/mcp\/servers\/([^/]+)$/);
    if (mcpMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const id = decodeURIComponent(mcpMatch[1]);
        const srv = s.mcpServers.find((m)=>m.id === id);
        if (!srv) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "سرور MCP یافت نشد."
        }, {
            status: 404
        });
        if (method === "PATCH") {
            const body = await request.json().catch(()=>({}));
            if (typeof body.enabled === "boolean") srv.enabled = body.enabled;
            if (typeof body.name === "string" && body.name.trim()) srv.name = body.name.trim().slice(0, 140);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                server: srv,
                servers: s.mcpServers
            });
        }
        if (method === "DELETE") {
            s.mcpServers = s.mcpServers.filter((m)=>m.id !== id);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                deleted: true,
                servers: s.mcpServers
            });
        }
    }
    // ================= CONNECTIONS & EMBED PROBE =================
    if (subPath === "/connections" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            connections: state.settingsByUser[auth.user.uid].connections
        });
    }
    if (subPath === "/connections" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const body = await request.json().catch(()=>({}));
        const conn = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("conn"),
            name: String(body.name || "اتصال جدید").slice(0, 120),
            kind: body.kind || "openai-compatible",
            baseUrl: String(body.baseUrl || body.base_url || "").trim(),
            status: "untested",
            enabled: body.enabled !== false,
            modelsCount: Number(body.modelsCount || 0)
        };
        const s = state.settingsByUser[auth.user.uid];
        s.connections = [
            ...s.connections,
            conn
        ];
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            connection: conn,
            connections: s.connections
        }, {
            status: 201
        });
    }
    if (subPath === "/connections/test" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const body = await request.json().catch(()=>({}));
        const baseUrl = String(body.baseUrl || body.base_url || "").trim().replace(/\/+$/, "");
        const kind = String(body.kind || "openai-compatible").toLowerCase();
        const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
        const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? s?.airGapped);
        if (!baseUrl) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                status: "error",
                modelsCount: 0,
                latencyMs: 0,
                error: "نشانی نقطه پایانی وارد نشده است."
            }, {
                status: 400
            });
        }
        const allowedHosts = s?.egressRules.filter((r)=>r.allowed).map((r)=>r.host) || null;
        const check = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validatePreviewEgressUrl"])(baseUrl, {
            allowLoopback: true,
            serverCeilingEnv: "ALLOWED_OUTBOUND_HOSTS",
            userAllowlist: airGapped ? null : allowedHosts
        });
        if (!check.valid || !check.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                status: "error",
                modelsCount: 0,
                latencyMs: 0,
                error: check.error || "نشانی غیرمجاز است."
            }, {
                status: 400
            });
        }
        let parsedHost = "";
        try {
            parsedHost = new URL(check.normalized).hostname.toLowerCase();
        } catch  {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                status: "error",
                modelsCount: 0,
                latencyMs: 0,
                error: "نشانی نامعتبر است."
            }, {
                status: 400
            });
        }
        const isLocalHost = parsedHost === "localhost" || parsedHost === "127.0.0.1" || parsedHost === "::1";
        if (airGapped && !isLocalHost) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                status: "error",
                modelsCount: 0,
                latencyMs: 0,
                error: "در حالت ایزوله (Air-Gapped) فقط نقاط پایانی محلی (localhost) مجاز هستند."
            }, {
                status: 403
            });
        }
        const probeUrl = kind.includes("ollama") ? `${check.normalized.replace(/\/v1$/, "")}/api/tags` : check.normalized.endsWith("/models") ? check.normalized : `${check.normalized}/models`;
        const headers = {
            Accept: "application/json"
        };
        if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
        const started = Date.now();
        try {
            const res = await fetch(probeUrl, {
                method: "GET",
                headers,
                signal: AbortSignal.timeout(8_000)
            });
            const latencyMs = Date.now() - started;
            if (!res.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    ok: false,
                    status: "error",
                    modelsCount: 0,
                    latencyMs,
                    error: `پاسخ ناموفق از سرور مدل (HTTP ${res.status}).`
                });
            }
            const data = await res.json().catch(()=>({}));
            const models = Array.isArray(data.data) ? data.data : Array.isArray(data.models) ? data.models : [];
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: true,
                status: "connected",
                modelsCount: models.length,
                latencyMs
            });
        } catch (err) {
            const latencyMs = Date.now() - started;
            const msg = err instanceof Error ? err.message : "اتصال به سرور مدل برقرار نشد.";
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                status: "error",
                modelsCount: 0,
                latencyMs,
                error: `خطای اتصال واقعی به ${probeUrl}: ${msg}`
            });
        }
    }
    const connMatch = subPath.match(/^\/connections\/([^/]+)$/);
    if (connMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const id = decodeURIComponent(connMatch[1]);
        const s = state.settingsByUser[auth.user.uid];
        if (method === "PATCH") {
            const body = await request.json().catch(()=>({}));
            const target = s.connections.find((c)=>c.id === id);
            if (!target) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "اتصال یافت نشد."
            }, {
                status: 404
            });
            if (typeof body.enabled === "boolean") target.enabled = body.enabled;
            if (body.status === "connected" || body.status === "untested" || body.status === "error") {
                target.status = body.status;
            }
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                connection: target,
                connections: s.connections
            });
        }
        if (method === "DELETE") {
            s.connections = s.connections.filter((c)=>c.id !== id);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                deleted: true,
                connections: s.connections
            });
        }
    }
    if (subPath === "/connections/probe-embedding" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedNewUserData"])(auth.user.uid);
        const s = state.settingsByUser[auth.user.uid];
        const body = await request.json().catch(()=>({}));
        const baseUrl = String(body.baseUrl || body.base_url || "").trim().replace(/\/+$/, "");
        const modelId = String(body.modelId || body.model || "bge-m3").trim();
        const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
        const kind = String(body.kind || "").toLowerCase();
        const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? s?.airGapped);
        if (!baseUrl) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                error: "نشانی نقطه پایانی برداری‌سازی (Embedding Base URL) الزامی است."
            }, {
                status: 400
            });
        }
        const allowedHosts = s?.egressRules.filter((r)=>r.allowed).map((r)=>r.host) || null;
        const check = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validatePreviewEgressUrl"])(baseUrl, {
            allowLoopback: true,
            serverCeilingEnv: "ALLOWED_OUTBOUND_HOSTS",
            userAllowlist: airGapped ? null : allowedHosts
        });
        if (!check.valid || !check.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                error: check.error || "نشانی غیرمجاز است."
            }, {
                status: 400
            });
        }
        let parsedHost = "";
        try {
            parsedHost = new URL(check.normalized).hostname.toLowerCase();
        } catch  {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                error: "نشانی نامعتبر است."
            }, {
                status: 400
            });
        }
        const isLocalHost = parsedHost === "localhost" || parsedHost === "127.0.0.1" || parsedHost === "::1";
        if (airGapped && !isLocalHost) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                error: "در حالت ایزوله (Air-Gapped) فقط نقاط پایانی محلی (localhost) مجاز هستند."
            }, {
                status: 403
            });
        }
        const isOllama = kind.includes("ollama") || check.normalized.includes(":11434");
        const probeUrl = isOllama ? `${check.normalized.replace(/\/v1$/, "")}/api/embed` : check.normalized.endsWith("/embeddings") ? check.normalized : `${check.normalized}/embeddings`;
        const headers = {
            "Content-Type": "application/json",
            Accept: "application/json"
        };
        if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
        const sampleInputs = [
            "تحلیل قرارداد و ارزیابی ریسک حقوقی اسناد سازمانی",
            "بررسی بندهای حقوقی و ریسک قراردادهای تجاری"
        ];
        const started = Date.now();
        try {
            const res = await fetch(probeUrl, {
                method: "POST",
                headers,
                body: JSON.stringify({
                    model: modelId,
                    input: sampleInputs
                }),
                signal: AbortSignal.timeout(10_000)
            });
            const latencyMs = Date.now() - started;
            if (!res.ok) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    ok: false,
                    latencyMs,
                    error: `سرور برداری‌سازی خطای HTTP ${res.status} برگرداند.`
                }, {
                    status: 502
                });
            }
            const data = await res.json();
            const vectors = Array.isArray(data.data) ? data.data.map((item)=>item.embedding || []).filter((v)=>v.length > 0) : Array.isArray(data.embeddings) ? data.embeddings.filter((v)=>Array.isArray(v) && v.length > 0) : Array.isArray(data.embedding) ? [
                data.embedding
            ] : [];
            if (vectors.length === 0) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    ok: false,
                    latencyMs,
                    error: "پاسخ نقطه پایانی فاقد بردار عددی معتبر بود."
                }, {
                    status: 502
                });
            }
            const dims = vectors[0].length;
            let cosineSimilarity;
            if (vectors.length >= 2 && vectors[0].length === vectors[1].length) {
                let dot = 0;
                let normA = 0;
                let normB = 0;
                for(let i = 0; i < dims; i++){
                    dot += vectors[0][i] * vectors[1][i];
                    normA += vectors[0][i] * vectors[0][i];
                    normB += vectors[1][i] * vectors[1][i];
                }
                if (normA > 0 && normB > 0) {
                    cosineSimilarity = Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(4));
                }
            }
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: true,
                dimensions: dims,
                actualDimensions: dims,
                latencyMs,
                cosineSimilarity,
                modelId,
                message: `نقطه پایانی برداری‌سازی با ابعاد واقعی ${dims} و تأخیر ${latencyMs}ms تأیید شد.`
            });
        } catch (err) {
            const latencyMs = Date.now() - started;
            const msg = err instanceof Error ? err.message : "خطا در برقراری ارتباط با سرویس برداری‌سازی";
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ok: false,
                latencyMs,
                error: `اتصال واقعی به ${probeUrl} ناموفق بود: ${msg}`
            }, {
                status: 502
            });
        }
    }
    // ================= VAULT KEYRING & AUDIT CHAIN =================
    if (subPath === "/vault/keyring" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            keyring: state.keyringsByUser[auth.user.uid] || null
        });
    }
    if (subPath === "/vault/keyring" && method === "PUT") {
        const hasExisting = Boolean(state.keyringsByUser[(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request) instanceof Object ? "" : ""]);
        void hasExisting;
        const baseAuth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in baseAuth) return baseAuth.error;
        const existing = state.keyringsByUser[baseAuth.user.uid];
        if (existing) {
            const fresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireFreshPreviewUser"])(request);
            if ("error" in fresh) return fresh.error;
        }
        const body = await request.json().catch(()=>({}));
        const keyring = body.keyring || body;
        state.keyringsByUser[baseAuth.user.uid] = keyring;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            keyring
        });
    }
    if (subPath === "/vault/audit-events" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            events: state.auditEventsByUser[auth.user.uid] || []
        });
    }
    if (subPath === "/vault/audit-events" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const ev = await appendAuditEvent(auth.user.uid, body.eventType || body.event_type || "sign_in", body.severity || "info", String(body.summary || "رویداد امنیتی ثبت شد.").slice(0, 500));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            event: ev
        }, {
            status: 201
        });
    }
    const vaultPolicyMatch = subPath.match(/^\/vault\/workspaces\/([^/]+)\/indexing-policy$/);
    if (vaultPolicyMatch && method === "PUT") {
        const fresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireFreshPreviewUser"])(request);
        if ("error" in fresh) return fresh.error;
        const wsId = decodeURIComponent(vaultPolicyMatch[1]);
        const ws = state.workspaces[wsId];
        if (!ws || ws.ownerId !== fresh.user.uid) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "فضای کاری یافت نشد."
            }, {
                status: 404
            });
        }
        const body = await request.json().catch(()=>({}));
        if (typeof body.vaultServerIndexingOptIn === "boolean") {
            ws.vaultServerIndexingOptIn = body.vaultServerIndexingOptIn;
        }
        if (typeof body.piiRedactionMode === "string") {
            ws.piiRedactionMode = body.piiRedactionMode;
        }
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        await appendAuditEvent(fresh.user.uid, "access_role_changed", "warning", `به‌روزرسانی سیاست نمایه‌سازی سرور برای «${ws.name}».`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            workspace: ws
        });
    }
    // ================= ACCESS CONTROL (RBAC + INCOMING + SHARE LINKS) =================
    if (subPath === "/access/grants" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const grants = Object.values(state.grants).filter((g)=>g.ownerId === auth.user.uid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            grants
        });
    }
    if (subPath === "/access/grants/incoming" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const emailLower = auth.user.email.toLowerCase();
        const incoming = Object.values(state.grants).filter((g)=>g.status !== "revoked" && (g.memberUid === auth.user.uid || g.memberEmail.toLowerCase() === emailLower));
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            grants: incoming
        });
    }
    if (subPath === "/access/grants/resolve-member" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const email = (request.nextUrl.searchParams.get("email") || "").trim().toLowerCase();
        const found = Object.values(state.users).find((u)=>u.email.toLowerCase() === email);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            found: Boolean(found),
            user: found ? {
                uid: found.id,
                email: found.email,
                displayName: found.displayName
            } : null
        });
    }
    if (subPath === "/access/grants" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const memberEmail = String(body.memberEmail || body.member_email || "").trim().toLowerCase();
        if (!memberEmail.includes("@")) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "ایمیل همکار نامعتبر است."
            }, {
                status: 400
            });
        }
        const targetWsId = body.workspaceId || body.workspace_id || null;
        if (targetWsId) {
            const ws = state.workspaces[targetWsId];
            if (!ws) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "فضای کاری یافت نشد."
                }, {
                    status: 404
                });
            }
            const isAdmin = ws.ownerId === auth.user.uid || Object.values(state.grants).some((g)=>g.status === "accepted" && g.effect === "allow" && g.role === "admin" && g.workspaceId === targetWsId && (g.memberUid === auth.user.uid || g.memberEmail.toLowerCase() === auth.user.email.toLowerCase()));
            if (!isAdmin) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "تنها مالک یا مدیر فضای کاری مجاز به مدیریت دسترسی‌هاست."
                }, {
                    status: 403
                });
            }
        }
        const existingMember = Object.values(state.users).find((u)=>u.email.toLowerCase() === memberEmail);
        const now = new Date().toISOString();
        const effect = body.effect === "deny" ? "deny" : "allow";
        const grant = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("grt"),
            ownerId: auth.user.uid,
            ownerEmail: auth.user.email,
            ownerName: auth.user.displayName,
            invitedByUid: auth.user.uid,
            memberUid: existingMember?.id || null,
            memberEmail,
            memberName: String(body.memberName || existingMember?.displayName || memberEmail.split("@")[0]),
            containerType: body.containerType === "global_library" ? "global_library" : "workspace",
            workspaceId: targetWsId,
            targetType: body.targetType || body.target_type || "workspace",
            targetId: String(body.targetId || body.target_id || targetWsId || "main"),
            targetLabel: String(body.targetLabel || body.target_label || "منبع اشتراکی"),
            role: body.role === "admin" || body.role === "editor" ? body.role : "viewer",
            effect,
            status: effect === "deny" ? "accepted" : "pending",
            wrappedSharedDek: body.wrappedSharedDek || null,
            createdAt: now,
            updatedAt: now
        };
        state.grants[grant.id] = grant;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        await appendAuditEvent(auth.user.uid, "access_granted", "info", `اعطای دسترسی «${grant.role}» به ${memberEmail} برای «${grant.targetLabel}».`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            grant
        }, {
            status: 201
        });
    }
    const grantRespondMatch = subPath.match(/^\/access\/grants\/([^/]+)\/(accept|decline)$/);
    if (grantRespondMatch && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const id = decodeURIComponent(grantRespondMatch[1]);
        const action = grantRespondMatch[2];
        const grant = state.grants[id];
        if (!grant) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "دعوت‌نامه یافت نشد."
        }, {
            status: 404
        });
        if (grant.memberUid !== auth.user.uid && grant.memberEmail.toLowerCase() !== auth.user.email.toLowerCase()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "این دعوت‌نامه متعلق به حساب شما نیست."
            }, {
                status: 403
            });
        }
        grant.memberUid = auth.user.uid;
        grant.status = action === "accept" ? "accepted" : "declined";
        grant.updatedAt = new Date().toISOString();
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            grant
        });
    }
    const grantMatch = subPath.match(/^\/access\/grants\/([^/]+)$/);
    if (grantMatch) {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const id = decodeURIComponent(grantMatch[1]);
        const grant = state.grants[id];
        if (!grant || grant.ownerId !== auth.user.uid) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "دسترسی یافت نشد."
            }, {
                status: 404
            });
        }
        if (method === "PATCH") {
            const body = await request.json().catch(()=>({}));
            if (body.role === "viewer" || body.role === "editor" || body.role === "admin") {
                grant.role = body.role;
            }
            grant.updatedAt = new Date().toISOString();
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                grant
            });
        }
        if (method === "DELETE") {
            delete state.grants[id];
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
            await appendAuditEvent(auth.user.uid, "access_revoked", "warning", `لغو دسترسی ${grant.memberEmail} از «${grant.targetLabel}».`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                revoked: true,
                grantId: id
            });
        }
    }
    if (subPath === "/access/share-links" && method === "GET") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const links = Object.values(state.shareLinks).filter((l)=>l.ownerId === auth.user.uid);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            shareLinks: links
        });
    }
    if (subPath === "/access/share-links" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const targetWsId = body.workspaceId || body.workspace_id || null;
        if (targetWsId) {
            const ws = state.workspaces[targetWsId];
            if (!ws) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "فضای کاری یافت نشد."
                }, {
                    status: 404
                });
            }
            const isAdmin = ws.ownerId === auth.user.uid || Object.values(state.grants).some((g)=>g.status === "accepted" && g.effect === "allow" && g.role === "admin" && g.workspaceId === targetWsId && (g.memberUid === auth.user.uid || g.memberEmail.toLowerCase() === auth.user.email.toLowerCase()));
            if (!isAdmin) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    detail: "تنها مالک یا مدیر فضای کاری مجاز به ایجاد لینک اشتراک است."
                }, {
                    status: 403
                });
            }
        }
        const rawToken = `lnz_${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(18).toString("base64url")}`;
        const password = typeof body.password === "string" && body.password.trim() ? body.password.trim() : null;
        const link = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("lnk"),
            ownerId: auth.user.uid,
            ownerName: auth.user.displayName,
            ownerEmail: auth.user.email,
            containerType: body.containerType === "global_library" ? "global_library" : "workspace",
            workspaceId: targetWsId,
            targetType: body.targetType || body.target_type || "workspace",
            targetId: String(body.targetId || body.target_id || targetWsId || "main"),
            targetLabel: String(body.targetLabel || body.target_label || "لینک اشتراکی"),
            role: body.role === "editor" ? "editor" : "viewer",
            tokenHash: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(rawToken),
            tokenPreview: `${rawToken.slice(0, 10)}...`,
            hasPassword: Boolean(password),
            passwordHash: password ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(password) : null,
            maxUses: typeof body.maxUses === "number" ? body.maxUses : null,
            useCount: 0,
            expiresAt: typeof body.expiresAt === "string" ? body.expiresAt : null,
            isRevoked: false,
            createdAt: new Date().toISOString()
        };
        state.shareLinks[link.id] = link;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            shareLink: link,
            rawToken
        }, {
            status: 201
        });
    }
    if (subPath === "/access/share-links/redeem" && method === "POST") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const body = await request.json().catch(()=>({}));
        const token = String(body.token || "").trim();
        const password = String(body.password || "").trim();
        const hash = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(token);
        const link = Object.values(state.shareLinks).find((l)=>l.tokenHash === hash);
        if (!link || link.isRevoked) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "لینک اشتراک‌گذاری نامعتبر یا باطل شده است."
            }, {
                status: 404
            });
        }
        if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "مهلت استفاده از این لینک به پایان رسیده است."
            }, {
                status: 410
            });
        }
        if (link.maxUses !== null && link.useCount >= link.maxUses) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "سقف تعداد استفاده این لینک تکمیل شده است."
            }, {
                status: 410
            });
        }
        if (link.hasPassword && link.passwordHash !== (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sha256Hex"])(password)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "گذرواژه لینک اشتراک نادرست است."
            }, {
                status: 403
            });
        }
        link.useCount += 1;
        const now = new Date().toISOString();
        const grant = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["randomId"])("grt"),
            ownerId: link.ownerId,
            ownerEmail: link.ownerEmail,
            ownerName: link.ownerName,
            invitedByUid: link.ownerId,
            memberUid: auth.user.uid,
            memberEmail: auth.user.email,
            memberName: auth.user.displayName,
            containerType: link.containerType,
            workspaceId: link.workspaceId,
            targetType: link.targetType,
            targetId: link.targetId,
            targetLabel: link.targetLabel,
            role: link.role,
            effect: "allow",
            status: "accepted",
            wrappedSharedDek: null,
            createdAt: now,
            updatedAt: now
        };
        state.grants[grant.id] = grant;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            grant,
            redeemed: true
        });
    }
    const linkMatch = subPath.match(/^\/access\/share-links\/([^/]+)$/);
    if (linkMatch && method === "DELETE") {
        const auth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requirePreviewUser"])(request);
        if ("error" in auth) return auth.error;
        const id = decodeURIComponent(linkMatch[1]);
        const link = state.shareLinks[id];
        if (!link || link.ownerId !== auth.user.uid) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                detail: "لینک یافت نشد."
            }, {
                status: 404
            });
        }
        link.isRevoked = true;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["persistPreviewState"])();
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            revoked: true,
            linkId: id
        });
    }
    return null;
}
}),
"[project]/lib/v2-preview-runtime/router.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "handlePreviewV2Request",
    ()=>handlePreviewV2Request
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$workspaces$2d$and$2d$docs$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/workspaces-and-docs.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$research$2d$and$2d$studio$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/research-and-studio.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$settings$2d$access$2d$vault$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/settings-access-vault.ts [app-route] (ecmascript)");
;
;
;
;
;
async function handlePreviewV2Request(request, subPath) {
    const method = request.method.toUpperCase();
    if ((subPath === "/health" || subPath === "/system/status") && method === "GET") {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            status: "preview",
            version: "2.4.0",
            appVersion: "۲.۴.۰",
            channel: "preview",
            backendMode: "v2-embedded-preview",
            backendConnected: false,
            serviceCount: 12,
            backendStatus: {
                postgresConnected: false,
                qdrantConnected: false,
                redisConnected: false,
                blobDriver: "preview-memory"
            },
            updateAvailable: false,
            latestVersion: "2.4.0",
            checkedAt: new Date().toISOString(),
            notes: "حالت پیش‌نمایش داخلی (Preview) فعال است و اتصال واقعی به PostgreSQL، Qdrant و Redis برقرار نیست. برای فعال‌سازی بک‌اند کامل، متغیر LENZ_BACKEND_URL را روی سرویس FastAPI تنظیم کنید."
        }, {
            headers: {
                "Cache-Control": "no-store"
            }
        });
    }
    const handlers = [
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handlePreviewAuthRoute"],
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$workspaces$2d$and$2d$docs$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handlePreviewWorkspacesAndDocsRoute"],
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$research$2d$and$2d$studio$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handlePreviewResearchAndStudioRoute"],
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$settings$2d$access$2d$vault$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handlePreviewSettingsAccessVaultRoute"]
    ];
    for (const handler of handlers){
        const response = await handler(request, subPath);
        if (response !== null) {
            return response;
        }
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        detail: `مسیر ${method} /api/v2${subPath} یافت نشد.`
    }, {
        status: 404,
        headers: {
            "Cache-Control": "no-store"
        }
    });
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$router$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-preview-runtime/router.ts [app-route] (ecmascript)");
;
;
;
const runtime = "nodejs";
const dynamic = "force-dynamic";
async function handleV2Gateway(request, context) {
    const { path } = await context.params;
    const safeSubPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeProxyPathSegments"])(path || []);
    if (!safeSubPath) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            detail: "Invalid backend path segment."
        }, {
            status: 400,
            headers: {
                "Cache-Control": "no-store"
            }
        });
    }
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isBackendProxyEnabled"])()) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["proxyRequestToBackend"])(request, `/api/v2${safeSubPath}`);
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$preview$2d$runtime$2f$router$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["handlePreviewV2Request"])(request, safeSubPath);
}
const GET = handleV2Gateway;
const POST = handleV2Gateway;
const PUT = handleV2Gateway;
const PATCH = handleV2Gateway;
const DELETE = handleV2Gateway;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__a2eb8553._.js.map