module.exports = [
"[project]/.next-internal/server/app/api/rag/eval/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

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
    topK: 5
};
}),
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
    "sanitizeBoundedText",
    ()=>sanitizeBoundedText,
    "validateSafeHttpUrl",
    ()=>validateSafeHttpUrl
]);
const API_LIMITS = {
    maxQueryLength: 4000,
    maxTitleLength: 250,
    maxUrlLength: 2048,
    maxDocumentsPerRequest: 120,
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
    const isInternal = isPrivateOrLoopbackHost(parsed.hostname);
    if (!options.allowPrivateHosts && isInternal) {
        return {
            valid: false,
            error: "نشانی‌های شبکه داخلی یا لوکال برای دریافت مستقیم وب مجاز نیستند."
        };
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
}),
"[project]/lib/persian-rag/config-sanitizer.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sanitizeConversationHistory",
    ()=>sanitizeConversationHistory,
    "sanitizeEmbeddingIndex",
    ()=>sanitizeEmbeddingIndex,
    "sanitizeRagConfig",
    ()=>sanitizeRagConfig,
    "sanitizeSourceDocuments",
    ()=>sanitizeSourceDocuments
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
;
;
const VALID_PROFILES = [
    "fast",
    "balanced",
    "max_precision"
];
const VALID_RUNNER_KINDS = [
    "openai_compatible",
    "gemini",
    "local_lexical_fallback"
];
const VALID_INDEX_STATES = [
    "building",
    "active",
    "retired"
];
const VALID_LLM_PROVIDERS = [
    "openai_compatible",
    "gemini",
    "disabled"
];
const VALID_RERANK_PROVIDERS = [
    "external_rerank",
    "llm_listwise",
    "disabled"
];
function clampNumber(value, fallback, min, max) {
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, num));
}
function clampInteger(value, fallback, min, max) {
    return Math.floor(clampNumber(value, fallback, min, max));
}
function sanitizeEmbeddingIndex(raw, fallback = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].embeddingIndexes[0]) {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    const runnerKind = VALID_RUNNER_KINDS.includes(obj.runnerKind) ? obj.runnerKind : fallback.runnerKind;
    const modelId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.modelId, 160);
    if (!modelId && runnerKind !== "local_lexical_fallback") {
        return null;
    }
    const state = VALID_INDEX_STATES.includes(obj.state) ? obj.state : "building";
    return {
        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.id, 80) || `idx-${Date.now().toString(36)}`,
        label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.label, 140) || modelId || fallback.label,
        runnerKind,
        baseUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.baseUrl, 320) || fallback.baseUrl,
        modelId: modelId || "local-lexical-v2",
        dimensions: clampInteger(obj.dimensions, fallback.dimensions, 32, 8192),
        sendDimensionsParam: typeof obj.sendDimensionsParam === "boolean" ? obj.sendDimensionsParam : fallback.sendDimensionsParam,
        cosineFloor: Number(clampNumber(obj.cosineFloor, fallback.cosineFloor, 0.05, 0.92).toFixed(3)),
        semanticWeight: Number(clampNumber(obj.semanticWeight, fallback.semanticWeight, 0.25, 0.85).toFixed(3)),
        queryPrefix: typeof obj.queryPrefix === "string" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.queryPrefix, 80) : undefined,
        documentPrefix: typeof obj.documentPrefix === "string" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.documentPrefix, 80) : undefined,
        maxTokens: clampInteger(obj.maxTokens, fallback.maxTokens, 128, 32768),
        state,
        chunkCount: clampInteger(obj.chunkCount, 0, 0, 1_000_000),
        createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.createdAt, 60) || "هم‌اکنون"
    };
}
function sanitizeEndpointConfig(raw, fallback) {
    if (!raw || typeof raw !== "object") return fallback;
    const obj = raw;
    const providerKind = VALID_LLM_PROVIDERS.includes(obj.providerKind) ? obj.providerKind : fallback.providerKind;
    return {
        providerKind,
        baseUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.baseUrl, 320) || fallback.baseUrl,
        modelId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.modelId, 160) || fallback.modelId,
        enabled: typeof obj.enabled === "boolean" ? obj.enabled : fallback.enabled
    };
}
function sanitizeRerankerConfig(raw, fallback) {
    if (!raw || typeof raw !== "object") return fallback;
    const obj = raw;
    const providerKind = VALID_RERANK_PROVIDERS.includes(obj.providerKind) ? obj.providerKind : fallback.providerKind;
    return {
        providerKind,
        baseUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.baseUrl, 320) || fallback.baseUrl,
        modelId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.modelId, 160) || fallback.modelId,
        enabled: typeof obj.enabled === "boolean" ? obj.enabled : fallback.enabled,
        candidatePool: clampInteger(obj.candidatePool, fallback.candidatePool, 4, 40)
    };
}
function sanitizeRagConfig(raw) {
    if (!raw || typeof raw !== "object") return __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"];
    const candidate = raw;
    const profile = VALID_PROFILES.includes(candidate.profile) ? candidate.profile : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].profile;
    const sanitizedIndexes = Array.isArray(candidate.embeddingIndexes) ? candidate.embeddingIndexes.slice(0, 12).map((idx)=>sanitizeEmbeddingIndex(idx)).filter((idx)=>idx !== null) : [];
    const embeddingIndexes = sanitizedIndexes.length > 0 ? sanitizedIndexes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].embeddingIndexes;
    const rawActiveId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(candidate.activeIndexId, 80);
    const activeIndexId = embeddingIndexes.some((i)=>i.id === rawActiveId) ? rawActiveId : embeddingIndexes.find((i)=>i.state === "active")?.id ?? embeddingIndexes[0].id;
    return {
        profile,
        activeIndexId,
        embeddingIndexes,
        utilityLlm: sanitizeEndpointConfig(candidate.utilityLlm, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].utilityLlm),
        visionParseLlm: sanitizeEndpointConfig(candidate.visionParseLlm, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].visionParseLlm),
        reranker: sanitizeRerankerConfig(candidate.reranker, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].reranker),
        enableContextualChunking: typeof candidate.enableContextualChunking === "boolean" ? candidate.enableContextualChunking : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].enableContextualChunking,
        enableNeighborExpansion: typeof candidate.enableNeighborExpansion === "boolean" ? candidate.enableNeighborExpansion : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].enableNeighborExpansion,
        neighborWindowSize: clampInteger(candidate.neighborWindowSize, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].neighborWindowSize, 1, 2),
        topK: clampInteger(candidate.topK, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].topK, 1, 15)
    };
}
function sanitizeSourceDocuments(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxDocumentsPerRequest).filter((doc)=>{
        return typeof doc === "object" && doc !== null && typeof doc.id === "string" && typeof doc.title === "string" && Array.isArray(doc.chunks);
    }).map((doc)=>{
        const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.id, 128) || `doc-${Date.now()}`;
        const docTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.title, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength);
        const sanitizedTables = Array.isArray(doc.extractedTables) ? doc.extractedTables.slice(0, 30).map((t, tIdx)=>{
            const rawRows = Array.isArray(t.rows) ? t.rows : [];
            const cappedRows = rawRows.slice(0, 25_000).map((row)=>{
                const cleanRow = {};
                if (row && typeof row === "object" && !Array.isArray(row)) {
                    const entries = Object.entries(row).slice(0, 64);
                    for (const [k, v] of entries){
                        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isDangerousObjectKey"])(k) && k.length <= 120) {
                            cleanRow[k] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(typeof v === "string" ? v : v == null ? "" : String(v), 1000);
                        }
                    }
                }
                return cleanRow;
            });
            const droppedHere = Math.max(0, rawRows.length - cappedRows.length);
            const prevTrunc = typeof t.truncatedRows === "number" && Number.isFinite(t.truncatedRows) ? Math.max(0, Math.floor(t.truncatedRows)) : 0;
            const totalTrunc = prevTrunc + droppedHere;
            return {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.id, 128) || `${docId}-tbl-${tIdx + 1}`,
                documentId: docId,
                documentTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.documentTitle, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength) || docTitle,
                sheetName: t.sheetName ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.sheetName, 160) : undefined,
                headers: Array.isArray(t.headers) ? t.headers.slice(0, 64).map((h)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(h, 120)).filter((h)=>h && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isDangerousObjectKey"])(h)) : [],
                rows: cappedRows,
                rowCount: typeof t.rowCount === "number" && Number.isFinite(t.rowCount) ? Math.max(cappedRows.length, Math.floor(t.rowCount)) : rawRows.length,
                truncatedRows: totalTrunc > 0 ? totalTrunc : undefined,
                currencyUnit: t.currencyUnit ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.currencyUnit, 40) : undefined,
                jalaliDate: t.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.jalaliDate, 32) : undefined,
                isoDate: t.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.isoDate, 32) : undefined
            };
        }) : undefined;
        const sanitizedFacts = Array.isArray(doc.extractedFacts) ? doc.extractedFacts.slice(0, 25_000).filter((f)=>f && typeof f === "object" && typeof f.metric === "string" && typeof f.numericValue === "number" && Number.isFinite(f.numericValue)).map((f, fIdx)=>({
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.id, 128) || `${docId}-fact-${fIdx + 1}`,
                documentId: docId,
                documentTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.documentTitle, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength) || docTitle,
                chunkId: f.chunkId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.chunkId, 128) : undefined,
                metric: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.metric, 180),
                entity: f.entity ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.entity, 180) : undefined,
                numericValue: f.numericValue,
                rawValueText: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.rawValueText, 160),
                unit: f.unit ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.unit, 48) : undefined,
                currency: f.currency ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.currency, 24) : undefined,
                jalaliDate: f.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.jalaliDate, 32) : undefined,
                isoDate: f.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.isoDate, 32) : undefined,
                fiscalPeriod: f.fiscalPeriod ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.fiscalPeriod, 64) : undefined,
                confidence: typeof f.confidence === "number" && Number.isFinite(f.confidence) ? f.confidence : undefined
            })) : undefined;
        const validFormats = [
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
        const safeFormat = validFormats.includes(doc.format) ? doc.format : "note";
        const safeStatus = doc.status === "ready" || doc.status === "indexing" || doc.status === "transcribing" || doc.status === "failed" ? doc.status : "ready";
        return {
            id: docId,
            title: docTitle,
            format: safeFormat,
            folderId: typeof doc.folderId === "string" && doc.folderId.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.folderId, 128) : null,
            folderPath: typeof doc.folderPath === "string" && doc.folderPath.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.folderPath, 400) : undefined,
            origin: doc.origin === "global" || doc.origin === "workspace" ? doc.origin : undefined,
            originLabel: typeof doc.originLabel === "string" && doc.originLabel.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.originLabel, 120) : undefined,
            contentSha256: typeof doc.contentSha256 === "string" && /^[a-fA-F0-9]{16,128}$/.test(doc.contentSha256.trim()) ? doc.contentSha256.trim().toLowerCase() : undefined,
            preventDelete: typeof doc.preventDelete === "boolean" ? doc.preventDelete : undefined,
            status: safeStatus,
            sizeBytes: typeof doc.sizeBytes === "number" && Number.isFinite(doc.sizeBytes) ? Math.max(0, Math.floor(doc.sizeBytes)) : 0,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.updatedAt, 64) || "هم‌اکنون",
            summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.summary, 600),
            parseStrategy: doc.parseStrategy,
            chunkingPolicyVersion: doc.chunkingPolicyVersion ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.chunkingPolicyVersion, 64) : undefined,
            embeddingIndexId: doc.embeddingIndexId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.embeddingIndexId, 128) : undefined,
            bidiWarning: typeof doc.bidiWarning === "boolean" ? doc.bidiWarning : undefined,
            triageScore: typeof doc.triageScore === "number" && Number.isFinite(doc.triageScore) ? doc.triageScore : undefined,
            jalaliDate: doc.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.jalaliDate, 32) : undefined,
            isoDate: doc.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.isoDate, 32) : undefined,
            fiscalPeriod: doc.fiscalPeriod ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.fiscalPeriod, 64) : undefined,
            documentCategory: doc.documentCategory,
            supersedesDocId: doc.supersedesDocId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.supersedesDocId, 128) : undefined,
            extractedTables: sanitizedTables,
            extractedFacts: sanitizedFacts,
            chunks: doc.chunks.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxChunksPerDocument).filter((c)=>c && typeof c === "object" && typeof c.text === "string").map((c, idx)=>{
                const validEmbedding = Array.isArray(c.embedding) && c.embedding.length >= 32 && c.embedding.length <= 8192 && c.embedding.every((n)=>typeof n === "number" && Number.isFinite(n)) ? c.embedding : undefined;
                const validCrossRefs = Array.isArray(c.crossReferences) ? c.crossReferences.filter((r)=>typeof r === "string").slice(0, 16).map((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(r, 60)).filter(Boolean) : undefined;
                return {
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.id, 128) || `${docId}-ch-${idx + 1}`,
                    position: typeof c.position === "number" && Number.isFinite(c.position) ? Math.max(0, Math.floor(c.position)) : idx,
                    startLine: typeof c.startLine === "number" && Number.isFinite(c.startLine) ? Math.max(0, Math.floor(c.startLine)) : undefined,
                    endLine: typeof c.endLine === "number" && Number.isFinite(c.endLine) ? Math.max(0, Math.floor(c.endLine)) : undefined,
                    section: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.section, 240),
                    headingPath: c.headingPath ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.headingPath, 320) : undefined,
                    llmContext: c.llmContext ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.llmContext, 800) : undefined,
                    pageLabel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.pageLabel, 100),
                    text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.text, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxChunkTextLength),
                    embedding: validEmbedding,
                    embeddingIndexId: c.embeddingIndexId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.embeddingIndexId, 128) : undefined,
                    isTable: typeof c.isTable === "boolean" ? c.isTable : undefined,
                    crossReferences: validCrossRefs && validCrossRefs.length > 0 ? validCrossRefs : undefined
                };
            })
        };
    });
}
function sanitizeConversationHistory(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(-6).filter((item)=>typeof item === "object" && item !== null && (item.role === "user" || item.role === "assistant") && typeof item.content === "string").map((turn)=>({
            role: turn.role,
            content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(turn.content, 600)
        }));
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
"[project]/lib/server-security.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authorizeApiRequest",
    ()=>authorizeApiRequest,
    "canAttachServerSecretForUrl",
    ()=>canAttachServerSecretForUrl,
    "checkApiRateLimit",
    ()=>checkApiRateLimit,
    "readBoundedJson",
    ()=>readBoundedJson,
    "resetRateLimitStoreForTests",
    ()=>resetRateLimitStoreForTests,
    "validateSafeHttpUrlWithDns",
    ()=>validateSafeHttpUrlWithDns,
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
async function validateSafeHttpUrlWithDns(rawUrl, options = {}) {
    const baseCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrl"])(rawUrl, options);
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
    try {
        const records = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$dns$2f$promises__$5b$external$5d$__$28$node$3a$dns$2f$promises$2c$__cjs$29$__["lookup"])(bareHost, {
            all: true,
            verbatim: true
        });
        for (const rec of records){
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudMetadataHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به آدرس متادیتای کلود اشاره دارد و مسدود شد."
                };
            }
            if (!options.allowPrivateHosts && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPrivateOrLoopbackHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به شبکه داخلی یا لوکال اشاره دارد و مسدود شد."
                };
            }
        }
    } catch  {
        // Allow non-resolvable mock hostnames in offline unit tests only after static checks pass
        if (!options.allowPrivateHosts) {
            return baseCheck;
        }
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
    const rawLists = [
        specificAllowlistEnv ? process.env[specificAllowlistEnv] : undefined,
        process.env.ALLOWED_OUTBOUND_HOSTS
    ].filter((v)=>typeof v === "string" && v.trim().length > 0).join(",");
    if (!rawLists) return false;
    const allowedHosts = rawLists.split(",").map((entry)=>entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean);
    return allowedHosts.some((allowed)=>hostname === allowed || allowed.startsWith("*.") && hostname.endsWith(allowed.slice(1)));
}
const GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
let cachedCerts = null;
async function fetchFirebasePublicCerts() {
    if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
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
            expiresAt: Date.now() + Math.min(ttlMs, 6 * 3600 * 1000)
        };
        return certs;
    } catch  {
        return null;
    }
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
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length > 128 || typeof payload.sub !== "string" || payload.sub.length < 1 || payload.sub.length > 128 || payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}` || typeof payload.exp !== "number" || payload.exp <= nowSec || typeof payload.iat !== "number" || payload.iat > nowSec + CLOCK_SKEW_SECONDS || typeof payload.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SECONDS || typeof payload.auth_time === "number" && payload.auth_time > nowSec + CLOCK_SKEW_SECONDS) {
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
        const certs = await fetchFirebasePublicCerts();
        const cert = certs?.[header.kid];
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
        const segments = appCheckToken.split(".");
        if (!appCheckToken || appCheckToken.length > 8192 || segments.length !== 3 || !segments.every((s)=>/^[A-Za-z0-9_-]+$/.test(s))) {
            return {
                allowed: false,
                status: 401,
                error: "تأیید اصالت کلاینت (App Check) برای این درخواست الزامی است."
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
function extractClientKey(req, callerUid) {
    if (callerUid) return `uid:${callerUid}`;
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        const firstIp = forwarded.split(",")[0]?.trim();
        if (firstIp) return `ip:${firstIp}`;
    }
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp) return `ip:${realIp}`;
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
        const rawText = await req.text();
        const actualBytes = Buffer.byteLength(rawText, "utf8");
        if (actualBytes > maxBytes) {
            return {
                ok: false,
                status: 413,
                error: "حجم بدنه درخواست بیش از سقف مجاز است."
            };
        }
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
"[externals]/child_process [external] (child_process, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("child_process", () => require("child_process"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/process [external] (process, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("process", () => require("process"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/querystring [external] (querystring, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("querystring", () => require("querystring"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[externals]/fs/promises [external] (fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs/promises", () => require("fs/promises"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/node:stream/promises [external] (node:stream/promises, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:stream/promises", () => require("node:stream/promises"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/net [external] (net, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),
"[externals]/tls [external] (tls, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "callConfiguredLlm",
    ()=>callConfiguredLlm,
    "createGeminiClient",
    ()=>createGeminiClient,
    "parseDocumentWithVisionLlm",
    ()=>parseDocumentWithVisionLlm,
    "parseLooseJsonObject",
    ()=>parseLooseJsonObject,
    "sanitizeGeminiModelId",
    ()=>sanitizeGeminiModelId
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@google/genai/dist/node/index.mjs [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
;
;
const SAFE_GEMINI_MODEL_RE = /^gemini-[a-z0-9][a-z0-9._-]{0,63}$/i;
function sanitizeGeminiModelId(rawModel, fallback) {
    const trimmed = (rawModel ?? "").trim();
    if (trimmed && SAFE_GEMINI_MODEL_RE.test(trimmed) && !trimmed.includes("..")) {
        return trimmed;
    }
    return fallback;
}
/**
 * Normalizes an OpenAI-compatible base URL into its /chat/completions endpoint
 * while enforcing DNS-aware SSRF validation and air-gapped policy.
 */ async function resolveChatCompletionsUrl(baseUrl, airGapped) {
    const check = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrlWithDns"])(baseUrl, {
        allowPrivateHosts: true,
        skipDnsInOffline: airGapped
    });
    if (!check.valid || !check.normalized) {
        return {
            isLocal: false,
            error: check.error ?? "نشانی سرور مدل نامعتبر است."
        };
    }
    const isLocal = Boolean(check.isInternal);
    if (airGapped && !isLocal) {
        return {
            isLocal: false,
            error: "در حالت کاملاً آفلاین، فراخوانی مدل ابری خارجی مجاز نیست."
        };
    }
    const clean = check.normalized.replace(/\/+$/, "");
    const url = clean.endsWith("/chat/completions") ? clean : `${clean}/chat/completions`;
    return {
        url,
        isLocal
    };
}
function createGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return null;
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["GoogleGenAI"]({
        apiKey,
        httpOptions: {
            headers: {
                "User-Agent": "aistudio-build"
            }
        }
    });
}
function parseDataUrlImage(dataUrl) {
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return null;
    return {
        mimeType: match[1],
        base64Data: match[2]
    };
}
async function callConfiguredLlm(req) {
    if (!req.endpoint.enabled || req.endpoint.providerKind === "disabled") {
        return null;
    }
    const startedAt = Date.now();
    const timeoutMs = req.timeoutMs ?? 12_000;
    if (req.endpoint.providerKind === "openai_compatible") {
        const resolved = await resolveChatCompletionsUrl(req.endpoint.baseUrl, req.airGapped);
        if (!resolved.url) return null;
        const controller = new AbortController();
        const timer = setTimeout(()=>controller.abort(), timeoutMs);
        try {
            const headers = {
                "Content-Type": "application/json"
            };
            const serverApiKey = process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
            if (serverApiKey && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canAttachServerSecretForUrl"])(resolved.url, "ALLOWED_LLM_HOSTS")) {
                headers.Authorization = `Bearer ${serverApiKey}`;
            }
            const userContent = req.imageDataUrl ? [
                {
                    type: "text",
                    text: req.userPrompt
                },
                {
                    type: "image_url",
                    image_url: {
                        url: req.imageDataUrl
                    }
                }
            ] : req.userPrompt;
            const body = {
                model: req.endpoint.modelId || "qwen3:8b",
                messages: [
                    {
                        role: "system",
                        content: req.systemPrompt
                    },
                    {
                        role: "user",
                        content: userContent
                    }
                ],
                max_tokens: req.maxOutputTokens ?? 1024
            };
            if (req.expectJson) {
                body.response_format = {
                    type: "json_object"
                };
            }
            const res = await fetch(resolved.url, {
                method: "POST",
                headers,
                body: JSON.stringify(body),
                signal: controller.signal,
                redirect: "error"
            });
            if (!res.ok) return null;
            const payload = await res.json();
            const text = payload.choices?.[0]?.message?.content?.trim();
            if (!text) return null;
            return {
                text,
                providerLabel: `OpenAI-Compatible (${req.endpoint.modelId})`,
                latencyMs: Date.now() - startedAt
            };
        } catch  {
            return null;
        } finally{
            clearTimeout(timer);
        }
    }
    // Gemini server-side provider
    if (req.airGapped) return null;
    const ai = createGeminiClient();
    if (!ai) return null;
    const model = sanitizeGeminiModelId(req.endpoint.modelId, "gemini-4-hydrogen");
    let timer;
    try {
        const parts = [
            {
                text: req.userPrompt
            }
        ];
        if (req.imageDataUrl) {
            const parsedImage = parseDataUrlImage(req.imageDataUrl);
            if (parsedImage) {
                parts.unshift({
                    inlineData: {
                        mimeType: parsedImage.mimeType,
                        data: parsedImage.base64Data
                    }
                });
            }
        }
        const config = {
            systemInstruction: req.systemPrompt,
            // ThinkingLevel.LOW shares maxOutputTokens with output; keep safe floor so short JSON responses never truncate
            maxOutputTokens: Math.max(req.maxOutputTokens ?? 1024, 512),
            thinkingConfig: {
                thinkingLevel: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ThinkingLevel"].LOW
            }
        };
        if (req.expectJson) {
            config.responseMimeType = "application/json";
        }
        const response = await Promise.race([
            ai.models.generateContent({
                model,
                contents: [
                    {
                        role: "user",
                        parts
                    }
                ],
                config
            }),
            new Promise((_, reject)=>{
                timer = setTimeout(()=>reject(new Error("timeout")), timeoutMs);
            })
        ]);
        const text = response.text?.trim();
        if (!text) return null;
        return {
            text,
            providerLabel: `Gemini (${model})`,
            latencyMs: Date.now() - startedAt
        };
    } catch  {
        return null;
    } finally{
        if (timer) clearTimeout(timer);
    }
}
function parseLooseJsonObject(raw) {
    const trimmed = raw.trim();
    const candidates = [
        trimmed
    ];
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
        candidates.unshift(fenced[1].trim());
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
    }
    for (const candidate of candidates){
        try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                return parsed;
            }
        } catch  {
        // Try next candidate
        }
    }
    return null;
}
async function parseDocumentWithVisionLlm(params) {
    const systemPrompt = [
        "شما یک مبدل دقیق اسناد فارسی (پزشکی، حقوقی، مالی و فنی) به Markdown ساختاریافته هستید.",
        "قوانین الزامی:",
        "1. ترتیب صحیح راست‌به‌چپ فارسی و عبارات انگلیسی/لاتین را کاملاً حفظ کنید.",
        "2. جداول (مثل نتایج آزمایشگاه یا جداول مالی) را به جدول استاندارد Markdown با ستون‌های دقیق تبدیل کنید.",
        "3. هیچ عدد، دوز دارو، واحد آزمایش، کد ماده قانونی یا نامی را تغییر ندهید، گرد نکنید و حذف نکنید.",
        "4. صرفاً متن بازسازی‌شده سند را به صورت Markdown برگردانید؛ توضیح اضافه ننویسید."
    ].join("\n");
    const userPrompt = params.imageDataUrl ? `عنوان سند: ${params.documentTitle}\nمتن تصویر را با دقت کامل به Markdown فارسی ساختاریافته تبدیل کن.` : `عنوان سند: ${params.documentTitle}\nمتن زیر از لایه PDF معیوب (بهم‌ریختگی BiDi یا کاراکترهای نمایشی عربی) استخراج شده است. ساختار، ترتیب حروف و جداول آن را بدون تغییر اعداد و دوزها به Markdown سالم بازسازی کن:\n\n${params.rawBrokenText ?? ""}`;
    const result = await callConfiguredLlm({
        endpoint: params.endpoint,
        systemPrompt,
        userPrompt,
        airGapped: params.airGapped,
        imageDataUrl: params.imageDataUrl,
        maxOutputTokens: 2048,
        timeoutMs: 18_000
    });
    if (result?.text) {
        return {
            markdown: result.text,
            usedVlm: true,
            providerLabel: result.providerLabel
        };
    }
    return {
        markdown: params.rawBrokenText ?? "",
        usedVlm: false
    };
}
}),
"[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildChunkEmbeddingInput",
    ()=>buildChunkEmbeddingInput,
    "cosineSimilarity",
    ()=>cosineSimilarity,
    "embedTexts",
    ()=>embedTexts,
    "l2Normalize",
    ()=>l2Normalize,
    "probeEmbeddingEndpoint",
    ()=>probeEmbeddingEndpoint
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
;
;
/** Returns true only when every element of a vector is a finite number. */ function isValidNumericVector(vec) {
    return Array.isArray(vec) && vec.length > 0 && vec.every((v)=>typeof v === "number" && Number.isFinite(v));
}
function l2Normalize(vec) {
    if (!isValidNumericVector(vec)) return [];
    let sumSq = 0;
    for(let i = 0; i < vec.length; i += 1){
        sumSq += vec[i] * vec[i];
    }
    const norm = Math.sqrt(sumSq);
    if (!Number.isFinite(norm) || norm === 0) return vec.slice();
    return vec.map((v)=>v / norm);
}
function cosineSimilarity(a, b) {
    if (!a.length || a.length !== b.length) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for(let i = 0; i < a.length; i += 1){
        const av = a[i];
        const bv = b[i];
        if (!Number.isFinite(av) || !Number.isFinite(bv)) return 0;
        dot += av * bv;
        normA += av * av;
        normB += bv * bv;
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    if (!Number.isFinite(denom) || denom === 0) return 0;
    return Math.max(-1, Math.min(1, dot / denom));
}
function buildChunkEmbeddingInput(chunk, documentTitle, documentPrefix, folderPath) {
    const parts = [];
    const cleanFolder = folderPath?.trim();
    const alreadyHasFolder = Boolean(cleanFolder) && ((chunk.headingPath ?? "").includes(cleanFolder) || documentTitle.includes(cleanFolder));
    if (cleanFolder && !alreadyHasFolder) {
        parts.push(`پوشه: ${cleanFolder}`);
    }
    if (chunk.headingPath) {
        parts.push(`مسیر سند: ${chunk.headingPath}`);
    } else {
        parts.push(`سند: ${documentTitle} · ${chunk.section}`);
    }
    if (chunk.llmContext) {
        parts.push(`زمینه بازیابی: ${chunk.llmContext}`);
    }
    parts.push(chunk.text);
    const body = parts.join("\n");
    return documentPrefix ? `${documentPrefix}${body}` : body;
}
async function resolveEmbeddingsUrl(baseUrl, airGapped) {
    const check = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrlWithDns"])(baseUrl, {
        allowPrivateHosts: true,
        skipDnsInOffline: airGapped
    });
    if (!check.valid || !check.normalized) {
        return {
            error: check.error ?? "نشانی درگاه امبدینگ نامعتبر است."
        };
    }
    if (airGapped && !check.isInternal) {
        return {
            error: "در حالت آفلاین، ارسال متن به سرور امبدینگ ابری مسدود است."
        };
    }
    const clean = check.normalized.replace(/\/+$/, "");
    const url = clean.endsWith("/embeddings") ? clean : `${clean}/embeddings`;
    return {
        url
    };
}
async function embedTexts(texts, indexConfig, options) {
    const startedAt = Date.now();
    if (texts.length === 0) {
        return {
            ok: true,
            vectors: [],
            actualDimensions: indexConfig.dimensions,
            latencyMs: 0,
            providerLabel: indexConfig.modelId
        };
    }
    if (indexConfig.runnerKind === "local_lexical_fallback") {
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: "واژگانی محلی",
            error: "ایندکس فعلی در حالت بدون بردار (واژگانی) تنظیم شده است."
        };
    }
    const preparedTexts = texts.map((t, idx)=>{
        const itemMode = options.modes?.[idx] ?? options.mode;
        const prefix = itemMode === "query" ? indexConfig.queryPrefix ?? "" : indexConfig.documentPrefix ?? "";
        if (!prefix) return t;
        // Idempotent guard so callers passing pre-prefixed text never double-prefix
        return t.startsWith(prefix) ? t : `${prefix}${t}`;
    });
    const batchSize = Math.max(1, Math.min(64, options.batchSize ?? 32));
    const timeoutMs = options.timeoutMs ?? 15_000;
    if (indexConfig.runnerKind === "openai_compatible") {
        const resolved = await resolveEmbeddingsUrl(indexConfig.baseUrl, options.airGapped);
        if (!resolved.url) {
            return {
                ok: false,
                vectors: [],
                actualDimensions: 0,
                latencyMs: Date.now() - startedAt,
                providerLabel: indexConfig.modelId,
                error: resolved.error
            };
        }
        const allVectors = [];
        const serverKey = process.env.EMBEDDING_API_KEY?.trim() || process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
        const allowAttachSecret = Boolean(serverKey) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canAttachServerSecretForUrl"])(resolved.url, "ALLOWED_EMBEDDING_HOSTS");
        for(let i = 0; i < preparedTexts.length; i += batchSize){
            const batch = preparedTexts.slice(i, i + batchSize);
            const controller = new AbortController();
            const timer = setTimeout(()=>controller.abort(), timeoutMs);
            try {
                const headers = {
                    "Content-Type": "application/json"
                };
                if (serverKey && allowAttachSecret) {
                    headers.Authorization = `Bearer ${serverKey}`;
                }
                const payload = {
                    model: indexConfig.modelId,
                    input: batch
                };
                if (indexConfig.sendDimensionsParam && Number.isInteger(indexConfig.dimensions) && indexConfig.dimensions >= 32 && indexConfig.dimensions <= 8192) {
                    payload.dimensions = indexConfig.dimensions;
                }
                const res = await fetch(resolved.url, {
                    method: "POST",
                    headers,
                    body: JSON.stringify(payload),
                    signal: controller.signal,
                    redirect: "error"
                });
                if (!res.ok) {
                    const errSnippet = (await res.text().catch(()=>"")).slice(0, 180);
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                        error: `پاسخ خطای سرور امبدینگ (HTTP ${res.status}): ${errSnippet || "ناموفق"}`
                    };
                }
                const json = await res.json();
                const items = Array.isArray(json.data) ? [
                    ...json.data
                ] : [];
                items.sort((a, b)=>(a.index ?? 0) - (b.index ?? 0));
                if (items.length !== batch.length) {
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                        error: "تعداد بردارهای بازگشتی با تعداد قطعات ورودی برابر نیست."
                    };
                }
                for (const item of items){
                    if (!isValidNumericVector(item.embedding)) {
                        return {
                            ok: false,
                            vectors: [],
                            actualDimensions: 0,
                            latencyMs: Date.now() - startedAt,
                            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                            error: "ساختار بردار بازگشتی از سرور امبدینگ نامعتبر است یا شامل مقدار غیرعددی است."
                        };
                    }
                    if (allVectors.length > 0 && item.embedding.length !== allVectors[0].length) {
                        return {
                            ok: false,
                            vectors: [],
                            actualDimensions: 0,
                            latencyMs: Date.now() - startedAt,
                            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                            error: "بُعد بردارهای بازگشتی بین دسته‌های مختلف یکسان نیست."
                        };
                    }
                    allVectors.push(l2Normalize(item.embedding));
                }
            } catch (err) {
                const message = err instanceof Error && err.name === "AbortError" ? "مهلت زمانی پاسخ سرور امبدینگ به پایان رسید." : "امکان اتصال به نشانی سرور امبدینگ فراهم نشد.";
                return {
                    ok: false,
                    vectors: [],
                    actualDimensions: 0,
                    latencyMs: Date.now() - startedAt,
                    providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                    error: message
                };
            } finally{
                clearTimeout(timer);
            }
        }
        return {
            ok: true,
            vectors: allVectors,
            actualDimensions: allVectors[0]?.length ?? indexConfig.dimensions,
            latencyMs: Date.now() - startedAt,
            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`
        };
    }
    // Gemini Embedding 2 path
    if (options.airGapped) {
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${indexConfig.modelId})`,
            error: "حالت کاملاً آفلاین فعال است؛ فراخوانی Gemini Embedding انجام نشد."
        };
    }
    const ai = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createGeminiClient"])();
    if (!ai) {
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${indexConfig.modelId})`,
            error: "متغیر محیطی GEMINI_API_KEY روی سرور پیکربندی نشده است."
        };
    }
    const model = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeGeminiModelId"])(indexConfig.modelId, "gemini-embedding-2");
    const allVectors = [];
    const hasDimensions = indexConfig.sendDimensionsParam && Number.isInteger(indexConfig.dimensions) && indexConfig.dimensions >= 32 && indexConfig.dimensions <= 8192;
    // Group contiguous items by asymmetric retrieval mode so mixed probes (query + document)
    // send accurate RETRIEVAL_QUERY vs RETRIEVAL_DOCUMENT taskType to Gemini Embedding 2.
    const modeRuns = [];
    for(let i = 0; i < preparedTexts.length; i += 1){
        const itemMode = options.modes?.[i] ?? options.mode;
        const prevRun = modeRuns[modeRuns.length - 1];
        if (prevRun && prevRun.mode === itemMode && prevRun.items.length < batchSize) {
            prevRun.items.push(preparedTexts[i]);
        } else {
            modeRuns.push({
                mode: itemMode,
                items: [
                    preparedTexts[i]
                ]
            });
        }
    }
    try {
        for (const run of modeRuns){
            let timer;
            let response;
            try {
                const embedConfig = {
                    taskType: run.mode === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT"
                };
                if (hasDimensions) {
                    embedConfig.outputDimensionality = indexConfig.dimensions;
                }
                response = await Promise.race([
                    ai.models.embedContent({
                        model,
                        contents: run.items,
                        config: embedConfig
                    }),
                    new Promise((_, reject)=>{
                        timer = setTimeout(()=>reject(new Error("timeout")), timeoutMs);
                    })
                ]);
            } finally{
                if (timer) clearTimeout(timer);
            }
            const returned = response.embeddings ?? [];
            if (returned.length !== run.items.length) {
                return {
                    ok: false,
                    vectors: [],
                    actualDimensions: 0,
                    latencyMs: Date.now() - startedAt,
                    providerLabel: `Gemini (${model})`,
                    error: "تعداد بردارهای دریافتی از Gemini با ورودی هم‌خوانی ندارد."
                };
            }
            for (const emb of returned){
                const values = emb.values ?? [];
                if (!isValidNumericVector(values)) {
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `Gemini (${model})`,
                        error: "بردار خالی یا نامعتبر از سرویس امبدینگ دریافت شد."
                    };
                }
                if (allVectors.length > 0 && values.length !== allVectors[0].length) {
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `Gemini (${model})`,
                        error: "بُعد بردارهای دریافتی از Gemini بین دسته‌ها یکسان نیست."
                    };
                }
                allVectors.push(l2Normalize(values));
            }
        }
        return {
            ok: true,
            vectors: allVectors,
            actualDimensions: allVectors[0]?.length ?? indexConfig.dimensions,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${model})`
        };
    } catch (err) {
        const rawMsg = err instanceof Error ? err.message : "";
        let diagnostic = "خطا در ارتباط با سرویس Gemini Embedding 2.";
        if (rawMsg === "timeout") {
            diagnostic = "مهلت زمانی پاسخ سرویس Gemini Embedding 2 به پایان رسید.";
        } else if (/403|PERMISSION_DENIED|API_KEY_INVALID|400/i.test(rawMsg)) {
            diagnostic = "کلید یا مجوز سرویس Gemini Embedding 2 معتبر نیست (لطفاً Secrets را بررسی کنید).";
        } else if (/429|RESOURCE_EXHAUSTED/i.test(rawMsg)) {
            diagnostic = "سهمیه فراخوانی سرویس Gemini Embedding 2 موقتاً تکمیل شده است (HTTP 429).";
        } else if (/404|NOT_FOUND/i.test(rawMsg)) {
            diagnostic = `مدل امبدینگ «${model}» در سرویس Gemini یافت نشد (HTTP 404).`;
        } else if (rawMsg) {
            const safeSnippet = rawMsg.replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED]").slice(0, 140);
            diagnostic = `خطا در سرویس Gemini Embedding 2: ${safeSnippet}`;
        }
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${model})`,
            error: diagnostic
        };
    }
}
async function probeEmbeddingEndpoint(input, airGapped) {
    const probeTexts = [
        "میزان قند خون ناشتا FBS و HbA1c در گزارش آزمایش خون بیمار چقدر است؟",
        "Fasting blood sugar FBS 138 mg/dL and HbA1c 6.9% clinical laboratory result.",
        "شرط فسخ یک‌طرفه قرارداد و سقف ۱۰ درصد جریمه تأخیر در ماده ۷ توافق‌نامه.",
        "زمان وقوع خورشیدگرفتگی حلقوی و رصد سیاره زحل در آسمان کویر مرکزی ایران."
    ];
    const embedRes = await embedTexts(probeTexts, {
        runnerKind: input.runnerKind,
        baseUrl: input.baseUrl,
        modelId: input.modelId,
        dimensions: input.dimensions,
        sendDimensionsParam: input.sendDimensionsParam,
        queryPrefix: input.queryPrefix,
        documentPrefix: input.documentPrefix
    }, {
        mode: "document",
        modes: [
            "query",
            "document",
            "document",
            "document"
        ],
        airGapped,
        timeoutMs: 12_000
    });
    if (!embedRes.ok || embedRes.vectors.length < 4) {
        return {
            ok: false,
            actualDimensions: 0,
            requestedDimensions: input.dimensions,
            dimensionsMatched: false,
            calibratedCosineFloor: 0.45,
            relatedSimilarity: 0,
            unrelatedSimilarity: 0,
            latencyMs: embedRes.latencyMs,
            providerLabel: embedRes.providerLabel,
            message: embedRes.error ?? "تست درگاه امبدینگ ناموفق بود."
        };
    }
    const [vMedFa, vMedEn, vLegalFa, vAstroFa] = embedRes.vectors;
    const relatedSim = cosineSimilarity(vMedFa, vMedEn);
    const unrelatedSims = [
        cosineSimilarity(vMedFa, vAstroFa),
        cosineSimilarity(vLegalFa, vAstroFa),
        cosineSimilarity(vMedEn, vAstroFa),
        cosineSimilarity(vMedFa, vLegalFa)
    ];
    const avgUnrelated = unrelatedSims.reduce((sum, val)=>sum + val, 0) / unrelatedSims.length;
    // Calibrate floor strictly below relatedSimilarity when space separates related vs unrelated
    const rawFloor = Math.max(0.2, Math.min(0.85, avgUnrelated + 0.06));
    const boundedFloor = relatedSim > 0.25 && rawFloor >= relatedSim ? Math.max(0.15, relatedSim - 0.05) : rawFloor;
    const calibratedCosineFloor = Number(boundedFloor.toFixed(3));
    const actualDimensions = embedRes.actualDimensions;
    const dimensionsMatched = actualDimensions === input.dimensions;
    const message = dimensionsMatched ? `تست موفق · بُعد واقعی ${actualDimensions} با مقدار درخواستی منطبق است و کف کسینوسی روی ${calibratedCosineFloor} کالیبره شد.` : `تست موفق · مدل بُعد واقعی ${actualDimensions} برگرداند (درخواستی: ${input.dimensions})؛ مقدار بُعد و کف کسینوسی (${calibratedCosineFloor}) خودکار تنظیم می‌شوند.`;
    return {
        ok: true,
        actualDimensions,
        requestedDimensions: input.dimensions,
        dimensionsMatched,
        calibratedCosineFloor,
        relatedSimilarity: Number(relatedSim.toFixed(3)),
        unrelatedSimilarity: Number(avgUnrelated.toFixed(3)),
        latencyMs: embedRes.latencyMs,
        providerLabel: embedRes.providerLabel,
        message
    };
}
}),
"[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "auditNumericGrounding",
    ()=>auditNumericGrounding,
    "detectMathIntent",
    ()=>detectMathIntent,
    "executeDeterministicMath",
    ()=>executeDeterministicMath,
    "extractFactsFromDocument",
    ()=>extractFactsFromDocument,
    "extractPostMathModifier",
    ()=>extractPostMathModifier,
    "extractPostMathModifiers",
    ()=>extractPostMathModifiers,
    "extractQueryDateRange",
    ()=>extractQueryDateRange,
    "extractTablesFromMarkdown",
    ()=>extractTablesFromMarkdown,
    "extractTemporalInfo",
    ()=>extractTemporalInfo,
    "inferDocumentCategory",
    ()=>inferDocumentCategory,
    "isJalaliLeapYear",
    ()=>isJalaliLeapYear,
    "jalaliMonthLength",
    ()=>jalaliMonthLength,
    "jalaliToIsoDate",
    ()=>jalaliToIsoDate,
    "parseNumericWithUnit",
    ()=>parseNumericWithUnit,
    "toAsciiDigitsOnly",
    ()=>toAsciiDigitsOnly,
    "toPersianDigitsOnly",
    ()=>toPersianDigitsOnly
]);
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
function toAsciiDigitsOnly(input) {
    let out = "";
    for(let i = 0; i < input.length; i += 1){
        const ch = input[i];
        const pIdx = PERSIAN_DIGITS.indexOf(ch);
        if (pIdx !== -1) {
            out += String(pIdx);
            continue;
        }
        const aIdx = ARABIC_DIGITS.indexOf(ch);
        if (aIdx !== -1) {
            out += String(aIdx);
            continue;
        }
        out += ch;
    }
    return out;
}
function toPersianDigitsOnly(input) {
    return input.replace(/[0-9]/g, (d)=>PERSIAN_DIGITS[Number(d)] ?? d);
}
const JALALI_MONTH_NAMES = {
    فروردین: 1,
    اردیبهشت: 2,
    خرداد: 3,
    تیر: 4,
    مرداد: 5,
    امرداد: 5,
    شهریور: 6,
    مهر: 7,
    آبان: 8,
    آذر: 9,
    دی: 10,
    بهمن: 11,
    اسفند: 12
};
const ENGLISH_MONTH_NAMES = {
    january: 1,
    jan: 1,
    february: 2,
    feb: 2,
    march: 3,
    mar: 3,
    april: 4,
    apr: 4,
    may: 5,
    june: 6,
    jun: 6,
    july: 7,
    jul: 7,
    august: 8,
    aug: 8,
    september: 9,
    sep: 9,
    sept: 9,
    october: 10,
    oct: 10,
    november: 11,
    nov: 11,
    december: 12,
    dec: 12
};
const JALALI_SEASON_MONTHS = {
    بهار: [
        1,
        3
    ],
    تابستان: [
        4,
        6
    ],
    پاییز: [
        7,
        9
    ],
    پائیز: [
        7,
        9
    ],
    زمستان: [
        10,
        12
    ]
};
const JALALI_LEAP_REMAINDERS_33 = new Set([
    1,
    5,
    9,
    13,
    17,
    22,
    26,
    30
]);
function isJalaliLeapYear(jy) {
    const r = (jy % 33 + 33) % 33;
    return JALALI_LEAP_REMAINDERS_33.has(r);
}
function jalaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isJalaliLeapYear(jy) ? 30 : 29;
}
function gregorianMonthLength(gy, gm) {
    const isLeap = gy % 4 === 0 && gy % 100 !== 0 || gy % 400 === 0;
    const days = [
        0,
        31,
        isLeap ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ];
    return days[gm] ?? 30;
}
function formatGregorianIso(gy, gm, gd) {
    if (gy < 1900 || gy > 2199 || gm < 1 || gm > 12) return undefined;
    const maxDay = gregorianMonthLength(gy, gm);
    if (gd < 1 || gd > maxDay) return undefined;
    const pad = (n)=>String(n).padStart(2, "0");
    return `${gy}-${pad(gm)}-${pad(gd)}`;
}
function jalaliToIsoDate(jy, jm, jd) {
    if (jy < 1200 || jy > 1599 || jm < 1 || jm > 12) {
        return undefined;
    }
    const maxDay = jalaliMonthLength(jy, jm);
    if (jd < 1 || jd > maxDay) {
        return undefined;
    }
    let gy = jy <= 979 ? 621 : 1600;
    const jYear = jy <= 979 ? jy : jy - 979;
    let days = 365 * jYear + Math.floor(jYear / 33) * 8 + Math.floor((jYear % 33 + 3) / 4) + 78 + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    gy += 400 * Math.floor(days / 146097);
    days %= 146097;
    if (days > 36524) {
        gy += 100 * Math.floor(--days / 36524);
        days %= 36524;
        if (days >= 365) days += 1;
    }
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
        gy += Math.floor((days - 1) / 365);
        days = (days - 1) % 365;
    }
    let gd = days + 1;
    const isLeap = gy % 4 === 0 && gy % 100 !== 0 || gy % 400 === 0;
    const monthDays = [
        0,
        31,
        isLeap ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ];
    let gm = 1;
    for(; gm <= 12 && gd > monthDays[gm]; gm += 1){
        gd -= monthDays[gm];
    }
    const pad = (n)=>String(n).padStart(2, "0");
    return `${gy}-${pad(gm)}-${pad(gd)}`;
}
function extractTemporalInfo(rawText) {
    if (!rawText) return {};
    const ascii = toAsciiDigitsOnly(rawText);
    // 1. Numeric Jalali YYYY/MM/DD or YYYY-MM-DD (years 1300-1499)
    const numericJalali = ascii.match(/(?:^|[^\d])(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[^\d]|$)/);
    if (numericJalali) {
        const jy = Number(numericJalali[1]);
        const jm = Number(numericJalali[2]);
        const jd = Number(numericJalali[3]);
        const isoDate = jalaliToIsoDate(jy, jm, jd);
        if (isoDate) {
            const pad = (n)=>String(n).padStart(2, "0");
            return {
                jalaliDate: `${jy}/${pad(jm)}/${pad(jd)}`,
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii) ?? `سال ${jy}`
            };
        }
    }
    // 2. Named Persian month: "15 آذر 1403" or "آذر 1403"
    const monthPattern = Object.keys(JALALI_MONTH_NAMES).join("|");
    const namedMonthRe = new RegExp(`(?:(\\d{1,2})\\s+)?(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`);
    const namedMatch = ascii.match(namedMonthRe);
    if (namedMatch) {
        const jd = namedMatch[1] ? Number(namedMatch[1]) : 1;
        const jm = JALALI_MONTH_NAMES[namedMatch[2]];
        const jy = Number(namedMatch[3]);
        const isoDate = jalaliToIsoDate(jy, jm, jd);
        if (isoDate) {
            const pad = (n)=>String(n).padStart(2, "0");
            return {
                jalaliDate: `${jy}/${pad(jm)}/${pad(jd)}`,
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii) ?? `${namedMatch[2]} ${jy}`
            };
        }
    }
    // 3. Numeric Gregorian YYYY-MM-DD or YYYY/MM/DD (19xx-20xx)
    const isoMatch = ascii.match(/(?:^|[^\d])((?:19|20)\d{2})[\-\/](\d{1,2})[\-\/](\d{1,2})(?:[^\d]|$)/);
    if (isoMatch) {
        const isoDate = formatGregorianIso(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii)
            };
        }
    }
    // 4. Named English Gregorian date: "Dec 5, 2024", "5 December 2024", "December 2024"
    const enMonthPattern = Object.keys(ENGLISH_MONTH_NAMES).join("|");
    const mdyMatch = ascii.match(new RegExp(`\\b(${enMonthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,\\s*|\\s+)((?:19|20)\\d{2})\\b`, "i"));
    if (mdyMatch) {
        const gm = ENGLISH_MONTH_NAMES[mdyMatch[1].toLowerCase()];
        const isoDate = formatGregorianIso(Number(mdyMatch[3]), gm, Number(mdyMatch[2]));
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii)
            };
        }
    }
    const dmyMatch = ascii.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${enMonthPattern})\\.?(?:,\\s*|\\s+)((?:19|20)\\d{2})\\b`, "i"));
    if (dmyMatch) {
        const gm = ENGLISH_MONTH_NAMES[dmyMatch[2].toLowerCase()];
        const isoDate = formatGregorianIso(Number(dmyMatch[3]), gm, Number(dmyMatch[1]));
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii)
            };
        }
    }
    const myMatch = ascii.match(new RegExp(`\\b(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "i"));
    if (myMatch) {
        const gm = ENGLISH_MONTH_NAMES[myMatch[1].toLowerCase()];
        const isoDate = formatGregorianIso(Number(myMatch[2]), gm, 1);
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii) ?? `${myMatch[1]} ${myMatch[2]}`
            };
        }
    }
    const fiscalPeriod = detectFiscalPeriod(ascii);
    return fiscalPeriod ? {
        fiscalPeriod
    } : {};
}
function detectFiscalPeriod(asciiText) {
    const quarterMatch = asciiText.match(/(?:سه‌ماهه|سه\s*ماهه|فصل)\s+(اول|دوم|سوم|چهارم|[1-4])\s+(1[34]\d{2})/);
    if (quarterMatch) return `سه‌ماهه ${quarterMatch[1]} ${quarterMatch[2]}`;
    const enQuarter = asciiText.match(/\bQ([1-4])\s+((?:19|20)\d{2})\b/i);
    if (enQuarter) return `Q${enQuarter[1]} ${enQuarter[2]}`;
    const seasonPattern = Object.keys(JALALI_SEASON_MONTHS).join("|");
    const seasonMatch = asciiText.match(new RegExp(`(${seasonPattern})\\s+(1[34]\\d{2})`));
    if (seasonMatch) return `${seasonMatch[1]} ${seasonMatch[2]}`;
    const fiscalYearMatch = asciiText.match(/(?:سال\s*مالی|دوره\s*مالی)\s+(1[34]\d{2})/);
    if (fiscalYearMatch) return `سال مالی ${fiscalYearMatch[1]}`;
    const enFy = asciiText.match(/\bFY\s*((?:19|20)\d{2})\b/i);
    if (enFy) return `FY ${enFy[1]}`;
    return undefined;
}
function extractQueryDateRange(query) {
    const ascii = toAsciiDigitsOnly(query);
    // 1. Explicit range: two numeric Jalali dates
    const allJalali = Array.from(ascii.matchAll(/(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})/g));
    if (allJalali.length >= 2) {
        const startIso = jalaliToIsoDate(Number(allJalali[0][1]), Number(allJalali[0][2]), Number(allJalali[0][3]));
        const endIso = jalaliToIsoDate(Number(allJalali[1][1]), Number(allJalali[1][2]), Number(allJalali[1][3]));
        if (startIso && endIso) {
            return {
                startJalali: `${allJalali[0][1]}/${allJalali[0][2].padStart(2, "0")}/${allJalali[0][3].padStart(2, "0")}`,
                endJalali: `${allJalali[1][1]}/${allJalali[1][2].padStart(2, "0")}/${allJalali[1][3].padStart(2, "0")}`,
                startIso,
                endIso
            };
        }
    }
    // 2. Explicit range: two numeric Gregorian dates (YYYY-MM-DD or YYYY/MM/DD)
    const allGreg = Array.from(ascii.matchAll(/((?:19|20)\d{2})[\-\/](\d{1,2})[\-\/](\d{1,2})/g));
    if (allGreg.length >= 2) {
        const startIso = formatGregorianIso(Number(allGreg[0][1]), Number(allGreg[0][2]), Number(allGreg[0][3]));
        const endIso = formatGregorianIso(Number(allGreg[1][1]), Number(allGreg[1][2]), Number(allGreg[1][3]));
        if (startIso && endIso) {
            return {
                startIso,
                endIso
            };
        }
    }
    // 3. Cross-year Jalali month range: "از دی ۱۴۰۳ تا خرداد ۱۴۰۴"
    const monthPattern = Object.keys(JALALI_MONTH_NAMES).join("|");
    const crossYearJalali = ascii.match(new RegExp(`(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})\\s+(?:تا|الی)\\s+(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`));
    if (crossYearJalali) {
        const mStart = JALALI_MONTH_NAMES[crossYearJalali[1]];
        const yStart = Number(crossYearJalali[2]);
        const mEnd = JALALI_MONTH_NAMES[crossYearJalali[3]];
        const yEnd = Number(crossYearJalali[4]);
        const endDay = jalaliMonthLength(yEnd, mEnd);
        return {
            startJalali: `${yStart}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${yEnd}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(yStart, mStart, 1),
            endIso: jalaliToIsoDate(yEnd, mEnd, endDay)
        };
    }
    // 4. Season + Jalali year (e.g. "پاییز ۱۴۰۳", "زمستان ۱۴۰۳")
    const seasonPattern = Object.keys(JALALI_SEASON_MONTHS).join("|");
    const seasonMatch = ascii.match(new RegExp(`(${seasonPattern})\\s+(1[34]\\d{2})`));
    if (seasonMatch) {
        const [mStart, mEnd] = JALALI_SEASON_MONTHS[seasonMatch[1]];
        const jy = Number(seasonMatch[2]);
        const endDay = jalaliMonthLength(jy, mEnd);
        return {
            startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(jy, mStart, 1),
            endIso: jalaliToIsoDate(jy, mEnd, endDay)
        };
    }
    // 5. Quarter + Jalali year (e.g. "سه‌ماهه سوم ۱۴۰۳")
    const quarterMatch = ascii.match(/(?:سه‌ماهه|سه\s*ماهه)\s+(اول|دوم|سوم|چهارم|[1-4])\s+(1[34]\d{2})/);
    if (quarterMatch) {
        const qMap = {
            اول: [
                1,
                3
            ],
            "1": [
                1,
                3
            ],
            دوم: [
                4,
                6
            ],
            "2": [
                4,
                6
            ],
            سوم: [
                7,
                9
            ],
            "3": [
                7,
                9
            ],
            چهارم: [
                10,
                12
            ],
            "4": [
                10,
                12
            ]
        };
        const [mStart, mEnd] = qMap[quarterMatch[1]] ?? [
            1,
            12
        ];
        const jy = Number(quarterMatch[2]);
        const endDay = jalaliMonthLength(jy, mEnd);
        return {
            startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(jy, mStart, 1),
            endIso: jalaliToIsoDate(jy, mEnd, endDay)
        };
    }
    // 6. Gregorian Quarter: "Q1 2024", "Q4 2025"
    const enQuarter = ascii.match(/\bQ([1-4])\s+((?:19|20)\d{2})\b/i);
    if (enQuarter) {
        const q = Number(enQuarter[1]);
        const gy = Number(enQuarter[2]);
        const mStart = (q - 1) * 3 + 1;
        const mEnd = q * 3;
        const endDay = gregorianMonthLength(gy, mEnd);
        return {
            startIso: formatGregorianIso(gy, mStart, 1),
            endIso: formatGregorianIso(gy, mEnd, endDay)
        };
    }
    // 7. Same-year named Persian month range: "از فروردین تا آذر ۱۴۰۳"
    const monthRange = ascii.match(new RegExp(`(${monthPattern})\\s+(?:تا|الی)\\s+(${monthPattern})\\s+(1[34]\\d{2})`));
    if (monthRange) {
        const mStart = JALALI_MONTH_NAMES[monthRange[1]];
        const mEnd = JALALI_MONTH_NAMES[monthRange[2]];
        const jy = Number(monthRange[3]);
        const endDay = jalaliMonthLength(jy, mEnd);
        return {
            startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(jy, mStart, 1),
            endIso: jalaliToIsoDate(jy, mEnd, endDay)
        };
    }
    // 8. Named English month range: "Jan 2024 to Mar 2024" or "January to March 2024"
    const enMonthPattern = Object.keys(ENGLISH_MONTH_NAMES).join("|");
    const enMonthRange = ascii.match(new RegExp(`\\b(${enMonthPattern})\\.?(?:\\s+((?:19|20)\\d{2}))?\\s+(?:to|through|-)\\s+(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "i"));
    if (enMonthRange) {
        const mStart = ENGLISH_MONTH_NAMES[enMonthRange[1].toLowerCase()];
        const yEnd = Number(enMonthRange[4]);
        const yStart = enMonthRange[2] ? Number(enMonthRange[2]) : yEnd;
        const mEnd = ENGLISH_MONTH_NAMES[enMonthRange[3].toLowerCase()];
        return {
            startIso: formatGregorianIso(yStart, mStart, 1),
            endIso: formatGregorianIso(yEnd, mEnd, gregorianMonthLength(yEnd, mEnd))
        };
    }
    // 9. Named Persian month(s) + year: handles both multi-month comparisons ("آذر ۱۴۰۳ ... در مقایسه با بهمن ۱۴۰۳") and single month ("آذر ۱۴۰۳")
    const allPersianMonths = Array.from(ascii.matchAll(new RegExp(`(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`, "g"))).map((m)=>({
            jy: Number(m[2]),
            jm: JALALI_MONTH_NAMES[m[1]]
        })).filter((x)=>Number.isFinite(x.jy) && Number.isFinite(x.jm)).sort((a, b)=>a.jy - b.jy || a.jm - b.jm);
    if (allPersianMonths.length >= 1) {
        const first = allPersianMonths[0];
        const last = allPersianMonths[allPersianMonths.length - 1];
        const endDay = jalaliMonthLength(last.jy, last.jm);
        return {
            startJalali: `${first.jy}/${String(first.jm).padStart(2, "0")}/01`,
            endJalali: `${last.jy}/${String(last.jm).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(first.jy, first.jm, 1),
            endIso: jalaliToIsoDate(last.jy, last.jm, endDay)
        };
    }
    // 10. Named English month(s) + year: handles both comparisons ("Jan 2024 vs Dec 2024") and single month ("December 2024")
    const allEnMonths = Array.from(ascii.matchAll(new RegExp(`\\b(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "gi"))).map((m)=>({
            gy: Number(m[2]),
            gm: ENGLISH_MONTH_NAMES[m[1].toLowerCase()]
        })).filter((x)=>Number.isFinite(x.gy) && Number.isFinite(x.gm)).sort((a, b)=>a.gy - b.gy || a.gm - b.gm);
    if (allEnMonths.length >= 1) {
        const first = allEnMonths[0];
        const last = allEnMonths[allEnMonths.length - 1];
        return {
            startIso: formatGregorianIso(first.gy, first.gm, 1),
            endIso: formatGregorianIso(last.gy, last.gm, gregorianMonthLength(last.gy, last.gm))
        };
    }
    // 11. Whole Jalali year: "سال ۱۴۰۳"
    const yearMatch = ascii.match(/(?:سال\s*مالی|سال)\s+(1[34]\d{2})/);
    if (yearMatch) {
        const jy = Number(yearMatch[1]);
        const endDay = jalaliMonthLength(jy, 12);
        return {
            startJalali: `${jy}/01/01`,
            endJalali: `${jy}/12/${endDay}`,
            startIso: jalaliToIsoDate(jy, 1, 1),
            endIso: jalaliToIsoDate(jy, 12, endDay)
        };
    }
    // 12. Whole Gregorian year: "in 2024", "FY 2024", "year 2024", "سال 2024"
    const gregYearMatch = ascii.match(/(?:\bin\b|\byear\b|\bFY\b|سال(?:\s*مالی)?)\s*((?:19|20)\d{2})\b/i);
    if (gregYearMatch) {
        const gy = Number(gregYearMatch[1]);
        return {
            startIso: `${gy}-01-01`,
            endIso: `${gy}-12-31`
        };
    }
    return undefined;
}
function inferDocumentCategory(title, rawText) {
    const sample = `${title}\n${rawText.slice(0, 1200)}`;
    if (/(?:HbA1c|FBS|mg\/dL|بیمار|آزمایش|دارو|نسخه|دوز|پاتولوژی|سونوگرافی|رادیولوژی|پزشک|کلیه|دیابت|pathology|clinical|laboratory)/i.test(sample)) {
        return "medical";
    }
    if (/(?:ترازنامه|تراز آزمایشی|بدهکار|بستانکار|فاکتور|سند حسابداری|صورت سود و زیان|درآمد|هزینه|مالیات|ریال|تومان|balance\s*sheet|income\s*statement|invoice|ledger)/i.test(sample)) {
        return "accounting";
    }
    if (/(?:ماده\s+[۰-۹0-9]|تبصره|قرارداد|الحاقیه|اصلاحیه|فسخ|داوری|خسارت|مسئولیت حقوقی|مبایعه‌نامه|\barticle\s+\d|\bclause\s+\d|agreement|amendment)/i.test(sample)) {
        return "legal";
    }
    if (/(?:صورتجلسه|هیئت‌مدیره|هیئت مدیره|سهام|گزارش مدیریتی|بودجه|شرکت|board\s*minutes|shareholder|corporate)/i.test(sample)) {
        return "corporate";
    }
    return "general";
}
const CLINICAL_RANGE_TEXT_RE = /^(?:[<>≤≥]\s*\d|\d+(?:\.\d+)?\s*(?:[-–—~]|تا|الی|\bto\b)\s*\d+(?:\.\d+)?|(?:کمتر\s*از|بیشتر\s*از|حداقل|حداکثر|زیر|بالای|less\s*than|greater\s*than|up\s*to|below|above|negative|normal)\s*(?:\(?\s*[<>≤≥]?\s*\d))/i;
function parseNumericWithUnit(rawText, hintContext = "") {
    if (!rawText) return null;
    const ascii = toAsciiDigitsOnly(rawText).replace(/\u2212|\u2013/g, "-").trim();
    // Ignore dates (1403/09/15, 2024-12-05) and clinical reference ranges (70 - 99, ۷۰ تا ۹۹, < 5.7, Up to 200)
    if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(ascii)) return null;
    if (CLINICAL_RANGE_TEXT_RE.test(ascii)) return null;
    const isParenNegative = /^\(\s*(?:[\$€£])?\s*[0-9,٬.٫\s]+(?:\s*(?:ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|million|billion|thousand|USD|EUR|IRR|IRT|M|B|K))?\s*\)(?:\s|$)/i.test(ascii);
    const isTrailingNegative = /^[0-9,٬.٫]+\s*-(?:\s|$|ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT)/i.test(ascii);
    const numMatch = ascii.match(/([-+]?\d[\d,٬]*(?:[.٫]\d+)?)/);
    if (!numMatch) return null;
    const cleaned = numMatch[1].replace(/[,٬]/g, "").replace(/٫/g, ".");
    let value = Number(cleaned);
    if (!Number.isFinite(value)) return null;
    if ((isParenNegative || isTrailingNegative) && value > 0) value = -value;
    const combined = `${ascii} ${toAsciiDigitsOnly(hintContext)}`;
    const hasCurrencyContext = /ریال|تومان|دلار|یورو|\bIRR\b|\bIRT\b|\bUSD\b|\bEUR\b|\$|€/i.test(combined);
    // Scale words: apply once from cell text OR from column/sheet financial scale headers (Persian + English)
    const cellHasBillion = /میلیارد|\bbillions?\b/i.test(ascii) || hasCurrencyContext && /(?:\$|€)\s*\d[\d,.]*\s*B\b|\d[\d,.]*\s*B\s*(?:USD|EUR)\b/i.test(ascii);
    const cellHasMillion = /میلیون|\bmillions?\b/i.test(ascii) || hasCurrencyContext && /(?:\$|€)\s*\d[\d,.]*\s*M\b|\d[\d,.]*\s*M\s*(?:USD|EUR)\b/i.test(ascii);
    const cellHasThousand = /هزار\s*(?:ریال|تومان|دلار|یورو)|\bthousands?\b/i.test(ascii) || hasCurrencyContext && /هزار(?:\s|$)/.test(ascii);
    const headerHasBillion = /(?:\(|به\s+)میلیارد\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+billions|\(\$B\)|\(\s*billions?\s*(?:USD|EUR)?\s*\))/i.test(hintContext);
    const headerHasMillion = /(?:\(|به\s+)میلیون\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+millions|\(\$M\)|\(\s*millions?\s*(?:USD|EUR)?\s*\))/i.test(hintContext);
    const headerHasThousand = /(?:\(|به\s+)هزار\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+thousands|\(000s?\)|\(\$K\)|\(\s*thousands?\s*(?:USD|EUR)?\s*\))/i.test(hintContext);
    if (cellHasBillion || !cellHasMillion && !cellHasThousand && headerHasBillion) {
        value *= 1_000_000_000;
    } else if (cellHasMillion || !cellHasThousand && headerHasMillion) {
        value *= 1_000_000;
    } else if (cellHasThousand || headerHasThousand) {
        value *= 1_000;
    }
    value = roundExact(value);
    let currency;
    let unit;
    if (/ریال|\bIRR\b/i.test(combined)) {
        currency = "IRR";
        unit = "ریال";
    } else if (/تومان|\bIRT\b/i.test(combined)) {
        currency = "IRT";
        unit = "تومان";
    } else if (/دلار|\bUSD\b|\$/i.test(combined)) {
        currency = "USD";
        unit = "USD";
    } else if (/یورو|\bEUR\b|€/i.test(combined)) {
        currency = "EUR";
        unit = "EUR";
    }
    const medUnitMatch = combined.match(/(mL\/min\/1\.73m2|mg\/dL|g\/dL|g\/L|mEq\/L|µIU\/mL|uIU\/mL|mIU\/L|IU\/L|U\/L|ng\/mL|ng\/dL|pg\/mL|µg\/dL|ug\/dL|K\/µL|K\/uL|mmHg|mmol\/L|\bmcg\b|\bfL\b|\bbpm\b|\bmg\b|\bmL\b|%|٪|درصد)/i);
    if (medUnitMatch && (!currency || /%|٪|درصد/.test(ascii))) {
        const rawU = medUnitMatch[1];
        if (/%|٪|درصد/.test(ascii) || !currency) {
            unit = rawU === "٪" || rawU === "درصد" ? "%" : rawU;
            if (unit === "%") currency = undefined;
        }
    }
    return {
        value,
        unit,
        currency
    };
}
function roundExact(val) {
    if (!Number.isFinite(val)) return 0;
    // Avoid exceeding Number.MAX_SAFE_INTEGER (9e15) when multiplying multi-trillion Rial values
    if (Math.abs(val) >= 1e11) {
        const scaledLarge = Math.round(val * 100) / 100;
        return Object.is(scaledLarge, -0) ? 0 : scaledLarge;
    }
    const scaled = Math.round(val * 10000) / 10000;
    return Object.is(scaled, -0) ? 0 : scaled;
}
function extractTablesFromMarkdown(rawText, documentId, documentTitle, temporal) {
    const lines = rawText.split(/\r?\n/);
    const tables = [];
    let i = 0;
    let tableIdx = 0;
    while(i < lines.length){
        const trimmed = lines[i].trim();
        if (trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2) {
            const start = i;
            const blockLines = [];
            while(i < lines.length && lines[i].trim().startsWith("|") && (lines[i].trim().match(/\|/g)?.length ?? 0) >= 2){
                blockLines.push(lines[i].trim());
                i += 1;
            }
            if (blockLines.length >= 2) {
                const splitRow = (line)=>line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c)=>c.trim());
                const seenHdr = new Map();
                const headers = splitRow(blockLines[0]).map((h, idx)=>{
                    const base = h || `ستون_${idx + 1}`;
                    const cnt = (seenHdr.get(base) ?? 0) + 1;
                    seenHdr.set(base, cnt);
                    return cnt === 1 ? base : `${base}_${cnt}`;
                });
                const hasDivider = blockLines.length >= 2 && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(blockLines[1]);
                const dataLines = hasDivider ? blockLines.slice(2) : blockLines.slice(1);
                if (dataLines.length > 0) {
                    tableIdx += 1;
                    const rows = dataLines.map((ln)=>{
                        const cells = splitRow(ln);
                        const rec = {};
                        headers.forEach((h, cIdx)=>{
                            rec[h] = cells[cIdx] ?? "";
                        });
                        return rec;
                    });
                    const prevLine = start > 0 ? lines[start - 1].trim() : "";
                    const prevPrevLine = start > 1 ? lines[start - 2].trim() : "";
                    const nearbyTitle = /^#{1,4}\s+/.test(prevLine) ? prevLine.replace(/^#{1,4}\s+/, "") : prevLine && prevLine.length <= 120 && /^#{1,4}\s+/.test(prevPrevLine) ? `${prevPrevLine.replace(/^#{1,4}\s+/, "")} — ${prevLine}` : prevLine && prevLine.length <= 100 && !prevLine.startsWith("|") ? prevLine : `جدول ${tableIdx}`;
                    const sample = `${nearbyTitle} ${headers.join(" ")} ${rows.slice(0, 3).map((r)=>Object.values(r).join(" ")).join(" ")}`;
                    const currencyUnit = /میلیارد\s*ریال|میلیون\s*ریال|هزار\s*ریال|ریال|\bIRR\b/i.test(sample) ? "ریال" : /میلیارد\s*تومان|میلیون\s*تومان|هزار\s*تومان|تومان|\bIRT\b/i.test(sample) ? "تومان" : /دلار|\bUSD\b|\$/i.test(sample) ? "USD" : /یورو|\bEUR\b|€/i.test(sample) ? "EUR" : undefined;
                    tables.push({
                        id: `${documentId}-mdtbl-${tableIdx}`,
                        documentId,
                        documentTitle,
                        sheetName: nearbyTitle,
                        headers,
                        rows,
                        rowCount: rows.length,
                        currencyUnit,
                        jalaliDate: temporal?.jalaliDate,
                        isoDate: temporal?.isoDate
                    });
                }
            }
            continue;
        }
        i += 1;
    }
    return tables;
}
const TOTAL_SUMMARY_ROW_RE = /^(?:جمع\s*کل|جمع\s*نهایی|جمع\s*بخش|جمع\s*فصل|جمع\s*دوره|جمع\s*فروش|جمع\s*هزینه|جمع\s*درآمد|جمع|مجموع|مانده\s*کل|خالص\s*قابل\s*پرداخت|قابل\s*پرداخت|total|grand\s*total|subtotal|net\s*total)(?:$|\s*[:–—-]|\s+(?:فصل|سال|کل|دوره|فروش|هزینه|درآمد|مالی|q[1-4]|sales|revenue|expenses?|cost|amount|payable|net))/i;
const ID_COL_RE = /^(?:ردیف|شماره|شماره\s*فاکتور(?:\s*فروش)?|شماره\s*سند(?:\s*حسابداری)?|شماره\s*قرارداد|کد\s*ملی|کد\s*حساب|کد|شناسه|invoice\s*(?:no\.?|number|id)|account\s*(?:code|id)|doc(?:ument)?\s*(?:no\.?|id)|id|no\.?|code|row|#)$/i;
const DATE_COL_RE = /(?:تاریخ|date|ماه|دوره|فصل)/i;
const UNIT_COL_RE = /^(?:واحد|واحد\s*اندازه‌گیری|ارز|واحد\s*پول|unit|currency)$/i;
const REF_RANGE_COL_RE = /(?:بازه\s*مرجع|محدوده\s*مرجع|حد\s*طبیعی|دامنه\s*نرمال|محدوده\s*طبیعی|مقدار\s*نرمال|نرمال|reference|ref\.?\s*range|normal\s*range|^range$)/i;
const GENERIC_VALUE_HEADER_RE = /^(?:مقدار|مقدار\s*ثبت‌شده|مقدار\s*ثبت\s*شده|مقدار\s*اندازه‌گیری|نتیجه\s*آزمایش|نتیجه|عدد|مبلغ|مبلغ\s*کل|مبلغ\s*خالص|value|result|patient\s*result|lab\s*value|measured\s*value|reading|amount|net\s*amount|total\s*amount)$/i;
const STANDALONE_NUMERIC_CELL_RE = /^\s*(?:\(\s*)?(?:[-+]?\s*)?(?:[\$€£]\s*)?\d[\d,٬]*(?:[.٫]\d+)?(?:\s*[-])?(?:\s*(?:%|٪|ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|USD|EUR|IRR|IRT|M|B|K|million|billion|thousand|mg\/dL|g\/dL|IU\/L|mL|mg|mcg))*\s*(?:\))?\s*$/i;
function extractFactsFromDocument(params) {
    const { documentId, documentTitle, chunks, tables, temporal } = params;
    const maxFacts = params.maxFacts ?? 25_000;
    const facts = [];
    const seenProse = new Set();
    let seq = 0;
    const appendFact = (fact)=>{
        if (facts.length >= maxFacts) return;
        seq += 1;
        facts.push({
            id: `${documentId}-fact-${seq}`,
            ...fact
        });
    };
    // 1. Extract facts from ALL structured table rows (100% lossless per row — never value-deduped!)
    for (const table of tables){
        const dateCol = table.headers.find((h)=>DATE_COL_RE.test(h));
        const unitCol = table.headers.find((h)=>UNIT_COL_RE.test(h.trim()));
        const isMostlyNumericCol = (col)=>{
            let nonEmpty = 0;
            let numeric = 0;
            const sampleCap = Math.min(table.rows.length, 12);
            for(let i = 0; i < sampleCap; i += 1){
                const v = String(table.rows[i]?.[col] ?? "").trim();
                if (!v) continue;
                nonEmpty += 1;
                const asciiCell = toAsciiDigitsOnly(v).replace(/\u2212|\u2013/g, "-");
                if (STANDALONE_NUMERIC_CELL_RE.test(asciiCell) && parseNumericWithUnit(v, col)) {
                    numeric += 1;
                }
            }
            return nonEmpty > 0 && numeric / nonEmpty >= 0.6;
        };
        const labelCol = table.headers.find((h)=>!ID_COL_RE.test(h.trim()) && h !== dateCol && h !== unitCol && !REF_RANGE_COL_RE.test(h) && !isMostlyNumericCol(h));
        for(let rIdx = 0; rIdx < table.rows.length; rIdx += 1){
            const row = table.rows[rIdx];
            const entityLabel = labelCol ? String(row[labelCol] ?? "").trim() : dateCol ? String(row[dateCol] ?? "").trim() : "";
            if (entityLabel && TOTAL_SUMMARY_ROW_RE.test(entityLabel)) continue;
            if (Object.values(row).some((v)=>TOTAL_SUMMARY_ROW_RE.test(String(v).trim()))) {
                continue;
            }
            const rowTemporal = dateCol ? extractTemporalInfo(row[dateCol] ?? "") : {};
            const effectiveJalali = rowTemporal.jalaliDate ?? table.jalaliDate ?? temporal?.jalaliDate;
            const effectiveIso = rowTemporal.isoDate ?? table.isoDate ?? temporal?.isoDate;
            const effectivePeriod = rowTemporal.fiscalPeriod ?? temporal?.fiscalPeriod;
            const rowUnitHint = unitCol ? String(row[unitCol] ?? "").trim() : "";
            const descriptorParts = [];
            if (entityLabel) descriptorParts.push(entityLabel);
            for (const h of table.headers){
                if (h === labelCol || h === dateCol || h === unitCol || ID_COL_RE.test(h.trim()) || REF_RANGE_COL_RE.test(h)) {
                    continue;
                }
                const v = String(row[h] ?? "").trim();
                if (v && !parseNumericWithUnit(v, h) && v.length <= 60) {
                    descriptorParts.push(v);
                }
            }
            const combinedEntity = descriptorParts.join(" · ").slice(0, 180) || table.sheetName;
            for (const header of table.headers){
                if (header === labelCol || header === dateCol || header === unitCol) continue;
                if (ID_COL_RE.test(header.trim())) continue;
                if (REF_RANGE_COL_RE.test(header)) continue;
                const cellVal = String(row[header] ?? "").trim();
                if (!cellVal) continue;
                const hint = [
                    header,
                    rowUnitHint,
                    rowUnitHint ? "" : table.currencyUnit ?? "",
                    table.sheetName ?? ""
                ].filter(Boolean).join(" ");
                const parsed = parseNumericWithUnit(cellVal, hint);
                if (!parsed) continue;
                const strippedHeader = header.replace(/\([^)]*\)/g, " ").replace(/(?:^|\s)(?:به|in)\s+(?:ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|USD|EUR|IRR|IRT|millions?|billions?|thousands?)\b/gi, " ").replace(/\s+/g, " ").trim();
                const effectiveMetric = GENERIC_VALUE_HEADER_RE.test(strippedHeader) && entityLabel ? `${entityLabel} (${header.trim()})` : header;
                appendFact({
                    documentId,
                    documentTitle,
                    metric: effectiveMetric.slice(0, 180),
                    entity: combinedEntity,
                    numericValue: parsed.value,
                    rawValueText: rowUnitHint ? `${cellVal} ${rowUnitHint}`.slice(0, 160) : cellVal.slice(0, 160),
                    unit: parsed.unit ?? (rowUnitHint || undefined),
                    currency: parsed.currency,
                    jalaliDate: effectiveJalali,
                    isoDate: effectiveIso,
                    fiscalPeriod: effectivePeriod,
                    confidence: 0.96
                });
            }
        }
    }
    // 2. Extract structured key:value / metric=value facts from narrative prose chunks
    const proseLineRe = /^[\s•\-–*]*([^\n:|]{2,64}?)(?:\s*[:=]\s*|\s+(?:برابر|معادل|به\s*مبلغ|به\s*میزان)\s+)([^\n]{1,84})$/;
    for (const chunk of chunks){
        if (chunk.isTable) continue;
        const chunkTemporal = extractTemporalInfo(chunk.text);
        const effectiveJalali = chunkTemporal.jalaliDate ?? temporal?.jalaliDate;
        const effectiveIso = chunkTemporal.isoDate ?? temporal?.isoDate;
        const effectivePeriod = chunkTemporal.fiscalPeriod ?? temporal?.fiscalPeriod;
        const lines = chunk.text.split(/\r?\n/);
        for(let lIdx = 0; lIdx < lines.length; lIdx += 1){
            const m = lines[lIdx].trim().match(proseLineRe);
            if (!m) continue;
            const metric = m[1].trim();
            const rawVal = m[2].trim();
            if (/^(?:تاریخ|شماره\s*سند|شماره\s*فاکتور|کد\s*ملی|تلفن|شماره\s*قرارداد|صفحه|date|invoice\s*no|page)/i.test(metric)) {
                continue;
            }
            const parsed = parseNumericWithUnit(rawVal, `${metric} ${chunk.section} ${documentTitle}`);
            if (!parsed) continue;
            const proseKey = `${chunk.id}|${lIdx}|${metric}|${parsed.value}`;
            if (seenProse.has(proseKey)) continue;
            seenProse.add(proseKey);
            appendFact({
                documentId,
                documentTitle,
                chunkId: chunk.id,
                metric: metric.slice(0, 180),
                entity: chunk.section.slice(0, 180),
                numericValue: parsed.value,
                rawValueText: rawVal.slice(0, 160),
                unit: parsed.unit,
                currency: parsed.currency,
                jalaliDate: effectiveJalali,
                isoDate: effectiveIso,
                fiscalPeriod: effectivePeriod,
                confidence: 0.85
            });
        }
    }
    return facts;
}
function detectMathIntent(query) {
    // Strip non-math Persian compound nouns ("جمع‌بندی", "جمع‌آوری") before testing for "جمع"
    const sanitized = query.replace(/جمع[\s\u200c]*(?:بندی|آوری|اوری)/g, "خلاصه");
    if (/(?:تعداد\s*(?:کل|ردیف|فاکتور|سند|موارد|بیماران|قرارداد)|چند\s*(?:فاکتور|ردیف|مورد|تراکنش|آزمایش)|\bcount\b|how\s+many\s+(?:invoices?|rows?|records?|items?|patients?|transactions?|contracts?))/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "count"
        };
    }
    if (/(?:درصد\s*تغییر|چند\s*درصد\s*(?:رشد|کاهش|افزایش|افت)|رشد\s*درصدی|تغییر\s*درصدی|درصد\s*رشد|روند\s*تغییر|percentage\s*change|percent\s*change|%\s*change|growth\s*rate)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "pct_change"
        };
    }
    if (/(?:تراز|مانده\s*(?:حساب|خالص|نهایی)|سود\s*خالص|اختلاف\s*(?:بدهکار|درآمد)|\bnet\s*(?:balance|profit|income|cash\s*flow)\b|\bdebit\s*(?:vs\.?|minus|and)\s*credit\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "balance"
        };
    }
    if (/(?:جمع\s*کل|مجموع|جمع\s*بزن|چقدر\s*شد|جمع\s+[^\s]{2,}|کل\s+(?:فروش|درآمد|هزینه|مبلغ|بدهی|پرداختی|فاکتور)|\bsum\b|\btotal\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "sum"
        };
    }
    if (/(?:میانگین|متوسط|\baverage\b|\bmean\b|\bavg\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "avg"
        };
    }
    if (/(?:بیشترین|حداکثر|بالاترین|\bmax\b|\bmaximum\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "max"
        };
    }
    if (/(?:کمترین|حداقل|پایین‌ترین|\bmin\b|\bminimum\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "min"
        };
    }
    return {
        needsMath: false
    };
}
function extractPostMathModifiers(query) {
    const ascii = toAsciiDigitsOnly(query);
    const found = [];
    const subRe = /(?:منهای|با\s*کسر|پس\s*از\s*کسر|کسر|\bless\b|\bminus\b|after\s*(?:deducting|a)?\s*(?:discount\s*of)?)\s*(\d+(?:\.\d+)?)\s*(?:%|٪|درصد)\s*(مالیات|ارزش\s*افزوده|تخفیف|کارمزد|کسورات|discount|tax|vat|fee)?/gi;
    let m;
    while((m = subRe.exec(ascii)) !== null){
        const pct = Number(m[1]);
        if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
            found.push({
                index: m.index,
                mod: {
                    kind: "subtract_pct",
                    percent: pct,
                    label: m[2]?.trim() ? `کسر ${pct}% ${m[2].trim()}` : `کسر ${pct}%`
                }
            });
        }
    }
    const addRe = /(?:به\s*اضافه|با\s*احتساب|و\s*احتساب|به\s*علاوه|بعلاوه|\bplus\b|\bincluding\b|\badd\b|\+)\s*(\d+(?:\.\d+)?)\s*(?:%|٪|درصد)\s*(مالیات(?:\s*بر\s*ارزش\s*افزوده)?|ارزش\s*افزوده|جریمه|کارمزد|سود|vat|tax|fee|penalty)?/gi;
    while((m = addRe.exec(ascii)) !== null){
        const pct = Number(m[1]);
        if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
            found.push({
                index: m.index,
                mod: {
                    kind: "add_pct",
                    percent: pct,
                    label: m[2]?.trim() ? `افزودن ${pct}% ${m[2].trim()}` : `افزودن ${pct}%`
                }
            });
        }
    }
    found.sort((a, b)=>a.index - b.index);
    return found.map((f)=>f.mod);
}
function extractPostMathModifier(query) {
    return extractPostMathModifiers(query)[0];
}
const SINGLE_LETTER_ENTITY_RE = /(شرکت|بیمار|شعبه|فاز|گروه|واحد|بخش|پروژه|طرف|company|branch|phase|group|patient|unit|client)\s+([\p{L}\p{N}])(?=$|[\s،؛.؟!()\-:·])/giu;
function tokenizeSimple(text) {
    const ascii = toAsciiDigitsOnly(text);
    const baseTokens = (ascii.match(/[\p{L}\p{N}]+/gu) ?? []).map((t)=>t.toLowerCase()).filter((t)=>t.length >= 2);
    // Preserve single-letter entity qualifiers (`شرکت ب`, `فاز A`, `بیمار ج`) as atomic compound tokens
    const compounds = [];
    let m;
    SINGLE_LETTER_ENTITY_RE.lastIndex = 0;
    while((m = SINGLE_LETTER_ENTITY_RE.exec(ascii)) !== null){
        compounds.push(`${m[1].toLowerCase()}_${m[2].toLowerCase()}`);
    }
    return Array.from(new Set([
        ...baseTokens,
        ...compounds
    ]));
}
const MATH_STOPWORDS = new Set([
    "جمع",
    "کل",
    "مجموع",
    "میانگین",
    "متوسط",
    "تعداد",
    "بیشترین",
    "کمترین",
    "حداکثر",
    "حداقل",
    "درصد",
    "تغییر",
    "رشد",
    "افت",
    "چند",
    "چقدر",
    "است",
    "هست",
    "بود",
    "باشد",
    "های",
    "برای",
    "در",
    "از",
    "به",
    "با",
    "تا",
    "این",
    "آن",
    "همه",
    "تمام",
    "تراز",
    "مانده",
    "سال",
    "ماه",
    "منهای",
    "کسر",
    "احتساب",
    "اضافه",
    "مالیات",
    "تخفیف",
    "ارزش",
    "افزوده",
    "ریال",
    "تومان",
    "بهار",
    "تابستان",
    "پاییز",
    "پائیز",
    "زمستان",
    "فصل",
    "سه‌ماهه",
    "سه",
    "ماهه",
    "حساب",
    "خالص",
    "نهایی",
    "پس",
    "میشود",
    "شود",
    "sum",
    "total",
    "avg",
    "average",
    "count",
    "min",
    "max",
    "the",
    "and",
    "for",
    "all",
    "less",
    "plus",
    "minus",
    "discount",
    "tax",
    "vat",
    "net",
    "balance",
    "in",
    "of",
    "from",
    "to"
]);
function isWithinDateRange(isoDate, range) {
    if (!range || !range.startIso && !range.endIso) return true;
    if (!isoDate) return false;
    if (range.startIso && isoDate < range.startIso) return false;
    if (range.endIso && isoDate > range.endIso) return false;
    return true;
}
function formatNumberClean(val) {
    const rounded = Math.abs(val) >= 1000 ? Math.round(val * 100) / 100 : Math.round(val * 10000) / 10000;
    return rounded.toLocaleString("en-US");
}
function detectRequestedCurrency(query) {
    const hasUsd = /دلار|\bUSD\b|\$/i.test(query);
    const hasEur = /یورو|\bEUR\b|€/i.test(query);
    const hasIrr = /ریال|\bIRR\b/i.test(query);
    const hasIrt = /تومان|\bIRT\b/i.test(query);
    const count = [
        hasUsd,
        hasEur,
        hasIrr || hasIrt
    ].filter(Boolean).length;
    if (count !== 1) return undefined;
    if (hasUsd) return "USD";
    if (hasEur) return "EUR";
    if (hasIrr || hasIrt) return "IRAN_CURRENCY";
    return undefined;
}
function detectRequestedIranUnit(query) {
    const explicitIrr = /(?:به|بر\s*حسب|برحسب|واحد)\s*ریال|\bin\s+(?:IRR|rials?)\b/i.test(query);
    const explicitIrt = /(?:به|بر\s*حسب|برحسب|واحد)\s*تومان|\bin\s+(?:IRT|tomans?)\b/i.test(query);
    if (explicitIrr && !explicitIrt) return "IRR";
    if (explicitIrt && !explicitIrr) return "IRT";
    const hasIrr = /ریال|\bIRR\b/i.test(query);
    const hasIrt = /تومان|\bIRT\b/i.test(query);
    if (hasIrr && !hasIrt) return "IRR";
    if (hasIrt && !hasIrr) return "IRT";
    return undefined;
}
function resolveChronologicalIso(fact) {
    if (fact.isoDate) return fact.isoDate;
    if (fact.jalaliDate) {
        const parsed = extractTemporalInfo(fact.jalaliDate);
        if (parsed.isoDate) return parsed.isoDate;
    }
    return "";
}
function executeDeterministicMath(params) {
    const readyDocs = params.docs.filter((d)=>d.status === "ready");
    if (readyDocs.length === 0) return [];
    const detected = detectMathIntent(params.query);
    const operation = params.operation ?? detected.operation;
    if (!operation) return [];
    const dateRange = params.dateRange ?? extractQueryDateRange(params.query);
    const postModifiers = extractPostMathModifiers(params.query);
    const requestedCurGroup = detectRequestedCurrency(params.query);
    const requestedIranUnit = detectRequestedIranUnit(params.query);
    const cleanedQueryForTerms = toAsciiDigitsOnly(params.query).replace(/\b(?:1[34]|19|20)\d{2}(?:[\/\-]\d{1,2}[\/\-]\d{1,2})?\b/g, " ").replace(/\d+(?:\.\d+)?\s*(?:%|٪|درصد)/g, " ");
    const queryTerms = tokenizeSimple(cleanedQueryForTerms).filter((t)=>!MATH_STOPWORDS.has(t) && !Object.keys(JALALI_MONTH_NAMES).includes(t) && !Object.keys(ENGLISH_MONTH_NAMES).includes(t));
    let totalTruncatedRows = 0;
    const allFacts = [];
    for (const doc of readyDocs){
        const temporal = {
            jalaliDate: doc.jalaliDate,
            isoDate: doc.isoDate,
            fiscalPeriod: doc.fiscalPeriod
        };
        const hasTables = Boolean(doc.extractedTables && doc.extractedTables.length > 0);
        if (hasTables) {
            for (const tbl of doc.extractedTables){
                if (tbl.truncatedRows && tbl.truncatedRows > 0) {
                    totalTruncatedRows += tbl.truncatedRows;
                }
            }
            const tableFacts = extractFactsFromDocument({
                documentId: doc.id,
                documentTitle: doc.title,
                chunks: [],
                tables: doc.extractedTables,
                temporal,
                maxFacts: 25_000
            });
            allFacts.push(...tableFacts);
            const proseFacts = (doc.extractedFacts ?? []).filter((f)=>Boolean(f.chunkId));
            if (proseFacts.length > 0) {
                allFacts.push(...proseFacts);
            } else {
                const derivedProse = extractFactsFromDocument({
                    documentId: doc.id,
                    documentTitle: doc.title,
                    chunks: doc.chunks,
                    tables: [],
                    temporal
                });
                allFacts.push(...derivedProse);
            }
        } else if (doc.extractedFacts && doc.extractedFacts.length > 0) {
            allFacts.push(...doc.extractedFacts);
        } else {
            const rawCombined = doc.chunks.map((c)=>c.text).join("\n\n");
            const tables = extractTablesFromMarkdown(rawCombined, doc.id, doc.title, temporal);
            const onFly = extractFactsFromDocument({
                documentId: doc.id,
                documentTitle: doc.title,
                chunks: doc.chunks,
                tables,
                temporal,
                maxFacts: 25_000
            });
            allFacts.push(...onFly);
        }
    }
    if (allFacts.length === 0) return [];
    const inRangeFacts = allFacts.filter((f)=>isWithinDateRange(f.isoDate, dateRange));
    if (inRangeFacts.length === 0) return [];
    const truncationNotice = totalTruncatedRows > 0 ? `هشدار: ${totalTruncatedRows.toLocaleString("en-US")} ردیف مازاد بر سقف جدول هنگام پارس کوتاه شده و در این محاسبه لحاظ نشده است.` : undefined;
    const isMonetaryAggregateQuery = (operation === "sum" || operation === "avg" || operation === "balance") && /(?:مبلغ|فروش|درآمد|هزینه|فاکتور|صورت‌وضعیت|صورت\s*وضعیت|بدهی|پرداخت(?:ی|ها)?|قسط|اقساط|اجاره|حقوق|حق‌الزحمه|حق\s*الزحمه|کارمزد|مالیات|سود|زیان|ریال|تومان|دلار|یورو|تراز|مانده|sales|revenue|expense|cost|invoice|amount|profit|income|balance|payment|installment|fee|salary|rent|tax)/i.test(params.query);
    // Score each fact separately on metric match vs entity/document match
    const scoredFacts = inRangeFacts.map((fact)=>{
        const metricTokens = tokenizeSimple(fact.metric);
        const titleTokens = new Set(tokenizeSimple(fact.documentTitle));
        const entityTokens = tokenizeSimple(`${fact.entity ?? ""} ${fact.documentTitle} ${fact.fiscalPeriod ?? ""}`);
        const isProseFact = (fact.confidence ?? 0.96) < 0.9;
        let metricScore = 0;
        let entityScore = 0;
        for (const q of queryTerms){
            const matchesMetric = metricTokens.some((m)=>m === q || q.length >= 3 && m.includes(q));
            const isTitleEchoOnly = isProseFact && titleTokens.has(q);
            if (matchesMetric && !isTitleEchoOnly) {
                metricScore += 3;
            } else if (entityTokens.some((e)=>e === q || q.length >= 3 && !q.includes("_") && e.includes(q))) {
                entityScore += q.includes("_") ? 3.5 : 1.8;
            }
        }
        const currencyBonus = isMonetaryAggregateQuery && metricScore > 0 ? fact.currency ? 2.8 : fact.unit === "%" ? -2.5 : 0 : 0;
        return {
            fact,
            metricScore,
            entityScore,
            score: Math.max(0, metricScore + entityScore + currencyBonus)
        };
    });
    // Special handling for `balance` (بدهکار vs بستانکار OR درآمد vs هزینه) WITH entity isolation
    if (operation === "balance") {
        let balanceScored = scoredFacts;
        const maxBalEntity = Math.max(0, ...balanceScored.map((s)=>s.entityScore));
        if (maxBalEntity >= 1.8) {
            const entityMatched = balanceScored.filter((s)=>s.entityScore >= maxBalEntity * 0.85);
            const hasBothSides = entityMatched.some((s)=>/بستانکار|درآمد|فروش|واریز|credit|revenue|income/i.test(s.fact.metric)) && entityMatched.some((s)=>/بدهکار|هزینه|برداشت|پرداخت|debit|expense|cost/i.test(s.fact.metric));
            if (hasBothSides) {
                balanceScored = entityMatched;
            }
        }
        const creditCandidates = balanceScored.map((s)=>s.fact).filter((f)=>/بستانکار|درآمد|فروش|واریز|credit|revenue|income/i.test(f.metric));
        const debitCandidates = balanceScored.map((s)=>s.fact).filter((f)=>/بدهکار|هزینه|برداشت|پرداخت|debit|expense|cost/i.test(f.metric));
        if (creditCandidates.length > 0 && debitCandidates.length > 0) {
            const allBal = [
                ...creditCandidates,
                ...debitCandidates
            ];
            const targetGroup = requestedCurGroup ? requestedCurGroup === "IRAN_CURRENCY" ? "IRAN_CURRENCY" : `CUR:${requestedCurGroup}` : getDominantUnitGroup(allBal);
            const excludedCount = allBal.filter((f)=>getUnitGroup(f) !== targetGroup).length;
            const creditFacts = creditCandidates.filter((f)=>getUnitGroup(f) === targetGroup);
            const debitFacts = debitCandidates.filter((f)=>getUnitGroup(f) === targetGroup);
            if (creditFacts.length > 0 && debitFacts.length > 0) {
                const unified = unifyCurrencies([
                    ...creditFacts,
                    ...debitFacts
                ], requestedIranUnit);
                const creditSum = roundExact(creditFacts.reduce((acc, f)=>acc + (unified.valueMap.get(f.id) ?? f.numericValue), 0));
                const debitSum = roundExact(debitFacts.reduce((acc, f)=>acc + (unified.valueMap.get(f.id) ?? f.numericValue), 0));
                let net = roundExact(creditSum - debitSum);
                let formulaSummary = `(${formatNumberClean(creditSum)}) - (${formatNumberClean(debitSum)}) = ${formatNumberClean(net)}`;
                if (postModifiers.length > 0) {
                    const applied = applyPostModifiersSequential(net, postModifiers);
                    net = applied.finalValue;
                    formulaSummary = `${formulaSummary} ← ${applied.stepsLabel}: ${formatNumberClean(net)}`;
                }
                const warnings = [
                    unified.warning,
                    excludedCount > 0 ? `${excludedCount} رکورد با ارز/واحد ناهمگن از محاسبه تراز کنار گذاشته شد تا ارزهای ناسازگار با هم جمع نشوند.` : undefined,
                    truncationNotice
                ].filter(Boolean).join(" ");
                return [
                    {
                        operation: "balance",
                        metricLabel: "تراز / مانده خالص (بستانکار/درآمد منهای بدهکار/هزینه)",
                        resultValue: net,
                        formattedValue: `${formatNumberClean(net)}${unified.unit ? ` ${unified.unit}` : ""}`,
                        unit: unified.unit,
                        currency: unified.currency,
                        matchedCount: creditFacts.length + debitFacts.length,
                        totalScanned: allFacts.length,
                        formulaSummary,
                        currencyWarning: warnings || undefined,
                        breakdown: [
                            ...creditFacts,
                            ...debitFacts
                        ].slice(0, 15).map((f)=>({
                                label: `${f.metric}${f.entity ? ` · ${f.entity}` : ""}`,
                                value: unified.valueMap.get(f.id) ?? f.numericValue,
                                rawText: f.rawValueText,
                                unit: unified.unit ?? f.unit,
                                currency: unified.currency ?? f.currency,
                                documentTitle: f.documentTitle,
                                jalaliDate: f.jalaliDate
                            }))
                    }
                ];
            }
        }
    }
    let matched = scoredFacts.filter((s)=>queryTerms.length > 0 ? s.score >= 1.8 : true).sort((a, b)=>b.score - a.score);
    if (matched.length === 0) return [];
    // Never mix metric-matched facts (e.g. installment payments) with entity-only facts (e.g. contract ceiling)
    const metricMatched = matched.filter((m)=>m.metricScore > 0);
    if (metricMatched.length > 0) {
        matched = metricMatched;
    }
    // In financial sum/avg queries, never let a legal percentage clause (%) hijack monetary rows
    if (isMonetaryAggregateQuery) {
        const monetaryOnly = matched.filter((m)=>Boolean(m.fact.currency) && m.metricScore > 0);
        if (monetaryOnly.length > 0) {
            matched = monetaryOnly;
        }
    }
    // Entity Isolation: activate even for single-token proper names (`سپهر`, `Alpha`) or single-letter entities (`شرکت_ب`)
    const top = matched[0];
    const topScore = top.score;
    const hasStrongEntityFilter = top.entityScore >= 1.8 && matched.some((m)=>m.metricScore >= top.metricScore * 0.8 && m.entityScore < top.entityScore);
    const threshold = hasStrongEntityFilter ? topScore * 0.92 : topScore >= 3 ? Math.max(2.5, topScore * 0.58) : 0;
    let selectedFacts = matched.filter((m)=>m.score >= threshold).map((m)=>m.fact);
    // Guard against mixing incompatible units/currencies while selecting dominant majority unit group
    const primaryUnitGroup = requestedCurGroup ? requestedCurGroup === "IRAN_CURRENCY" ? "IRAN_CURRENCY" : `CUR:${requestedCurGroup}` : getDominantUnitGroup(selectedFacts);
    const excludedIncompatible = selectedFacts.filter((f)=>getUnitGroup(f) !== primaryUnitGroup).length;
    selectedFacts = selectedFacts.filter((f)=>getUnitGroup(f) === primaryUnitGroup);
    if (selectedFacts.length === 0) return [];
    const unified = unifyCurrencies(selectedFacts, requestedIranUnit);
    const values = selectedFacts.map((f)=>({
            fact: f,
            val: unified.valueMap.get(f.id) ?? f.numericValue
        }));
    const metricLabel = selectedFacts[0].metric;
    let resultValue = 0;
    let formulaSummary = "";
    let resultUnit = unified.unit ?? selectedFacts[0].unit;
    if (operation === "sum") {
        resultValue = roundExact(values.reduce((acc, v)=>acc + v.val, 0));
        formulaSummary = `جمع دقیق ${values.length} ردیف/مقدار همسان = ${formatNumberClean(resultValue)}`;
        if (postModifiers.length > 0) {
            const baseVal = resultValue;
            const applied = applyPostModifiersSequential(baseVal, postModifiers);
            resultValue = applied.finalValue;
            formulaSummary = `جمع پایه ${values.length} ردیف (${formatNumberClean(baseVal)}) ← ${applied.stepsLabel} = ${formatNumberClean(resultValue)}`;
        }
    } else if (operation === "avg") {
        const sum = roundExact(values.reduce((acc, v)=>acc + v.val, 0));
        resultValue = roundExact(sum / values.length);
        formulaSummary = `${formatNumberClean(sum)} ÷ ${values.length} = ${formatNumberClean(resultValue)}`;
        if (postModifiers.length > 0) {
            const applied = applyPostModifiersSequential(resultValue, postModifiers);
            resultValue = applied.finalValue;
            formulaSummary = `${formulaSummary} ← ${applied.stepsLabel} = ${formatNumberClean(resultValue)}`;
        }
    } else if (operation === "count") {
        resultValue = values.length;
        resultUnit = "مورد";
        formulaSummary = `شمارش دقیق ${values.length} رکورد منطبق از کل ${allFacts.length} فکت`;
    } else if (operation === "min") {
        const best = values.reduce((a, b)=>b.val < a.val ? b : a);
        resultValue = roundExact(best.val);
        formulaSummary = `کمترین مقدار در میان ${values.length} رکورد (${best.fact.entity ?? best.fact.documentTitle})`;
    } else if (operation === "max") {
        const best = values.reduce((a, b)=>b.val > a.val ? b : a);
        resultValue = roundExact(best.val);
        formulaSummary = `بیشترین مقدار در میان ${values.length} رکورد (${best.fact.entity ?? best.fact.documentTitle})`;
    } else if (operation === "pct_change") {
        const chronological = [
            ...values
        ].sort((a, b)=>resolveChronologicalIso(a.fact).localeCompare(resolveChronologicalIso(b.fact)));
        if (chronological.length < 2 || chronological[0].val === 0) {
            return [];
        }
        const first = chronological[0];
        const last = chronological[chronological.length - 1];
        resultValue = roundExact((last.val - first.val) / Math.abs(first.val) * 100);
        resultUnit = "%";
        formulaSummary = `((${formatNumberClean(last.val)} - ${formatNumberClean(first.val)}) ÷ ${formatNumberClean(Math.abs(first.val))}) × 100 = ${formatNumberClean(resultValue)}%`;
    }
    const warnings = [
        unified.warning,
        excludedIncompatible > 0 ? `${excludedIncompatible} رکورد با واحد/ارز ناسازگار (مانند ارز خارجی یا درصد) از جمع کنار گذاشته شد.` : undefined,
        truncationNotice
    ].filter(Boolean).join(" ");
    const breakdown = values.slice(0, 15).map((v)=>({
            label: `${v.fact.metric}${v.fact.entity ? ` · ${v.fact.entity}` : ""}`,
            value: v.val,
            rawText: v.fact.rawValueText,
            unit: unified.unit ?? v.fact.unit,
            currency: unified.currency ?? v.fact.currency,
            documentTitle: v.fact.documentTitle,
            jalaliDate: v.fact.jalaliDate
        }));
    return [
        {
            operation,
            metricLabel,
            resultValue,
            formattedValue: `${formatNumberClean(resultValue)}${resultUnit ? ` ${resultUnit}` : ""}`,
            unit: resultUnit,
            currency: unified.currency,
            matchedCount: values.length,
            totalScanned: allFacts.length,
            formulaSummary,
            currencyWarning: warnings || undefined,
            breakdown
        }
    ];
}
function applyPostModifier(baseValue, modifier) {
    const factor = modifier.percent / 100;
    return modifier.kind === "subtract_pct" ? roundExact(baseValue * (1 - factor)) : roundExact(baseValue * (1 + factor));
}
function applyPostModifiersSequential(baseValue, modifiers) {
    let current = baseValue;
    const labels = [];
    for (const mod of modifiers){
        current = applyPostModifier(current, mod);
        labels.push(`پس از ${mod.label}`);
    }
    return {
        finalValue: current,
        stepsLabel: labels.join(" ← ")
    };
}
function getUnitGroup(fact) {
    if (fact.currency === "IRR" || fact.currency === "IRT") return "IRAN_CURRENCY";
    if (fact.currency) return `CUR:${fact.currency}`;
    if (fact.unit) return `UNIT:${fact.unit.toLowerCase()}`;
    return "PLAIN";
}
function getDominantUnitGroup(facts) {
    const counts = new Map();
    for (const f of facts){
        const g = getUnitGroup(f);
        counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    let bestGroup = "PLAIN";
    let bestCount = -1;
    for (const [g, c] of counts.entries()){
        if (c > bestCount) {
            bestGroup = g;
            bestCount = c;
        }
    }
    return bestGroup;
}
function unifyCurrencies(facts, preferredIranUnit) {
    const valueMap = new Map();
    const hasIrr = facts.some((f)=>f.currency === "IRR");
    const hasIrt = facts.some((f)=>f.currency === "IRT");
    if (hasIrr && hasIrt) {
        if (preferredIranUnit === "IRT") {
            for (const f of facts){
                const converted = f.currency === "IRR" ? roundExact(f.numericValue / 10) : f.numericValue;
                valueMap.set(f.id, converted);
            }
            return {
                valueMap,
                currency: "IRT",
                unit: "تومان",
                warning: "ترکیب «ریال» و «تومان» در اسناد شناسایی شد؛ تمام مبالغ طبق درخواست شما با نسبت ۱۰ ریال = ۱ تومان به «تومان» هم‌واحد شدند."
            };
        }
        for (const f of facts){
            const converted = f.currency === "IRT" ? roundExact(f.numericValue * 10) : f.numericValue;
            valueMap.set(f.id, converted);
        }
        return {
            valueMap,
            currency: "IRR",
            unit: "ریال",
            warning: "ترکیب «ریال» و «تومان» در اسناد شناسایی شد؛ تمام مبالغ برای جلوگیری از خطای ۱۰ برابری با نسبت ۱ تومان = ۱۰ ریال هم‌واحد شدند."
        };
    }
    if (hasIrt && !hasIrr && preferredIranUnit === "IRR") {
        for (const f of facts){
            valueMap.set(f.id, roundExact(f.numericValue * 10));
        }
        return {
            valueMap,
            currency: "IRR",
            unit: "ریال",
            warning: "مبالغ اسناد بر حسب «تومان» ثبت شده بودند و طبق درخواست شما با نسبت ۱ تومان = ۱۰ ریال به «ریال» تبدیل شدند."
        };
    }
    if (hasIrr && !hasIrt && preferredIranUnit === "IRT") {
        for (const f of facts){
            valueMap.set(f.id, roundExact(f.numericValue / 10));
        }
        return {
            valueMap,
            currency: "IRT",
            unit: "تومان",
            warning: "مبالغ اسناد بر حسب «ریال» ثبت شده بودند و طبق درخواست شما با نسبت ۱۰ ریال = ۱ تومان به «تومان» تبدیل شدند."
        };
    }
    for (const f of facts){
        valueMap.set(f.id, f.numericValue);
    }
    const firstCur = facts.find((f)=>f.currency)?.currency;
    const firstUnit = facts.find((f)=>f.unit)?.unit;
    return {
        valueMap,
        currency: firstCur,
        unit: firstUnit
    };
}
const SIGNIFICANT_SINGLE_DIGIT_AFTER_RE = /^\s*(?:%|٪|درصد|mg|mcg|mL|g\b|IU|U\/L|قرص|کپسول|واحد|میلی‌گرم|میلیگرم|میلی‌لیتر|میلیون|میلیارد|هزار|ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT|روز|هفته|ماه|سال|نوبت|بار|درجه|مرتبه|tablets?|capsules?|pills?|units?|days?|weeks?|months?|years?)/i;
const SIGNIFICANT_SINGLE_DIGIT_BEFORE_RE = /(?:دوز|مقدار|سقف|جریمه|HbA1c|INR|Stage|Grade|درجه|روزانه|هر|تعداد\s*قرص|dose|dosage)\s*[:=]?\s*$/i;
const NEGATIVE_SEMANTIC_CLAUSE_RE = /(?:زیان|کاهش|افت|کسری|منفی|loss|deficit|decrease|decline|drop)(?!.*(?:سود|درآمد|رشد|افزایش|مثبت|مازاد|profit|gain|increase|growth|surplus))/i;
const RIAL_TOMAN_CONTEXT_RE = /ریال|تومان|\bIRR\b|\bIRT\b/i;
function auditNumericGrounding(params) {
    const { answerText, citations, mathComputations = [] } = params;
    const asciiAnswer = toAsciiDigitsOnly(answerText).replace(/\u2212|\u2013/g, "-");
    // Strip bracketed citation markers [1], [2], markdown list ordinals, dates, and year labels
    const cleanedForScan = asciiAnswer.replace(/\[\d+\]/g, " ").replace(/^\s*\d+[.)]\s+/gm, " ").replace(/\b1[34]\d{2}[\/\-]\d{1,2}[\/\-]\d{1,2}\b/g, " ").replace(/\b(?:19|20)\d{2}[\-\/]\d{1,2}[\-\/]\d{1,2}\b/g, " ").replace(/(?:سال\s*مالی|سال)\s+(?:1[34]|19|20)\d{2}\b/g, " ").replace(/\b(?:in|year|FY)\s+(?:19|20)\d{2}\b/gi, " ");
    const evidenceNumbers = new Set();
    const addEvidenceValue = (n)=>{
        if (!Number.isFinite(n)) return;
        evidenceNumbers.add(Object.is(n, -0) ? 0 : n);
    };
    const collectNumbers = (text)=>{
        const ascii = toAsciiDigitsOnly(text).replace(/\u2212|\u2013/g, "-");
        // Mask matched accounting negatives before running stdRe so `(15,000,000)` NEVER leaks `+15000000`
        let remaining = ascii;
        // Capture parenthesized accounting negatives e.g. (25,000), ($25,000), (4.5 میلیون)
        const parenRe = /\(\s*(?:[\$€£])?\s*(\d[\d,٬]*(?:[.٫]\d+)?)\s*(میلیارد|میلیون|هزار|billion|million|thousand)?(?:\s*(?:ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT))?\s*\)/gi;
        remaining = remaining.replace(parenRe, (fullMatch, numPart, scalePart)=>{
            const base = Number(numPart.replace(/[,٬]/g, "").replace(/٫/g, "."));
            if (Number.isFinite(base)) {
                addEvidenceValue(-base);
                const mult = scaleWordToMultiplier(scalePart ?? "");
                if (mult > 1) addEvidenceValue(-base * mult);
            }
            return " ".repeat(fullMatch.length);
        });
        // Capture trailing minus e.g. 15,000- or 4.5 میلیون-
        const trailRe = /(\d[\d,٬]*(?:[.٫]\d+)?)(?:\s*(میلیارد|میلیون|هزار|billion|million|thousand))?\s*-(?=\s|$|ریال|تومان|دلار|یورو|[.,،;])/gi;
        remaining = remaining.replace(trailRe, (fullMatch, numPart, scalePart)=>{
            const base = Number(numPart.replace(/[,٬]/g, "").replace(/٫/g, "."));
            if (Number.isFinite(base)) {
                addEvidenceValue(-base);
                const mult = scaleWordToMultiplier(scalePart ?? "");
                if (mult > 1) addEvidenceValue(-base * mult);
            }
            return " ".repeat(fullMatch.length);
        });
        // Capture standard signed numbers + optional Persian/English scale words on remaining unmasked spans
        const stdRe = /(-?\d[\d,٬]*(?:[.٫]\d+)?)(\s*(?:میلیارد|میلیون|هزار|\bbillions?\b|\bmillions?\b|\bthousands?\b))?/gi;
        let sm;
        while((sm = stdRe.exec(remaining)) !== null){
            const base = Number(sm[1].replace(/[,٬]/g, "").replace(/٫/g, "."));
            if (!Number.isFinite(base)) continue;
            addEvidenceValue(base);
            const mult = scaleWordToMultiplier((sm[2] ?? "").trim());
            if (mult > 1) addEvidenceValue(base * mult);
        }
    };
    for (const c of citations){
        collectNumbers(c.documentTitle);
        collectNumbers(c.section);
        collectNumbers(c.excerpt);
        if (c.contextBefore) collectNumbers(c.contextBefore);
        if (c.contextAfter) collectNumbers(c.contextAfter);
    }
    for (const m of mathComputations){
        addEvidenceValue(m.resultValue);
        addEvidenceValue(Math.round(m.resultValue * 100) / 100);
        addEvidenceValue(Math.round(m.resultValue));
        addEvidenceValue(m.matchedCount);
        addEvidenceValue(m.totalScanned);
        collectNumbers(m.formattedValue);
        collectNumbers(m.formulaSummary);
        for (const b of m.breakdown){
            addEvidenceValue(b.value);
            if (b.rawText) collectNumbers(b.rawText);
        }
    }
    const answerNumRegex = /(-?\d[\d,٬]*(?:[.٫]\d+)?)(\s*(?:میلیارد|میلیون|هزار|\bbillions?\b|\bmillions?\b|\bthousands?\b))?/gi;
    let match;
    let totalNumbersChecked = 0;
    let groundedCount = 0;
    const ungroundedIssues = [];
    const seenUngrounded = new Set();
    const hasRialTomanConversion = mathComputations.some((m)=>m.currencyWarning && /ریال.*تومان|تومان.*ریال/.test(m.currencyWarning));
    while((match = answerNumRegex.exec(cleanedForScan)) !== null){
        const token = match[1];
        const scaleWord = (match[2] ?? "").trim();
        const rawNum = Number(token.replace(/[,٬]/g, "").replace(/٫/g, "."));
        if (!Number.isFinite(rawNum)) continue;
        const beforeSlice = cleanedForScan.slice(Math.max(0, match.index - 36), match.index);
        const afterSlice = cleanedForScan.slice(match.index + match[0].length, Math.min(cleanedForScan.length, match.index + match[0].length + 28));
        // Detect accounting negative formats inside the answer itself: `(15,000,000)` or `15,000-`
        const isParenNegative = rawNum > 0 && /\(\s*(?:[\$€£])?\s*$/.test(beforeSlice) && /^(?:\s*(?:ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT))?\s*\)/i.test(afterSlice);
        const isTrailingMinus = rawNum > 0 && /^\s*-(?=\s|$|ریال|تومان|دلار|یورو|[.,،;])/.test(afterSlice);
        const signedRawNum = isParenNegative || isTrailingMinus ? -rawNum : rawNum;
        // Only skip bare single-digit prose counters (e.g. "در 2 بخش زیر") when NOT attached to clinical/financial/legal units
        const isSingleDigitInt = !scaleWord && !token.includes(".") && !token.includes("٫") && Math.abs(signedRawNum) <= 9;
        const hasSignificantUnit = SIGNIFICANT_SINGLE_DIGIT_AFTER_RE.test(afterSlice) || SIGNIFICANT_SINGLE_DIGIT_BEFORE_RE.test(beforeSlice);
        if (isSingleDigitInt && !hasSignificantUnit) {
            continue;
        }
        totalNumbersChecked += 1;
        const mult = scaleWordToMultiplier(scaleWord);
        const scaledNum = mult > 1 ? signedRawNum * mult : signedRawNum;
        // Clause-level semantic negative check: "زیان خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال" can match `-15000000`,
        // while "سود خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال" is STRICTLY rejected as a sign flip!
        const clauseBefore = beforeSlice.split(/[.،,;:\n()]/).pop() ?? beforeSlice;
        const hasSemanticNegation = signedRawNum > 0 && NEGATIVE_SEMANTIC_CLAUSE_RE.test(clauseBefore);
        const candidatesToMatch = scaleWord ? [
            signedRawNum,
            scaledNum
        ] : [
            signedRawNum
        ];
        if (hasSemanticNegation) {
            candidatesToMatch.push(-signedRawNum);
            if (mult > 1) candidatesToMatch.push(-scaledNum);
        }
        const tokenInRialTomanContext = hasRialTomanConversion && (RIAL_TOMAN_CONTEXT_RE.test(afterSlice) || RIAL_TOMAN_CONTEXT_RE.test(beforeSlice));
        let isGrounded = false;
        for (const candidateVal of candidatesToMatch){
            for (const ev of evidenceNumbers){
                // Strict sign check: never match +X against -X (catches flipped profit/loss or +20% vs -20%)
                if (ev < 0 && candidateVal > 0 || ev > 0 && candidateVal < 0) {
                    continue;
                }
                const tol = Math.max(0.01, Math.abs(ev) * 0.001);
                if (Math.abs(ev - candidateVal) <= tol) {
                    isGrounded = true;
                    break;
                }
                // Restrict 10x Rial <-> Toman equivalence strictly to tokens explicitly in Rial/Toman currency context
                if (tokenInRialTomanContext && (Math.abs(ev * 10 - candidateVal) <= tol * 10 || Math.abs(ev / 10 - candidateVal) <= tol)) {
                    isGrounded = true;
                    break;
                }
            }
            if (isGrounded) break;
        }
        if (isGrounded) {
            groundedCount += 1;
        } else if (!seenUngrounded.has(token)) {
            seenUngrounded.add(token);
            const start = Math.max(0, match.index - 28);
            const end = Math.min(cleanedForScan.length, match.index + match[0].length + 28);
            ungroundedIssues.push({
                numberText: scaleWord ? `${token} ${scaleWord}` : token,
                contextSnippet: cleanedForScan.slice(start, end).trim(),
                reason: "این عدد (یا علامت مثبت/منفی آن) در منابع بازیابی‌شده یا خروجی ماشین‌حساب دقیق یافت نشد."
            });
        }
    }
    return {
        passed: ungroundedIssues.length === 0,
        totalNumbersChecked,
        groundedCount,
        ungroundedIssues: ungroundedIssues.slice(0, 8)
    };
}
function scaleWordToMultiplier(scaleWord) {
    const lower = scaleWord.trim().toLowerCase();
    if (lower === "میلیارد" || lower === "billion" || lower === "billions") return 1_000_000_000;
    if (lower === "میلیون" || lower === "million" || lower === "millions") return 1_000_000;
    if (lower === "هزار" || lower === "thousand" || lower === "thousands") return 1_000;
    return 1;
}
}),
"[project]/lib/persian-rag/index-state.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createBuildingIndex",
    ()=>createBuildingIndex,
    "getActiveEmbeddingIndex",
    ()=>getActiveEmbeddingIndex,
    "getVectorTableSpec",
    ()=>getVectorTableSpec,
    "promoteIndexAtomically",
    ()=>promoteIndexAtomically
]);
function getVectorTableSpec(index) {
    const safeSuffix = index.id.replace(/[^a-zA-Z0-9_]/g, "_").replace(/^_+|_+$/g, "").slice(0, 48) || "default";
    const tableName = `chunk_vectors_${safeSuffix}`;
    const rawDims = Number.isFinite(index.dimensions) ? index.dimensions : 1024;
    const dims = Math.max(32, Math.min(8192, Math.floor(rawDims)));
    const ddl = `CREATE VIRTUAL TABLE IF NOT EXISTS ${tableName} USING vec0(chunk_id TEXT PRIMARY KEY, embedding float[${dims}]);`;
    return {
        tableName,
        ddl
    };
}
function createBuildingIndex(config, draft) {
    const id = draft.id?.trim() || `idx-${draft.modelId.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18)}-${draft.dimensions}-${Date.now().toString(36).slice(-4)}`;
    const newIndex = {
        ...draft,
        id,
        state: "building",
        chunkCount: 0,
        createdAt: new Date().toLocaleTimeString("fa-IR", {
            hour: "2-digit",
            minute: "2-digit"
        })
    };
    return {
        newIndex,
        config: {
            ...config,
            embeddingIndexes: [
                newIndex,
                ...config.embeddingIndexes
            ]
        }
    };
}
function promoteIndexAtomically(config, targetIndexId, chunkCount) {
    const exists = config.embeddingIndexes.some((idx)=>idx.id === targetIndexId);
    if (!exists) return config;
    return {
        ...config,
        activeIndexId: targetIndexId,
        embeddingIndexes: config.embeddingIndexes.map((idx)=>{
            if (idx.id === targetIndexId) {
                return {
                    ...idx,
                    state: "active",
                    chunkCount: chunkCount ?? idx.chunkCount
                };
            }
            if (idx.state === "active") {
                return {
                    ...idx,
                    state: "retired"
                };
            }
            return idx;
        })
    };
}
function getActiveEmbeddingIndex(config) {
    return config.embeddingIndexes.find((idx)=>idx.id === config.activeIndexId) ?? config.embeddingIndexes.find((idx)=>idx.state === "active") ?? config.embeddingIndexes[0];
}
}),
"[project]/lib/persian-rag/index-lifecycle.ts [app-route] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "reembedDocumentsForIndex",
    ()=>reembedDocumentsForIndex
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-route] (ecmascript)");
;
;
async function reembedDocumentsForIndex(documents, targetIndex, airGapped) {
    const flatRefs = [];
    documents.forEach((doc, docIdx)=>{
        doc.chunks.forEach((chunk, chunkIdx)=>{
            flatRefs.push({
                docIdx,
                chunkIdx,
                inputText: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildChunkEmbeddingInput"])(chunk, doc.title, undefined, doc.folderPath)
            });
        });
    });
    if (flatRefs.length === 0) {
        return {
            ok: true,
            documents,
            embeddedChunkCount: 0,
            actualDimensions: targetIndex.dimensions
        };
    }
    const embedRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])(flatRefs.map((ref)=>ref.inputText), targetIndex, {
        mode: "document",
        airGapped,
        batchSize: 32
    });
    if (!embedRes.ok || embedRes.vectors.length !== flatRefs.length) {
        return {
            ok: false,
            documents,
            embeddedChunkCount: 0,
            actualDimensions: 0,
            error: embedRes.error ?? "بازبرداری‌سازی قطعات ناموفق بود."
        };
    }
    const clonedDocs = documents.map((doc)=>({
            ...doc,
            embeddingIndexId: doc.chunks.length > 0 ? targetIndex.id : doc.embeddingIndexId,
            chunks: doc.chunks.map((c)=>({
                    ...c
                }))
        }));
    flatRefs.forEach((ref, i)=>{
        clonedDocs[ref.docIdx].chunks[ref.chunkIdx] = {
            ...clonedDocs[ref.docIdx].chunks[ref.chunkIdx],
            embedding: embedRes.vectors[i],
            embeddingIndexId: targetIndex.id
        };
    });
    return {
        ok: true,
        documents: clonedDocs,
        embeddedChunkCount: flatRefs.length,
        actualDimensions: embedRes.actualDimensions
    };
}
}),
"[project]/lib/persian-rag/query-planner.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildFallbackQueryPlan",
    ()=>buildFallbackQueryPlan,
    "clearQueryPlanCache",
    ()=>clearQueryPlanCache,
    "expandDigitQueryVariants",
    ()=>expandDigitQueryVariants,
    "expandPersianQueryVariants",
    ()=>expandPersianQueryVariants,
    "inferIntentWithoutNormalization",
    ()=>inferIntentWithoutNormalization,
    "planPersianQuery",
    ()=>planPersianQuery
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
;
;
const INTENT_SEMANTIC_WEIGHTS = {
    exact_lookup: 0.45,
    analytical: 0.72,
    analytical_computation: 0.52,
    temporal_trend: 0.62,
    multi_hop: 0.68,
    bilingual: 0.7,
    general: 0.65
};
const QUERY_PLAN_CACHE = new Map();
const MAX_CACHE_ENTRIES = 64;
function clearQueryPlanCache() {
    QUERY_PLAN_CACHE.clear();
}
function getCacheKey(query, history, profile, endpoint, airGapped) {
    const lastTurn = history?.slice(-2).map((t)=>`${t.role}:${t.content.slice(0, 80)}`).join("|") ?? "";
    return `${profile}::${airGapped ? "offline" : "online"}::${endpoint.providerKind}::${endpoint.baseUrl.trim()}::${endpoint.modelId.trim()}::${query.trim()}::${lastTurn}`;
}
function readCache(key) {
    const existing = QUERY_PLAN_CACHE.get(key);
    if (!existing) return undefined;
    QUERY_PLAN_CACHE.delete(key);
    QUERY_PLAN_CACHE.set(key, existing);
    return existing;
}
function writeCache(key, value) {
    if (QUERY_PLAN_CACHE.has(key)) {
        QUERY_PLAN_CACHE.delete(key);
    } else if (QUERY_PLAN_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldest = QUERY_PLAN_CACHE.keys().next().value;
        if (oldest) QUERY_PLAN_CACHE.delete(oldest);
    }
    QUERY_PLAN_CACHE.set(key, value);
}
function expandDigitQueryVariants(terms) {
    const out = new Set();
    for (const term of terms){
        const trimmed = term.trim();
        if (!trimmed) continue;
        out.add(trimmed);
        if (/[0-9]/.test(trimmed)) {
            const fa = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toPersianDigitsOnly"])(trimmed);
            if (fa !== trimmed) out.add(fa);
        }
        if (/[۰-۹٠-٩]/.test(trimmed)) {
            const en = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(trimmed);
            if (en !== trimmed) out.add(en);
        }
    }
    return Array.from(out);
}
function expandPersianQueryVariants(terms) {
    const baseTerms = expandDigitQueryVariants(terms);
    const out = new Set(baseTerms);
    for (const term of baseTerms){
        // Persian <-> Arabic Kaf/Yeh/Teh-Marbuta query equivalents
        if (/[كيىة]/.test(term)) {
            const faForm = term.replace(/ك/g, "ک").replace(/[يى]/g, "ی").replace(/ة/g, "ه");
            if (faForm !== term) out.add(faForm);
        }
        if (/[کی]/.test(term)) {
            const arForm = term.replace(/ک/g, "ك").replace(/ی/g, "ي");
            if (arForm !== term) out.add(arForm);
        }
        // ZWNJ query-side equivalents (never mutating corpus text)
        if (term.includes("\u200c")) {
            out.add(term.replace(/\u200c/g, ""));
            out.add(term.replace(/\u200c/g, " "));
        } else if (/^(?:می|نمی)[\u0600-\u06FF]{2,}$/.test(term)) {
            const prefix = term.startsWith("نمی") ? "نمی" : "می";
            const rest = term.slice(prefix.length);
            out.add(`${prefix}\u200c${rest}`);
        } else if (/^[\u0600-\u06FF]{3,}(?:ها|های|تر|ترین)$/.test(term)) {
            const suffMatch = term.match(/^([\u0600-\u06FF]{3,})(های|ها|ترین|تر)$/);
            if (suffMatch) {
                out.add(`${suffMatch[1]}\u200c${suffMatch[2]}`);
            }
        }
    }
    return Array.from(out);
}
function inferIntentWithoutNormalization(query) {
    const mathCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["detectMathIntent"])(query);
    const dateRange = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractQueryDateRange"])(query);
    const hasTemporalTrend = /(?:(?:^|[\s،؛.؟!()\-])(?:روند|سیر)(?:$|[\s،؛.؟!()\-])|تغییرات|از\s+[^\s]+\s+تا|طی\s+دوره|مقایسه\s+دوره|در\s+طول\s+زمان|رشد\s+فصلی|تغییر\s+کرده|\btrend\b|over\s+time|from\s+\d{4}\s+to\s+\d{4}|quarter\s+over\s+quarter|year\s+over\s+year|compared\s+to\s+(?:last|previous))/i.test(query) || Boolean(dateRange && /(?:(?:^|[\s،؛.؟!()\-])روند(?:$|[\s،؛.؟!()\-])|تغییر|مقایسه|افت|رشد|\btrend\b|\bgrowth\b|\bchange\b|\bcompare\b)/i.test(query));
    const hasMultiHop = /(?:هم‌خوانی|تطبیق|تعارض|تناقض|مقایسه\s+بین|تلفیق|بر\s*اساس\s+قرارداد.*(?:فاکتور|مالی|پرداخت)|الحاقیه|اصلاحیه|جایگزین|آخرین\s+نسخه|\bamendment\b|\baddendum\b|\bsupersed|\breconcil|\bdiscrepancy\b|conflict\s+between|according\s+to\s+.{0,40}(?:contract|agreement)|latest\s+version)/i.test(query);
    if (mathCheck.needsMath) return "analytical_computation";
    if (hasMultiHop) return "multi_hop";
    if (hasTemporalTrend) return "temporal_trend";
    const hasLatinCode = /\b[A-Za-z][A-Za-z0-9-]{1,}\b/.test(query);
    const hasPersian = /[\u0600-\u06FF]/.test(query);
    const hasStandaloneNumber = /(?:^|[\s:(\-–—])[\d۰-۹٠-٩]+(?:[./,][\d۰-۹٠-٩]+)?(?=$|[\s%٪)\-–—،.؟!]|(?:mg|ml|dl|g)\b)/i.test(query);
    const hasExactMarker = /(?:(?:^|[\s،؛.؟!()\-])(?:ماده|بند|تبصره|شماره|کد|دوز|میلی‌گرم|سقف|جدول)(?:$|[\s،؛.؟!()\-:۰-۹0-9])|\b(?:article|clause|section|dose|dosage|mg|ml|dl|mcg)\b|%|٪|درصد)/i.test(query) || hasStandaloneNumber;
    if (hasExactMarker) return "exact_lookup";
    if (hasLatinCode && hasPersian) return "bilingual";
    if (/(?:مقایسه|تحلیل|تفاوت|هم‌خوانی|ارزیابی|چرا|چگونه|توضیح|\bcompare\b|\banalyze\b|\bdifference\b|\bevaluate\b|\bexplain\b|\bwhy\b)/i.test(query)) {
        return "analytical";
    }
    return "general";
}
function extractRawPhrases(text) {
    const tokens = text.match(/[\p{L}\p{M}\p{N}]+(?:[-/.][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
    const unique = [];
    for (const tok of tokens){
        if (tok.length < 2 && !/^[0-9۰-۹٠-٩]$/.test(tok)) continue;
        if (!unique.includes(tok)) unique.push(tok);
        if (unique.length >= 14) break;
    }
    return unique;
}
/** Splits compound comparative, legal+financial, or multi-hop queries into 2-3 clean sub-queries when offline. */ function buildHeuristicSubQueries(query, intent) {
    if (intent !== "multi_hop" && intent !== "analytical" && intent !== "temporal_trend" && intent !== "analytical_computation") {
        return undefined;
    }
    const segments = query.split(/(?:\s+(?:و\s+همچنان|و\s+نیز|در\s+مقایسه\s+با|نسبت\s+به|هم‌خوانی\s+با|تطبیق\s+با|بر\s*اساس|طبق|با\s+توجه\s+به|and\s+also|compared\s+to|versus|vs\.?|according\s+to|based\s+on|under)\s+|[،؟?])/i).map((s)=>s.trim()).filter((s)=>s.length >= 10);
    if (segments.length >= 2) {
        return Array.from(new Set(segments)).slice(0, 3);
    }
    return undefined;
}
function buildFallbackQueryPlan(query, history, defaultSemanticWeight = 0.65, startedAt = Date.now()) {
    const trimmed = query.trim();
    const isShortFollowUp = trimmed.length < 65 && /(?:این|آن|اون|همون|مورد|بند|دارو|آزمایش|عدد|مقدار|دوزش|شرایطش|سقفش|نتیجه‌اش|براش|برام|درباره‌اش|چند بود|چقدر بود|چی شد|تکرارش)/.test(trimmed);
    let semanticQuery = trimmed;
    let lexicalVariants = extractRawPhrases(trimmed);
    if (isShortFollowUp && history && history.length > 0) {
        const recentTurns = [
            ...history.slice(-2)
        ].reverse();
        const candidateTokens = recentTurns.flatMap((t)=>extractRawPhrases(t.content.slice(0, 180)));
        const rankedTokens = Array.from(new Set(candidateTokens)).sort((a, b)=>{
            const aLatin = /[A-Za-z]/.test(a) ? 1 : 0;
            const bLatin = /[A-Za-z]/.test(b) ? 1 : 0;
            if (aLatin !== bLatin) return bLatin - aLatin;
            return b.length - a.length;
        });
        const carryTokens = rankedTokens.slice(0, 6);
        if (carryTokens.length > 0) {
            semanticQuery = `${trimmed} (${carryTokens.join(" ")})`;
            for (const tok of carryTokens){
                if (!lexicalVariants.includes(tok)) lexicalVariants.push(tok);
            }
        }
    }
    lexicalVariants = expandPersianQueryVariants(lexicalVariants).slice(0, 24);
    const queryIntent = inferIntentWithoutNormalization(semanticQuery);
    const mathCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["detectMathIntent"])(semanticQuery);
    const isComparativeFollowUp = isShortFollowUp && Boolean(history && history.length > 0) && (mathCheck.operation === "pct_change" || /(?:مقایسه|نسبت\s*به|تغییر|رشد|کاهش|افزایش|compared|vs\.?|versus|change)/i.test(trimmed));
    const dateRangeSource = isComparativeFollowUp ? `${history.slice(-2).map((t)=>t.content).join(" ")} ${semanticQuery}` : semanticQuery;
    const dateRange = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractQueryDateRange"])(dateRangeSource);
    const subQueries = buildHeuristicSubQueries(semanticQuery, queryIntent);
    const dynamicSemanticWeight = INTENT_SEMANTIC_WEIGHTS[queryIntent] ?? defaultSemanticWeight;
    return {
        semanticQuery,
        lexicalVariants,
        queryIntent,
        dynamicSemanticWeight,
        usedLlm: false,
        latencyMs: Date.now() - startedAt,
        subQueries,
        dateRange,
        needsMathTool: mathCheck.needsMath,
        mathOperation: mathCheck.operation
    };
}
async function planPersianQuery(params) {
    const startedAt = Date.now();
    const query = params.query.trim();
    if (!query) {
        return {
            semanticQuery: "",
            lexicalVariants: [],
            queryIntent: "general",
            dynamicSemanticWeight: params.defaultSemanticWeight ?? 0.65,
            usedLlm: false,
            latencyMs: 0
        };
    }
    if (params.profile === "fast" || !params.utilityLlm.enabled || params.utilityLlm.providerKind === "disabled") {
        return buildFallbackQueryPlan(query, params.history, params.defaultSemanticWeight, startedAt);
    }
    const cacheKey = getCacheKey(query, params.history, params.profile, params.utilityLlm, params.airGapped);
    const cached = readCache(cacheKey);
    if (cached) {
        return {
            ...cached,
            latencyMs: Date.now() - startedAt,
            cacheHit: true
        };
    }
    const systemPrompt = [
        "شما برنامه‌ریز جست‌وجو (Query Planner) برای یک سامانه RAG پیشرفته فارسی (حسابداری، حقوقی، پزشکی و مدیریتی) هستید.",
        "بدون نرمال‌سازی قاعده‌ای متن، شکاف بین محاوره/رسمی، نیم‌فاصله، ک/ي و اصطلاحات دوزبانه را با هوش زبانی پر کنید.",
        "خروجی باید دقیقاً یک شیء JSON معتبر با این کلیدها باشد:",
        "{",
        '  "semantic_query": "پرسش بازنویسی‌شده شفاف با رفع ارجاع ضمایر از تاریخچه گفت‌وگو",',
        '  "lexical_variants": ["۴ تا ۱۰ عبارت یا کلیدواژه دقیق شامل شکل رسمی، محاوره‌ای، با/بدون نیم‌فاصله، ارقام فارسی/لاتین و معادل انگلیسی"],',
        '  "sub_queries": ["در صورت پیچیده یا چندسندی بودن پرسش، ۲ تا ۳ زیرپرسش متمایز؛ در غیر این صورت آرایه خالی"],',
        '  "query_intent": "exact_lookup | analytical | analytical_computation | temporal_trend | multi_hop | bilingual | general"',
        "}",
        "قوانین:",
        "- اگر پرسش نیازمند جمع، میانگین، شمارش، تراز، درصد تغییر یا بیشترین/کمترین روی داده‌هاست، query_intent را analytical_computation بگذارید.",
        "- اگر پرسش نیازمند تلفیق چند سند (مثلاً قرارداد + فاکتور یا الحاقیه + نسخه اصلی) است، query_intent را multi_hop بگذارید و sub_queries را پر کنید.",
        "- اگر پرسش درباره روند زمانی یا تغییر در بازه تاریخ شمسی است، query_intent را temporal_trend بگذارید.",
        "- هیچ عدد، مبلغ، دوز دارو یا شماره ماده‌ای را تغییر ندهید. فقط JSON برگردانید."
    ].join("\n");
    const historySnippet = (params.history ?? []).slice(-4).map((turn)=>`${turn.role === "user" ? "کاربر" : "دستیار"}: ${turn.content.slice(0, 260)}`).join("\n");
    const userPrompt = [
        historySnippet ? `تاریخچه کوتاه گفت‌وگو:\n${historySnippet}\n` : "",
        `پرسش فعلی کاربر:\n${query}`
    ].filter(Boolean).join("\n");
    const llmRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["callConfiguredLlm"])({
        endpoint: params.utilityLlm,
        systemPrompt,
        userPrompt,
        airGapped: params.airGapped,
        expectJson: true,
        maxOutputTokens: 380,
        timeoutMs: params.profile === "max_precision" ? 10_000 : 6_000
    });
    if (!llmRes?.text) {
        return buildFallbackQueryPlan(query, params.history, params.defaultSemanticWeight, startedAt);
    }
    const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseLooseJsonObject"])(llmRes.text);
    if (!parsed) {
        return buildFallbackQueryPlan(query, params.history, params.defaultSemanticWeight, startedAt);
    }
    const validIntents = [
        "exact_lookup",
        "analytical",
        "analytical_computation",
        "temporal_trend",
        "multi_hop",
        "bilingual",
        "general"
    ];
    const queryIntent = validIntents.includes(parsed.query_intent) ? parsed.query_intent : inferIntentWithoutNormalization(query);
    const rawVariants = Array.isArray(parsed.lexical_variants) ? parsed.lexical_variants.filter((v)=>typeof v === "string" && v.trim().length >= 2).map((v)=>v.trim().slice(0, 80)) : [];
    const combinedVariants = expandPersianQueryVariants([
        ...rawVariants,
        ...extractRawPhrases(query)
    ]).slice(0, 24);
    const semanticQuery = typeof parsed.semantic_query === "string" && parsed.semantic_query.trim().length > 0 ? parsed.semantic_query.trim().slice(0, 420) : query;
    const parsedSubQueries = Array.isArray(parsed.sub_queries) ? parsed.sub_queries.filter((s)=>typeof s === "string" && s.trim().length >= 6).map((s)=>s.trim().slice(0, 220)).slice(0, 3) : [];
    const subQueries = parsedSubQueries.length >= 2 ? parsedSubQueries : buildHeuristicSubQueries(semanticQuery, queryIntent);
    const mathCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["detectMathIntent"])(semanticQuery);
    const dateRange = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractQueryDateRange"])(semanticQuery);
    const result = {
        semanticQuery,
        lexicalVariants: combinedVariants,
        queryIntent,
        dynamicSemanticWeight: INTENT_SEMANTIC_WEIGHTS[queryIntent] ?? params.defaultSemanticWeight ?? 0.65,
        usedLlm: true,
        latencyMs: Date.now() - startedAt,
        subQueries,
        dateRange,
        needsMathTool: mathCheck.needsMath || queryIntent === "analytical_computation",
        mathOperation: mathCheck.operation
    };
    writeCache(cacheKey, result);
    return result;
}
}),
"[project]/lib/persian-rag/hybrid-retriever.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildSupersedingDocumentMap",
    ()=>buildSupersedingDocumentMap,
    "rerankCandidates",
    ()=>rerankCandidates,
    "rescaleCosineWithFloor",
    ()=>rescaleCosineWithFloor,
    "retrieveHybridPersian",
    ()=>retrieveHybridPersian,
    "tokenizeUnicodeRaw",
    ()=>tokenizeUnicodeRaw
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$lifecycle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-lifecycle.ts [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/query-planner.ts [app-route] (ecmascript)");
;
;
;
;
;
;
function tokenizeUnicodeRaw(text) {
    const matches = text.match(/[\p{L}\p{M}\p{N}]+(?:[./][\p{N}]+)*/gu) ?? [];
    return matches.map((tok)=>tok.replace(/[A-Z]+/g, (m)=>m.toLowerCase()));
}
function rescaleCosineWithFloor(cosine, cosineFloor) {
    const safeFloor = Math.max(0.05, Math.min(0.92, cosineFloor));
    if (cosine <= safeFloor) return 0;
    return Math.max(0, Math.min(1, (cosine - safeFloor) / (1 - safeFloor)));
}
const PERSIAN_QUERY_STOPWORDS = new Set([
    "در",
    "به",
    "از",
    "با",
    "که",
    "را",
    "این",
    "آن",
    "های",
    "است",
    "هست",
    "بود",
    "برای",
    "یا",
    "اما",
    "اگر",
    "چند",
    "چیست",
    "کدام",
    "چگونه",
    "چرا",
    "شده",
    "شود",
    "می",
    "هایش",
    "ها",
    "تا",
    "بر",
    "روی",
    "درباره",
    "مورد",
    "the",
    "and",
    "for",
    "what",
    "how",
    "is",
    "are",
    "was",
    "were",
    "of",
    "in",
    "to",
    "on",
    "by",
    "with",
    "from",
    "at",
    "as",
    "or",
    "be",
    "per",
    "all",
    "do",
    "does",
    "did",
    "has",
    "have",
    "this",
    "that",
    "which",
    "who",
    "an",
    "a",
    "it",
    "its",
    "into",
    "about"
]);
function isInformativeLexicalToken(token) {
    if (PERSIAN_QUERY_STOPWORDS.has(token)) return false;
    return token.length >= 2 || /^[0-9۰-۹٠-٩]$/.test(token);
}
function buildTermFrequencyMap(tokens) {
    const tf = new Map();
    for(let i = 0; i < tokens.length; i += 1){
        const tok = tokens[i];
        tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }
    return tf;
}
function scoreLexicalCandidates(docs, query, queryPlan) {
    const originalTokens = Array.from(new Set(tokenizeUnicodeRaw(query).filter(isInformativeLexicalToken)));
    // Query-side-only orthographic/ZWNJ/digit equivalence groups for original query tokens
    // (never mutates stored document text, and prevents coverage dilution when corpus uses Arabic ك/ي or ZWNJ)
    const originalTokenGroups = originalTokens.map((tok)=>Array.from(new Set([
            tok,
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["expandPersianQueryVariants"])([
                tok
            ]).flatMap((v)=>tokenizeUnicodeRaw(v)).filter(isInformativeLexicalToken)
        ])));
    const variantPhrases = queryPlan.lexicalVariants.map((v)=>v.trim()).filter((v)=>v.length >= 2 || /^[0-9۰-۹٠-٩]$/.test(v));
    const rawVariantTokens = Array.from(new Set(variantPhrases.flatMap((phrase)=>tokenizeUnicodeRaw(phrase).filter(isInformativeLexicalToken))));
    const variantTokenGroups = rawVariantTokens.map((tok)=>Array.from(new Set([
            tok,
            ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["expandPersianQueryVariants"])([
                tok
            ]).flatMap((v)=>tokenizeUnicodeRaw(v)).filter(isInformativeLexicalToken)
        ])));
    const allTerms = Array.from(new Set([
        ...originalTokenGroups.flat(),
        ...variantTokenGroups.flat()
    ]));
    const flatChunks = [];
    for (const doc of docs){
        const titleTf = buildTermFrequencyMap(tokenizeUnicodeRaw(doc.title));
        const folderPathTf = buildTermFrequencyMap(doc.folderPath ? tokenizeUnicodeRaw(doc.folderPath) : []);
        for (const chunk of doc.chunks){
            const textTokens = tokenizeUnicodeRaw(chunk.text);
            const headingTokens = tokenizeUnicodeRaw(`${chunk.headingPath ?? ""} ${chunk.section}`);
            const contextTokens = tokenizeUnicodeRaw(chunk.llmContext ?? "");
            const combinedRaw = `${doc.folderPath ?? ""}\n${doc.title}\n${chunk.headingPath ?? ""}\n${chunk.section}\n${chunk.llmContext ?? ""}\n${chunk.text}`.replace(/[A-Z]+/g, (m)=>m.toLowerCase());
            flatChunks.push({
                key: `${doc.id}::${chunk.id}`,
                rawLowerAscii: combinedRaw,
                textTf: buildTermFrequencyMap(textTokens),
                headingTf: buildTermFrequencyMap(headingTokens),
                contextTf: buildTermFrequencyMap(contextTokens),
                titleTf,
                folderPathTf,
                totalLen: Math.max(1, textTokens.length + contextTokens.length)
            });
        }
    }
    const N = Math.max(1, flatChunks.length);
    const avgLen = flatChunks.reduce((acc, c)=>acc + c.totalLen, 0) / N || 1;
    const df = new Map();
    for (const term of allTerms){
        let count = 0;
        for (const item of flatChunks){
            if (item.textTf.has(term) || item.headingTf.has(term) || item.contextTf.has(term) || item.titleTf.has(term) || item.folderPathTf.has(term)) {
                count += 1;
            }
        }
        df.set(term, count);
    }
    const rawScores = new Map();
    let maxBm25 = 0;
    const k1 = 1.5;
    const b = 0.75;
    for (const item of flatChunks){
        let bm25 = 0;
        let matchedContentTerms = 0;
        const matchedTerms = new Set();
        for (const term of allTerms){
            const tfText = item.textTf.get(term) ?? 0;
            const tfHeading = item.headingTf.get(term) ?? 0;
            const tfContext = item.contextTf.get(term) ?? 0;
            const tfTitle = item.titleTf.get(term) ?? 0;
            const tfFolder = item.folderPathTf.get(term) ?? 0;
            const weightedTf = tfText * 1.0 + tfHeading * 1.45 + tfContext * 1.3 + tfTitle * 0.7 + tfFolder * 0.95;
            if (weightedTf > 0) {
                matchedContentTerms += 1;
                matchedTerms.add(term);
                const docFreq = df.get(term) ?? 0;
                const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
                bm25 += idf * (weightedTf * (k1 + 1) / (weightedTf + k1 * (1 - b + b * (item.totalLen / avgLen))));
            }
        }
        let matchedOriginal = 0;
        for (const group of originalTokenGroups){
            if (group.some((t)=>matchedTerms.has(t))) {
                matchedOriginal += 1;
            }
        }
        let matchedVariant = 0;
        for (const group of variantTokenGroups){
            if (group.some((t)=>matchedTerms.has(t))) {
                matchedVariant += 1;
            }
        }
        let phraseHits = 0;
        for (const phrase of variantPhrases){
            if (phrase.includes(" ") || phrase.includes("\u200c") || phrase.includes("-")) {
                const phraseAsciiLower = phrase.replace(/[A-Z]+/g, (m)=>m.toLowerCase());
                if (item.rawLowerAscii.includes(phraseAsciiLower)) {
                    phraseHits += 1;
                    bm25 += 2.2;
                }
            }
        }
        const origCov = originalTokenGroups.length > 0 ? matchedOriginal / originalTokenGroups.length : 0;
        const varCov = variantTokenGroups.length > 0 ? matchedVariant / variantTokenGroups.length : 0;
        const phraseBoost = Math.min(0.25, phraseHits * 0.12);
        const coverage = Math.min(1, Math.max(origCov, varCov * 0.92) + phraseBoost);
        if (bm25 > maxBm25) maxBm25 = bm25;
        rawScores.set(item.key, {
            bm25,
            coverage,
            matchedContentTerms
        });
    }
    const normalized = new Map();
    for (const [key, val] of rawScores.entries()){
        const bm25Norm = maxBm25 > 0 ? val.bm25 / maxBm25 : 0;
        // Anchor BM25 normalization with absolute floor so a single incidental token hit cannot score 0.45 alone
        const absSignal = Math.min(1, val.bm25 / 3.2);
        const scaledBm25 = bm25Norm * (0.4 + 0.6 * absSignal);
        const lexicalScore = val.bm25 > 0 ? Math.min(1, 0.55 * val.coverage + 0.45 * scaledBm25) : 0;
        normalized.set(key, {
            lexicalScore: Number(lexicalScore.toFixed(4)),
            termCoverage: Number(val.coverage.toFixed(4)),
            matchedContentTerms: val.matchedContentTerms
        });
    }
    return normalized;
}
async function rerankCandidates(query, candidates, config, airGapped) {
    if (candidates.length <= 1 || config.profile === "fast" || !config.reranker.enabled || config.reranker.providerKind === "disabled") {
        return {
            candidates,
            usedReranker: false
        };
    }
    const poolSize = Math.min(candidates.length, config.profile === "max_precision" ? 20 : Math.min(15, config.reranker.candidatePool || 15));
    const pool = candidates.slice(0, poolSize);
    const tail = candidates.slice(poolSize);
    if (config.reranker.providerKind === "external_rerank") {
        const urlCheck = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrlWithDns"])(config.reranker.baseUrl, {
            allowPrivateHosts: true,
            skipDnsInOffline: airGapped
        });
        if (urlCheck.valid && urlCheck.normalized && (!airGapped || urlCheck.isInternal)) {
            const controller = new AbortController();
            const timer = setTimeout(()=>controller.abort(), 9_000);
            try {
                const headers = {
                    "Content-Type": "application/json"
                };
                const apiKey = process.env.RERANKER_API_KEY?.trim();
                if (apiKey && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canAttachServerSecretForUrl"])(urlCheck.normalized, "ALLOWED_RERANKER_HOSTS")) {
                    headers.Authorization = `Bearer ${apiKey}`;
                }
                const res = await fetch(urlCheck.normalized, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({
                        model: config.reranker.modelId,
                        query,
                        documents: pool.map((c)=>[
                                c.chunk.headingPath,
                                c.chunk.llmContext,
                                c.chunk.text
                            ].filter(Boolean).join("\n").slice(0, 1500)),
                        top_n: pool.length
                    }),
                    signal: controller.signal,
                    redirect: "error"
                });
                if (res.ok) {
                    const json = await res.json();
                    const rows = Array.isArray(json) ? json : Array.isArray(json.results) ? json.results : [];
                    if (rows.length > 0) {
                        const rawScored = new Map();
                        let needsSigmoid = false;
                        for (const row of rows){
                            if (typeof row.index === "number" && row.index >= 0 && row.index < pool.length) {
                                const rawVal = Number(row.relevance_score ?? row.score ?? 0);
                                if (Number.isFinite(rawVal)) {
                                    if (rawVal < 0 || rawVal > 1) needsSigmoid = true;
                                    rawScored.set(row.index, rawVal);
                                }
                            }
                        }
                        if (rawScored.size > 0) {
                            const normalizeScore = (v)=>needsSigmoid ? Number((1 / (1 + Math.exp(-v))).toFixed(4)) : Number(Math.max(0, Math.min(1, v)).toFixed(4));
                            const normalizedScores = new Map();
                            let minRankedScore = 1;
                            for (const [idx, val] of rawScored.entries()){
                                const norm = normalizeScore(val);
                                normalizedScores.set(idx, norm);
                                if (norm < minRankedScore) minRankedScore = norm;
                            }
                            const omittedCeiling = Math.max(0.01, minRankedScore * 0.85);
                            const reordered = pool.map((cand, idx)=>({
                                    ...cand,
                                    rerankScore: normalizedScores.has(idx) ? normalizedScores.get(idx) : Number(Math.min(omittedCeiling, Math.max(0.01, cand.fusedScore * 0.5)).toFixed(4))
                                })).sort((a, b)=>(b.rerankScore ?? 0) - (a.rerankScore ?? 0));
                            return {
                                candidates: [
                                    ...reordered,
                                    ...tail
                                ],
                                usedReranker: true,
                                label: `Reranker (${config.reranker.modelId})`
                            };
                        }
                    }
                }
            } catch  {
            // Fall through to LLM listwise
            } finally{
                clearTimeout(timer);
            }
        }
    }
    if (config.utilityLlm.enabled && config.utilityLlm.providerKind !== "disabled") {
        const keyedPool = pool.map((c, i)=>({
                slotKey: `c${i + 1}`,
                compositeKey: `${c.doc.id}::${c.chunk.id}`,
                cand: c
            }));
        const candidateLines = keyedPool.map((entry, i)=>`[${i + 1}] id="${entry.slotKey}" | سند: ${entry.cand.doc.title}${entry.cand.doc.jalaliDate ? ` (${entry.cand.doc.jalaliDate})` : ""} | بخش: ${entry.cand.chunk.headingPath ?? entry.cand.chunk.section}\n${entry.cand.chunk.text.slice(0, 320)}`);
        const systemPrompt = [
            "شما بازرتبه‌بندی‌کننده (Listwise Reranker) دقیق برای اسناد فارسی هستید.",
            "قطعات نامزد را بر اساس میزان پاسخ‌دهی مستقیم و دقیق به پرسش کاربر از بیشترین به کمترین مرتب کنید.",
            "در صورت وجود الحاقیه یا اصلاحیه جدیدتر که ماده قبلی را تغییر داده، هر دو را در صدر نگه دارید.",
            'خروجی باید صرفاً یک شیء JSON با کلید "ranked_ids" شامل آرایه‌ای از id قطعات (مانند c1، c2) به ترتیب اولویت باشد.'
        ].join("\n");
        const userPrompt = `پرسش کاربر: ${query}\n\nقطعات نامزد:\n${candidateLines.join("\n\n")}`;
        const llmRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["callConfiguredLlm"])({
            endpoint: config.utilityLlm,
            systemPrompt,
            userPrompt,
            airGapped,
            expectJson: true,
            maxOutputTokens: 200,
            timeoutMs: config.profile === "max_precision" ? 9_000 : 5_500
        });
        if (llmRes?.text) {
            const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseLooseJsonObject"])(llmRes.text);
            if (parsed && Array.isArray(parsed.ranked_ids)) {
                const orderIds = parsed.ranked_ids.filter((id)=>typeof id === "string");
                const bySlot = new Map(keyedPool.map((e)=>[
                        e.slotKey,
                        e
                    ]));
                const byChunkId = new Map();
                for (const e of keyedPool){
                    if (!byChunkId.has(e.cand.chunk.id)) {
                        byChunkId.set(e.cand.chunk.id, e);
                    }
                }
                const ordered = [];
                const seenSlots = new Set();
                let lowestRankedScore = 1;
                orderIds.forEach((id)=>{
                    const entry = bySlot.get(id) ?? byChunkId.get(id);
                    if (entry && !seenSlots.has(entry.slotKey)) {
                        const rankPos = seenSlots.size;
                        seenSlots.add(entry.slotKey);
                        const listwiseScore = Number(Math.max(0.1, 1 - rankPos / Math.max(1, pool.length)).toFixed(3));
                        if (listwiseScore < lowestRankedScore) {
                            lowestRankedScore = listwiseScore;
                        }
                        ordered.push({
                            ...entry.cand,
                            rerankScore: listwiseScore
                        });
                    }
                });
                const omittedCeiling = Math.max(0.01, lowestRankedScore * 0.85);
                for (const entry of keyedPool){
                    if (!seenSlots.has(entry.slotKey)) {
                        const boundedOmitted = Number(Math.min(omittedCeiling, Math.max(0.01, entry.cand.fusedScore * 0.5)).toFixed(4));
                        ordered.push({
                            ...entry.cand,
                            rerankScore: boundedOmitted
                        });
                    }
                }
                if (seenSlots.size > 0) {
                    return {
                        candidates: [
                            ...ordered,
                            ...tail
                        ],
                        usedReranker: true,
                        label: `LLM Listwise Rerank (${llmRes.providerLabel})`
                    };
                }
            }
        }
    }
    return {
        candidates,
        usedReranker: false
    };
}
/**
 * Applies a Document Diversity Cap (MMR-style per-document cap) for multi-document comparative,
 * analytical, and temporal queries so one long document cannot crowd out other critical sources.
 */ function selectWithDocumentDiversity(candidates, topK, enableDiversity, uniqueDocCount) {
    if (!enableDiversity || uniqueDocCount < 2 || topK <= 2) {
        return candidates.slice(0, topK);
    }
    const maxPerDoc = Math.max(2, Math.ceil(topK / 2));
    const picked = [];
    const overflow = [];
    const docCounts = new Map();
    for (const cand of candidates){
        const count = docCounts.get(cand.doc.id) ?? 0;
        if (count < maxPerDoc) {
            picked.push(cand);
            docCounts.set(cand.doc.id, count + 1);
            if (picked.length >= topK) break;
        } else {
            overflow.push(cand);
        }
    }
    // Backfill if fewer than topK unique-capped candidates exist
    for (const cand of overflow){
        if (picked.length >= topK) break;
        picked.push(cand);
    }
    return picked;
}
/**
 * Automatically pulls in referenced clauses (`crossReferences`) and superseding amendment chunks
 * so legal/financial cross-references ("طبق ماده ۷", "الحاقیه شماره ۱") are surfaced alongside the hit.
 */ function expandReferencesAndAmendments(selected, readyDocs, supersededMap) {
    const existingKeys = new Set(selected.map((c)=>`${c.doc.id}::${c.chunk.id}`));
    const extras = [];
    const maxExtras = 3;
    // 1. Pull superseding amendment chunk if a retrieved document has been amended
    for (const item of selected){
        if (extras.length >= maxExtras) break;
        const supersedingDoc = supersededMap.get(item.doc.id);
        if (!supersedingDoc) continue;
        const sectionAscii = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(item.chunk.section);
        const matchingChunkIdx = supersedingDoc.chunks.findIndex((ch)=>{
            const chAscii = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(`${ch.section} ${ch.headingPath ?? ""} ${ch.text.slice(0, 240)}`);
            return sectionAscii.length >= 4 && chAscii.includes(sectionAscii) || (item.chunk.crossReferences ?? []).some((ref)=>chAscii.includes((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(ref)));
        });
        const targetIdx = matchingChunkIdx >= 0 ? matchingChunkIdx : 0;
        const targetChunk = supersedingDoc.chunks[targetIdx];
        if (!targetChunk) continue;
        const key = `${supersedingDoc.id}::${targetChunk.id}`;
        if (!existingKeys.has(key)) {
            existingKeys.add(key);
            extras.push({
                doc: supersedingDoc,
                chunk: targetChunk,
                chunkIdx: targetIdx,
                lexicalScore: Math.max(0.45, item.lexicalScore * 0.9),
                termCoverage: item.termCoverage,
                rawCosine: item.rawCosine,
                semanticScore: item.semanticScore,
                fusedScore: Math.max(0.55, item.fusedScore * 0.95),
                expandedReference: true
            });
        }
    }
    // 2. Pull chunks matching explicit crossReferences (e.g., "ماده ۷", "تبصره ۲", "پیوست ۱")
    for (const item of selected){
        if (extras.length >= maxExtras) break;
        const refs = item.chunk.crossReferences ?? [];
        for (const ref of refs){
            if (extras.length >= maxExtras) break;
            const refAscii = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(ref);
            // Skip self-reference to the current chunk's own heading
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(item.chunk.section).includes(refAscii)) continue;
            // Search same doc first, then other ready docs
            const searchOrder = [
                item.doc,
                ...readyDocs.filter((d)=>d.id !== item.doc.id)
            ];
            let found = false;
            for (const d of searchOrder){
                for(let idx = 0; idx < d.chunks.length; idx += 1){
                    const ch = d.chunks[idx];
                    const key = `${d.id}::${ch.id}`;
                    if (existingKeys.has(key)) continue;
                    const headAscii = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(`${ch.section} ${ch.headingPath ?? ""}`);
                    const escapedRef = refAscii.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                    const boundaryMatch = new RegExp(`(?:^|[\\s:–—\\-()«»>])` + escapedRef + `(?![.\\d۰-۹٠-٩])(?=$|[\\s:–—\\-()«»،.>])`, "i");
                    if (boundaryMatch.test(headAscii)) {
                        existingKeys.add(key);
                        extras.push({
                            doc: d,
                            chunk: ch,
                            chunkIdx: idx,
                            lexicalScore: Math.max(0.35, item.lexicalScore * 0.85),
                            termCoverage: item.termCoverage * 0.85,
                            rawCosine: item.rawCosine,
                            semanticScore: item.semanticScore,
                            fusedScore: Math.max(0.42, item.fusedScore * 0.88),
                            expandedReference: true
                        });
                        found = true;
                        break;
                    }
                }
                if (found) break;
            }
        }
    }
    return [
        ...selected,
        ...extras
    ];
}
const AMENDMENT_TITLE_RE = /(?:الحاقیه|اصلاحیه|متمم|نسخه\s*اصلاحی|تجدیدنظر|amendment|addendum|revised)/i;
const TITLE_STOPWORDS = new Set([
    "الحاقیه",
    "اصلاحیه",
    "متمم",
    "شماره",
    "نسخه",
    "جدید",
    "اصلاحی",
    "دوم",
    "اول",
    "سوم",
    "قرارداد",
    "سند",
    "فایل",
    "گزارش",
    "برای",
    "در",
    "به",
    "از",
    "با",
    "amendment",
    "addendum",
    "contract",
    "agreement",
    "no",
    "to",
    "of",
    "the",
    "version",
    "v1",
    "v2",
    "v3",
    "revised",
    "updated",
    "document",
    "report",
    "file"
]);
function extractAmendmentOrder(doc) {
    const ascii = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(doc.title);
    const m = ascii.match(/(?:شماره|نسخه|amendment|addendum|v)\s*#?\s*(\d+)/i);
    if (m) return Number(m[1]);
    if (/سوم|third/i.test(ascii)) return 3;
    if (/دوم|second/i.test(ascii)) return 2;
    if (/اول|first/i.test(ascii)) return 1;
    return 0;
}
function compareNewestFirst(a, b) {
    if (a.isoDate && b.isoDate && a.isoDate !== b.isoDate) {
        return b.isoDate.localeCompare(a.isoDate);
    }
    const orderDiff = extractAmendmentOrder(b) - extractAmendmentOrder(a);
    if (orderDiff !== 0) return orderDiff;
    return 0;
}
function buildSupersedingDocumentMap(docs) {
    const direct = new Map();
    // 1. Explicit supersedesDocId links (prefer newest if multiple docs supersede the same target)
    const explicitDocs = docs.filter((d)=>Boolean(d.supersedesDocId)).sort(compareNewestFirst);
    for (const doc of explicitDocs){
        if (doc.supersedesDocId && !direct.has(doc.supersedesDocId)) {
            direct.set(doc.supersedesDocId, doc);
        }
    }
    // 2. Implicit amendment links based on shared domain tokens & chronology (newest amendment wins)
    const extractCoreTokens = (title)=>tokenizeUnicodeRaw((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(title)).filter((t)=>t.length >= 2 && !TITLE_STOPWORDS.has(t) && !/^\d+$/.test(t));
    const amendments = docs.filter((d)=>!d.supersedesDocId && AMENDMENT_TITLE_RE.test(d.title)).sort(compareNewestFirst);
    for (const amend of amendments){
        const amendTokens = extractCoreTokens(amend.title);
        if (amendTokens.length === 0) continue;
        let bestBase = null;
        let bestOverlap = 0;
        for (const candidate of docs){
            if (candidate.id === amend.id) continue;
            if (AMENDMENT_TITLE_RE.test(candidate.title)) continue;
            if (amend.isoDate && candidate.isoDate && amend.isoDate < candidate.isoDate) {
                continue;
            }
            const candTokens = extractCoreTokens(candidate.title);
            const overlap = amendTokens.filter((t)=>candTokens.includes(t)).length;
            const ratio = overlap / Math.max(1, Math.min(amendTokens.length, candTokens.length));
            if (overlap >= 1 && ratio >= 0.5 && overlap > bestOverlap) {
                bestOverlap = overlap;
                bestBase = candidate;
            }
        }
        if (bestBase && !direct.has(bestBase.id)) {
            direct.set(bestBase.id, amend);
        }
    }
    // Also link older amendments of the same family to the newest amendment
    for(let i = 0; i < amendments.length; i += 1){
        const newer = amendments[i];
        const newerTokens = extractCoreTokens(newer.title);
        if (newerTokens.length === 0) continue;
        for(let j = i + 1; j < amendments.length; j += 1){
            const older = amendments[j];
            if (direct.has(older.id)) continue;
            if (newer.isoDate && older.isoDate && newer.isoDate < older.isoDate) continue;
            const olderTokens = extractCoreTokens(older.title);
            const overlap = newerTokens.filter((t)=>olderTokens.includes(t)).length;
            const ratio = overlap / Math.max(1, Math.min(newerTokens.length, olderTokens.length));
            if (overlap >= 1 && ratio >= 0.6) {
                direct.set(older.id, newer);
            }
        }
    }
    // 3. Resolve transitive chains (A -> B -> C => A -> C) with cycle protection
    const resolved = new Map();
    for (const [oldId, nextDoc] of direct.entries()){
        const visited = new Set([
            oldId
        ]);
        let terminal = nextDoc;
        while(direct.has(terminal.id) && !visited.has(terminal.id)){
            visited.add(terminal.id);
            terminal = direct.get(terminal.id);
        }
        if (terminal.id !== oldId) {
            resolved.set(oldId, terminal);
        }
    }
    return resolved;
}
async function retrieveHybridPersian(params) {
    const { query, queryPlan, docs, config, airGapped, sharedChunkVectorCache } = params;
    const readyDocs = docs.filter((d)=>d.status === "ready" && d.chunks.length > 0);
    const activeIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getActiveEmbeddingIndex"])(config);
    const topK = params.maxHits ?? (config.profile === "max_precision" ? Math.max(6, config.topK) : config.profile === "fast" ? Math.min(4, config.topK) : config.topK || 5);
    if (readyDocs.length === 0) {
        return {
            citations: [],
            usedVectors: false,
            usedReranker: false,
            activeIndexId: activeIndex?.id ?? "none",
            candidateCount: 0,
            abstained: true,
            abstentionReason: "هیچ سند آماده و نمایه‌شده‌ای در دامنه انتخابی وجود ندارد."
        };
    }
    const supersededMap = buildSupersedingDocumentMap(readyDocs);
    const lexicalMap = scoreLexicalCandidates(readyDocs, query, queryPlan);
    const allCandidates = [];
    for (const doc of readyDocs){
        doc.chunks.forEach((chunk, chunkIdx)=>{
            const lex = lexicalMap.get(`${doc.id}::${chunk.id}`) ?? {
                lexicalScore: 0,
                termCoverage: 0,
                matchedContentTerms: 0
            };
            allCandidates.push({
                doc,
                chunk,
                chunkIdx,
                lexicalScore: lex.lexicalScore,
                termCoverage: lex.termCoverage,
                rawCosine: 0,
                semanticScore: 0,
                fusedScore: lex.lexicalScore
            });
        });
    }
    let usedVectors = false;
    if (activeIndex && activeIndex.runnerKind !== "local_lexical_fallback") {
        const queryEmbedRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])([
            queryPlan.semanticQuery || query
        ], activeIndex, {
            mode: "query",
            airGapped,
            timeoutMs: 8_000
        });
        if (queryEmbedRes.ok && queryEmbedRes.vectors.length === 1) {
            const queryVec = queryEmbedRes.vectors[0];
            const targetDim = queryVec.length;
            // Strict vector space isolation: only trust stored embeddings tagged with activeIndex.id
            const hasMatchingStoredVector = (chunk)=>Array.isArray(chunk.embedding) && chunk.embedding.length === targetDim && chunk.embeddingIndexId === activeIndex.id;
            const getCachedVector = (cand)=>{
                const cached = sharedChunkVectorCache?.get(`${cand.doc.id}::${cand.chunk.id}`);
                return cached && cached.length === targetDim ? cached : undefined;
            };
            const missingIndices = [];
            allCandidates.forEach((cand, idx)=>{
                if (!hasMatchingStoredVector(cand.chunk) && !getCachedVector(cand)) {
                    missingIndices.push(idx);
                }
            });
            const ephemeralVectors = new Map();
            if (missingIndices.length > 0 && (params.allowOnDemandEmbedding ?? true) && missingIndices.length <= 128) {
                const inputs = missingIndices.map((idx)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildChunkEmbeddingInput"])(allCandidates[idx].chunk, allCandidates[idx].doc.title, undefined, allCandidates[idx].doc.folderPath));
                const chunkEmbedRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])(inputs, activeIndex, {
                    mode: "document",
                    airGapped,
                    batchSize: 32,
                    timeoutMs: 12_000
                });
                if (chunkEmbedRes.ok && chunkEmbedRes.vectors.length === missingIndices.length) {
                    missingIndices.forEach((candIdx, pos)=>{
                        const vec = chunkEmbedRes.vectors[pos];
                        ephemeralVectors.set(candIdx, vec);
                        const c = allCandidates[candIdx];
                        sharedChunkVectorCache?.set(`${c.doc.id}::${c.chunk.id}`, vec);
                    });
                }
            }
            let scoredWithVec = 0;
            allCandidates.forEach((cand, idx)=>{
                const vec = hasMatchingStoredVector(cand.chunk) ? cand.chunk.embedding : getCachedVector(cand) ?? ephemeralVectors.get(idx);
                if (vec && vec.length === targetDim) {
                    const cos = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cosineSimilarity"])(queryVec, vec);
                    cand.rawCosine = Number(cos.toFixed(4));
                    cand.semanticScore = Number(rescaleCosineWithFloor(cos, activeIndex.cosineFloor).toFixed(4));
                    scoredWithVec += 1;
                }
            });
            // Partial-embedding bias guard: require >= 60% active-index vector coverage
            // so half-embedded or >128-chunk unembedded corpora do not bury unembedded docs
            const vectorCoverage = allCandidates.length > 0 ? scoredWithVec / allCandidates.length : 0;
            if (scoredWithVec > 0 && vectorCoverage >= 0.6) {
                usedVectors = true;
            }
        }
    }
    const w = Math.max(0.25, Math.min(0.85, queryPlan.dynamicSemanticWeight));
    const range = queryPlan.dateRange;
    for (const cand of allCandidates){
        let base = usedVectors ? w * cand.semanticScore + (1 - w) * cand.lexicalScore : cand.lexicalScore;
        // Soft temporal boost if query specifies a Jalali date range and candidate matches it
        if (base > 0.05 && range && cand.doc.isoDate) {
            const inRange = (!range.startIso || cand.doc.isoDate >= range.startIso) && (!range.endIso || cand.doc.isoDate <= range.endIso);
            if (inRange) {
                base = Math.min(1, base * 1.15);
            } else {
                base *= 0.82;
            }
        }
        cand.fusedScore = Number(base.toFixed(4));
    }
    const topLexical = [
        ...allCandidates
    ].sort((a, b)=>b.lexicalScore - a.lexicalScore).slice(0, 30);
    const topSemantic = usedVectors ? [
        ...allCandidates
    ].sort((a, b)=>b.semanticScore - a.semanticScore).slice(0, 30) : [];
    const unionMap = new Map();
    for (const c of [
        ...topLexical,
        ...topSemantic
    ]){
        unionMap.set(`${c.doc.id}::${c.chunk.id}`, c);
    }
    // Abstention Gate: strictly filter weak noise instead of returning random unrelated chunks
    const minCandidateScore = usedVectors ? 0.14 : 0.16;
    const rankedPool = Array.from(unionMap.values()).filter((c)=>c.fusedScore >= minCandidateScore || c.semanticScore >= 0.22 || c.lexicalScore >= 0.18 && c.termCoverage >= 0.2).sort((a, b)=>b.fusedScore - a.fusedScore);
    if (rankedPool.length === 0) {
        return {
            citations: [],
            usedVectors,
            usedReranker: false,
            activeIndexId: activeIndex?.id ?? "none",
            candidateCount: 0,
            abstained: true,
            abstentionReason: "در اسناد فعال این فضای کاری، شواهد معتبر و مرتبطی برای پاسخ به این پرسش یافت نشد. برای جلوگیری از حدس یا خطا، از تولید پاسخ بدون سند خودداری شد."
        };
    }
    const reranked = await rerankCandidates(query, rankedPool, config, airGapped);
    const enableDiversity = readyDocs.length >= 2 && queryPlan.queryIntent !== "exact_lookup";
    const diverseSelected = selectWithDocumentDiversity(reranked.candidates, topK, enableDiversity, readyDocs.length);
    // Reference Expansion + Superseding Amendment Injection
    const withReferences = expandReferencesAndAmendments(diverseSelected, readyDocs, supersededMap);
    const expandWindow = config.enableNeighborExpansion ? Math.max(1, Math.min(2, config.neighborWindowSize || 1)) : 0;
    const citations = withReferences.map((item, idx)=>{
        const prevParts = [];
        const nextParts = [];
        if (expandWindow > 0) {
            for(let offset = expandWindow; offset >= 1; offset -= 1){
                const prev = item.doc.chunks[item.chunkIdx - offset];
                if (prev?.text) prevParts.push(prev.text);
            }
            for(let offset = 1; offset <= expandWindow; offset += 1){
                const next = item.doc.chunks[item.chunkIdx + offset];
                if (next?.text) nextParts.push(next.text);
            }
        }
        const maxNeighborChars = expandWindow === 2 ? 600 : 380;
        const contextBefore = prevParts.length > 0 ? prevParts.join("\n").slice(-maxNeighborChars) : undefined;
        const contextAfter = nextParts.length > 0 ? nextParts.join("\n").slice(0, maxNeighborChars) : undefined;
        const finalScore = Math.max(0, Math.min(1, item.rerankScore ?? item.fusedScore));
        const supersedingDoc = supersededMap.get(item.doc.id);
        return {
            index: idx + 1,
            chunkId: item.chunk.id,
            documentId: item.doc.id,
            documentTitle: item.doc.title,
            folderId: item.doc.folderId,
            folderPath: item.doc.folderPath,
            sourceOrigin: item.doc.origin,
            sourceOriginLabel: item.doc.originLabel,
            format: item.doc.format,
            section: item.chunk.section,
            headingPath: item.chunk.headingPath ?? item.chunk.section,
            llmContext: item.chunk.llmContext,
            pageLabel: item.chunk.pageLabel,
            startLine: item.chunk.startLine,
            endLine: item.chunk.endLine,
            excerpt: item.chunk.text,
            contextBefore,
            contextAfter,
            expandedNeighbor: Boolean(contextBefore || contextAfter),
            expandedReference: item.expandedReference,
            jalaliDate: item.doc.jalaliDate,
            isoDate: item.doc.isoDate,
            supersedesDocId: item.doc.supersedesDocId,
            supersededByTitle: supersedingDoc?.title,
            score: Math.max(1, Math.min(100, Math.round(finalScore * 100))),
            semanticScore: usedVectors ? Math.round(item.semanticScore * 100) : undefined,
            lexicalScore: Math.round(item.lexicalScore * 100),
            rerankScore: item.rerankScore !== undefined ? Math.max(0, Math.min(100, Math.round(item.rerankScore * 100))) : undefined
        };
    });
    return {
        citations,
        usedVectors,
        usedReranker: reranked.usedReranker,
        rerankerLabel: reranked.label,
        activeIndexId: activeIndex?.id ?? "none",
        candidateCount: rankedPool.length,
        abstained: false
    };
}
}),
"[project]/lib/persian-rag/persian-triage.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "triagePersianDocument",
    ()=>triagePersianDocument,
    "triagePersianPages",
    ()=>triagePersianPages
]);
// Unicode Arabic Presentation Forms-A (FB50-FDFF) & Forms-B (FE70-FEFF)
// Produced by broken Persian PDF text layers (non-ToUnicode font glyphs).
const PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const PERSIAN_ARABIC_LETTER_RE = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const REPLACEMENT_CHAR_RE = /\uFFFD/g;
const BIDI_OVERRIDE_RE = /[\u202A-\u202E\u2066-\u2069]/g;
// Unambiguous reversed Persian function/domain words typical of visual-order PDF extraction.
// Excludes valid Persian words (e.g., never include "نامرد") to prevent false positives.
const REVERSED_PERSIAN_TOKENS = new Set([
    "تسا",
    "دراد",
    "دوش",
    "دشاب",
    "دنک",
    "دادرارق",
    "هحفص",
    "هدام",
    "خسف",
    "رامیب",
    "راميب",
    "شیامزآ",
    "شرازگ",
    "یارب",
    "تكرش",
    "تکرش",
    "ناریا",
    "غلبم",
    "خیرات",
    "روتكاف",
    "روتکاف",
    "تخادرپ",
    "سناژروا",
    "هخسن",
    "یرامیب",
    "دوجوم"
]);
function triagePersianDocument(rawText, format, options = {}) {
    const trimmed = rawText.trim();
    const reasons = [];
    if (format === "image" || options.hasImageAttachment) {
        return {
            passed: false,
            recommendedStrategy: "vlm_markdown",
            score: 15,
            reasons: [
                "سند تصویری یا اسکن‌شده است و باید با Vision LLM به Markdown تبدیل شود."
            ],
            presentationFormsRatio: 0,
            replacementCharCount: 0,
            isolatedCharRatio: 0,
            hasMarkdownTable: false
        };
    }
    const nonEmptyLines = trimmed.split(/\r?\n/).map((l)=>l.trim()).filter(Boolean);
    const looksLikeHeaderFooterOnlyScan = format === "pdf" && nonEmptyLines.length <= 2 && trimmed.length < 75 && /(?:صفحه\s*[۰-۹0-9]+|\bpage\s*\d+)/i.test(trimmed);
    if ((trimmed.length < 30 || looksLikeHeaderFooterOnlyScan) && format === "pdf") {
        return {
            passed: false,
            recommendedStrategy: "vlm_markdown",
            score: 10,
            reasons: [
                "لایه متنی PDF خالی یا صرفاً شامل سرصفحه/پاصفحه است (احتمال اسکن تصویری)."
            ],
            presentationFormsRatio: 0,
            replacementCharCount: 0,
            isolatedCharRatio: 0,
            hasMarkdownTable: false
        };
    }
    const persianLetters = trimmed.match(PERSIAN_ARABIC_LETTER_RE) ?? [];
    const presentationForms = trimmed.match(PRESENTATION_FORM_RE) ?? [];
    const replacementChars = trimmed.match(REPLACEMENT_CHAR_RE) ?? [];
    const totalPersian = Math.max(persianLetters.length, 1);
    const presentationFormsRatio = presentationForms.length / totalPersian;
    const replacementCharCount = replacementChars.length;
    // Detect isolated single Persian letter sequences like "ق ر ا ر د ا د"
    const whitespaceTokens = trimmed.split(/\s+/).filter(Boolean);
    const singlePersianTokens = whitespaceTokens.filter((tok)=>tok.length === 1 && /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(tok));
    const isolatedCharRatio = whitespaceTokens.length > 0 ? singlePersianTokens.length / whitespaceTokens.length : 0;
    let reversedHits = 0;
    for (const tok of whitespaceTokens){
        if (REVERSED_PERSIAN_TOKENS.has(tok)) {
            reversedHits += 1;
        }
    }
    const lines = trimmed.split(/\r?\n/);
    const hasMarkdownTable = lines.some((line)=>(line.match(/\|/g)?.length ?? 0) >= 2);
    const hasCollapsedTabularLines = format === "pdf" && !hasMarkdownTable && lines.filter((line)=>/\S+\s{3,}\S+\s{3,}\S+/.test(line)).length >= 3;
    const bidiOverrideCount = (trimmed.match(BIDI_OVERRIDE_RE) ?? []).length;
    let score = 100;
    if (presentationFormsRatio >= 0.08) {
        score -= 48;
        reasons.push(`نسبت بالای کاراکترهای نمایشی عربی (${Math.round(presentationFormsRatio * 100)}٪) ناشی از فونت معیوب PDF.`);
    }
    if (replacementCharCount >= 2) {
        score -= 35;
        reasons.push(`وجود ${replacementCharCount} نویسه خراب (U+FFFD) در لایه متنی.`);
    }
    if (isolatedCharRatio >= 0.25 && whitespaceTokens.length >= 8) {
        score -= 40;
        reasons.push(`گسستگی حروف فارسی (${Math.round(isolatedCharRatio * 100)}٪ تک‌حرف جداافتاده) در استخراج PDF.`);
    }
    if (reversedHits >= 2 || reversedHits >= 1 && presentationFormsRatio >= 0.01) {
        score -= 42;
        reasons.push("الگوی معکوس‌شدگی ترتیب حروف فارسی (BiDi Reversal) شناسایی شد.");
    }
    if (bidiOverrideCount >= 6) {
        score -= 25;
        reasons.push("تراکم غیرعادی نویسه‌های کنترلی جهت‌دهی BiDi در متن استخراج‌شده.");
    }
    if (hasCollapsedTabularLines) {
        score -= 22;
        reasons.push("ساختار جدولی غیرساخت‌یافته در PDF شناسایی شد؛ تبدیل جدولی با VLM توصیه می‌شود.");
    }
    score = Math.max(0, Math.min(100, score));
    const passed = score >= 65;
    let recommendedStrategy = "text_layer";
    if (!passed) {
        recommendedStrategy = "vlm_markdown";
    } else if (format === "docx" || format === "xlsx" || format === "pptx") {
        recommendedStrategy = "docx_native";
    }
    return {
        passed,
        recommendedStrategy,
        score,
        reasons,
        presentationFormsRatio: Number(presentationFormsRatio.toFixed(3)),
        replacementCharCount,
        isolatedCharRatio: Number(isolatedCharRatio.toFixed(3)),
        hasMarkdownTable
    };
}
function triagePersianPages(pages) {
    if (pages.length === 0) {
        const empty = triagePersianDocument("", "pdf");
        return {
            pages: [],
            cleanPageNumbers: [],
            vlmPageNumbers: [],
            overallReport: empty
        };
    }
    const items = pages.map((page)=>{
        const report = triagePersianDocument(page.text, "pdf");
        return {
            pageNumber: page.pageNumber,
            report,
            needsVlm: !report.passed
        };
    });
    const cleanPageNumbers = items.filter((p)=>!p.needsVlm).map((p)=>p.pageNumber);
    const vlmPageNumbers = items.filter((p)=>p.needsVlm).map((p)=>p.pageNumber);
    const avgScore = Math.round(items.reduce((acc, p)=>acc + p.report.score, 0) / items.length);
    const maxPresRatio = Math.max(...items.map((p)=>p.report.presentationFormsRatio));
    const totalReplacements = items.reduce((acc, p)=>acc + p.report.replacementCharCount, 0);
    const maxIsolated = Math.max(...items.map((p)=>p.report.isolatedCharRatio));
    const anyTable = items.some((p)=>p.report.hasMarkdownTable);
    const reasons = [];
    if (vlmPageNumbers.length > 0) {
        reasons.push(`${vlmPageNumbers.length} صفحه از ${items.length} صفحه (صفحات ${vlmPageNumbers.slice(0, 8).join("، ")}) نیازمند پردازش تصویری VLM تشخیص داده شد.`);
    }
    const uniquePageReasons = Array.from(new Set(items.flatMap((p)=>p.report.reasons))).slice(0, 4);
    reasons.push(...uniquePageReasons);
    return {
        pages: items,
        cleanPageNumbers,
        vlmPageNumbers,
        overallReport: {
            passed: vlmPageNumbers.length === 0,
            recommendedStrategy: vlmPageNumbers.length > 0 ? "vlm_markdown" : "text_layer",
            score: avgScore,
            reasons,
            presentationFormsRatio: Number(maxPresRatio.toFixed(3)),
            replacementCharCount: totalReplacements,
            isolatedCharRatio: Number(maxIsolated.toFixed(3)),
            hasMarkdownTable: anyTable
        }
    };
}
}),
"[project]/lib/persian-rag/structure-chunker.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "PERSIAN_CHUNKING_POLICY_VERSION",
    ()=>PERSIAN_CHUNKING_POLICY_VERSION,
    "chunkPersianDocument",
    ()=>chunkPersianDocument,
    "estimateMultilingualTokens",
    ()=>estimateMultilingualTokens,
    "extractCrossReferences",
    ()=>extractCrossReferences,
    "splitBySentenceBoundaries",
    ()=>splitBySentenceBoundaries
]);
const PERSIAN_CHUNKING_POLICY_VERSION = "persian-v3-deep-zero-norm";
function estimateMultilingualTokens(text) {
    if (!text) return 0;
    let persianChars = 0;
    let otherChars = 0;
    for(let i = 0; i < text.length; i += 1){
        const code = text.charCodeAt(i);
        if (code >= 0x0600 && code <= 0x06ff || code >= 0xfb50 && code <= 0xfeff) {
            persianChars += 1;
        } else {
            otherChars += 1;
        }
    }
    return Math.ceil(persianChars / 3.2 + otherChars / 4.0);
}
const MARKDOWN_HEADING_RE = /^(#{1,4})\s+(.+)$/;
// Expanded Persian legal, accounting/financial, and medical structural headers.
// Numbered keywords (`ماده`, `بخش`, `فصل`, `بند`, `تبصره`, ...) REQUIRE an explicit numeral, ordinal, letter, `واحده`, or colon/dash separator
// so ordinary prose like "ماده اولیه پروژه از آلمان تامین شد" never turns into a false heading.
const PERSIAN_NUMBERED_HEADER_RE = /^(?:ماده\s+واحده(?:[\s:–—-].{0,80})?|(?:ماده|تبصره|بند|فصل|بخش|جدول|پیوست|الحاقیه|اصلاحیه|متمم|شیت|صفحه)\s+(?:[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|واحده|[الفبپتثجچحخدذرزسشصضطظعغفقکگلمنوهی](?=\s*[:–—\-\)\.]|\s*$))(?:[\s:–—-].{0,85})?|(?:ماده|تبصره|بند|فصل|بخش|جدول|پیوست|الحاقیه|اصلاحیه|متمم)\s*[:–—-]\s*.{1,80})$/;
const PERSIAN_SECTION_TITLE_RE = /^(?:نتایج آزمایش|شرح حال|شرح عمل|یافته‌های|گزارش پاتولوژی|گزارش سونوگرافی|گزارش رادیولوژی|گزارش MRI|گزارش CT|تشخیص|نسخه دارویی|سیر بیماری|خلاصه پرونده|ترازنامه|صورت سود و زیان|صورت جریان وجوه نقد|یادداشت توضیحی|یادداشت‌های توضیحی|تراز آزمایشی|صورت‌وضعیت|صورت وضعیت|خلاصه مالی|سند حسابداری|فاکتور فروش)(?:\s+[^\n.!؟]{1,70})?:?$/;
const ENGLISH_STRUCTURAL_HEADER_RE = /^(?:(?:Article|Clause|Section|Appendix|Schedule|Annex|Part|Chapter|Note|Table)\s+(?:[0-9]+(?:\.[0-9]+)*|[IVXLCDM]+|[A-Z])(?:\s*[:–—.-]\s*.{0,80})?|(?:Balance Sheet|Income Statement|Cash Flow Statement|Financial Highlights|Pathology Report|Clinical Summary|Laboratory Results|Lab Results|Operative Note|Discharge Summary|Medication List|Executive Summary)(?:\s*[:–—-]\s*[^\n.!?]{0,60})?:?)$/i;
const TOTAL_ROW_RE = /(?:جمع\s*کل|جمع\s*نهایی|جمع\s*بخش|جمع|مجموع|مانده\s*کل|خالص\s*قابل\s*پرداخت|قابل\s*پرداخت|مالیات\s*بر\s*ارزش\s*افزوده|مالیات|تخفیف|total|subtotal|grand\s*total|net\s*total|net\s*payable|vat|tax|discount)/i;
function isPersianStructuralHeader(trimmed) {
    if (trimmed.length === 0 || trimmed.length > 108) return false;
    if (/[.!؟?]$/.test(trimmed)) return false;
    if (trimmed.startsWith("|")) return false;
    return PERSIAN_NUMBERED_HEADER_RE.test(trimmed) || PERSIAN_SECTION_TITLE_RE.test(trimmed) || ENGLISH_STRUCTURAL_HEADER_RE.test(trimmed);
}
function isMarkdownTableLine(line) {
    const trimmed = line.trim();
    return trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}
function isTableDividerLine(line) {
    return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}
function countUnquotedDelimiters(line, delimiter) {
    let count = 0;
    let inQuotes = false;
    for(let i = 0; i < line.length; i += 1){
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === delimiter && !inQuotes) {
            count += 1;
        }
    }
    return count;
}
/** Detects contiguous CSV (comma/semicolon) or TSV table blocks (>= 3 lines with consistent column count). */ function detectDelimitedTableAt(lines, startIdx) {
    const first = lines[startIdx]?.trim() ?? "";
    if (!first || first.startsWith("|") || first.startsWith("#")) return null;
    for (const [kind, sep, minCols] of [
        [
            "tsv",
            "\t",
            1
        ],
        [
            "csv",
            ";",
            2
        ],
        [
            "csv",
            ",",
            2
        ]
    ]){
        const firstCols = countUnquotedDelimiters(first, sep);
        if (firstCols < minCols) continue;
        let end = startIdx + 1;
        while(end < lines.length){
            const candidate = lines[end].trim();
            if (!candidate) break;
            const cols = countUnquotedDelimiters(candidate, sep);
            if (Math.abs(cols - firstCols) > 1 || cols < minCols) break;
            end += 1;
        }
        if (end - startIdx >= 3) {
            return {
                delimiter: kind,
                endIdx: end
            };
        }
    }
    return null;
}
function extractCrossReferences(rawText) {
    if (!rawText) return [];
    const refs = new Map();
    const patterns = [
        /(?:یادداشت\s*توضیحی|ماده|تبصره|بند|پیوست|جدول|یادداشت|الحاقیه|اصلاحیه|متمم|فصل|بخش|شماره\s*سند|سند\s*شماره)\s+(?:واحده|[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|الف|ب|پ|ت|ج|د|اول|دوم|سوم|چهارم|پنجم)/g,
        /(?:Article|Clause|Section|Appendix|Note|Table|Annex)\s+[0-9]+(?:\.[0-9]+)?/gi
    ];
    const canonicalizeRefKey = (val)=>val.replace(/[۰-۹]/g, (d)=>String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d)=>String(d.charCodeAt(0) - 0x0660)).toLowerCase();
    for (const re of patterns){
        let match;
        while((match = re.exec(rawText)) !== null){
            const cleaned = match[0].replace(/\s+/g, " ").trim();
            if (cleaned.length >= 3 && cleaned.length <= 48) {
                const key = canonicalizeRefKey(cleaned);
                if (!refs.has(key)) {
                    refs.set(key, cleaned);
                }
                if (refs.size >= 16) break;
            }
        }
        if (refs.size >= 16) break;
    }
    return Array.from(refs.values());
}
/**
 * Parses raw document text into structural blocks while preserving exact raw lines
 * and exact 1-based line coordinates. Performs ZERO character normalization.
 */ function parseRawBlocks(rawText) {
    const lines = rawText.split(/\r?\n/);
    const blocks = [];
    let i = 0;
    while(i < lines.length){
        const line = lines[i];
        const trimmed = line.trim();
        if (!trimmed) {
            i += 1;
            continue;
        }
        const mdHeading = trimmed.match(MARKDOWN_HEADING_RE);
        if (mdHeading) {
            blocks.push({
                kind: "heading",
                headingLevel: mdHeading[1].length,
                text: line,
                startLine: i + 1,
                endLine: i + 1
            });
            i += 1;
            continue;
        }
        if (isMarkdownTableLine(line)) {
            const start = i;
            const tableLines = [];
            while(i < lines.length && isMarkdownTableLine(lines[i])){
                tableLines.push(lines[i]);
                i += 1;
            }
            blocks.push({
                kind: "table",
                tableDelimiter: "markdown",
                text: tableLines.join("\n"),
                startLine: start + 1,
                endLine: i
            });
            continue;
        }
        const delimitedTable = detectDelimitedTableAt(lines, i);
        if (delimitedTable) {
            const start = i;
            const tableLines = lines.slice(start, delimitedTable.endIdx);
            blocks.push({
                kind: "table",
                tableDelimiter: delimitedTable.delimiter,
                text: tableLines.join("\n"),
                startLine: start + 1,
                endLine: delimitedTable.endIdx
            });
            i = delimitedTable.endIdx;
            continue;
        }
        if (isPersianStructuralHeader(trimmed)) {
            blocks.push({
                kind: "heading",
                headingLevel: 2,
                text: line,
                startLine: i + 1,
                endLine: i + 1
            });
            i += 1;
            continue;
        }
        const start = i;
        const paraLines = [];
        while(i < lines.length){
            const cur = lines[i];
            const curTrim = cur.trim();
            if (!curTrim) break;
            if (i > start && (MARKDOWN_HEADING_RE.test(curTrim) || isMarkdownTableLine(cur))) {
                break;
            }
            if (i > start && detectDelimitedTableAt(lines, i)) {
                break;
            }
            if (i > start && isPersianStructuralHeader(curTrim)) {
                break;
            }
            paraLines.push(cur);
            i += 1;
        }
        blocks.push({
            kind: "paragraph",
            text: paraLines.join("\n"),
            startLine: start + 1,
            endLine: i
        });
    }
    return blocks;
}
/**
 * Splits an oversized Markdown or CSV/TSV table while repeating header rows in every sub-chunk
 * and keeping trailing Total/Summary rows attached to their header + preceding context.
 */ function splitOversizedTable(tableBlock, maxTokens) {
    const rows = tableBlock.text.split("\n");
    if (rows.length <= 2 || estimateMultilingualTokens(tableBlock.text) <= maxTokens) {
        return [
            {
                text: tableBlock.text,
                startLine: tableBlock.startLine,
                endLine: tableBlock.endLine
            }
        ];
    }
    const isMarkdown = tableBlock.tableDelimiter !== "csv" && tableBlock.tableDelimiter !== "tsv";
    const hasMdDivider = isMarkdown && rows.length >= 2 && isTableDividerLine(rows[1]);
    const headerRows = hasMdDivider ? [
        rows[0],
        rows[1]
    ] : [
        rows[0]
    ];
    const headerCount = headerRows.length;
    const dataRows = rows.slice(headerCount);
    const headerTokens = estimateMultilingualTokens(headerRows.join("\n"));
    // Detect trailing multi-row summary/footer block (up to 3 rows: Subtotal + VAT + Grand Total)
    let footerStartIdx = dataRows.length;
    for(let k = dataRows.length - 1; k >= Math.max(0, dataRows.length - 3); k -= 1){
        if (TOTAL_ROW_RE.test(dataRows[k])) {
            footerStartIdx = k;
        } else {
            break;
        }
    }
    const out = [];
    let currentRows = [
        ...headerRows
    ];
    let currentStartOffset = 0;
    for(let idx = 0; idx < dataRows.length; idx += 1){
        const row = dataRows[idx];
        const inTrailingFooter = idx >= footerStartIdx;
        const budget = inTrailingFooter ? Math.round(maxTokens * 1.24) : maxTokens;
        // Allow wide tables whose header alone meets/exceeds maxTokens to still split across row groups
        const effectiveBudget = headerTokens < maxTokens ? budget : Math.max(budget, headerTokens + Math.max(120, Math.floor(maxTokens * 0.6)));
        const candidate = [
            ...currentRows,
            row
        ].join("\n");
        if (currentRows.length > headerCount && estimateMultilingualTokens(candidate) > effectiveBudget) {
            out.push({
                text: currentRows.join("\n"),
                startLine: tableBlock.startLine + currentStartOffset,
                endLine: tableBlock.startLine + headerCount + idx - 1
            });
            currentRows = [
                ...headerRows,
                row
            ];
            currentStartOffset = headerCount + idx;
        } else {
            currentRows.push(row);
        }
    }
    if (currentRows.length > headerCount || out.length === 0) {
        out.push({
            text: currentRows.join("\n"),
            startLine: tableBlock.startLine + currentStartOffset,
            endLine: tableBlock.endLine
        });
    }
    return out;
}
const ABBREVIATION_END_RE = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|No|Fig|Inc|Ltd|Co|Corp|Est|Art|Sec|vs|etc|e\.g|i\.e|U\.S|a\.m|p\.m|b\.i\.d|t\.i\.d|q\.d|q\.i\.d|p\.r\.n)|(?:^|[\s(«\[،])(?:ش\.ت|ش\.م|ج\.ا|م\.ع|هـ\.ش|هـ\.ق|ق\.م|ص))$/i;
function splitBySentenceBoundaries(text) {
    if (!text || !text.trim()) return [];
    const sentences = [];
    let start = 0;
    for(let i = 0; i < text.length; i += 1){
        const ch = text[i];
        const next = text[i + 1] ?? "";
        const prev = text[i - 1] ?? "";
        if (ch === "\n") {
            const piece = text.slice(start, i).trim();
            if (piece) sentences.push(piece);
            start = i + 1;
            continue;
        }
        if (ch === "!" || ch === "؟" || ch === "؛" || ch === "?") {
            const piece = text.slice(start, i + 1).trim();
            if (piece) sentences.push(piece);
            start = i + 1;
            continue;
        }
        if (ch === ".") {
            const prevIsDigit = /[0-9۰-۹٠-٩]/.test(prev);
            const nextIsDigit = /[0-9۰-۹٠-٩]/.test(next);
            // Protect decimals (6.9, 1.15), version/clause chains (2.1.3), and ellipses (...)
            if (prevIsDigit && nextIsDigit || prev === "." || next === ".") {
                continue;
            }
            // Only break on a period followed by whitespace, quote/bracket, or end of text
            if (next && !/[\s\n)"'»\]،]/.test(next)) {
                continue;
            }
            const beforeDot = text.slice(start, i);
            if (ABBREVIATION_END_RE.test(beforeDot)) {
                continue;
            }
            const piece = text.slice(start, i + 1).trim();
            if (piece) sentences.push(piece);
            start = i + 1;
        }
    }
    const tail = text.slice(start).trim();
    if (tail) sentences.push(tail);
    return sentences.length > 0 ? sentences : [
        text.trim()
    ];
}
/**
 * Splits a single unspaced oversized token (e.g., long URL, base64, unspaced string)
 * at Unicode code-point boundaries with bounded overlap and zero character mutation.
 */ function splitOversizedToken(token, maxTokens, overlapRatio) {
    const codePoints = Array.from(token);
    const out = [];
    let start = 0;
    while(start < codePoints.length){
        // Initial conservative slice (~3.2 chars/token) then refine to stay <= maxTokens
        let end = Math.min(codePoints.length, start + Math.max(24, Math.floor(maxTokens * 3)));
        let slice = codePoints.slice(start, end).join("");
        while(end > start + 1 && estimateMultilingualTokens(slice) > maxTokens){
            end = Math.max(start + 1, Math.floor(start + (end - start) * 0.85));
            slice = codePoints.slice(start, end).join("");
        }
        while(end < codePoints.length){
            const nextEnd = Math.min(codePoints.length, end + 16);
            const nextSlice = codePoints.slice(start, nextEnd).join("");
            if (estimateMultilingualTokens(nextSlice) <= maxTokens) {
                end = nextEnd;
                slice = nextSlice;
            } else {
                break;
            }
        }
        out.push(slice);
        if (end >= codePoints.length) break;
        const stepLen = end - start;
        const overlapChars = Math.min(Math.max(0, stepLen - 1), Math.max(8, Math.floor(stepLen * overlapRatio)));
        start = Math.max(start + 1, end - overlapChars);
    }
    return out;
}
function splitSentenceUnitsWithJoiners(text) {
    const lines = text.split("\n");
    const units = [];
    lines.forEach((line, lineIdx)=>{
        const trimmed = line.trim();
        if (!trimmed) return;
        const lineSentences = splitBySentenceBoundaries(trimmed);
        lineSentences.forEach((s, sIdx)=>{
            units.push({
                text: s,
                joinerBefore: sIdx === 0 && lineIdx > 0 ? "\n" : " "
            });
        });
    });
    return units.length > 0 ? units : [
        {
            text: text.trim(),
            joinerBefore: " "
        }
    ];
}
function joinSentenceUnits(units) {
    let out = "";
    for(let i = 0; i < units.length; i += 1){
        if (i > 0) out += units[i].joinerBefore;
        out += units[i].text;
    }
    return out;
}
function splitOversizedText(text, maxTokens, overlapRatio) {
    if (estimateMultilingualTokens(text) <= maxTokens) {
        return [
            text
        ];
    }
    const units = splitSentenceUnitsWithJoiners(text);
    const chunks = [];
    let current = [];
    for (const unit of units){
        const sentence = unit.text;
        if (estimateMultilingualTokens(sentence) > maxTokens) {
            if (current.length > 0) {
                chunks.push(joinSentenceUnits(current));
                current = [];
            }
            const words = sentence.split(/\s+/);
            let wordBuf = [];
            for (const word of words){
                if (estimateMultilingualTokens(word) > maxTokens) {
                    if (wordBuf.length > 0) {
                        chunks.push(wordBuf.join(" "));
                        wordBuf = [];
                    }
                    chunks.push(...splitOversizedToken(word, maxTokens, overlapRatio));
                    continue;
                }
                const candidate = [
                    ...wordBuf,
                    word
                ].join(" ");
                if (wordBuf.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
                    chunks.push(wordBuf.join(" "));
                    const overlapWords = Math.min(Math.max(0, wordBuf.length - 1), Math.max(2, Math.floor(wordBuf.length * overlapRatio)));
                    const carried = overlapWords > 0 ? wordBuf.slice(-overlapWords) : [];
                    wordBuf = estimateMultilingualTokens([
                        ...carried,
                        word
                    ].join(" ")) <= maxTokens ? [
                        ...carried,
                        word
                    ] : [
                        word
                    ];
                } else {
                    wordBuf.push(word);
                }
            }
            if (wordBuf.length > 0) {
                chunks.push(wordBuf.join(" "));
            }
            continue;
        }
        const candidate = joinSentenceUnits([
            ...current,
            unit
        ]);
        if (current.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
            chunks.push(joinSentenceUnits(current));
            const targetOverlapTokens = Math.max(20, Math.floor(maxTokens * overlapRatio));
            const overlapUnits = [];
            let accTokens = 0;
            for(let j = current.length - 1; j >= 0; j -= 1){
                const sTokens = estimateMultilingualTokens(current[j].text);
                if (accTokens + sTokens > targetOverlapTokens) {
                    break;
                }
                const nextWithOverlap = joinSentenceUnits([
                    ...overlapUnits,
                    current[j],
                    unit
                ]);
                if (estimateMultilingualTokens(nextWithOverlap) > maxTokens) {
                    break;
                }
                overlapUnits.unshift(current[j]);
                accTokens += sTokens;
            }
            current = [
                ...overlapUnits,
                unit
            ];
        } else {
            current.push(unit);
        }
    }
    if (current.length > 0) {
        chunks.push(joinSentenceUnits(current));
    }
    return chunks;
}
function chunkPersianDocument(rawText, options) {
    const maxTokens = Math.max(60, options.maxTokens ?? 520);
    const overlapRatio = Math.min(0.2, Math.max(0.08, options.overlapRatio ?? 0.12));
    const minChunkChars = options.minChunkChars ?? 24;
    if (!rawText || !rawText.trim()) return [];
    const blocks = parseRawBlocks(rawText);
    const headingStack = [];
    const draftChunks = [];
    const docTitle = options.documentTitle?.trim() || "متن سند";
    let bufferText = "";
    let bufferHasBody = false;
    let bufferStartLine = 1;
    let bufferEndLine = 1;
    let bufferSection = docTitle;
    let bufferHeadingPath = docTitle;
    const currentHeadingPath = ()=>{
        if (headingStack.length === 0) return docTitle;
        return [
            docTitle,
            ...headingStack.map((h)=>h.label)
        ].join(" > ");
    };
    const currentSection = ()=>headingStack.length > 0 ? headingStack[headingStack.length - 1].label : docTitle;
    const flushBuffer = ()=>{
        const trimmed = bufferText.trim();
        if (!trimmed) {
            bufferText = "";
            bufferHasBody = false;
            return;
        }
        const parts = splitOversizedText(trimmed, maxTokens, overlapRatio);
        if (parts.length === 1) {
            draftChunks.push({
                section: bufferSection,
                headingPath: bufferHeadingPath,
                text: parts[0],
                startLine: bufferStartLine,
                endLine: bufferEndLine,
                isTable: false
            });
        } else {
            const bufLines = trimmed.split("\n");
            const totalSpan = Math.max(0, bufferEndLine - bufferStartLine);
            let searchFromLine = 0;
            for(let pIdx = 0; pIdx < parts.length; pIdx += 1){
                const part = parts[pIdx];
                const partLines = part.split("\n").map((l)=>l.trim()).filter(Boolean);
                const firstLine = partLines[0] ?? part;
                const lastLine = partLines[partLines.length - 1] ?? part;
                const firstAnchor = firstLine.slice(0, Math.min(36, firstLine.length)).trim();
                const firstShortAnchor = firstLine.split(/\s+/).slice(0, 4).join(" ").trim();
                const lastAnchor = lastLine.slice(Math.max(0, lastLine.length - 36)).trim();
                const lastShortAnchor = lastLine.split(/\s+/).slice(-4).join(" ").trim();
                let relStart = -1;
                for (const anchor of [
                    firstAnchor,
                    firstShortAnchor
                ]){
                    if (!anchor || relStart !== -1) continue;
                    for(let li = searchFromLine; li < bufLines.length; li += 1){
                        if (bufLines[li].includes(anchor)) {
                            relStart = li;
                            break;
                        }
                    }
                }
                if (relStart === -1) {
                    relStart = Math.floor(pIdx / parts.length * Math.max(1, bufLines.length));
                }
                let relEnd = -1;
                for (const anchor of [
                    lastAnchor,
                    lastShortAnchor
                ]){
                    if (!anchor || relEnd !== -1) continue;
                    for(let li = relStart; li < bufLines.length; li += 1){
                        if (bufLines[li].includes(anchor)) {
                            relEnd = li;
                            break;
                        }
                    }
                }
                if (relEnd === -1) {
                    relEnd = Math.max(relStart, Math.min(bufLines.length - 1, Math.floor((pIdx + 1) / parts.length * bufLines.length) - 1));
                }
                const scale = bufLines.length > 1 ? totalSpan / (bufLines.length - 1) : 0;
                const partStartLine = Math.min(bufferEndLine, bufferStartLine + Math.round(relStart * scale));
                const partEndLine = Math.max(partStartLine, Math.min(bufferEndLine, bufferStartLine + Math.round(relEnd * scale)));
                searchFromLine = Math.max(searchFromLine, relStart);
                draftChunks.push({
                    section: bufferSection,
                    headingPath: bufferHeadingPath,
                    text: part,
                    startLine: partStartLine,
                    endLine: partEndLine,
                    isTable: false
                });
            }
        }
        bufferText = "";
        bufferHasBody = false;
    };
    for (const block of blocks){
        if (block.kind === "heading") {
            if (bufferHasBody) {
                flushBuffer();
            }
            const cleanLabel = block.text.replace(/^#{1,4}\s+/, "").trim();
            const level = block.headingLevel ?? 2;
            while(headingStack.length > 0 && headingStack[headingStack.length - 1].level >= level){
                headingStack.pop();
            }
            headingStack.push({
                level,
                label: cleanLabel
            });
            bufferSection = currentSection();
            bufferHeadingPath = currentHeadingPath();
            if (bufferText && !bufferHasBody) {
                bufferText = `${bufferText}\n${block.text}`;
                bufferEndLine = block.endLine;
            } else {
                bufferText = block.text;
                bufferStartLine = block.startLine;
                bufferEndLine = block.endLine;
            }
            continue;
        }
        if (block.kind === "table") {
            const combined = bufferText ? `${bufferText}\n\n${block.text}` : block.text;
            if (bufferText && bufferHasBody && estimateMultilingualTokens(combined) > maxTokens) {
                flushBuffer();
            }
            const tableSegments = splitOversizedTable(block, maxTokens);
            if (tableSegments.length === 1 && bufferText && estimateMultilingualTokens(combined) <= maxTokens) {
                draftChunks.push({
                    section: currentSection(),
                    headingPath: currentHeadingPath(),
                    text: combined,
                    startLine: bufferStartLine,
                    endLine: block.endLine,
                    isTable: true
                });
                bufferText = "";
                bufferHasBody = false;
            } else {
                if (bufferText && bufferHasBody) flushBuffer();
                const headingPrefix = bufferText && !bufferHasBody ? `${bufferText}\n\n` : "";
                const prefixStartLine = bufferText && !bufferHasBody ? bufferStartLine : undefined;
                bufferText = "";
                bufferHasBody = false;
                tableSegments.forEach((seg, segIdx)=>{
                    draftChunks.push({
                        section: currentSection(),
                        headingPath: currentHeadingPath(),
                        text: segIdx === 0 && headingPrefix ? `${headingPrefix}${seg.text}` : seg.text,
                        startLine: segIdx === 0 && prefixStartLine ? prefixStartLine : seg.startLine,
                        endLine: seg.endLine,
                        isTable: true
                    });
                });
            }
            continue;
        }
        if (!bufferText) {
            bufferText = block.text;
            bufferHasBody = true;
            bufferStartLine = block.startLine;
            bufferEndLine = block.endLine;
            bufferSection = currentSection();
            bufferHeadingPath = currentHeadingPath();
        } else {
            const candidate = `${bufferText}\n\n${block.text}`;
            if (estimateMultilingualTokens(candidate) <= maxTokens) {
                bufferText = candidate;
                bufferHasBody = true;
                bufferEndLine = block.endLine;
            } else {
                flushBuffer();
                bufferText = block.text;
                bufferHasBody = true;
                bufferStartLine = block.startLine;
                bufferEndLine = block.endLine;
                bufferSection = currentSection();
                bufferHeadingPath = currentHeadingPath();
            }
        }
    }
    flushBuffer();
    const merged = [];
    for (const item of draftChunks){
        if (merged.length > 0 && item.text.length < minChunkChars && !item.isTable && estimateMultilingualTokens(`${merged[merged.length - 1].text}\n${item.text}`) <= maxTokens * 1.15) {
            merged[merged.length - 1] = {
                ...merged[merged.length - 1],
                text: `${merged[merged.length - 1].text}\n${item.text}`,
                endLine: item.endLine
            };
        } else if (merged.length === 1 && merged[0].text.length < minChunkChars && !merged[0].isTable && estimateMultilingualTokens(`${merged[0].text}\n${item.text}`) <= maxTokens * 1.15) {
            merged[0] = {
                ...item,
                text: `${merged[0].text}\n${item.text}`,
                startLine: merged[0].startLine
            };
        } else {
            merged.push({
                ...item
            });
        }
    }
    return merged.map((chunk, idx)=>{
        const crossRefs = extractCrossReferences(chunk.text);
        return {
            id: `${options.documentId}-ch-${idx + 1}`,
            position: idx,
            section: chunk.section,
            headingPath: chunk.headingPath,
            pageLabel: chunk.startLine === chunk.endLine ? `خط ${chunk.startLine}` : `خطوط ${chunk.startLine} تا ${chunk.endLine}`,
            startLine: chunk.startLine,
            endLine: chunk.endLine,
            isTable: chunk.isTable,
            crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
            text: chunk.text
        };
    });
}
}),
"[project]/lib/persian-rag/persian-eval.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "runPersianEvalSuite",
    ()=>runPersianEvalSuite
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$hybrid$2d$retriever$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/hybrid-retriever.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/persian-triage.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/query-planner.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-route] (ecmascript)");
;
;
;
;
/**
 * Builds a realistic multi-domain Persian benchmark corpus chunked with our
 * zero-normalization structure-aware chunker + contextual retrieval metadata.
 */ function buildBenchmarkCorpus() {
    const medicalRaw = [
        "# گزارش آزمایش خون و پرونده بالینی بیمار ۴۴۲۱",
        "## جدول بیوشیمی و قند خون",
        "| شاخص آزمایش | مقدار ثبت‌شده | واحد | بازه مرجع | وضعیت |",
        "| --- | --- | --- | --- | --- |",
        "| FBS (قند خون ناشتا) | 138 | mg/dL | 70 - 99 | بالا |",
        "| HbA1c (قند سه‌ماهه) | 6.9 | % | < 5.7 | بالا |",
        "| Creatinine (کراتینین) | 1.05 | mg/dL | 0.7 - 1.3 | طبیعی |",
        "| TSH | 2.4 | mIU/L | 0.4 - 4.0 | طبیعی |",
        "",
        "## نسخه دارویی و پیگیری متخصص غدد",
        "با توجه به افزایش HbA1c به ۶.۹ درصد، شروع قرص Metformin 500mg روزی دو نوبت همراه وعده غذایی و ادامه Atorvastatin 20mg شب‌ها تجویز شد. آزمایش HbA1c پس از ۱۲ هفته تکرار گردد.",
        "",
        "## یافته‌های MRI ستون فقرات کمری",
        "در سطح L4-L5 بیرون‌زدگی خفیف دیسک بدون فشار شدید روی ریشه عصبی دیده شد. در سطح L5-S1 فتق مرکزی دیسک با تماس ملایم با ریشه S1 چپ وجود دارد و فیزیوتراپی توصیه می‌شود."
    ].join("\n");
    const legalRaw = [
        "# قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵",
        "ماده ۴ — محرمانگی و پردازش درون‌سازمانی",
        "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ سندی بدون اجازه کتبی به بیرون ارسال نشود.",
        "",
        "ماده ۷ — شرایط فسخ و جریمه تأخیر",
        "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود و تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه کارفرما را ایجاد می‌کند.",
        "",
        "ماده ۹ — مالکیت فکری و کد منبع",
        "کلیه حقوق مالکیت فکری مدل‌های تنظیم‌شده و افزونه‌های اختصاصی پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل می‌گردد."
    ].join("\n");
    const techRaw = [
        "# راهنمای معماری موتور جست‌وجوی ترکیبی فارسی",
        "## ذخیره‌سازی FTS5 و sqlite-vec با حالت WAL",
        "نمایه‌های واژگانی FTS5 با توکنایزر unicode61 و جداول برداری sqlite-vec با ابعاد قابل‌تنظیم float[D] در پایگاه‌داده محلی SQLite با حالت WAL ذخیره می‌شوند.",
        "",
        "## کش KV و بهینه‌سازی تاخیر پاسخ",
        "برای حفظ KV-Cache در مدل‌های محلی، پرامپت سیستم ثابت می‌ماند و بلوک retrieved_context تنها در پیام کاربر قرار می‌گیرد تا زمان تولید توکن اول کاهش یابد."
    ].join("\n");
    const medChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(medicalRaw, {
        documentId: "eval-med",
        documentTitle: "پرونده بالینی و آزمایش خون بیمار ۴۴۲۱",
        maxTokens: 160
    });
    // Attach contextual enrichment metadata (simulating ingest-time Utility LLM enrichment)
    const medContextHints = [
        "گزارش آزمایش خون ناشتا FBS و قند سه ماهه HbA1c، قند خون، کراتینین Creatinine و تیروئید TSH بیمار ۴۴۲۱.",
        "نسخه دارویی متخصص غدد شامل دوز قرص متفورمین Metformin 500mg روزی دو عدد و آتورواستاتین Atorvastatin 20mg و زمان تکرار آزمایش.",
        "گزارش تصویربرداری ام آر آی کمر MRI ستون فقرات، دیسک L4-L5 و L5-S1، بیرون زدگی دیسک و فیزیوتراپی."
    ];
    medChunks.forEach((c, i)=>{
        c.llmContext = medContextHints[i] ?? c.headingPath;
    });
    const legalChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(legalRaw, {
        documentId: "eval-legal",
        documentTitle: "قرارداد توسعه سامانه هوش مصنوعی ۱۴۰۵",
        maxTokens: 150
    });
    const legalContextHints = [
        "ماده ۴ قرارداد ۱۴۰۵ درباره محرمانگی اطلاعات، پردازش محلی روی سرور داخلی و ممنوعیت ارسال سند به بیرون.",
        "ماده ۷ قرارداد ۱۴۰۵ درباره شرایط فسخ قرارداد، فسخ یک طرفه بعد از ۴۵ روز و جریمه تاخیر یا تأخیر تا سقف ۱۰ درصد.",
        "ماده ۹ قرارداد ۱۴۰۵ درباره مالکیت فکری، کد منبع، افزونه های اختصاصی و انتقال حقوق به کارفرما پس از تسویه."
    ];
    legalChunks.forEach((c, i)=>{
        c.llmContext = legalContextHints[i] ?? c.headingPath;
    });
    const techChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(techRaw, {
        documentId: "eval-tech",
        documentTitle: "راهنمای معماری موتور جست‌وجوی ترکیبی فارسی",
        maxTokens: 140
    });
    const techContextHints = [
        "معماری پایگاه داده محلی SQLite با WAL، نمایه‌سازی واژگانی FTS5 unicode61 و جستجوی برداری sqlite-vec با ابعاد دلخواه dimensions.",
        "بهینه سازی سرعت پاسخ، KV-Cache در مدل های محلی و قرار دادن retrieved_context در پیام کاربر برای کاهش تاخیر."
    ];
    techChunks.forEach((c, i)=>{
        c.llmContext = techContextHints[i] ?? c.headingPath;
    });
    return [
        {
            id: "eval-med",
            title: "پرونده بالینی و آزمایش خون بیمار ۴۴۲۱",
            format: "pdf",
            folderId: null,
            status: "ready",
            sizeBytes: 420_000,
            updatedAt: "ارزیابی",
            summary: "گزارش آزمایشگاه، نسخه دارویی و MRI بیمار",
            chunks: medChunks
        },
        {
            id: "eval-legal",
            title: "قرارداد توسعه سامانه هوش مصنوعی ۱۴۰۵",
            format: "docx",
            folderId: null,
            status: "ready",
            sizeBytes: 310_000,
            updatedAt: "ارزیابی",
            summary: "مواد قرارداد محرمانگی، فسخ و مالکیت فکری",
            chunks: legalChunks
        },
        {
            id: "eval-tech",
            title: "راهنمای معماری موتور جست‌وجوی ترکیبی فارسی",
            format: "markdown",
            folderId: null,
            status: "ready",
            sizeBytes: 120_000,
            updatedAt: "ارزیابی",
            summary: "طراحی FTS5، sqlite-vec و کش KV",
            chunks: techChunks
        }
    ];
}
function evaluateBidiTriageSlice() {
    const cases = [
        {
            name: "PDF با فرم‌های نمایشی عربی",
            text: "ﮔﺰارش آزﻣﺎﯾﺶ ﺧﻮن ﺑﯿﻤﺎر ۴۴۲۱ ﺑﺎ ﻗﻨﺪ ﻧﺎﺷﺘﺎ ۱۳۸ ﺛﺒﺖ ﺷﺪ.",
            format: "pdf",
            expectVlm: true
        },
        {
            name: "PDF با ترتیب حروف معکوس BiDi",
            text: "هدام ۷ خسف دادرارق تسا و هحفص ۶ دراد",
            format: "pdf",
            expectVlm: true
        },
        {
            name: "PDF با تک‌حروف گسسته",
            text: "ق ر ا ر د ا د ر س م ی س ا ز م ا ن ی ۱۴۰۵",
            format: "pdf",
            expectVlm: true
        },
        {
            name: "PDF اسکن‌شده با لایه متن خالی",
            text: "ص ۱",
            format: "pdf",
            expectVlm: true
        },
        {
            name: "فایل PDF سالم فارسی",
            text: "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه سند محرمانه به خارج ارسال نشود.",
            format: "pdf",
            expectVlm: false
        }
    ];
    let correct = 0;
    for (const c of cases){
        const report = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(c.text, c.format);
        const routedToVlm = report.recommendedStrategy === "vlm_markdown";
        if (routedToVlm === c.expectVlm) correct += 1;
    }
    const ratio = correct / cases.length;
    return {
        id: "bidi_triage",
        label: "تشخیص PDF فارسی معیوب و BiDi (Triage)",
        casesTotal: cases.length,
        top1Hits: correct,
        top5Hits: correct,
        mrr: Number(ratio.toFixed(3)),
        scoreOutOf100: Math.round(ratio * 100),
        notes: `${correct} از ${cases.length} سند معیوب/سالم بدون نرمال‌سازی به مسیر صحیح هدایت شدند.`
    };
}
async function runPersianEvalSuite(config, airGapped) {
    const startedAt = Date.now();
    const corpus = buildBenchmarkCorpus();
    const medDoc = corpus[0];
    const legalDoc = corpus[1];
    const techDoc = corpus[2];
    const medLabId = medDoc.chunks[0]?.id ?? "eval-med-ch-1";
    const medRxId = medDoc.chunks[1]?.id ?? "eval-med-ch-2";
    const medMriId = medDoc.chunks[2]?.id ?? "eval-med-ch-3";
    const legalConfId = legalDoc.chunks[0]?.id ?? "eval-legal-ch-1";
    const legalTermId = legalDoc.chunks[1]?.id ?? "eval-legal-ch-2";
    const legalIpId = legalDoc.chunks[2]?.id ?? "eval-legal-ch-3";
    const techSqlId = techDoc.chunks[0]?.id ?? "eval-tech-ch-1";
    const techKvId = techDoc.chunks[1]?.id ?? "eval-tech-ch-2";
    const sliceDefs = [
        {
            id: "medical",
            label: "پرونده پزشکی، آزمایشگاه و MRI",
            cases: [
                {
                    id: "m1",
                    query: "مقدار FBS و قند خون ناشتا در آزمایش بیمار ۴۴۲۱ چقدر است؟",
                    expectedChunkId: medLabId
                },
                {
                    id: "m2",
                    query: "دوز مصرفی قرص Metformin 500mg و زمان تکرار HbA1c چیست؟",
                    expectedChunkId: medRxId
                },
                {
                    id: "m3",
                    query: "یافته‌های دیسک L4-L5 و L5-S1 در MRI ستون فقرات کمری چیست؟",
                    expectedChunkId: medMriId
                }
            ]
        },
        {
            id: "legal",
            label: "قراردادهای حقوقی، ماده و تبصره",
            cases: [
                {
                    id: "l1",
                    query: "تعهد محرمانگی ماده ۴ درباره پردازش درون‌سازمانی چیست؟",
                    expectedChunkId: legalConfId
                },
                {
                    id: "l2",
                    query: "سقف ۱۰ درصد جریمه تأخیر و شرط فسخ یک‌طرفه ماده ۷ چقدر است؟",
                    expectedChunkId: legalTermId
                },
                {
                    id: "l3",
                    query: "تکلیف مالکیت فکری افزونه‌های اختصاصی در ماده ۹ چیست؟",
                    expectedChunkId: legalIpId
                }
            ]
        },
        {
            id: "bilingual_tech",
            label: "مستندات فنی دوزبانه فارسی-انگلیسی",
            cases: [
                {
                    id: "t1",
                    query: "ذخیره‌سازی FTS5 و sqlite-vec با حالت WAL چگونه انجام می‌شود؟",
                    expectedChunkId: techSqlId
                },
                {
                    id: "t2",
                    query: "نقش KV-Cache و قرار دادن retrieved_context در کاهش تاخیر چیست؟",
                    expectedChunkId: techKvId
                }
            ]
        },
        {
            id: "colloquial_zwnj",
            label: "محاوره، نیم‌فاصله و بدون نرمال‌سازی قاعده‌ای",
            cases: [
                {
                    id: "c1",
                    query: "قند سه ماهه بیمار چند شده بود؟",
                    expectedChunkId: medLabId
                },
                {
                    id: "c2",
                    query: "قرص متفورمین روزی چند تا باید بخوره؟",
                    expectedChunkId: medRxId
                },
                {
                    id: "c3",
                    query: "سقف جریمه تاخیر و فسخ قرارداد چطوری حساب میشه؟",
                    expectedChunkId: legalTermId
                }
            ]
        },
        {
            id: "multi_turn",
            label: "گفت‌وگوی چندنوبتی و رفع ارجاع ضمیر",
            cases: [
                {
                    id: "mt1",
                    query: "دوز دارویی که براش تجویز شد چقدره؟",
                    history: [
                        {
                            role: "user",
                            content: "وضعیت HbA1c و قند خون ناشتای بیمار ۴۴۲۱ چطور بود؟"
                        },
                        {
                            role: "assistant",
                            content: "HbA1c برابر ۶.۹ درصد بود و قرص Metformin 500mg تجویز شد."
                        }
                    ],
                    expectedChunkId: medRxId
                },
                {
                    id: "mt2",
                    query: "سقف جریمه و شرط فسخش چند روز بود؟",
                    history: [
                        {
                            role: "user",
                            content: "در ماده ۷ قرارداد ۱۴۰۵ درباره تأخیر چه آمده؟"
                        },
                        {
                            role: "assistant",
                            content: "ماده ۷ جریمه تأخیر و فسخ یک‌طرفه را تعیین کرده است."
                        }
                    ],
                    expectedChunkId: legalTermId
                }
            ]
        }
    ];
    let usedLiveLlm = false;
    let totalQueries = 0;
    const slices = [];
    for (const def of sliceDefs){
        let top1Hits = 0;
        let top5Hits = 0;
        let reciprocalRankSum = 0;
        for (const testCase of def.cases){
            totalQueries += 1;
            const plan = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["planPersianQuery"])({
                query: testCase.query,
                history: testCase.history,
                profile: config.profile,
                utilityLlm: config.utilityLlm,
                airGapped
            });
            if (plan.usedLlm) usedLiveLlm = true;
            const retrieval = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$hybrid$2d$retriever$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrieveHybridPersian"])({
                query: testCase.query,
                queryPlan: plan,
                docs: corpus,
                config: {
                    ...config,
                    // Avoid slow LLM listwise calls per eval test case in fast/offline eval while honoring external reranker
                    reranker: config.profile === "max_precision" ? config.reranker : {
                        ...config.reranker,
                        enabled: config.reranker.providerKind === "external_rerank" && config.reranker.enabled
                    }
                },
                airGapped,
                maxHits: 5,
                allowOnDemandEmbedding: !airGapped
            });
            const foundIndex = retrieval.citations.findIndex((c)=>c.chunkId === testCase.expectedChunkId);
            if (foundIndex === 0) top1Hits += 1;
            if (foundIndex >= 0 && foundIndex < 5) {
                top5Hits += 1;
                reciprocalRankSum += 1 / (foundIndex + 1);
            }
        }
        const casesTotal = def.cases.length;
        const mrr = casesTotal > 0 ? reciprocalRankSum / casesTotal : 0;
        const recall5 = casesTotal > 0 ? top5Hits / casesTotal : 0;
        const top1Rate = casesTotal > 0 ? top1Hits / casesTotal : 0;
        const scoreOutOf100 = Math.round((0.55 * mrr + 0.3 * recall5 + 0.15 * top1Rate) * 100);
        slices.push({
            id: def.id,
            label: def.label,
            casesTotal,
            top1Hits,
            top5Hits,
            mrr: Number(mrr.toFixed(3)),
            scoreOutOf100,
            notes: `Top-1: ${top1Hits}/${casesTotal} · Recall@5: ${top5Hits}/${casesTotal} · MRR: ${mrr.toFixed(2)}`
        });
    }
    // Insert BiDi Triage slice cleanly as slice #3
    slices.splice(2, 0, evaluateBidiTriageSlice());
    // Stress Slice 7: Large Distractor Needle-in-a-Haystack (50 distractor chunks + 1 buried needle)
    const distractorDocs = [
        ...corpus
    ];
    const fillerChunks = Array.from({
        length: 45
    }, (_, i)=>({
            id: `dist-ch-${i + 1}`,
            position: i,
            section: `بخش عمومی شماره ${i + 1}`,
            pageLabel: `صفحه ${i + 1}`,
            text: `گزارش دوره‌ای فعالیت‌های اداری شماره ${i + 1} شامل صورتجلسات عادی، هماهنگی داخلی و بایگانی نامه‌های روزمره شرکت در سال ۱۴۰۳ بدون تغییر در نرخ تعرفه‌ها.`
        }));
    const needleChunkId = "dist-needle-1";
    fillerChunks.splice(22, 0, {
        id: needleChunkId,
        position: 22,
        section: "یادداشت توضیحی ۱۴ — تعرفه ویژه بیمه تکمیلی",
        pageLabel: "صفحه ۲۳",
        text: "سقف تعهد پوشش دندانپزشکی بیمه تکمیلی پرسنل در قرارداد ۱۴۰۴ معادل ۱۸۵,۰۰۰,۰۰۰ ریال برای هر نفر تعیین شده است."
    });
    distractorDocs.push({
        id: "eval-distractor",
        title: "دفترچه جامع آیین‌نامه‌های داخلی ۱۴۰۴",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 980_000,
        updatedAt: "ارزیابی",
        summary: "مجموعه طولانی بخشنامه‌ها برای آزمون سوزن در انبار کاه",
        chunks: fillerChunks
    });
    const needleQuery = "سقف تعهد پوشش دندانپزشکی بیمه تکمیلی چقدر است؟";
    const needlePlan = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["planPersianQuery"])({
        query: needleQuery,
        profile: "fast",
        utilityLlm: config.utilityLlm,
        airGapped: true
    });
    const needleRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$hybrid$2d$retriever$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrieveHybridPersian"])({
        query: needleQuery,
        queryPlan: needlePlan,
        docs: distractorDocs,
        config: {
            ...config,
            profile: "fast"
        },
        airGapped: true,
        maxHits: 5,
        allowOnDemandEmbedding: false
    });
    const needleRank = needleRes.citations.findIndex((c)=>c.chunkId === needleChunkId);
    slices.push({
        id: "distractor_needle",
        label: "سوزن در انبار کاه (۵۰ قطعه حواس‌پرت‌کن)",
        casesTotal: 1,
        top1Hits: needleRank === 0 ? 1 : 0,
        top5Hits: needleRank >= 0 ? 1 : 0,
        mrr: needleRank >= 0 ? Number((1 / (needleRank + 1)).toFixed(3)) : 0,
        scoreOutOf100: needleRank === 0 ? 100 : needleRank >= 0 ? 80 : 0,
        notes: needleRank === 0 ? "قطعه هدف در میان ۵۰+ قطعه حواس‌پرت‌کن دقیقاً در رتبه ۱ بازیابی شد." : "قطعه هدف در رتبه اول قرار نگرفت."
    });
    // Stress Slice 8: Deterministic Accounting Math (Rial + Toman auto-unification across full table)
    const { extractTablesFromMarkdown, extractFactsFromDocument, executeDeterministicMath } = await __turbopack_context__.A("[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript, async loader)");
    const ledgerMd = [
        "# دفتر فروش فصل پاییز ۱۴۰۳",
        "| شرح فاکتور | تاریخ | مبلغ فروش |",
        "| --- | --- | --- |",
        "| فاکتور ۱۰۱ | 1403/07/10 | 12,000,000 ریال |",
        "| فاکتور ۱۰۲ | 1403/08/15 | 800,000 تومان |",
        "| فاکتور ۱۰۳ | 1403/09/20 | 5,000,000 ریال |"
    ].join("\n");
    const ledgerTables = extractTablesFromMarkdown(ledgerMd, "eval-ledger", "دفتر فروش پاییز ۱۴۰۳");
    const ledgerChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(ledgerMd, {
        documentId: "eval-ledger",
        documentTitle: "دفتر فروش پاییز ۱۴۰۳"
    });
    const ledgerFacts = extractFactsFromDocument({
        documentId: "eval-ledger",
        documentTitle: "دفتر فروش پاییز ۱۴۰۳",
        chunks: ledgerChunks,
        tables: ledgerTables
    });
    const ledgerDoc = {
        id: "eval-ledger",
        title: "دفتر فروش پاییز ۱۴۰۳",
        format: "xlsx",
        folderId: null,
        status: "ready",
        sizeBytes: 12_000,
        updatedAt: "ارزیابی",
        summary: "دفتر فروش با ترکیب ریال و تومان",
        extractedTables: ledgerTables,
        extractedFacts: ledgerFacts,
        chunks: ledgerChunks
    };
    const mathOut = executeDeterministicMath({
        query: "جمع کل مبلغ فروش پاییز ۱۴۰۳ چقدر است؟",
        docs: [
            ledgerDoc
        ]
    });
    // Expected: 12,000,000 + (800,000 * 10 = 8,000,000) + 5,000,000 = 25,000,000 IRR
    const mathExact = mathOut.length > 0 && Math.abs(mathOut[0].resultValue - 25_000_000) < 0.01 && Boolean(mathOut[0].currencyWarning);
    slices.push({
        id: "exact_math",
        label: "محاسبه ریاضی قطعی و هم‌واحدسازی ریال/تومان",
        casesTotal: 1,
        top1Hits: mathExact ? 1 : 0,
        top5Hits: mathExact ? 1 : 0,
        mrr: mathExact ? 1 : 0,
        scoreOutOf100: mathExact ? 100 : 0,
        notes: mathExact ? "جمع دقیق ۲۵,۰۰۰,۰۰۰ ریال با تبدیل خودکار تومان به ریال و هشدار ارزی تأیید شد." : "خطا در محاسبه قطعی یا هم‌واحدسازی ریال/تومان."
    });
    // Stress Slice 9: Abstention Gate on unanswerable/out-of-corpus query
    const unanswerableQuery = "هزینه بلیت قطار سریع‌السیر توکیو به اوساکا در سال ۲۰۲۵ چقدر است؟";
    const unansPlan = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["planPersianQuery"])({
        query: unanswerableQuery,
        profile: "fast",
        utilityLlm: config.utilityLlm,
        airGapped: true
    });
    const unansRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$hybrid$2d$retriever$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrieveHybridPersian"])({
        query: unanswerableQuery,
        queryPlan: unansPlan,
        docs: corpus,
        config: {
            ...config,
            profile: "fast"
        },
        airGapped: true,
        maxHits: 5,
        allowOnDemandEmbedding: false
    });
    const abstainedCleanly = unansRes.abstained && unansRes.citations.length === 0;
    slices.push({
        id: "abstention",
        label: "دروازه امتناع در پرسش‌های خارج از اسناد (Abstention)",
        casesTotal: 1,
        top1Hits: abstainedCleanly ? 1 : 0,
        top5Hits: abstainedCleanly ? 1 : 0,
        mrr: abstainedCleanly ? 1 : 0,
        scoreOutOf100: abstainedCleanly ? 100 : 0,
        notes: abstainedCleanly ? "دروازه اطمینان مانع بازگرداندن قطعات نامرتبط و توهم مدل شد." : "سیستم در پرسش نامرتبط دچار افت به قطعات تصادفی شد."
    });
    // Stress Slice 10: Legal Amendment & Versioning Superseding
    const amendmentDoc = {
        id: "eval-legal-amend",
        title: "الحاقیه شماره ۱ قرارداد ۱۴۰۵",
        format: "docx",
        folderId: null,
        status: "ready",
        sizeBytes: 42_000,
        updatedAt: "ارزیابی",
        summary: "اصلاح سقف جریمه تأخیر ماده ۷",
        jalaliDate: "1405/03/01",
        isoDate: "2026-05-22",
        supersedesDocId: "eval-legal",
        chunks: [
            {
                id: "eval-legal-amend-ch-1",
                position: 0,
                section: "ماده ۷ — شرایط فسخ و جریمه تأخیر (اصلاحی)",
                pageLabel: "صفحه ۱",
                text: "طبق الحاقیه شماره ۱، سقف جریمه تأخیر در ماده ۷ از ۱۰ درصد به ۱۵ درصد افزایش یافت."
            }
        ]
    };
    const amendQuery = "سقف جریمه تأخیر در ماده ۷ قرارداد ۱۴۰۵ چقدر است؟";
    const amendPlan = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$query$2d$planner$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["planPersianQuery"])({
        query: amendQuery,
        profile: "fast",
        utilityLlm: config.utilityLlm,
        airGapped: true
    });
    const amendRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$hybrid$2d$retriever$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["retrieveHybridPersian"])({
        query: amendQuery,
        queryPlan: amendPlan,
        docs: [
            ...corpus,
            amendmentDoc
        ],
        config: {
            ...config,
            profile: "fast"
        },
        airGapped: true,
        maxHits: 4,
        allowOnDemandEmbedding: false
    });
    const surfacedAmendment = amendRes.citations.some((c)=>c.documentId === "eval-legal-amend" || Boolean(c.supersededByTitle));
    slices.push({
        id: "amendment_versioning",
        label: "تشخیص الحاقیه و نسخه‌بندی اسناد (Versioning)",
        casesTotal: 1,
        top1Hits: surfacedAmendment ? 1 : 0,
        top5Hits: surfacedAmendment ? 1 : 0,
        mrr: surfacedAmendment ? 1 : 0,
        scoreOutOf100: surfacedAmendment ? 100 : 0,
        notes: surfacedAmendment ? "نسخه اصلاحی الحاقیه در کنار سند پایه به‌صورت خودکار بازیابی و علامت‌گذاری شد." : "الحاقیه جدیدتر در کنار ماده پایه بازیابی نشد."
    });
    const overallScore = Math.round(slices.reduce((sum, s)=>sum + s.scoreOutOf100, 0) / slices.length);
    const elapsedMs = Date.now() - startedAt;
    return {
        ranAt: new Date().toLocaleTimeString("fa-IR", {
            hour: "2-digit",
            minute: "2-digit"
        }),
        profile: config.profile,
        overallScore,
        passedTarget80: overallScore >= 80,
        avgLatencyMs: Math.round(elapsedMs / Math.max(1, totalQueries + 3)),
        usedLiveLlm,
        slices
    };
}
}),
"[project]/app/api/rag/eval/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/config-sanitizer.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$eval$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/persian-eval.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
;
;
;
;
async function POST(req) {
    try {
        const authCheck = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authorizeApiRequest"])(req);
        if (!authCheck.allowed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: authCheck.error
            }, {
                status: authCheck.status ?? 401
            });
        }
        const rate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkApiRateLimit"])(req, {
            bucket: "rag-eval",
            limit: 10,
            windowMs: 60_000,
            callerUid: authCheck.caller?.uid
        });
        if (!rate.allowed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "تعداد اجرای بنچمارک ارزیابی بیش از حد مجاز است."
            }, {
                status: 429,
                headers: {
                    "Retry-After": String(rate.retryAfterSec ?? 30)
                }
            });
        }
        const parsedBody = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["readBoundedJson"])(req, 64 * 1024);
        if (!parsedBody.ok) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: parsedBody.error
            }, {
                status: parsedBody.status
            });
        }
        const body = parsedBody.data;
        const airGapped = body.airGapped !== false;
        const config = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeRagConfig"])(body.ragConfig);
        const report = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$eval$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["runPersianEvalSuite"])(config, airGapped);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            report
        });
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "خطا در اجرای بنچمارک ارزیابی بازیابی فارسی."
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__4f0bafa6._.js.map