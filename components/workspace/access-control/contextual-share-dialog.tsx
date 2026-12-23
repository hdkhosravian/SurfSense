"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  FileText,
  Folder,
  Layers,
  Link2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  GRANT_STATUS_LABELS_FA,
  RESOURCE_TYPE_LABELS_FA,
  ROLE_LABELS_FA,
} from "@/lib/access-control/permission-resolver";
import type {
  GrantRole,
  ResourceAccessEntry,
  ShareLinkRecord,
  ShareLinkRole,
  ShareTargetContext,
} from "@/lib/access-control/types";
import { toPersianDigits } from "@/lib/research-engine";

interface ContextualShareDialogProps {
  target: ShareTargetContext | null;
  onClose: () => void;
  owner: { name: string; email: string };
  isBusy: boolean;
  accessEntries: ResourceAccessEntry[];
  resourceLinks: ShareLinkRecord[];
  onUpsertUserAccess: (input: {
    target: ShareTargetContext;
    email: string;
    role: GrantRole;
    expiryPreset: "never" | "24h" | "7d" | "30d";
  }) => Promise<unknown>;
  onUpdateGrantRole: (grantId: string, role: GrantRole) => Promise<void>;
  onRevokeGrant: (grantId: string) => Promise<void>;
  onCreateShareLink: (input: {
    target: ShareTargetContext;
    role: ShareLinkRole;
    expiryPreset: "24h" | "7d" | "30d";
    maxUses: number;
    password?: string;
  }) => Promise<ShareLinkRecord | null>;
  onRevokeShareLink: (linkId: string) => Promise<void>;
}

function getResourceIcon(type: ShareTargetContext["resourceType"]) {
  switch (type) {
    case "workspace":
      return Layers;
    case "folder":
      return Folder;
    case "document":
    default:
      return FileText;
  }
}

function formatShortExpiry(iso?: string | null): string {
  if (!iso) return "دائمی";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "دائمی";
  if (ts <= Date.now()) return "منقضی‌شده";
  const diffHours = Math.ceil((ts - Date.now()) / 3600000);
  if (diffHours <= 24) return `${toPersianDigits(diffHours)} ساعت باقیمانده`;
  const diffDays = Math.ceil(diffHours / 24);
  return `${toPersianDigits(diffDays)} روز باقیمانده`;
}

export function ContextualShareDialog({
  target,
  onClose,
  owner,
  isBusy,
  accessEntries,
  resourceLinks,
  onUpsertUserAccess,
  onUpdateGrantRole,
  onRevokeGrant,
  onCreateShareLink,
  onRevokeShareLink,
}: ContextualShareDialogProps) {
  const [activeTab, setActiveTab] = useState<"people" | "links">("people");

  // Invite form state
  const [emailInput, setEmailInput] = useState("");
  const [roleInput, setRoleInput] = useState<GrantRole>("viewer");
  const [expiryPreset, setExpiryPreset] = useState<"never" | "24h" | "7d" | "30d">(
    "never"
  );

  // Share link form state
  const [linkRole, setLinkRole] = useState<ShareLinkRole>("viewer");
  const [linkExpiry, setLinkExpiry] = useState<"24h" | "7d" | "30d">("7d");
  const [linkMaxUses, setLinkMaxUses] = useState<string>("5");
  const [linkPassword, setLinkPassword] = useState("");
  const [latestCreatedLink, setLatestCreatedLink] =
    useState<ShareLinkRecord | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const isSubResource = target !== null && target.resourceType !== "workspace";

  useEffect(() => {
    if (!target) return;
    setActiveTab("people");
    setEmailInput("");
    setRoleInput("viewer");
    setExpiryPreset("never");
    setLatestCreatedLink(null);
    setLinkPassword("");
  }, [target]);

  const activeLinks = useMemo(
    () => resourceLinks.filter((l) => l.status === "active"),
    [resourceLinks]
  );

  if (!target) return null;

  const TargetIcon = getResourceIcon(target.resourceType);

  const handleCopyText = async (text: string, marker: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLinkId(marker);
      setTimeout(() => setCopiedLinkId(null), 1800);
      toast.success("در حافظه کپی شد.");
    } catch {
      toast.error("کپی خودکار در این مرورگر مجاز نیست؛ لطفاً متن را دستی انتخاب کنید.");
    }
  };

  const handleSubmitInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    const result = await onUpsertUserAccess({
      target,
      email: emailInput,
      role: roleInput,
      expiryPreset,
    });
    if (result) {
      setEmailInput("");
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await onCreateShareLink({
      target,
      role: linkRole,
      expiryPreset: linkExpiry,
      maxUses: Number(linkMaxUses),
      password: linkPassword,
    });
    if (created) {
      setLatestCreatedLink(created);
      setLinkPassword("");
    }
  };

  const handleEntryRoleChange = async (
    entry: ResourceAccessEntry,
    nextRole: GrantRole
  ) => {
    if (entry.directGrant) {
      await onUpdateGrantRole(entry.directGrant.id, nextRole);
      return;
    }
    // The inherited rule belongs to a folder or workspace above, so a change here is a new rule on this item.
    await onUpsertUserAccess({
      target,
      email: entry.granteeEmailNormalized,
      role: nextRole,
      expiryPreset: "never",
    });
  };

  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-border text-right">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-primary">
              <TargetIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-base font-semibold text-foreground truncate">
                اشتراک‌گذاری و مدیریت دسترسی
              </DialogTitle>
              <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground truncate max-w-[260px]">
                  {target.resourceLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{RESOURCE_TYPE_LABELS_FA[target.resourceType]}</span>
                {isSubResource && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[180px]">
                      {target.containerName}
                    </span>
                  </>
                )}
              </DialogDescription>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div
            role="tablist"
            aria-label="بخش‌های اشتراک‌گذاری"
            className="mt-4 grid grid-cols-2 rounded-xl border border-border bg-muted/40 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "people"}
              onClick={() => setActiveTab("people")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "people"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>افراد و دسترسی‌ها</span>
              <span className="persian-nums text-[11px] text-muted-foreground">
                ({toPersianDigits(accessEntries.length + 1)})
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "links"}
              onClick={() => setActiveTab("links")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "links"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>لینک‌های زمان‌دار</span>
              <span className="persian-nums text-[11px] text-muted-foreground">
                ({toPersianDigits(activeLinks.length)})
              </span>
            </button>
          </div>
        </DialogHeader>

        {/* Tab 1: People & Overrides */}
        {activeTab === "people" && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleSubmitInvite} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-6 space-y-1">
                  <label
                    htmlFor="share-user-email"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    ایمیل حساب کاربر
                  </label>
                  <Input
                    id="share-user-email"
                    type="email"
                    dir="ltr"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="colleague@company.ir"
                    className="h-9 text-xs text-left"
                  />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <label
                    htmlFor="share-user-role"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    نقش
                  </label>
                  <select
                    id="share-user-role"
                    aria-label="انتخاب نقش کاربر"
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value as GrantRole)}
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="viewer">مشاهده‌گر</option>
                    <option value="editor">ویرایشگر</option>
                    <option value="admin">مدیر دسترسی</option>
                    {isSubResource && (
                      <option value="deny">محدود / مسدود</option>
                    )}
                  </select>
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <label
                    htmlFor="share-user-expiry"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    اعتبار
                  </label>
                  <select
                    id="share-user-expiry"
                    aria-label="مدت اعتبار دسترسی"
                    value={expiryPreset}
                    onChange={(e) =>
                      setExpiryPreset(
                        e.target.value as "never" | "24h" | "7d" | "30d"
                      )
                    }
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="never">دائمی</option>
                    <option value="24h">۲۴ ساعت</option>
                    <option value="7d">۷ روز</option>
                    <option value="30d">۳۰ روز</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-muted-foreground">
                  {isSubResource
                    ? "اعطای دسترسی در این سطح به والدها یا پوشه‌های هم‌سطح سرایت نمی‌کند."
                    : "دسترسی در سطح ریشه به زیرپوشه‌ها به ارث می‌رسد و در هر پوشه قابل استثناسازی است."}
                </p>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isBusy || !emailInput.trim()}
                  className="h-9 px-3.5 shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>افزودن کاربر</span>
                </Button>
              </div>
            </form>

            {/* Effective Access List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-foreground">
                  فهرست افراد دارای دسترسی به این مورد
                </h3>
                <span className="text-[11px] text-muted-foreground persian-nums">
                  {toPersianDigits(accessEntries.length + 1)} نفر
                </span>
              </div>

              <div className="rounded-xl border border-border divide-y divide-border bg-card">
                {/* Owner row */}
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {owner.name}
                    </p>
                    <p
                      dir="ltr"
                      className="text-[11px] text-muted-foreground font-mono truncate text-right"
                    >
                      {owner.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    <span className="inline-flex items-center gap-1 font-medium text-primary">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      مالک
                    </span>
                  </div>
                </div>

                {accessEntries.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    هنوز هیچ همکار دیگری به این منبع دسترسی ندارد. با وارد کردن ایمیل
                    در بالا دسترسی اعطا کنید.
                  </div>
                ) : (
                  accessEntries.map((entry) => {
                    const isDenied = entry.provenance === "denied";
                    const isInherited = entry.provenance === "inherited";
                    const currentSelectValue: GrantRole = isDenied
                      ? "deny"
                      : entry.effectiveRole === "admin" ||
                          entry.effectiveRole === "editor" ||
                          entry.effectiveRole === "viewer"
                        ? entry.effectiveRole
                        : "viewer";

                    return (
                      <div
                        key={entry.granteeKey}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">
                              {entry.granteeDisplayName}
                            </p>
                            {isDenied && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-destructive shrink-0">
                                <ShieldAlert className="h-3 w-3" />
                                مسدود
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-foreground">
                            <span dir="ltr" className="font-mono">
                              {entry.granteeEmailNormalized}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isInherited
                                ? `ارث‌بری از «${entry.inheritedFromLabel ?? target.containerName}»`
                                : entry.provenance === "overridden"
                                  ? "استثنای اختصاصی این سطح"
                                  : entry.deniedFromAbove
                                    ? `بسته‌شده در «${entry.inheritedFromLabel ?? target.containerName}»؛ فقط همان‌جا باز می‌شود`
                                    : isDenied
                                    ? "بسته‌شده در همین سطح"
                                    : "دسترسی مستقیم"}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{GRANT_STATUS_LABELS_FA[entry.status]}</span>
                            {entry.expiresAt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="persian-nums">
                                  {formatShortExpiry(entry.expiresAt)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <select
                            aria-label={`تغییر نقش ${entry.granteeDisplayName}`}
                            disabled={isBusy || entry.deniedFromAbove}
                            value={currentSelectValue}
                            onChange={(e) =>
                              void handleEntryRoleChange(
                                entry,
                                e.target.value as GrantRole
                              )
                            }
                            className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <option value="viewer">مشاهده‌گر</option>
                            <option value="editor">ویرایشگر</option>
                            <option value="admin">مدیر دسترسی</option>
                            {isSubResource && (
                              <option value="deny">محدود / مسدود</option>
                            )}
                          </select>

                          {entry.directGrant ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={isBusy}
                              aria-label={`لغو دسترسی مستقیم ${entry.granteeDisplayName}`}
                              title={
                                entry.inheritedGrant
                                  ? "حذف استثنای این سطح و بازگشت به ارث‌بری"
                                  : "لغو دسترسی"
                              }
                              onClick={() =>
                                void onRevokeGrant(entry.directGrant!.id)
                              }
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : (
                            isSubResource && !isDenied && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  void handleEntryRoleChange(entry, "deny")
                                }
                                className="h-8 px-2 text-[11px] text-destructive hover:text-destructive"
                              >
                                مسدودسازی
                              </Button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Expiring Share Links */}
        {activeTab === "links" && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleCreateLink} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label
                    htmlFor="link-role-select"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    نقش دریافت‌کننده لینک
                  </label>
                  <select
                    id="link-role-select"
                    value={linkRole}
                    onChange={(e) =>
                      setLinkRole(e.target.value as ShareLinkRole)
                    }
                    className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="viewer">مشاهده‌گر (فقط خواندنی)</option>
                    <option value="editor">ویرایشگر (خواندن و ویرایش)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="link-expiry-select"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    مهلت انقضا
                  </label>
                  <select
                    id="link-expiry-select"
                    value={linkExpiry}
                    onChange={(e) =>
                      setLinkExpiry(e.target.value as "24h" | "7d" | "30d")
                    }
                    className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="24h">۲۴ ساعت</option>
                    <option value="7d">۷ روز</option>
                    <option value="30d">۳۰ روز</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="link-max-uses"
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    سقف تعداد استفاده
                  </label>
                  <select
                    id="link-max-uses"
                    value={linkMaxUses}
                    onChange={(e) => setLinkMaxUses(e.target.value)}
                    className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="1">یک‌بار مصرف (۱ نفر)</option>
                    <option value="5">حداکثر ۵ نفر</option>
                    <option value="25">حداکثر ۲۵ نفر</option>
                    <option value="100">حداکثر ۱۰۰ نفر</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="link-password" className="text-[11px] font-medium text-muted-foreground">
                  گذرواژه لینک (اختیاری)
                </label>
                <Input
                  id="link-password"
                  type="text"
                  dir="ltr"
                  autoComplete="off"
                  minLength={6}
                  maxLength={128}
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  className="h-9 text-xs text-left"
                />
                <p className="text-[11px] text-muted-foreground">
                  دریافت‌کننده هنگام فعال‌سازی باید همین گذرواژه را وارد کند. آن را از راهی جدا از لینک بفرستید.
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] text-muted-foreground">
                  مهلت و لغو لینک فقط جلوی فعال‌سازی تازه را می‌گیرد. دسترسی کسی که لینک را فعال کرده است از فهرست افراد لغو می‌شود.
                </p>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isBusy}
                  className="h-9 px-3.5 shrink-0"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>ساخت لینک اشتراک‌گذاری</span>
                </Button>
              </div>
            </form>

            {latestCreatedLink?.shareUrl && (
              <div className="rounded-xl border border-primary/35 bg-primary/5 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-primary">
                    لینک آماده ارسال است (یک‌بار نمایش داده می‌شود)
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2.5 text-xs"
                    onClick={() =>
                      void handleCopyText(
                        latestCreatedLink.shareUrl!,
                        latestCreatedLink.id
                      )
                    }
                  >
                    {copiedLinkId === latestCreatedLink.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>کپی لینک</span>
                  </Button>
                </div>
                <Input
                  readOnly
                  dir="ltr"
                  aria-label="نشانی لینک اشتراک‌گذاری ساخته‌شده"
                  value={latestCreatedLink.shareUrl}
                  className="h-8 font-mono text-[11px] text-left bg-background"
                />
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-foreground">
                لینک‌های فعال این مورد
              </h3>
              <div className="rounded-xl border border-border divide-y divide-border bg-card">
                {resourceLinks.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    هنوز لینکی برای این مورد ساخته نشده است.
                  </div>
                ) : (
                  resourceLinks.map((link) => {
                    const expired = Date.parse(link.expiresAt) <= Date.now();
                    const isRevoked = link.status === "revoked";
                    return (
                      <div
                        key={link.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className="font-medium text-foreground">
                              {ROLE_LABELS_FA[link.role]}
                            </span>
                            <span aria-hidden="true" className="text-muted-foreground">
                              ·
                            </span>
                            <span className="text-muted-foreground persian-nums">
                              استفاده:{" "}
                              {toPersianDigits(link.usedCount)}
                              {` از ${toPersianDigits(link.maxUses)}`}
                            </span>
                            {link.hasPassword && (
                              <span className="text-muted-foreground">· دارای گذرواژه</span>
                            )}
                            <span aria-hidden="true" className="text-muted-foreground">
                              ·
                            </span>
                            <span
                              className={
                                isRevoked || expired
                                  ? "text-destructive"
                                  : "text-muted-foreground persian-nums"
                              }
                            >
                              {isRevoked
                                ? "لغوشده"
                                : formatShortExpiry(link.expiresAt)}
                            </span>
                          </div>
                          <p
                            dir="ltr"
                            title={link.id}
                            className="mt-0.5 text-[11px] font-mono text-muted-foreground truncate text-right"
                          >
                            {link.id.length > 28
                              ? `${link.id.slice(0, 14)}…${link.id.slice(-8)}`
                              : link.id}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {link.shareUrl && !isRevoked && !expired && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 text-xs"
                              onClick={() =>
                                void handleCopyText(link.shareUrl!, link.id)
                              }
                            >
                              {copiedLinkId === link.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>کپی</span>
                            </Button>
                          )}
                          {!isRevoked && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => void onRevokeShareLink(link.id)}
                              className="h-8 px-2.5 text-xs text-destructive hover:text-destructive"
                            >
                              لغو لینک
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
