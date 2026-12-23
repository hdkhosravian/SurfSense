"use client";

import "./globals.css";

/** Replaces the root layout when the layout itself fails, so it brings its own html and body. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background p-6 text-center text-foreground">
        <h1 className="text-base font-bold">سامانه باز نشد</h1>
        <p className="text-sm">صفحه را دوباره بارگذاری کنید؛ اگر خطا تکرار شد، به مدیر سامانه خبر دهید.</p>
        <button type="button" onClick={reset} className="rounded-lg border px-4 py-2 text-sm">
          تلاش دوباره
        </button>
      </body>
    </html>
  );
}
