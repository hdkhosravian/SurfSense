import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/jetbrains-mono";
import { AuthProvider } from "@/components/providers/auth-provider";
import { VaultProvider } from "@/components/providers/vault-provider";
import { Toaster } from "sonner";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1319" },
  ],
};

export const metadata: Metadata = {
  title: "لنز (Lenz Research) | سامانه هوشمند چنددامنه مالی، مدیریتی، حاکمیت شرکتی و پرونده بیماران",
  description:
    "سامانه پژوهش مستند و داینامیک لنز (Lenz Research) با پشتیبانی کامل از دامنه‌های مالی و حسابداری، مدیریتی و OKR، حاکمیت شرکتی و منابع انسانی (HR)، مدیریت پرونده بیماران و پرامپت‌های قابل سفارشی‌سازی.",
  openGraph: {
    title: "لنز (Lenz Research) | سامانه هوشمند چنددامنه اسناد و پرامپت‌های داینامیک",
    description:
      "میز کار محرمانه و چنددامنه لنز برای تحلیل اسناد مالی، مدیریتی، حاکمیت شرکتی، منابع انسانی و پرونده پزشکی بیماران با موتور پرامپت ۱۰-مرحله‌ای.",
    locale: "fa_IR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-dvh bg-background text-foreground selection:bg-primary/20 selection:text-foreground">
        <AuthProvider>
          <VaultProvider>{children}</VaultProvider>
        </AuthProvider>
        <Toaster
          position="top-center"
          dir="rtl"
          offset={16}
          mobileOffset={{ top: 56, left: 12, right: 12 }}
          toastOptions={{
            className: "font-sans text-sm border border-border bg-card text-card-foreground shadow-lg",
          }}
        />
      </body>
    </html>
  );
}
