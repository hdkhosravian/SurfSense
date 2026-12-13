import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/jetbrains-mono";
import { FirebaseProvider } from "@/components/providers/firebase-provider";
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
  title: "لنز (Lenz Research) | میز پژوهش محرمانه و هوشمند اسناد",
  description:
    "سامانه پژوهش مستند لنز (Lenz Research) با رابط کاربری فارسی؛ میز کار پژوهش مستند، کتابخانه اسناد محرمانه، کارگاه تولید خروجی‌های تعاملی و اتاق ویرایش قرارداد.",
  openGraph: {
    title: "لنز (Lenz Research) | میز پژوهش محرمانه و هوشمند اسناد",
    description:
      "میز کار محلی و خصوصی لنز (Lenz Research) برای پژوهش اسناد، استناد دقیق، کارگاه تولید خروجی و ویرایش هوشمند قرارداد به زبان فارسی.",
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
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-background text-foreground selection:bg-primary/20 selection:text-foreground">
        <FirebaseProvider>
          <VaultProvider>{children}</VaultProvider>
        </FirebaseProvider>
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
