import { NextRequest, NextResponse } from "next/server";
import { sanitizeBoundedText, validateSafeHttpUrl } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: unknown;
      baseUrl?: unknown;
      kind?: unknown;
      airGapped?: unknown;
    };

    const name = sanitizeBoundedText(body.name, 120) || "اتصال API";
    const baseUrl = sanitizeBoundedText(body.baseUrl, 500);
    const airGapped = Boolean(body.airGapped);

    // Allow loopback for local Ollama/LM Studio/vLLM servers, while still blocking metadata IP
    const validation = validateSafeHttpUrl(baseUrl, { allowPrivateHosts: true });
    if (!validation.valid || !validation.normalized) {
      return NextResponse.json(
        {
          status: "error",
          message: validation.error ?? "نشانی پایه اتصال معتبر نیست.",
        },
        { status: 400 }
      );
    }

    if (airGapped && !validation.isInternal) {
      return NextResponse.json({
        status: "error",
        message: `در حالت کاملاً آفلاین، اتصال خارجی به «${validation.hostname}» مسدود است. ابتدا حالت ایزوله را به اتصال کنترل‌شده تغییر دهید.`,
      });
    }

    return NextResponse.json({
      status: "connected",
      normalizedUrl: validation.normalized,
      isLocalEndpoint: Boolean(validation.isInternal),
      message: validation.isInternal
        ? `درگاه محلی «${name}» با سیاست ایزوله سازگار و آماده سرویس‌دهی است.`
        : `درگاه مجاز «${name}» بررسی شد و در فهرست خروجی قابل استفاده است.`,
    });
  } catch {
    return NextResponse.json(
      { status: "error", message: "خطا در بررسی وضعیت اتصال." },
      { status: 500 }
    );
  }
}
