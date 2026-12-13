import { NextRequest, NextResponse } from "next/server";
import { sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
  validateSafeHttpUrlWithDns,
} from "@/lib/server-security";

export async function POST(req: NextRequest) {
  try {
    const authCheck = await authorizeApiRequest(req);
    if (!authCheck.allowed) {
      return NextResponse.json(
        { status: "error", message: authCheck.error },
        { status: authCheck.status ?? 401 }
      );
    }

    const rate = checkApiRateLimit(req, {
      bucket: "connections-test",
      limit: 20,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { status: "error", message: "تعداد تست‌های اتصال بیش از حد مجاز است؛ لحظاتی دیگر تلاش کنید." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<{
      name?: unknown;
      baseUrl?: unknown;
      kind?: unknown;
      airGapped?: unknown;
    }>(req, 16 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { status: "error", message: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;

    const name = sanitizeBoundedText(body.name, 120) || "اتصال API";
    const baseUrl = sanitizeBoundedText(body.baseUrl, 500);
    // Secure default: air-gapped is ON unless explicitly disabled
    const airGapped = body.airGapped !== false;

    const validation = await validateSafeHttpUrlWithDns(baseUrl, {
      allowPrivateHosts: true,
      skipDnsInOffline: airGapped,
    });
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

    // Perform a lightweight live readiness probe (/models or /api/tags)
    const probeBase = validation.normalized.replace(/\/+$/, "");
    const probeUrl =
      body.kind === "ollama"
        ? probeBase.endsWith("/v1")
          ? `${probeBase}/models`
          : `${probeBase}/api/tags`
        : `${probeBase}/models`;

    try {
      const probeRes = await fetch(probeUrl, {
        method: "GET",
        signal: AbortSignal.timeout(4500),
        redirect: "error",
      });
      if (!probeRes.ok && probeRes.status !== 401 && probeRes.status !== 403) {
        return NextResponse.json({
          status: "error",
          normalizedUrl: validation.normalized,
          isLocalEndpoint: Boolean(validation.isInternal),
          message: `درگاه «${name}» با کد HTTP ${probeRes.status} پاسخ داد و آماده نیست.`,
        });
      }
      return NextResponse.json({
        status: "connected",
        normalizedUrl: validation.normalized,
        isLocalEndpoint: Boolean(validation.isInternal),
        message:
          probeRes.status === 401 || probeRes.status === 403
            ? `درگاه «${name}» در دسترس است (احراز هویت سرور از طریق متغیر محیطی انجام می‌شود).`
            : validation.isInternal
              ? `درگاه محلی «${name}» متصل، پاسخ‌گو و با سیاست ایزوله سازگار است.`
              : `درگاه مجاز «${name}» بررسی شد و پاسخ‌گو است.`,
      });
    } catch {
      return NextResponse.json({
        status: "error",
        normalizedUrl: validation.normalized,
        isLocalEndpoint: Boolean(validation.isInternal),
        message: `امکان برقراری ارتباط واقعی با «${name}» (${validation.hostname}) وجود ندارد. از روشن‌بودن سرویس مطمئن شوید.`,
      });
    }
  } catch {
    return NextResponse.json(
      { status: "error", message: "خطا در بررسی وضعیت اتصال." },
      { status: 500 }
    );
  }
}
