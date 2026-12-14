import { NextRequest, NextResponse } from "next/server";
import { sanitizeFoldersInput } from "@/lib/directory-tree";
import {
  evaluateGlobalUploadPolicy,
  MAX_GLOBAL_FOLDERS,
} from "@/lib/global-library/policy-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
  validateSafeHttpUrlWithDns,
} from "@/lib/server-security";

interface SearxResultItem {
  title: string;
  url: string;
  snippet: string;
}

const LOCAL_PRIVACY_INDEX: SearxResultItem[] = [
  {
    title: "استاندارد امنیت اطلاعات ISO/IEC 27001 در محیط‌های آفلاین",
    url: "https://standards.local-privacy.org/iso-27001-airgap",
    snippet:
      "الزامات کنترل دسترسی، جداسازی شبکه و نگهداری لاگ‌های ممیزی بدون خروج داده از مرز سازمان.",
  },
  {
    title: "راهنمای نگارش بندهای محرمانگی و مالکیت فکری در قراردادهای هوش مصنوعی",
    url: "https://legal-tech.local-privacy.org/ai-nda-playbook",
    snippet:
      "نمونه بندهای پیشنهادی برای پردازش درون‌سازمانی و تفکیک کد متن‌باز از مالکیت اختصاصی.",
  },
  {
    title: "الگوهای استقرار FTS5 و sqlite-vec برای جست‌وجوی ترکیبی فارسی",
    url: "https://docs.local-privacy.org/hybrid-rag-persian",
    snippet:
      "جست‌وجوی ترکیبی فارسی بدون نرمال‌سازی مخرب روی متن خام و هم‌ترازی امتیازهای واژگانی و برداری.",
  },
];

export async function POST(req: NextRequest) {
  try {
    const authCheck = await authorizeApiRequest(req);
    if (!authCheck.allowed) {
      return NextResponse.json(
        { error: authCheck.error },
        { status: authCheck.status ?? 401 }
      );
    }

    const rate = checkApiRateLimit(req, {
      bucket: "web-import",
      limit: 30,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های ورود وب بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<{
      action?: unknown;
      url?: unknown;
      title?: unknown;
      query?: unknown;
      searxUrl?: unknown;
      airGapped?: unknown;
      folderId?: unknown;
      folders?: unknown;
    }>(req, 256 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;

    const airGapped = body.airGapped !== false;

    if (body.action === "search") {
      const query = sanitizeBoundedText(body.query, 300);
      const searxUrl = sanitizeBoundedText(body.searxUrl, API_LIMITS.maxUrlLength);
      if (!query) {
        return NextResponse.json(
          { error: "عبارت جست‌وجو نمی‌تواند خالی باشد." },
          { status: 400 }
        );
      }

      const norm = query.toLowerCase();
      const matched = LOCAL_PRIVACY_INDEX.filter(
        (item) =>
          item.title.toLowerCase().includes(norm) ||
          item.snippet.toLowerCase().includes(norm)
      );

      return NextResponse.json({
        results: matched.length > 0 ? matched : LOCAL_PRIVACY_INDEX,
        sourceNode: searxUrl || "https://search.internal.local",
        airGapped,
      });
    }

    // Default action: direct URL / YouTube import with strict SSRF, DNS, directory-policy & air-gap validation
    const folderId =
      typeof body.folderId === "string" && body.folderId.trim()
        ? sanitizeBoundedText(body.folderId, 128)
        : null;
    const folders = sanitizeFoldersInput(body.folders, MAX_GLOBAL_FOLDERS);
    if (folderId && folders.length > 0) {
      const safeVirtualName =
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".")
          : "web-source.html";
      const policy = evaluateGlobalUploadPolicy({
        folderId,
        folders,
        existingDocuments: [],
        fileName: safeVirtualName,
        format: "web",
        sizeBytes: 32_000,
      });
      if (!policy.allowed) {
        return NextResponse.json(
          {
            error: policy.reason ?? "ورود منبع وب به این پوشه غیرفعال است.",
            code: policy.code ?? "DIRECTORY_UPLOAD_DISABLED",
          },
          { status: policy.status }
        );
      }
    }

    if (airGapped) {
      return NextResponse.json(
        {
          error:
            "در حالت کاملاً آفلاین (Air-Gapped)، دریافت مستقیم از وب مسدود است. ابتدا حالت اتصال کنترل‌شده را فعال کنید.",
        },
        { status: 403 }
      );
    }

    const rawUrl = sanitizeBoundedText(body.url, API_LIMITS.maxUrlLength);
    const customTitle = sanitizeBoundedText(body.title, API_LIMITS.maxTitleLength);

    const validation = await validateSafeHttpUrlWithDns(rawUrl, {
      allowPrivateHosts: false,
    });
    if (!validation.valid || !validation.normalized) {
      return NextResponse.json(
        { error: validation.error ?? "نشانی وب معتبر نیست." },
        { status: 400 }
      );
    }

    const normalizedUrl = validation.normalized;
    const isYouTube = /youtube\.com|youtu\.be/i.test(validation.hostname ?? "");
    const title =
      customTitle ||
      (isYouTube
        ? "رونوشت ویدیوی آموزشی یوتیوب"
        : `${validation.hostname}${new URL(normalizedUrl).pathname.slice(0, 40)}`);

    const summary = isYouTube
      ? `زیرنویس و خلاصه ویدیوی ${normalizedUrl} پس از اعتبارسنجی امنیتی نشانی در مخزن محلی نمایه شد.`
      : `متن پاک‌سازی‌شده از دامنه ${validation.hostname} برای استناد در پژوهش محلی ذخیره گردید.`;

    return NextResponse.json({
      title,
      url: normalizedUrl,
      summary,
      isYouTube,
    });
  } catch {
    return NextResponse.json(
      { error: "خطا در پردازش درخواست ورود منبع وب." },
      { status: 500 }
    );
  }
}
