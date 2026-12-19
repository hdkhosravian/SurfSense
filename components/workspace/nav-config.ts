import type React from "react";
import {
  Compass,
  FileDiff,
  FolderArchive,
  Globe,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type { NavSection } from "@/lib/types";

export interface NavItemConfig {
  id: NavSection;
  label: string;
  shortLabel: string;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "workspace" | "system";
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: "research",
    label: "میز پژوهش",
    shortLabel: "پژوهش",
    caption: "پرسش مستند و لنز شواهد",
    icon: Compass,
    group: "workspace",
  },
  {
    id: "vault",
    label: "کتابخانه اسناد",
    shortLabel: "اسناد",
    caption: "فایل‌ها، پوشه‌ها و ابزار PDF",
    icon: FolderArchive,
    group: "workspace",
  },
  {
    id: "atelier",
    label: "کارگاه تولید",
    shortLabel: "کارگاه",
    caption: "پادکست، نقشه ذهنی و وب",
    icon: Sparkles,
    group: "workspace",
  },
  {
    id: "redline",
    label: "وظایف و ویرایش",
    shortLabel: "وظایف",
    caption: "اصلاح قرارداد و پرسش‌نامه",
    icon: FileDiff,
    group: "workspace",
  },
  {
    id: "global-library",
    label: "مخزن سراسری",
    shortLabel: "سراسری",
    caption: "فایل‌ها و پوشه‌های مشترک کل سیستم",
    icon: Globe,
    group: "system",
  },
  {
    id: "access",
    label: "کاربران و دسترسی‌ها",
    shortLabel: "دسترسی‌ها",
    caption: "اشتراک‌گذاری، نقش‌ها و فایل‌های اشتراکی",
    icon: Users,
    group: "system",
  },
  {
    id: "privacy",
    label: "تنظیمات و امنیت",
    shortLabel: "تنظیمات",
    caption: "مدل‌ها، اتصال‌ها و MCP",
    icon: ShieldCheck,
    group: "system",
  },
];

/** Five primary thumb-zone tabs for compact mobile viewports; all 7 live in the slide-out drawer. */
export const MOBILE_BOTTOM_NAV_ITEMS: NavItemConfig[] = NAV_ITEMS.filter(
  (item) => item.id !== "privacy" && item.id !== "access"
);
