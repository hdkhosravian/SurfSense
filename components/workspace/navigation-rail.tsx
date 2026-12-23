"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  BookMarked,
  Check,
  ChevronDown,
  Layers,
  Moon,
  Pencil,
  Plus,
  Share2,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/components/providers/auth-provider";
import { NAV_ITEMS } from "@/components/workspace/nav-config";
import { toPersianDigits } from "@/lib/research-engine";
import type { DomainProfileConfig, NavSection, WorkspaceRecord } from "@/lib/types";

interface NavigationRailProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  workspaces: WorkspaceRecord[];
  activeWorkspace: WorkspaceRecord;
  activeDomainProfile?: DomainProfileConfig;
  globalDocCount?: number;
  pendingInviteCount?: number;
  onSelectWorkspace: (wsId: string) => void;
  onShareWorkspace?: (ws: WorkspaceRecord) => void;
  onOpenCreateWorkspace: () => void;
  onOpenRenameWorkspace: () => void;
  onDeleteWorkspace: (wsId: string) => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  airGapped: boolean;
  onCloseMobileMenu?: () => void;
}

export const NavigationRail = React.memo(function NavigationRail({
  activeNav,
  onSelectNav,
  workspaces,
  activeWorkspace,
  activeDomainProfile,
  globalDocCount = 0,
  pendingInviteCount = 0,
  onSelectWorkspace,
  onShareWorkspace,
  onOpenCreateWorkspace,
  onOpenRenameWorkspace,
  onDeleteWorkspace,
  darkMode,
  onToggleTheme,
  airGapped,
  onCloseMobileMenu,
}: NavigationRailProps) {
  const { user } = useAuth();
  const [wsSwitcherOpen, setWsSwitcherOpen] = useState(false);

  return (
    <div className="flex h-full flex-col p-4 overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto space-y-5 pl-0.5">
        {/* Brand Wordmark */}
        <div className="flex items-center justify-between px-1 pt-0.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs shrink-0">
              <BookMarked className="h-4 w-4" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-base font-extrabold tracking-tight text-foreground whitespace-nowrap">
                لنز
              </span>
              <span
                dir="ltr"
                className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap"
              >
                Lenz Research
              </span>
            </div>
          </div>
          {onCloseMobileMenu && (
            <button
              type="button"
              onClick={onCloseMobileMenu}
              aria-label="بستن فهرست ناوبری"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Multi-Workspace Switcher */}
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setWsSwitcherOpen((v) => !v)}
            aria-expanded={wsSwitcherOpen}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-background/80 px-3 py-2.5 text-right transition-colors duration-150 hover:bg-secondary/70 hover:border-primary/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Layers className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">
                  {activeWorkspace.name}
                </p>
                <p className="text-[11px] text-muted-foreground persian-nums truncate">
                  {activeDomainProfile?.uiLabels.workspaceBadge
                    ? `${activeDomainProfile.uiLabels.workspaceBadge} · `
                    : ""}
                  {toPersianDigits(activeWorkspace.documents.length)} سند
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform duration-150 shrink-0 ${
                wsSwitcherOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {wsSwitcherOpen && (
            <div className="rounded-xl border border-border bg-background p-2 space-y-1 shadow-sm">
              {workspaces.map((ws) => {
                const isCurrent = ws.id === activeWorkspace.id;
                return (
                  <div
                    key={ws.id}
                    className={`flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition-colors ${
                      isCurrent ? "bg-primary/10" : "hover:bg-secondary/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectWorkspace(ws.id);
                        setWsSwitcherOpen(false);
                        onCloseMobileMenu?.();
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-right text-xs cursor-pointer"
                    >
                      {isCurrent && (
                        <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                      )}
                      <span className="truncate font-medium text-foreground">
                        {ws.name}
                      </span>
                    </button>
                    {onShareWorkspace && (
                      <button
                        type="button"
                        onClick={() => {
                          setWsSwitcherOpen(false);
                          onShareWorkspace(ws);
                        }}
                        aria-label={`اشتراک‌گذاری فضای کاری ${ws.name}`}
                        title="اشتراک‌گذاری و مدیریت دسترسی"
                        className="p-1 text-muted-foreground hover:text-primary cursor-pointer rounded"
                      >
                        <Share2 className="h-3 w-3" />
                      </button>
                    )}
                    {workspaces.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteWorkspace(ws.id)}
                        aria-label={`حذف فضای کاری ${ws.name}`}
                        className="p-1 text-muted-foreground hover:text-destructive cursor-pointer rounded"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
              <Separator className="my-1" />
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs justify-start px-2"
                  onClick={() => {
                    setWsSwitcherOpen(false);
                    onOpenCreateWorkspace();
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>فضای جدید</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs justify-start px-2"
                  onClick={() => {
                    setWsSwitcherOpen(false);
                    onOpenRenameWorkspace();
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>تغییر نام</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Workspace & System Navigation Links */}
        <nav aria-label="ناوبری اصلی فضای کاری" className="space-y-3">
          {(["workspace", "system"] as const).map((groupKey) => {
            const items = NAV_ITEMS.filter((i) => i.group === groupKey);
            return (
              <div key={groupKey} className="space-y-1">
                {groupKey === "system" && <Separator className="my-2.5" />}
                <p className="px-3 text-[10.5px] font-semibold text-muted-foreground">
                  {groupKey === "workspace" ? "فضای کاری فعال" : "سراسری و امنیت"}
                </p>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  const resolvedLabel =
                    item.id === "redline" && activeDomainProfile?.uiLabels.reviewNavTitle
                      ? activeDomainProfile.uiLabels.reviewNavTitle
                      : item.label;
                  const resolvedCaption =
                    item.id === "redline" && activeDomainProfile?.uiLabels.reviewNavCaption
                      ? activeDomainProfile.uiLabels.reviewNavCaption
                      : item.caption;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        onSelectNav(item.id);
                        onCloseMobileMenu?.();
                      }}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-right transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        active
                          ? "bg-primary/12 text-primary font-semibold"
                          : "text-foreground/80 hover:bg-secondary/75 hover:text-foreground"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          active
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-foreground"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="block text-sm leading-tight whitespace-nowrap truncate">
                            {resolvedLabel}
                          </span>
                          {item.id === "global-library" && globalDocCount > 0 && (
                            <span className="text-[11px] font-normal text-muted-foreground persian-nums tabular-nums shrink-0">
                              {toPersianDigits(globalDocCount)}
                            </span>
                          )}
                          {item.id === "access" && pendingInviteCount > 0 && (
                            <span
                              title="دعوت‌نامه‌های در انتظار پاسخ"
                              className="text-[11px] font-semibold text-primary persian-nums tabular-nums shrink-0"
                            >
                              {toPersianDigits(pendingInviteCount)}
                            </span>
                          )}
                        </div>
                        <span className="block text-[11px] font-normal text-muted-foreground mt-0.5 truncate">
                          {resolvedCaption}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Theme Switcher */}
      <div className="shrink-0 space-y-3 pt-3">
        <Separator />

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            darkMode ? "تغییر به حالت روز" : "تغییر به حالت شب لاجوردی"
          }
          className="flex w-full items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary/70 cursor-pointer min-h-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex items-center gap-2 whitespace-nowrap">
            {darkMode ? (
              <Sun className="h-4 w-4 text-saffron" />
            ) : (
              <Moon className="h-4 w-4 text-primary" />
            )}
            <span>{darkMode ? "حالت روز آهارمهره" : "حالت شب لاجوردی"}</span>
          </span>
          <span className="text-[11px] text-muted-foreground">تغییر</span>
        </button>

        <div className="flex items-center gap-3 px-2 py-1">
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
            <Image
              src="/images/avatar-researcher.jpg"
              alt="تصویر پژوهشگر"
              fill
              sizes="36px"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-foreground truncate">
              {user?.displayName || "میز کار محرمانه"}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {airGapped ? "حساب بومی · فضای آفلاین" : "حساب بومی · اتصال بیرونی مجاز"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});
