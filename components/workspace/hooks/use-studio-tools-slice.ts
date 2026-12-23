"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { toPersianDigits } from "@/lib/research-engine";
import { v2Client } from "@/lib/v2-client";
import type { ArtifactKind, RedlineDecision, StudioArtifact, WorkspaceRecord } from "@/lib/types";

interface UseStudioToolsSliceParams {
  activeWorkspace: WorkspaceRecord;
  /** The documents that the person selected, their own library included. */
  sourceDocIds: string[];
  updateActiveWorkspaceLocal: (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => void;
}

// The server accepts at most this many ids, and uses the newest 40 of them.
const MAX_SOURCE_IDS = 1000;

/** Send one request for each row, and return the ids that the server refused. */
async function refusedIds(ids: string[], send: (id: string) => Promise<unknown>): Promise<Set<string>> {
  const results = await Promise.allSettled(ids.map(send));
  return new Set(ids.filter((_, i) => results[i].status === "rejected"));
}

export function useStudioToolsSlice({
  activeWorkspace,
  sourceDocIds,
  updateActiveWorkspaceLocal,
}: UseStudioToolsSliceParams) {
  const [isGeneratingArtifact, setIsGeneratingArtifact] = useState(false);
  const [isAnalyzingRedline, setIsAnalyzingRedline] = useState(false);
  const [isRunningQuestionnaire, setIsRunningQuestionnaire] = useState(false);

  /** Returns null after a failure, which is already on screen. */
  const generateArtifact = useCallback(
    async (kind: ArtifactKind, title: string): Promise<StudioArtifact | null> => {
      if (sourceDocIds.length === 0) {
        toast.error("هیچ سند آماده‌ای در محدوده فعال نیست. دست‌کم یک سند را انتخاب کنید.");
        return null;
      }
      setIsGeneratingArtifact(true);
      try {
        const res = await v2Client.generateArtifact({
          workspaceId: activeWorkspace.id,
          kind,
          title: title.trim() || undefined,
          sourceDocIds: sourceDocIds.slice(0, MAX_SOURCE_IDS),
        });
        updateActiveWorkspaceLocal((ws) => ({
          ...ws,
          artifacts: [res.artifact, ...ws.artifacts],
        }));
        if (res.artifact.fallbackUsed) {
          toast.warning(res.artifact.summary);
        } else {
          toast.success(`خروجی «${res.artifact.title}» ساخته شد.`);
        }
        if (res.omittedSources > 0) {
          toast.info(
            `فقط ${toPersianDigits(res.artifact.sourceCount)} سند تازه‌تر به کار رفت و ${toPersianDigits(res.omittedSources)} سند کنار ماند.`
          );
        }
        return res.artifact;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "تولید خروجی کارگاه ناموفق بود.");
        return null;
      } finally {
        setIsGeneratingArtifact(false);
      }
    },
    [activeWorkspace.id, sourceDocIds, updateActiveWorkspaceLocal]
  );

  const regenerateArtifact = useCallback(
    (artifact: StudioArtifact) => generateArtifact(artifact.kind, artifact.title),
    [generateArtifact]
  );

  const renameArtifact = useCallback(
    async (artifactId: string, newTitle: string) => {
      const title = newTitle.trim();
      const before = activeWorkspace.artifacts.find((a) => a.id === artifactId);
      if (!title || !before) return;
      const setTitle = (next: string) =>
        updateActiveWorkspaceLocal((ws) => ({
          ...ws,
          artifacts: ws.artifacts.map((a) => (a.id === artifactId ? { ...a, title: next } : a)),
        }));
      setTitle(title);
      try {
        await v2Client.renameArtifact(artifactId, title);
        toast.success("عنوان خروجی به‌روزرسانی شد.");
      } catch (err) {
        setTitle(before.title);
        toast.error(err instanceof Error ? err.message : "عنوان خروجی ذخیره نشد.");
      }
    },
    [activeWorkspace.artifacts, updateActiveWorkspaceLocal]
  );

  const deleteArtifact = useCallback(
    async (artifactId: string) => {
      try {
        await v2Client.deleteArtifact(artifactId);
        updateActiveWorkspaceLocal((ws) => ({
          ...ws,
          artifacts: ws.artifacts.filter((a) => a.id !== artifactId),
        }));
        toast.info("خروجی کارگاه حذف شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "خروجی حذف نشد.");
      }
    },
    [updateActiveWorkspaceLocal]
  );

  const analyzeRedline = useCallback(
    async (contractDocId: string, playbookGuidance: string) => {
      setIsAnalyzingRedline(true);
      try {
        const res = await v2Client.analyzeRedline({
          workspaceId: activeWorkspace.id,
          contractDocId,
          playbookGuidance: playbookGuidance.trim(),
        });
        updateActiveWorkspaceLocal((ws) => ({
          ...ws,
          redlines: [
            ...res.clauses,
            ...ws.redlines.filter((c) => c.documentId && c.documentId !== res.documentId),
          ],
        }));
        if (res.fallbackUsed) {
          toast.warning(
            res.clauses.length > 0
              ? "مدل زبانی پاسخ نداد. این فهرست فقط بندهایی است که واژه‌های حساس دارند."
              : "مدل زبانی پاسخ نداد و این سند بررسی نشد."
          );
        } else if (!res.complete) {
          toast.warning("بخشی از این سند بررسی نشد. فهرست بندها کامل نیست.");
        } else if (res.clauses.length === 0) {
          toast.success("بازبینی کامل شد و بند پرخطری پیدا نشد.");
        } else {
          const packs = res.appliedJobPacks.length;
          toast.success(
            packs > 0
              ? `بازبینی سند با ${toPersianDigits(packs)} بسته کاری فعال کامل شد.`
              : "بازبینی سند کامل شد."
          );
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بازبینی سند ناموفق بود.");
      } finally {
        setIsAnalyzingRedline(false);
      }
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const saveDecisions = useCallback(
    async (clauseIds: string[], decision: RedlineDecision): Promise<boolean> => {
      const before = new Map(activeWorkspace.redlines.map((c) => [c.id, c.decision]));
      const changing = new Set(clauseIds);
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        redlines: ws.redlines.map((c) => (changing.has(c.id) ? { ...c, decision } : c)),
      }));
      const refused = await refusedIds(clauseIds, (id) => v2Client.updateRedlineClause(id, { decision }));
      if (refused.size === 0) return true;
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        redlines: ws.redlines.map((c) =>
          refused.has(c.id) ? { ...c, decision: before.get(c.id) ?? c.decision } : c
        ),
      }));
      toast.error("تصمیم شما ذخیره نشد. دسترسی ویرایش یا اتصال را بررسی کنید.");
      return false;
    },
    [activeWorkspace.redlines, updateActiveWorkspaceLocal]
  );

  const decideClause = useCallback(
    (clauseId: string, decision: RedlineDecision) => void saveDecisions([clauseId], decision),
    [saveDecisions]
  );

  const resetRedlines = useCallback(
    async (clauseIds: string[]) => {
      if (await saveDecisions(clauseIds, "pending")) {
        toast.info("همه بندهای این سند به «در انتظار بررسی» برگشت.");
      }
    },
    [saveDecisions]
  );

  const runQuestionnaire = useCallback(async () => {
    setIsRunningQuestionnaire(true);
    try {
      const res = await v2Client.runQuestionnaire({ workspaceId: activeWorkspace.id });
      updateActiveWorkspaceLocal((ws) => ({ ...ws, questionnaireRows: res.rows }));
      if (res.unansweredCount > 0) {
        toast.warning(
          `مدل زبانی به ${toPersianDigits(res.unansweredCount)} پرسش پاسخ نداد. پاسخ‌های پیشین حفظ شد.`
        );
      } else {
        toast.success("پاسخ‌گویی به پرسش‌ها کامل شد. ردیف‌های تأییدشده تغییر نکرد.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "اجرای چک‌لیست ناموفق بود.");
    } finally {
      setIsRunningQuestionnaire(false);
    }
  }, [activeWorkspace.id, updateActiveWorkspaceLocal]);

  const saveConfirmed = useCallback(
    async (rowIds: string[], confirmed: boolean): Promise<boolean> => {
      const before = new Map(activeWorkspace.questionnaireRows.map((r) => [r.id, r]));
      const changing = new Set(rowIds);
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        questionnaireRows: ws.questionnaireRows.map((r) =>
          changing.has(r.id) ? { ...r, confirmed, needsReview: !confirmed } : r
        ),
      }));
      const refused = await refusedIds(rowIds, (id) =>
        v2Client.updateQuestionnaireRow(id, { confirmed, needsReview: !confirmed })
      );
      if (refused.size === 0) return true;
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        questionnaireRows: ws.questionnaireRows.map((r) => (refused.has(r.id) ? before.get(r.id) ?? r : r)),
      }));
      toast.error("تأیید پاسخ ذخیره نشد. دسترسی ویرایش یا اتصال را بررسی کنید.");
      return false;
    },
    [activeWorkspace.questionnaireRows, updateActiveWorkspaceLocal]
  );

  const toggleConfirmRow = useCallback(
    (rowId: string) => {
      const target = activeWorkspace.questionnaireRows.find((r) => r.id === rowId);
      if (target) void saveConfirmed([rowId], !target.confirmed);
    },
    [activeWorkspace.questionnaireRows, saveConfirmed]
  );

  const confirmAllSuggestions = useCallback(async () => {
    const ready = activeWorkspace.questionnaireRows.filter((r) => !r.confirmed && !r.needsReview);
    if (await saveConfirmed(ready.map((r) => r.id), true)) {
      toast.success(`${toPersianDigits(ready.length)} پاسخ پیشنهادی تأیید شد.`);
    }
  }, [activeWorkspace.questionnaireRows, saveConfirmed]);

  return {
    isGeneratingArtifact,
    generateArtifact,
    regenerateArtifact,
    renameArtifact,
    deleteArtifact,
    isAnalyzingRedline,
    analyzeRedline,
    decideClause,
    resetRedlines,
    isRunningQuestionnaire,
    runQuestionnaire,
    toggleConfirmRow,
    confirmAllSuggestions,
  };
}
