import type React from "react";
import {
  Compass,
  FileDiff,
  FolderArchive,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { NavSection } from "@/lib/types";

export interface NavItemConfig {
  id: NavSection;
  label: string;
  shortLabel: string;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: "research",
    label: "میز پژوهش",
    shortLabel: "پژوهش",
    caption: "پرسش مستند و لنز شواهد",
    icon: Compass,
  },
  {
    id: "vault",
    label: "کتابخانه اسناد",
    shortLabel: "اسناد",
    caption: "فایل‌ها، پوشه‌ها و ابزار PDF",
    icon: FolderArchive,
  },
  {
    id: "atelier",
    label: "کارگاه تولید",
    shortLabel: "کارگاه",
    caption: "پادکست، نقشه ذهنی و وب",
    icon: Sparkles,
  },
  {
    id: "redline",
    label: "وظایف و ویرایش",
    shortLabel: "وظایف",
    caption: "اصلاح قرارداد و پرسش‌نامه",
    icon: FileDiff,
  },
  {
    id: "privacy",
    label: "تنظیمات و امنیت",
    shortLabel: "تنظیمات",
    caption: "مدل‌ها، اتصال‌ها و MCP",
    icon: ShieldCheck,
  },
];
