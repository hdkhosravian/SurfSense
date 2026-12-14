import type { FolderItem, GlobalLibraryState, SourceDocument } from "../types";
import { DEFAULT_GLOBAL_QUOTA_BYTES } from "./policy-engine";

export const INITIAL_GLOBAL_FOLDERS: FolderItem[] = [
  {
    id: "gfolder-policies",
    name: "سیاست‌ها و استانداردهای سازمانی",
    parentId: null,
    description:
      "پوشه والد مرجع سازمان — بارگذاری مستقیم قفل است؛ اسناد مصوب را در زیرپوشه‌ها نگهداری کنید.",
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
      inheritPoliciesToChildren: true,
    },
  },
  {
    id: "gfolder-policies-security",
    name: "امنیت اطلاعات و انطباق",
    parentId: "gfolder-policies",
    description:
      "آیین‌نامه‌های مصوب امنیت اطلاعات و حاکمیت داده (محافظت حذف فعال، فقط PDF و DOCX).",
    allowUploads: true,
    policy: {
      allowUploads: true,
      readOnly: false,
      preventDelete: true,
      allowedFormats: ["pdf", "docx", "markdown", "note"],
      maxFileSizeMb: 15,
      maxTotalSizeMb: 80,
      maxFiles: 40,
      defaultSharedToWorkspaces: true,
      inheritPoliciesToChildren: true,
    },
  },
  {
    id: "gfolder-policies-templates",
    name: "الگوهای قراردادی و حقوقی مرجع",
    parentId: "gfolder-policies",
    description:
      "بندهای استاندارد محرمانگی، مالکیت فکری و SLA قابل استناد در تمام پرونده‌ها.",
    allowUploads: true,
    policy: {
      allowUploads: true,
      readOnly: false,
      preventDelete: false,
      allowedFormats: ["docx", "pdf", "markdown", "note"],
      maxFileSizeMb: 20,
      maxTotalSizeMb: 100,
      maxFiles: 50,
      defaultSharedToWorkspaces: true,
      inheritPoliciesToChildren: true,
    },
  },
  {
    id: "gfolder-data",
    name: "داده‌های پایه و تعرفه‌ها",
    parentId: null,
    description:
      "جداول نرخ‌نامه، شاخص‌های مالی و فایل‌های اکسل مشترک بین فضاهای کاری.",
    allowUploads: true,
    policy: {
      allowUploads: true,
      readOnly: false,
      preventDelete: false,
      allowedFormats: ["xlsx", "csv", "pdf", "markdown"],
      maxFileSizeMb: 20,
      maxTotalSizeMb: 100,
      maxFiles: 60,
      defaultSharedToWorkspaces: true,
      inheritPoliciesToChildren: true,
    },
  },
  {
    id: "gfolder-staging",
    name: "پیش‌نویس و بررسی اولیه (غیرمشترک)",
    parentId: null,
    description:
      "منطقه قرنطینه و بازبینی: فایل‌های این پوشه تا پیش از انتقال به پوشه‌های اصلی وارد گفت‌وگوهای فضاهای کاری نمی‌شوند.",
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
      inheritPoliciesToChildren: true,
    },
  },
];

export const INITIAL_GLOBAL_DOCUMENTS: SourceDocument[] = [
  {
    id: "gdoc-iso27001-policy",
    title: "سیاست جامع امنیت اطلاعات و کنترل دسترسی سازمانی ۱۴۰۵.pdf",
    format: "pdf",
    folderId: "gfolder-policies-security",
    folderPath: "سیاست‌ها و استانداردهای سازمانی / امنیت اطلاعات و انطباق",
    origin: "global",
    originLabel: "مخزن سراسری",
    contentSha256:
      "7c8e9b4a2f1d6c5e8a3b7d9f0c2e4a6b8d1f3a5c7e9b2d4f6a8c0e2a4b6d8f01",
    preventDelete: true,
    status: "ready",
    sizeBytes: 1_240_000,
    updatedAt: "امروز · ۱۰:۱۵",
    jalaliDate: "۱۴۰۵/۰۱/۱۵",
    isoDate: "2026-04-04",
    documentCategory: "corporate",
    summary:
      "سند مرجع سازمانی شامل الزامات رمزنگاری AES-256-GCM، سیاست نگهداری ۳ ساله لاگ‌های ممیزی، تأیید هویت دومرحله‌ای و منع ارسال داده محرمانه به سرویس‌های عمومی.",
    chunks: [
      {
        id: "gch-sec-1",
        section: "ماده ۲ — رمزنگاری داده‌ها در حالت ذخیره و انتقال",
        pageLabel: "صفحه ۴ · بند ۲-۱",
        text: "کلیه اسناد طبقه‌بندی‌شده سازمانی باید با الگوریتم AES-256-GCM و کلید اختصاصی کاربر رمزنگاری شوند. دوره بازبینی و چرخش کلیدهای رمزنگاری (DEK) حداکثر ۹۰ روز است و هر چرخش باید در گزارش ممیزی غیرقابل‌تغییر ثبت گردد.",
      },
      {
        id: "gch-sec-2",
        section: "ماده ۵ — قوانین نگهداری و حذف ایمن اسناد",
        pageLabel: "صفحه ۹ · بند ۵-۳",
        text: "حذف مستقیم اسناد مرجع مجاز نیست؛ تمامی اسناد ابتدا به سطل بازیافت منتقل می‌شوند و حذف دائمی اسناد دارای محافظت قانونی (Legal Hold) تنها پس از تأیید هویت مجدد (Step-Up) مجاز خواهد بود.",
      },
    ],
  },
  {
    id: "gdoc-master-nda-playbook",
    title: "راهنمای استاندارد بندهای محرمانگی و مالکیت فکری (Playbook).docx",
    format: "docx",
    folderId: "gfolder-policies-templates",
    folderPath: "سیاست‌ها و استانداردهای سازمانی / الگوهای قراردادی و حقوقی مرجع",
    origin: "global",
    originLabel: "مخزن سراسری",
    contentSha256:
      "4a1f9c2e7b5d8a0c3e6f9b1d4a7c0e3f6b9d2a5c8e1f4a7b0d3e6f9a2c5b8d12",
    preventDelete: false,
    status: "ready",
    sizeBytes: 512_000,
    updatedAt: "دیروز · ۱۶:۴۰",
    jalaliDate: "۱۴۰۵/۰۲/۱۰",
    isoDate: "2026-04-30",
    documentCategory: "legal",
    summary:
      "الگوی مصوب کمیته حقوقی برای سقف خسارت قراردادی (۱۰۰٪ مبلغ قرارداد)، مهلت اعلان نقض امنیت (حداکثر ۲۴ ساعت) و مالکیت انحصاری کارفرما بر خروجی‌های مدل.",
    chunks: [
      {
        id: "gch-nda-1",
        section: "بند استاندارد ۳ — اعلان رخداد امنیتی",
        pageLabel: "صفحه ۲ · بند ۳-۱",
        text: "پیمانکار مکلف است هرگونه دسترسی غیرمجاز یا رخداد امنیتی مرتبط با داده‌های کارفرما را حداکثر ظرف ۲۴ ساعت به‌صورت کتبی به مدیر امنیت اطلاعات اعلام کند.",
      },
      {
        id: "gch-nda-2",
        section: "بند استاندارد ۶ — سقف مسئولیت و جبران خسارت",
        pageLabel: "صفحه ۵ · بند ۶-۲",
        text: "سقف مسئولیت قراردادی پیمانکار در قبال نقض محرمانگی نباید کمتر از ۱۰۰ درصد مبلغ کل قرارداد باشد و موارد نقض عمدی یا افشای داده مشمول سقف محدودیت خسارت نخواهد بود.",
      },
    ],
  },
  {
    id: "gdoc-staging-draft-note",
    title: "پیش‌نویس بخشنامه داخلی ذخیره ابری (در انتظار تصویب)",
    format: "note",
    folderId: "gfolder-staging",
    folderPath: "پیش‌نویس و بررسی اولیه (غیرمشترک)",
    origin: "global",
    originLabel: "مخزن سراسری",
    contentSha256:
      "9f2e1d0c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2910",
    preventDelete: false,
    status: "ready",
    sizeBytes: 18_400,
    updatedAt: "۲ روز پیش",
    summary:
      "این پیش‌نویس در پوشه غیرمشترک نگهداری می‌شود و تا زمان انتقال به پوشه سیاست‌های مصوب، در گفت‌وگوهای فضاهای کاری استفاده نخواهد شد.",
    chunks: [
      {
        id: "gch-stage-1",
        section: "یادداشت بازبینی داخلی",
        pageLabel: "پیش‌نویس",
        text: "این متن صرفاً برای بازبینی اولیه در مخزن سراسری ذخیره شده است و به دلیل قرارگیری در پوشه «پیش‌نویس و بررسی اولیه» به‌طور خودکار از دامنه پژوهش فضاهای کاری خارج است.",
      },
    ],
  },
];

export const INITIAL_GLOBAL_LIBRARY: GlobalLibraryState = {
  id: "main",
  name: "مخزن سراسری",
  description:
    "مرکز امن مدیریت فایل‌ها و پوشه‌های مشترک در دسترس تمامی فضاهای کاری، گفت‌وگوها و ابزارها",
  updatedAt: "هم‌اکنون",
  quotaLimitBytes: DEFAULT_GLOBAL_QUOTA_BYTES,
  folders: INITIAL_GLOBAL_FOLDERS,
  trashedFolders: [],
  documents: INITIAL_GLOBAL_DOCUMENTS,
  trashedDocuments: [],
};
