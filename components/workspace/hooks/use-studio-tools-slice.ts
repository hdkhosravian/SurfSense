"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { v2Client } from "@/lib/v2-client";
import type { ArtifactKind, RedlineDecision, StudioArtifact, WorkspaceRecord } from "@/lib/types";

interface UseStudioToolsSliceParams {
  activeWorkspace: WorkspaceRecord;
  airGapped: boolean;
  updateActiveWorkspaceLocal: (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => void;
}

export function useStudioToolsSlice({
  activeWorkspace,
  airGapped,
  updateActiveWorkspaceLocal,
}: UseStudioToolsSliceParams) {
  const [isGeneratingArtifact, setIsGeneratingArtifact] = useState(false);
  const [isAnalyzingRedline, setIsAnalyzingRedline] = useState(false);
  const [isRunningQuestionnaire, setIsRunningQuestionnaire] = useState(false);

  const generateArtifact = useCallback(
    async (kind: ArtifactKind, title: string): Promise<StudioArtifact> => {
      setIsGeneratingArtifact(true);
      try {
        const res = await v2Client.generateArtifact({
          workspaceId: activeWorkspace.id,
          kind,
          title: title.trim() || `خروجی ${kind}`,
          airGapped,
        });
        updateActiveWorkspaceLocal((ws) => ({
          ...ws,
          artifacts: [res.artifact, ...ws.artifacts],
        }));
        toast.success(`خروجی «${res.artifact.title}» در کارگاه تولید ساخته شد.`);
        return res.artifact;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "تولید خروجی کارگاه ناموفق بود.";
        toast.error(msg);
        throw err;
      } finally {
        setIsGeneratingArtifact(false);
      }
    },
    [activeWorkspace.id, airGapped, updateActiveWorkspaceLocal]
  );

  const regenerateArtifact = useCallback(
    async (artifact: StudioArtifact): Promise<StudioArtifact> => {
      return generateArtifact(artifact.kind, artifact.title);
    },
    [generateArtifact]
  );

  const renameArtifact = useCallback(
    (artifactId: string, newTitle: string) => {
      const clean = newTitle.trim();
      if (!clean) return;
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        artifacts: ws.artifacts.map((a) => (a.id === artifactId ? { ...a, title: clean } : a)),
      }));
      void v2Client.renameArtifact(artifactId, clean).catch(() => {});
    },
    [updateActiveWorkspaceLocal]
  );

  const deleteArtifact = useCallback(
    (artifactId: string) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        artifacts: ws.artifacts.filter((a) => a.id !== artifactId),
      }));
      void v2Client
        .deleteArtifact(artifactId)
        .then(() => toast.info("خروجی کارگاه حذف شد."))
        .catch(() => {});
    },
    [updateActiveWorkspaceLocal]
  );

  const analyzeRedline = useCallback(
    async (contractDocId?: string, playbookDocId?: string) => {
      setIsAnalyzingRedline(true);
      try {
        const res = await v2Client.analyzeRedline({
          workspaceId: activeWorkspace.id,
          contractDocId,
          playbookDocId,
          airGapped,
        });
        updateActiveWorkspaceLocal((ws) => ({ ...ws, redlines: res.clauses }));
        const packCount = res.appliedJobPacks?.length ?? 0;
        toast.success(
          packCount > 0
            ? `بازبینی سند با اعمال ${packCount} بسته کاری فعال تکمیل شد.`
            : "بازبینی و پیشنهاد اصلاح بخش‌های سند تکمیل شد."
        );
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بازبینی سند ناموفق بود.");
      } finally {
        setIsAnalyzingRedline(false);
      }
    },
    [activeWorkspace.id, airGapped, updateActiveWorkspaceLocal]
  );

  const decideClause = useCallback(
    (clauseId: string, decision: RedlineDecision, comment?: string, internalNote?: string) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        redlines: ws.redlines.map((c) =>
          c.id === clauseId
            ? {
                ...c,
                decision,
                comment: comment !== undefined ? comment : c.comment,
                internalNote: internalNote !== undefined ? internalNote : c.internalNote,
              }
            : c
        ),
      }));
      void v2Client.updateRedlineClause(clauseId, { decision, comment, internalNote }).catch(() => {});
    },
    [updateActiveWorkspaceLocal]
  );

  const resetRedlines = useCallback(() => {
    updateActiveWorkspaceLocal((ws) => ({
      ...ws,
      redlines: ws.redlines.map((c) => ({ ...c, decision: "pending" })),
    }));
    for (const c of activeWorkspace.redlines) {
      void v2Client.updateRedlineClause(c.id, { decision: "pending" }).catch(() => {});
    }
    toast.info("وضعیت تمام موارد بازبینی به «در انتظار» بازنشانی شد.");
  }, [activeWorkspace.redlines, updateActiveWorkspaceLocal]);

  const runQuestionnaire = useCallback(
    async (questions?: Array<{ category?: string; question: string }>) => {
      setIsRunningQuestionnaire(true);
      try {
        const res = await v2Client.runQuestionnaire({
          workspaceId: activeWorkspace.id,
          questions,
          airGapped,
        });
        updateActiveWorkspaceLocal((ws) => ({ ...ws, questionnaireRows: res.rows }));
        toast.success("پاسخ‌گویی مستند به چک‌لیست و پرسش‌نامه تکمیل شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "اجرای چک‌لیست ناموفق بود.");
      } finally {
        setIsRunningQuestionnaire(false);
      }
    },
    [activeWorkspace.id, airGapped, updateActiveWorkspaceLocal]
  );

  const toggleConfirmRow = useCallback(
    (rowId: string) => {
      const target = activeWorkspace.questionnaireRows.find((r) => r.id === rowId);
      if (!target) return;
      const next = !target.confirmed;
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        questionnaireRows: ws.questionnaireRows.map((r) =>
          r.id === rowId ? { ...r, confirmed: next, needsReview: !next } : r
        ),
      }));
      void v2Client.updateQuestionnaireRow(rowId, { confirmed: next, needsReview: !next }).catch(() => {});
    },
    [activeWorkspace.questionnaireRows, updateActiveWorkspaceLocal]
  );

  const confirmAllSuggestions = useCallback(() => {
    updateActiveWorkspaceLocal((ws) => ({
      ...ws,
      questionnaireRows: ws.questionnaireRows.map((r) => ({
        ...r,
        confirmed: true,
        needsReview: false,
      })),
    }));
    for (const r of activeWorkspace.questionnaireRows) {
      void v2Client.updateQuestionnaireRow(r.id, { confirmed: true, needsReview: false }).catch(() => {});
    }
    toast.success("تمام پاسخ‌های پیشنهادی پرسشنامه تأیید شدند.");
  }, [activeWorkspace.questionnaireRows, updateActiveWorkspaceLocal]);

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
