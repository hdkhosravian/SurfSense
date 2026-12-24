"use client";

import React, { useMemo, useState } from "react";
import { Loader2, ScanSearch } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { buildFolderTree, flattenFolderTree } from "@/lib/directory-tree";
import { fromJalali } from "@/lib/jalali-date";
import { toPersianDigits } from "@/lib/research-engine";
import type { FolderItem, FullReview, FullReviewScope, FullReviewThreshold, SourceDocument } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

const SELECT =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** The cost is shown before anybody pays for it, so a review starts in two steps. */
export function StartReviewForm({
  workspaceId,
  folders,
  documents,
  onStarted,
}: {
  workspaceId: string;
  folders: FolderItem[];
  documents: SourceDocument[];
  onStarted: (review: FullReview) => void;
}) {
  const [criterion, setCriterion] = useState("");
  const [folderId, setFolderId] = useState("");
  const [kind, setKind] = useState<FullReviewScope["kind"]>("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [oldVersions, setOldVersions] = useState(false);
  const [compare, setCompare] = useState<FullReviewThreshold["compare"] | "">("");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState<FullReviewThreshold["unit"]>("percent");
  const [estimate, setEstimate] = useState<{ documents: number; unreadable: number; modelCalls: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const tree = useMemo(() => flattenFolderTree(buildFolderTree(folders, documents)), [folders, documents]);

  const read = () => {
    const [startsFrom, startsTo] = [from, to].map((text) => (text.trim() ? fromJalali(text) : null));
    if ((from.trim() && !startsFrom) || (to.trim() && !startsTo)) {
      toast.error("تاریخ را مانند ۱۳۹۵/۰۱/۰۱ بنویسید.");
      return null;
    }
    const digits = value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٬,\s]/g, "").replace("٫", ".");
    if (compare && !/^\d{1,20}(\.\d{1,8})?$/.test(digits)) {
      toast.error("عدد شرط درست نیست.");
      return null;
    }
    const scope: FullReviewScope = {
      workspaceId,
      folderIds: folderId ? [folderId] : [],
      includeGlobalLibrary: false,
      includeSuperseded: oldVersions,
      kind,
      startsFrom,
      startsTo,
    };
    return { scope, threshold: compare ? { compare, value: digits, unit } : null };
  };

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ask = () =>
    run(async () => {
      const typed = read();
      if (typed) setEstimate(await v2Client.estimateFullReview(typed.scope));
    });

  const start = () =>
    run(async () => {
      const typed = read();
      if (!typed) return;
      const { review } = await v2Client.startFullReview({ ...typed.scope, criterion, threshold: typed.threshold });
      setEstimate(null);
      setCriterion("");
      onStarted(review);
    });

  // A changed scope makes the shown cost wrong.
  const change =
    <T,>(set: (next: T) => void) =>
    (next: T) => {
      setEstimate(null);
      set(next);
    };

  return (
    <form
      className="space-y-3 rounded-2xl border border-border bg-card p-4 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        void (estimate ? start() : ask());
      }}
    >
      <div>
        <h2 className="text-sm font-bold">بررسی کامل</h2>
        <p className="mt-1 leading-relaxed text-muted-foreground">
          مدل تک‌تک سندها را از آغاز تا پایان با یک معیار می‌سنجد. برای پرسش‌هایی است که نباید هیچ سندی در آن‌ها جا بماند.
        </p>
      </div>
      <label className="block space-y-1">
        <span>معیار (فقط یک معیار)</span>
        <Textarea
          required
          minLength={5}
          maxLength={1000}
          rows={3}
          placeholder="مانند: سند برای تأخیر جریمه تعیین کرده است"
          value={criterion}
          onChange={(e) => setCriterion(e.target.value)}
        />
      </label>
      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="mb-1">شرط عددی (اختیاری؛ مقایسه را سامانه انجام می‌دهد، نه مدل)</legend>
        <select
          aria-label="مقایسه"
          className={SELECT}
          value={compare}
          onChange={(e) => setCompare(e.target.value as typeof compare)}
        >
          <option value="">بدون شرط</option>
          <option value=">">بیش از</option>
          <option value=">=">دست‌کم</option>
          <option value="<">کمتر از</option>
          <option value="<=">حداکثر</option>
        </select>
        <Input aria-label="عدد" disabled={!compare} value={value} onChange={(e) => setValue(e.target.value)} />
        <select
          aria-label="یکا"
          className={SELECT}
          disabled={!compare}
          value={unit}
          onChange={(e) => setUnit(e.target.value as typeof unit)}
        >
          <option value="percent">درصد</option>
          <option value="rial">ریال</option>
          <option value="day">روز</option>
        </select>
      </fieldset>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="space-y-1">
          <span>پوشه</span>
          <select className={SELECT} value={folderId} onChange={(e) => change(setFolderId)(e.target.value)}>
            <option value="">همه‌ی سندهای فضای کاری</option>
            {tree.map((node) => (
              <option key={node.folder.id} value={node.folder.id}>
                {node.path}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span>نوع سند</span>
          <select className={SELECT} value={kind} onChange={(e) => change(setKind)(e.target.value as typeof kind)}>
            <option value="">همه</option>
            <option value="contract">قرارداد و الحاقیه</option>
            <option value="law">قانون</option>
            <option value="regulation">آیین‌نامه و بخشنامه</option>
            <option value="ruling">رأی</option>
            <option value="report">گزارش</option>
          </select>
        </label>
        <label className="space-y-1">
          <span>شروع از تاریخ</span>
          <Input placeholder="۱۳۹۰/۰۱/۰۱" value={from} onChange={(e) => change(setFrom)(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span>تا تاریخ</span>
          <Input placeholder="۱۳۹۴/۱۲/۲۹" value={to} onChange={(e) => change(setTo)(e.target.value)} />
        </label>
      </div>
      <p className="leading-relaxed text-muted-foreground">
        سندی که نوع یا تاریخ آن معلوم نیست هم خوانده می‌شود تا چیزی بی‌خبر کنار نرود.
      </p>
      <label className="flex items-center justify-between gap-2">
        <span>نسخه‌های قدیمی هم خوانده شود</span>
        <Switch checked={oldVersions} onCheckedChange={change(setOldVersions)} />
      </label>
      {estimate && (
        <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 p-3 leading-relaxed">
          {toPersianDigits(estimate.documents)} سند خوانده می‌شود و مدل حدود {toPersianDigits(estimate.modelCalls)} بار فراخوانده
          می‌شود.
          {estimate.unreadable > 0 && ` ${toPersianDigits(estimate.unreadable)} سند متن خواندنی ندارد.`}
        </p>
      )}
      <Button type="submit" size="sm" disabled={busy || criterion.trim().length < 5}>
        {busy ? <Loader2 className="animate-spin" /> : <ScanSearch />}
        {estimate ? "شروع بررسی" : "برآورد هزینه"}
      </Button>
    </form>
  );
}
