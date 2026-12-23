"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main role="alert" className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-base font-bold text-foreground">نمایش این صفحه ناموفق بود</h1>
      <p className="text-sm text-muted-foreground">
        داده‌های ذخیره‌شده تغییری نکرده‌اند. دوباره تلاش کنید؛ اگر خطا تکرار شد، به مدیر سامانه خبر دهید.
      </p>
      <Button type="button" onClick={reset}>
        تلاش دوباره
      </Button>
    </main>
  );
}
