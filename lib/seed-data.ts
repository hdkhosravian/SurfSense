import type {
  ApiConnection,
  EgressHost,
  FolderItem,
  JobPack,
  ModelOption,
  PersianRagConfig,
  PluginServer,
  QuestionnaireRow,
  RedlineClause,
  ResearchThread,
  SourceDocument,
  StudioArtifact,
  WorkspaceRecord,
} from "./types";

export const INITIAL_FOLDERS: FolderItem[] = [
  {
    id: "folder-legal",
    name: "قراردادها و اسناد حقوقی",
    parentId: null,
    description: "پوشه والد دسته‌بندی حقوقی — بارگذاری مستقیم قفل است؛ اسناد را در زیرپوشه‌ها بارگذاری کنید",
    allowUploads: false,
  },
  {
    id: "folder-legal-contracts",
    name: "قراردادهای توسعه و پیمانکاری",
    parentId: "folder-legal",
    description: "پیش‌نویس توافق‌نامه‌ها، بندهای محرمانگی و سطح خدمات",
    allowUploads: true,
  },
  {
    id: "folder-legal-governance",
    name: "حاکمیت داده و مقررات",
    parentId: "folder-legal",
    description: "استانداردها و دستورالعمل‌های تطبیق قانونی",
    allowUploads: true,
  },
  {
    id: "folder-arch",
    name: "معماری و امنیت محلی",
    parentId: null,
    description: "سیاست‌های آفلاین، رمزنگاری کلیدها و پایش زیرساخت",
    allowUploads: true,
  },
  {
    id: "folder-arch-audits",
    name: "ممیزی و مصوبات نهایی‌شده",
    parentId: "folder-arch",
    description: "بایگانی ممیزی‌های تأییدشده (بارگذاری جدید غیرفعال)",
    allowUploads: false,
  },
  {
    id: "folder-arch-notes",
    name: "جلسات و یادداشت‌های فنی",
    parentId: "folder-arch",
    description: "رونوشت جلسات راهبردی و یادداشت‌های معماری",
    allowUploads: true,
  },
  {
    id: "folder-finance",
    name: "بودجه و گزارش‌های مالی",
    parentId: null,
    description: "جداول هزینه‌های سخت‌افزاری و مقایسه راهکارهای پردازشی",
    allowUploads: true,
  },
];

export const INITIAL_DOCUMENTS: SourceDocument[] = [
  {
    id: "doc-contract-1405",
    title: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
    format: "docx",
    folderId: "folder-legal-contracts",
    folderPath: "قراردادها و اسناد حقوقی / قراردادهای توسعه و پیمانکاری",
    status: "ready",
    sizeBytes: 1_842_000,
    updatedAt: "امروز · ۱۴:۲۰",
    summary:
      "توافق‌نامه جامع پیاده‌سازی موتور جست‌وجو و دستیار اسناد محلی شامل تعهدات محرمانگی، مالکیت فکری، شرایط فسخ و جریمه تأخیر.",
    chunks: [
      {
        id: "ch-c1",
        section: "ماده ۴ — محرمانگی و پردازش کاملاً محلی",
        pageLabel: "صفحه ۳ · بند ۴-۲",
        text: "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی، تبدیل متن به بردار و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه متن یا سند محرمانه بدون تأیید کتبی کارفرما به سرویس‌های خارجی ارسال نشود.",
      },
      {
        id: "ch-c2",
        section: "ماده ۷ — شرایط فسخ و جریمه تأخیر",
        pageLabel: "صفحه ۶ · بند ۷-۱",
        text: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود؛ تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه را برای کارفرما ایجاد می‌کند.",
      },
      {
        id: "ch-c3",
        section: "ماده ۹ — مالکیت فکری و کد منبع",
        pageLabel: "صفحه ۸ · بند ۹-۳",
        text: "کلیه حقوق مالکیت فکری مدل‌های تنظیم‌شده، قالب‌های خروجی و افزونه‌های اختصاصی توسعه‌یافته در چارچوب این قرارداد پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل می‌گردد.",
      },
    ],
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
    summary:
      "ارزیابی معماری بدون خروج داده (Air-Gapped)، ذخیره کلیدها با رمزنگاری پوششی و جداسازی صف پردازش اسناد.",
    chunks: [
      {
        id: "ch-s1",
        section: "بخش ۲ — سیاست پیش‌فرض قطع خروج شبکه",
        pageLabel: "صفحه ۵ · جدول ۱",
        text: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
      },
      {
        id: "ch-s2",
        section: "بخش ۴ — رمزنگاری کلیدها و ذخیره SQLite",
        pageLabel: "صفحه ۱۱ · بند ۴-۴",
        text: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند و کلیدهای API احتمالی با رمزنگاری پوششی متصل به کلیددان سیستم‌عامل محافظت می‌گردند.",
      },
    ],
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
    summary:
      "مقایسه هزینه سه‌ساله اجرای مدل‌های GGUF روی ایستگاه کاری محلی در برابر اشتراک‌های ابری سازمانی برای تیم ۴۰ نفره.",
    chunks: [
      {
        id: "ch-b1",
        section: "شیت مقایسه — صرفه‌جویی سه‌ساله",
        pageLabel: "برگ ۱ · ردیف ۱۴",
        text: "استقرار سرور محلی با دو کارت گرافیک ۲۴ گیگابایتی در افق ۳۶ ماهه حدود ۶۴ درصد هزینه کمتری نسبت به اشتراک‌های ابری پرمصرف دارد و ریسک خروج اطلاعات تجاری را به صفر می‌رساند.",
      },
      {
        id: "ch-b2",
        section: "شیت زمان‌بندی — نقطه سر‌به‌سر",
        pageLabel: "برگ ۲ · ردیف ۶",
        text: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزاری برای تیمی با میانگین ۱۲۰ پژوهش مستند در روز، ماه یازدهم پس از راه‌اندازی برآورد شده است.",
      },
    ],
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
    summary:
      "رونوشت خودکار جلسه مدیران محصول و حقوقی درباره اولویت‌بندی قابلیت ویرایش قرارداد با ردیابی تغییرات و پشتیبانی کامل از فارسی.",
    chunks: [
      {
        id: "ch-a1",
        section: "دقیقه ۰۶:۱۲ — تمایز کلیدی از ابزارهای مشابه",
        pageLabel: "زمان ۰۶:۱۲ تا ۰۸:۴۰",
        text: "بزرگ‌ترین مزیت ما این است که فقط به اسناد پاسخ نمی‌دهیم؛ کاربر می‌تواند نسخه ویرایشی قرارداد را با حاشیه‌نویسی و ردیابی تغییرات بسازد، بدون آن‌که فایل اصلی دست‌کاری شود.",
      },
    ],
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
    summary:
      "اسلایدهای هیئت‌مدیره درباره نقشه راه مهاجرت از ابزارهای ابری به میز کار محلی و شاخص‌های کنترل ریسک.",
    chunks: [
      {
        id: "ch-p1",
        section: "اسلاید ۵ — برنامه مهاجرت سه‌مرحله‌ای",
        pageLabel: "اسلاید ۵",
        text: "فاز اول شامل انتقال اسناد حقوقی و قراردادها، فاز دوم راه‌اندازی بسته‌های وظایف خودکار و فاز سوم اتصال افزونه‌های داخلی MCP است.",
      },
    ],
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
    summary:
      "یادداشت داخلی درباره طراحی میز کار راست‌به‌چپ با پالت فیروزه‌ای نیشابوری، کاغذ آهارمهره و حذف ساختار تکراری سه‌ستونه.",
    chunks: [
      {
        id: "ch-n1",
        section: "اصل ۱ — میز کار پژوهش به‌جای ستون‌های فشرده",
        pageLabel: "یادداشت شخصی",
        text: "چیدمان پژوهش باید فضای خوانش آرام و گسترده در سمت راست داشته باشد و لنز شواهد در سمت چپ تنها هنگام بررسی استناد یا پیش‌نمایش سند تمرکز کاربر را همراهی کند.",
      },
    ],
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
    summary:
      "مقاله وب ذخیره‌شده درباره الزامات نگهداری داده‌های حساس در داخل مرز شبکه سازمانی و ثبت گزارش استنادها.",
    chunks: [
      {
        id: "ch-w1",
        section: "الزام استنادپذیری پاسخ‌های هوشمند",
        pageLabel: "منبع وب · بند ۳",
        text: "هر پاسخ تولیدشده توسط دستیار سازمانی باید به قطعه دقیق منبع، شماره صفحه و نسخه سند ارجاع دهد تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
      },
    ],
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
    summary:
      "استخراج متن فارسی از تصویر اسکن‌شده با موتور بینایی محلی (در حال نمایه‌سازی · ۶۸٪).",
    chunks: [
      {
        id: "ch-img1",
        section: "بخش استخراج‌شده اولیه",
        pageLabel: "تصویر ۱",
        text: "مصوبه شماره ۴۱۲: کلیه مکاتبات و فایل‌های قراردادی باید صرفاً در محیط ایزوله بررسی و نگهداری شوند.",
      },
    ],
  },
];

export const INITIAL_THREADS: ResearchThread[] = [
  {
    id: "thread-main",
    title: "تحلیل تعهدات محرمانگی، فسخ قرارداد و توجیه مالی",
    updatedAt: "امروز · ۱۴:۳۵",
    mode: "grounded",
    messages: [
      {
        id: "msg-u1",
        role: "user",
        content:
          "تعهدات کلیدی محرمانگی در قرارداد ۱۴۰۵ چیست و چگونه با گزارش ممیزی امنیت ایزوله و برآورد مالی هم‌خوانی دارد؟",
        createdAt: "۱۴:۳۲",
      },
      {
        id: "msg-a1",
        role: "assistant",
        mode: "grounded",
        engineLabel: "موتور محلی Qwen3-8B · استناد دقیق",
        thinkingSummary:
          "جست‌وجوی ترکیبی روی اسناد فعال انجام شد و ۳ قطعه با بالاترین هم‌راستایی حقوقی، امنیتی و مالی استخراج گردید.",
        content:
          "بر اساس بررسی مستقیم اسناد فعال در مخزن محلی شما، سه محور حقوقی، امنیتی و مالی کاملاً یکدیگر را پشتیبانی می‌کنند:\n\n• **الزام پردازش درون‌سازمانی:** در قرارداد ۱۴۰۵ تصریح شده است که تمام مراحل نمایه‌سازی، برداری‌سازی و تولید پاسخ باید روی سرورهای کارفرما انجام شود و هیچ سندی بدون اجازه کتبی به بیرون ارسال نگردد [۱].\n\n• **تطابق کامل با معماری ایزوله:** گزارش ممیزی امنیت تأیید می‌کند که لنز به‌طور پیش‌فرض خروج شبکه را مسدود نگه می‌دارد و نمایه‌های FTS5 و sqlite-vec را به‌صورت یکپارچه روی دیسک محلی ذخیره می‌کند [۲].\n\n• **توجیه اقتصادی در افق ۳۶ ماهه:** برآورد مالی نشان می‌دهد استقرار ایستگاه کاری محلی علاوه بر صفر کردن ریسک افشای داده، حدود ۶۴ درصد هزینه کمتری نسبت به سرویس‌های ابری دارد و در ماه یازدهم به نقطه سر‌به‌سر می‌رسد [۳].",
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
            excerpt:
              "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی، تبدیل متن به بردار و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه متن یا سند محرمانه بدون تأیید کتبی کارفرما به سرویس‌های خارجی ارسال نشود.",
            contextAfter:
              "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود.",
            score: 14,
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
            excerpt:
              "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
            contextAfter:
              "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند.",
            score: 12,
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
            excerpt:
              "استقرار سرور محلی با دو کارت گرافیک ۲۴ گیگابایتی در افق ۳۶ ماهه حدود ۶۴ درصد هزینه کمتری نسبت به اشتراک‌های ابری پرمصرف دارد و ریسک خروج اطلاعات تجاری را به صفر می‌رساند.",
            contextAfter:
              "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزاری برای تیمی با میانگین ۱۲۰ پژوهش مستند در روز، ماه یازدهم پس از راه‌اندازی برآورد شده است.",
            score: 11,
          },
        ],
      },
    ],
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
        createdAt: "۱۶:۰۸",
      },
      {
        id: "msg-a2",
        role: "assistant",
        mode: "agentic",
        engineLabel: "عامل ویرایشگر اسناد · بررسی حقوقی",
        thinkingSummary: "تطبیق ماده ۷ قرارداد با استانداردهای کمیته حقوقی انجام شد.",
        content:
          "مطابق ماده ۷ قرارداد ۱۴۰۵، تأخیر بیش از ۱۵ روز کاری مشمول جریمه ۰.۵ درصد در هفته تا سقف ۱۰ درصد مبلغ فاز است و پس از ۴۵ روز حق فسخ یک‌طرفه برای کارفرما ایجاد می‌شود [۱]. پیشنهاد می‌شود پیش‌نویس اصلاحی این بند را در بخش «وظایف و ویرایش اسناد» بازبینی کنید.",
        createdAt: "۱۶:۰۹",
        agentSteps: [
          {
            id: "st-init-1",
            toolName: "بازیابی بندهای مرتبط از فایل Word",
            summary: "ماده ۷ (بند ۷-۱) از قرارداد ۱۴۰۵ بازیابی شد.",
            status: "done",
          },
          {
            id: "st-init-2",
            toolName: "تطبیق با دستورالعمل ریسک حقوقی",
            summary: "نبود دوره تنفس اخطار کتبی به عنوان ریسک متوسط علامت‌گذاری شد.",
            status: "done",
          },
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
            excerpt:
              "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود؛ تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه را برای کارفرما ایجاد می‌کند.",
            score: 15,
          },
        ],
      },
    ],
  },
];

export const INITIAL_ARTIFACTS: StudioArtifact[] = [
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
            "انتقال مالکیت فکری پس از تسویه",
          ],
        },
        {
          id: "b-2",
          label: "امنیت ایزوله و رمزنگاری",
          detail: "جلوگیری پیش‌فرض از خروج داده",
          children: [
            "قطع پیش‌فرض ارتباط خروجی",
            "نمایه‌سازی محلی FTS5 + sqlite-vec",
            "کلیددان پوششی سیستم‌عامل",
          ],
        },
        {
          id: "b-3",
          label: "توجیه مالی و سخت‌افزار",
          detail: "بهینه‌سازی هزینه سه‌ساله تیم ۴۰ نفره",
          children: [
            "صرفه‌جویی ۶۴ درصدی",
            "نقطه سر‌به‌سر در ماه ۱۱",
            "دو کارت گرافیک ۲۴ گیگابایتی",
          ],
        },
        {
          id: "b-4",
          label: "ویرایش و تولید خروجی",
          detail: "تمایز اجرایی نسبت به ابزارهای خواندنی",
          children: [
            "ردیابی تغییرات بدون دست‌کاری اصل فایل",
            "تولید پادکست محلی با رونوشت",
            "آزمون، فلش‌کارت، صفحه وب و اسناد اداری",
          ],
        },
      ],
    },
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
          text: "خوش آمدید به نشست صوتی لنز. امروز سه سند حساس سازمانی را کنار هم گذاشته‌ایم: قرارداد ۱۴۰۵، گزارش ممیزی امنیت و برآورد سه‌ساله مالی.",
        },
        {
          id: "p2",
          speaker: "آرش (تحلیل‌گر)",
          timestamp: "۰۰:۴۲",
          text: "عدد شگفت‌انگیز این بررسی در جدول مالی است؛ تیم ۴۰ نفره با استقرار سرور محلی حدود ۶۴ درصد نسبت به سرویس‌های ابری صرفه‌جویی می‌کند و در ماه یازدهم به نقطه سر‌به‌سر می‌رسد.",
        },
        {
          id: "p3",
          speaker: "سارا (میزبان)",
          timestamp: "۰۱:۳۵",
          text: "و مهم‌تر از هزینه، الزام ماده ۴ قرارداد است: هیچ سندی نباید بدون اجازه کتبی از شبکه سازمان خارج شود. سیاست پیش‌فرض قطع خروج شبکه دقیقاً همین نگرانی را حل کرده است.",
        },
        {
          id: "p4",
          speaker: "آرش (تحلیل‌گر)",
          timestamp: "۰۲:۵۰",
          text: "درست است؛ علاوه بر این، امکان ویرایش نسخه‌ای قرارداد با ردیابی تغییرات باعث می‌شود تیم حقوقی مستقیم در همین فضا به تصمیم نهایی برسد.",
        },
      ],
    },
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
        { label: "صرفه‌جویی ۳ ساله", value: "۶۴٪" },
        { label: "نقطه سر‌به‌سر", value: "ماه ۱۱" },
        { label: "خروج داده پیش‌فرض", value: "صفر" },
      ],
      sections: [
        {
          heading: "حاکمیت کامل داده در مرز سازمان",
          body: "نمایه‌های متنی و برداری در SQLite محلی ذخیره شده و تمام ارتباطات خروجی تا زمان تأیید صریح کاربر مسدود باقی می‌مانند.",
        },
        {
          heading: "پاسخ‌گویی مستند و ویرایش غیرمخرب اسناد",
          body: "پژوهشگران می‌توانند علاوه بر جست‌وجوی مستند، قراردادهای Word و پرسش‌نامه‌های Excel را با حفظ نسخه اصلی اصلاح کنند.",
        },
      ],
    },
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
        sourceTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx",
      },
      {
        id: "f2",
        front: "شرط اعمال حق فسخ یک‌طرفه کارفرما در ماده ۷ چیست؟",
        back: "تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز عملیاتی حق فسخ یک‌طرفه را ایجاد می‌کند (جریمه تأخیر از روز پانزدهم با نرخ ۰.۵٪ هفتگی تا سقف ۱۰٪ محاسبه می‌شود).",
        sourceTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
      },
      {
        id: "f3",
        front: "موتور جست‌وجوی محلی لنز از چه دو نمایه‌ای در SQLite استفاده می‌کند؟",
        back: "نمایه‌سازی واژگانی FTS5 در کنار جست‌وجوی برداری sqlite-vec در حالت WAL بدون نیاز به سرور پایگاه‌داده جداگانه.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
      },
      {
        id: "f4",
        front: "قانون طلایی لنز هنگام ویرایش اسناد ورد و اکسل چیست؟",
        back: "تمامی ویرایش‌ها و ردیابی تغییرات همیشه روی یک نسخه کپی تازه ذخیره می‌شوند و فایل اصلی کاربر هرگز تغییر نمی‌کند.",
        sourceTitle: "ضبط جلسه کمیته راهبردی محصول — آذر ۱۴۰۵.mp3",
      },
    ],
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
        question:
          "مطابق گزارش ممیزی امنیت، وضعیت ارتباطات خروجی شبکه در پیکربندی پیش‌فرض چگونه است؟",
        options: [
          "همه ارتباطات خروجی به‌طور پیش‌فرض مسدود هستند و تنها با رضایت صریح برای هر میزبان باز می‌شوند.",
          "تمامی اسناد برای نمایه‌سازی سریع‌تر به‌صورت خودکار به ابر ارسال می‌شوند.",
          "تنها افزونه‌های شخص ثالث بدون اجازه کاربر به اینترنت متصل می‌شوند.",
          "گزارش‌های تله‌متری و متن گفتگوها روزانه همگام‌سازی می‌گردند.",
        ],
        correctIndex: 0,
        explanation:
          "در بخش ۲ گزارش ممیزی تصریح شده که سیاست پیش‌فرض خروج شبکه (Egress) کاملاً بسته است.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
      },
      {
        id: "q2",
        question: "سقف جریمه تأخیر در ماده ۷ قرارداد ۱۴۰۵ چه میزان تعیین شده است؟",
        options: [
          "۵ درصد کل مبلغ قرارداد",
          "۱۰ درصد مبلغ همان فاز عملیاتی",
          "۲۰ درصد مبلغ فاز نهایی",
          "بدون سقف و به‌صورت نامحدود",
        ],
        correctIndex: 1,
        explanation:
          "بند ۷-۱ جریمه را معادل ۰.۵ درصد هفتگی تا سقف ۱۰ درصد مبلغ همان فاز تعیین کرده است.",
        sourceTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
      },
      {
        id: "q3",
        question: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزار محلی در چه ماهی پیش‌بینی شده است؟",
        options: ["ماه چهارم", "ماه هفتم", "ماه یازدهم", "ماه بیست‌وچهارم"],
        correctIndex: 2,
        explanation:
          "در شیت زمان‌بندی فایل برآورد مالی، ماه یازدهم به عنوان نقطه سر‌به‌سر ثبت شده است.",
        sourceTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx",
      },
    ],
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
          "استناد دقیق به شماره صفحه و بند اصلی برای هر پاسخ",
        ],
        takeaway: "امنیت پیش‌فرض بدون کاهش بهره‌وری پژوهشگران",
      },
      {
        id: "s2",
        title: "بازگشت سرمایه در کمتر از یک سال",
        subtitle: "اسلاید ۲ از ۳ · تحلیل مالی",
        bullets: [
          "کاهش ۶۴ درصدی هزینه‌های سه‌ساله برای تیم ۴۰ نفره",
          "رسیدن به نقطه سر‌به‌سر در ماه یازدهم پس از بهره‌برداری",
          "حذف هزینه‌های توکن متغیر و وابستگی به یک فروشنده",
        ],
        takeaway: "هزینه پیش‌بینی‌پذیر و دارایی سخت‌افزاری پایدار",
      },
      {
        id: "s3",
        title: "فراتر از پرسش‌وپاسخ: ویرایش اسناد",
        subtitle: "اسلاید ۳ از ۳ · نقشه راه عملیاتی",
        bullets: [
          "تولید نسخه اصلاحی قراردادهای Word با ردیابی تغییرات",
          "تکمیل خودکار پرسش‌نامه‌های امنیتی Excel با نقل‌قول دقیق",
          "حفظ همیشگی نسخه اصلی سند بدون بازنویسی مخرب",
        ],
        takeaway: "تبدیل مستقیم پژوهش به خروجی آماده تحویل",
      },
    ],
  },
];

export const INITIAL_REDLINE_CLAUSES: RedlineClause[] = [
  {
    id: "rc-1",
    clauseNumber: "۴-۲",
    heading: "محدوده پردازش محلی و استثنای مدل‌های تأییدشده",
    originalText:
      "پیمانکار مجاز است در موارد اضطراری جهت افزایش سرعت پاسخ‌گویی، بخشی از متون را از طریق سرویس‌های ابری بین‌المللی پردازش نماید.",
    proposedText:
      "کلیه مراحل پردازش، نمایه‌سازی و استنتاج مدل باید به‌صورت انحصاری روی زیرساخت درون‌سازمانی کارفرما انجام شود و هرگونه اتصال به درگاه خارجی منوط به ثبت در فهرست مجاز خروجی و تأیید کتبی واحد امنیت اطلاعات است.",
    rationale:
      "تطبیق مستقیم با بخش ۲ گزارش ممیزی امنیت و حذف ابهام عبارت «موارد اضطراری».",
    playbookRef: "شیوه‌نامه امنیت سازمانی · بند ۲-۱",
    riskLevel: "بالا",
    comment: "درخواست طرف مقابل: در صورت نیاز به مدل ابری، فقط از فهرست میزبان‌های تأییدشده استفاده شود.",
    internalNote: "یادداشت داخلی واحد امنیت: پذیرش این اصلاح برای عبور از ممیزی سالانه الزامی است.",
    decision: "pending",
  },
  {
    id: "rc-2",
    clauseNumber: "۷-۱",
    heading: "دوره تنفس رفع نقص پیش از اعمال حق فسخ",
    originalText:
      "تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز، حق فسخ فوری و بی‌قیدوشرط را برای کارفرما ایجاد می‌کند.",
    proposedText:
      "در صورت تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز، کارفرما پس از ارسال اخطار کتبی و اعطای مهلت ۱۰ روزه رفع نقص، حق فسخ یک‌طرفه قرارداد و مطالبه خسارت تا سقف ۱۰ درصد مبلغ همان فاز را خواهد داشت.",
    rationale:
      "ایجاد رویه شفاف اخطار کتبی و هم‌راستایی با سقف جریمه تأخیر مصوب هیئت‌مدیره.",
    playbookRef: "دستورالعمل قراردادهای فناوری · بند ۷",
    riskLevel: "متوسط",
    comment: "تیم حقوقی هر دو طرف با مهلت ۱۰ روزه رفع نقص موافقت اولیه دارند.",
    internalNote: "یادداشت داخلی حقوقی: مهلت کمتر از ۷ روز با فرآیند آزمایش پذیرش سازگار نیست.",
    decision: "pending",
  },
  {
    id: "rc-3",
    clauseNumber: "۹-۳",
    heading: "انتقال مالکیت فکری افزونه‌ها و قالب‌های خروجی",
    originalText:
      "کدهای توسعه‌یافته در پروژه تحت مالکیت مشترک کارفرما و پیمانکار باقی می‌ماند.",
    proposedText:
      "کلیه حقوق مالکیت فکری افزونه‌های اختصاصی، اسکریپت‌های تبدیل سند و مدل‌های تنظیم‌شده پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل شده و هسته متن‌باز تحت مجوز Apache-2.0 حفظ می‌شود.",
    rationale:
      "شفاف‌سازی مرز میان هسته متن‌باز لنز و سفارشی‌سازی‌های اختصاصی سازمان.",
    playbookRef: "سیاست مالکیت فکری · بند ۹",
    riskLevel: "بالا",
    comment: "تفکیک لایه متن‌باز از مالکیت اختصاصی از اختلافات آتی جلوگیری می‌کند.",
    internalNote: "یادداشت داخلی: مورد تأیید مدیر فنی و وکیل شرکت.",
    decision: "accepted",
  },
];

export const INITIAL_QUESTIONNAIRE_ROWS: QuestionnaireRow[] = [
  {
    id: "qr-1",
    rowNumber: 1,
    category: "حاکمیت داده",
    question: "آیا تمام ارتباطات خروجی شبکه در پیکربندی پیش‌فرض مسدود هستند؟",
    answer: "بله",
    detail: "در حالت پیش‌فرض (Air-Gapped) هیچ ترافیک خروجی برقرار نمی‌شود و هر میزبان نیازمند رضایت صریح است.",
    quote:
      "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
    sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
    confidence: "بالا",
    confirmed: true,
    needsReview: false,
  },
  {
    id: "qr-2",
    rowNumber: 2,
    category: "رمزنگاری و ذخیره‌سازی",
    question: "کلیدهای API و نمایه‌های برداری چگونه روی سیستم محلی محافظت می‌شوند؟",
    answer: "بله",
    detail: "نمایه‌ها در SQLite محلی (FTS5 + sqlite-vec) با WAL و کلیدها با رمزنگاری پوششی کلیددان سیستم‌عامل نگهداری می‌شوند.",
    quote:
      "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند و کلیدهای API احتمالی با رمزنگاری پوششی متصل به کلیددان سیستم‌عامل محافظت می‌گردند.",
    sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
    confidence: "بالا",
    confirmed: false,
    needsReview: false,
  },
  {
    id: "qr-3",
    rowNumber: 3,
    category: "ممیزی و استنادپذیری",
    question: "آیا پاسخ‌های تولیدی به شماره صفحه و قطعه دقیق منبع ارجاع می‌دهند؟",
    answer: "بله",
    detail: "هر پاسخ به قطعه دقیق منبع، شماره صفحه و عنوان سند متصل است تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
    quote:
      "هر پاسخ تولیدشده توسط دستیار سازمانی باید به قطعه دقیق منبع، شماره صفحه و نسخه سند ارجاع دهد تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
    sourceTitle: "راهنمای استاندارد حاکمیت داده در سازمان‌های مالی",
    confidence: "بالا",
    confirmed: false,
    needsReview: false,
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
    needsReview: true,
  },
];

export const INITIAL_JOB_PACKS: JobPack[] = [
  {
    id: "pack-contract-redline",
    name: "بسته بازبینی و اصلاح قرارداد (Word)",
    kind: "word-clauses/1",
    version: "۱.۴",
    description: "تحلیل بندبه‌بند قرارداد در برابر شیوه‌نامه حقوقی با ردیابی تغییرات و یادداشت داخلی.",
    installedAt: "بسته پیش‌فرض",
    builtIn: true,
  },
  {
    id: "pack-security-q",
    name: "بسته پرسش‌نامه امنیتی (Excel)",
    kind: "workbook-rows/1",
    version: "۱.۲",
    description: "پاسخ‌گویی خودکار ردیف‌به‌ردیف به پرسش‌نامه‌های ارزیابی ریسک با نقل‌قول دقیق از اسناد سیاست.",
    installedAt: "بسته پیش‌فرض",
    builtIn: true,
  },
];

export const INITIAL_WORKSPACES: WorkspaceRecord[] = [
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
      excludedDocumentIds: [],
    },
    threads: INITIAL_THREADS,
    artifacts: INITIAL_ARTIFACTS,
    redlines: INITIAL_REDLINE_CLAUSES,
    questionnaireRows: INITIAL_QUESTIONNAIRE_ROWS,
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
        allowUploads: true,
      },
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
            text: "در صفحه‌نمایش‌های کوچک، جابه‌جایی میان گفت‌وگو، لنز شواهد و منابع فعال باید بدون فشرده‌سازی ارتفاع و با دکمه‌های حداقل ۴۴ پیکسلی انجام شود.",
          },
        ],
      },
    ],
    scope: {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    },
    threads: [
      {
        id: "thread-ws2-1",
        title: "چک‌لیست کیفیت رابط موبایل و تبلت",
        updatedAt: "دیروز · ۱۹:۱۰",
        mode: "grounded",
        messages: [],
      },
    ],
    artifacts: [],
    redlines: [],
    questionnaireRows: [],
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
        description: "گزارش‌های FBS، HbA1c، پروفایل چربی و MRI",
      },
      {
        id: "folder-rx",
        name: "خلاصه پرونده و داروها",
        parentId: null,
        description: "دوز مصرفی، تداخلات دارویی و پیگیری پزشک متخصص",
      },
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
        summary:
          "جدول نتایج آزمایش خون ناشتا شامل FBS، HbA1c، کراتینین، eGFR و TSH با بازه مرجع استاندارد.",
        chunks: [
          {
            id: "ch-med-1",
            position: 0,
            section: "جدول نتایج بیوشیمی و هماتولوژی",
            headingPath: "گزارش آزمایش خون > بیوشیمی و قند",
            pageLabel: "صفحه ۱ · جدول آزمایش",
            isTable: true,
            llmContext:
              "بخش آزمایش خون ناشتا و قند سه ماهه (FBS, HbA1c, fasting blood sugar, هموگلوبین گلیکوزیله) و عملکرد کلیه (Creatinine, eGFR) بیمار ۴۴۲۱.",
            text: "| شاخص آزمایش | مقدار ثبت‌شده | واحد | بازه مرجع | وضعیت |\n| --- | --- | --- | --- | --- |\n| FBS (قند خون ناشتا) | 138 | mg/dL | 70 - 99 | بالا |\n| HbA1c (قند سه‌ماهه) | 6.9 | % | < 5.7 | بالا (پیش‌دیابت/کنترل مرزی) |\n| Creatinine (کراتینین) | 1.05 | mg/dL | 0.7 - 1.3 | طبیعی |\n| eGFR | 78 | mL/min/1.73m2 | > 60 | طبیعی |\n| TSH | 2.4 | mIU/L | 0.4 - 4.0 | طبیعی |",
          },
          {
            id: "ch-med-2",
            position: 1,
            section: "توصیه دارویی و پیگیری متخصص غدد",
            headingPath: "گزارش آزمایش خون > طرح درمان و داروها",
            pageLabel: "صفحه ۲ · نسخه",
            llmContext:
              "برنامه دارویی بیمار شامل قرص Metformin 500mg متفورمین، آتورواستاتین Atorvastatin 20mg و زمان تکرار آزمایش سه‌ماهه.",
            text: "با توجه به افزایش HbA1c به ۶.۹ درصد و قند خون ناشتای ۱۳۸، شروع داروی Metformin 500mg روزی دو نوبت همراه وعده غذایی و ادامه Atorvastatin 20mg شب‌ها تجویز شد. در صورت بروز علائم گوارشی یا افت قند، دوز به ۵۰۰ میلی‌گرم شبانه کاهش یابد و آزمایش HbA1c پس از ۱۲ هفته تکرار گردد.",
          },
        ],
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
            llmContext:
              "گزارش ام آر آی کمر و بیرون‌زدگی دیسک L4-L5 و L5-S1، تنگی کانال نخاعی (spinal canal stenosis) و درد سیاتیک.",
            text: "در سطح L4-L5 بیرون‌زدگی خفیف دیسک (Mild posterior disc bulging) بدون فشار شدید روی ریشه عصبی مشاهده می‌شود. در سطح L5-S1 فتق مرکزی دیسک با تماس ملایم با ریشه S1 چپ وجود دارد. علائم شکستگی یا ضایعه فضاگیر مشاهده نشد و درمان محافظه‌کارانه با فیزیوتراپی و ورزش‌های تقویتی کمر توصیه می‌گردد.",
          },
        ],
      },
    ],
    scope: {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    },
    threads: [
      {
        id: "thread-med-1",
        title: "بررسی قند خون ناشتا، HbA1c و دوز متفورمین",
        updatedAt: "امروز · ۱۰:۱۵",
        mode: "grounded",
        messages: [],
      },
    ],
    artifacts: [],
    redlines: [],
    questionnaireRows: [],
  },
];

export const INITIAL_MODELS: ModelOption[] = [
  {
    id: "qwen3-8b-local",
    slot: "text_gen",
    name: "Qwen3 8B Instruct (GGUF · Q4_K_M)",
    provider: "محلی (llama.cpp)",
    quantization: "۴ بیتی بهینه",
    ramRequirement: "۶.۲ گیگابایت رم",
    contextWindow: "۳۲٬۰۰۰ توکن",
    isLocal: true,
    recommended: true,
  },
  {
    id: "gemma3-12b-local",
    slot: "text_gen",
    name: "Gemma 3 12B Persian-Ready (GGUF)",
    provider: "محلی (llama.cpp)",
    quantization: "۴ بیتی متعادل",
    ramRequirement: "۸.۸ گیگابایت رم",
    contextWindow: "۶۴٬۰۰۰ توکن",
    isLocal: true,
  },
  {
    id: "gemini-4-hydrogen",
    slot: "text_gen",
    name: "درگاه امن ابری (Gemini 4 Hydrogen)",
    provider: "دور (API امن)",
    quantization: "دقیق ابری",
    ramRequirement: "صفر (اجرای سرور)",
    contextWindow: "۱٬۰۰۰٬۰۰۰ توکن",
    isLocal: false,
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
    recommended: true,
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
    recommended: true,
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
    recommended: true,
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
    recommended: true,
  },
];

export const INITIAL_SELECTED_MODELS: Record<
  "text_gen" | "image_gen" | "audio_gen" | "speech_to_text" | "embedder",
  string
> = {
  text_gen: "qwen3-8b-local",
  image_gen: "flux-schnell-local",
  audio_gen: "kokoro-82m-local",
  speech_to_text: "whisper-v3-turbo",
  embedder: "bge-m3-embedder",
};

export const INITIAL_CONNECTIONS: ApiConnection[] = [
  {
    id: "conn-ollama",
    name: "سرور محلی Ollama",
    kind: "ollama",
    baseUrl: "http://127.0.0.1:11434/v1",
    status: "connected",
    enabled: true,
    modelsCount: 4,
  },
  {
    id: "conn-vllm",
    name: "درگاه سازمانی OpenAI-Compatible (vLLM)",
    kind: "openai-compatible",
    baseUrl: "https://llm.internal.corp/v1",
    status: "untested",
    enabled: false,
    modelsCount: 2,
  },
  {
    id: "conn-chatgpt",
    name: "اشتراک ChatGPT / Codex (OAuth اختیاری)",
    kind: "chatgpt-subscription",
    baseUrl: "https://api.openai.com/v1",
    status: "untested",
    enabled: false,
    modelsCount: 3,
  },
];

export const INITIAL_EGRESS_HOSTS: EgressHost[] = [
  {
    id: "eg-hf",
    host: "huggingface.co",
    purpose: "جست‌وجو و دریافت وزن مدل‌های محلی GGUF",
    allowed: false,
  },
  {
    id: "eg-searx",
    host: "search.internal.local",
    purpose: "جست‌وجوی وب خصوصی از طریق سرور SearXNG سازمان",
    allowed: true,
  },
  {
    id: "eg-gh",
    host: "api.github.com",
    purpose: "بررسی نسخه‌های امضاشده به‌روزرسانی نرم‌افزار",
    allowed: false,
  },
];

export const INITIAL_PLUGINS: PluginServer[] = [
  {
    id: "pl-web",
    name: "خوانشگر وب و رونوشت ویدیو (داخلی)",
    description: "استخراج متن صفحات وب و زیرنویس ویدیوها با اتصال مستقیم کاربر",
    transport: "داخلی · بدون مجوز",
    enabled: true,
    verified: true,
  },
  {
    id: "pl-deepwiki",
    name: "DeepWiki MCP",
    description: "جست‌وجوی مستندات مخازن کد و معماری نرم‌افزار در حالت عامل هوشمند",
    transport: "MCP · Streamable HTTP",
    url: "https://mcp.deepwiki.com/mcp",
    enabled: false,
    verified: true,
  },
  {
    id: "pl-notion",
    name: "همگام‌ساز اسناد Notion",
    description: "ورود انتخابی یادداشت‌ها و ویکی تیمی به کتابخانه محلی",
    transport: "MCP · OAuth محلی",
    url: "https://mcp.notion.com/mcp",
    enabled: false,
    verified: true,
  },
];

export const INITIAL_PERSIAN_RAG_CONFIG: PersianRagConfig = {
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
      createdAt: "پیش‌فرض سامانه",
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
      createdAt: "پروفایل آماده محلی",
    },
  ],
  utilityLlm: {
    providerKind: "gemini",
    baseUrl: "http://127.0.0.1:11434/v1",
    modelId: "gemini-4-hydrogen",
    enabled: true,
  },
  visionParseLlm: {
    providerKind: "gemini",
    baseUrl: "http://127.0.0.1:11434/v1",
    modelId: "gemini-4-hydrogen",
    enabled: true,
  },
  reranker: {
    providerKind: "llm_listwise",
    baseUrl: "http://127.0.0.1:8080/rerank",
    modelId: "BAAI/bge-reranker-v2-m3",
    enabled: true,
    candidatePool: 16,
  },
  enableContextualChunking: true,
  enableNeighborExpansion: true,
  neighborWindowSize: 1,
  topK: 5,
  parentMaxTokens: 1400,
  childMaxTokens: 340,
  enableSemanticBoundarySplit: true,
  enableFullSchemaExtraction: true,
  privacyCloudGate: "warn",
};
