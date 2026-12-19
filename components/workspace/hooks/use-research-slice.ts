"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { v2Client } from "@/lib/v2-client";
import type {
  AgentStepStatus,
  PersianRagConfig,
  ResearchMessage,
  ResearchMode,
  ResearchThread,
  WorkspaceRecord,
} from "@/lib/types";

interface UseResearchSliceParams {
  activeWorkspace: WorkspaceRecord;
  effectiveThreadId: string;
  setActiveThreadId: React.Dispatch<React.SetStateAction<string>>;
  airGapped: boolean;
  ragConfig: PersianRagConfig;
  globalEnabledInThread: boolean;
  updateActiveWorkspaceLocal: (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => void;
}

export function useResearchSlice({
  activeWorkspace,
  effectiveThreadId,
  setActiveThreadId,
  airGapped,
  ragConfig,
  globalEnabledInThread,
  updateActiveWorkspaceLocal,
}: UseResearchSliceParams) {
  const [isSending, setIsSending] = useState(false);
  const [streamingStageLabel, setStreamingStageLabel] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const createThread = useCallback(() => {
    const newId = `thr_${Date.now().toString(36)}`;
    const now = new Date().toISOString();
    const thread: ResearchThread = {
      id: newId,
      title: "پژوهش جدید",
      updatedAt: now,
      mode: "grounded",
      messages: [],
    };
    updateActiveWorkspaceLocal((ws) => ({ ...ws, threads: [thread, ...ws.threads] }));
    setActiveThreadId(newId);
    void v2Client.upsertThread({
      id: newId,
      workspaceId: activeWorkspace.id,
      title: thread.title,
      messages: [],
    });
  }, [activeWorkspace.id, updateActiveWorkspaceLocal, setActiveThreadId]);

  const renameThread = useCallback(
    (threadId: string, newTitle: string) => {
      const clean = newTitle.trim();
      if (!clean) return;
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        threads: ws.threads.map((t) => (t.id === threadId ? { ...t, title: clean } : t)),
      }));
      const target = activeWorkspace.threads.find((t) => t.id === threadId);
      void v2Client.upsertThread({
        id: threadId,
        workspaceId: activeWorkspace.id,
        title: clean,
        messages: target?.messages || [],
      });
    },
    [activeWorkspace.id, activeWorkspace.threads, updateActiveWorkspaceLocal]
  );

  const deleteThread = useCallback(
    (threadId: string) => {
      let replacementThread: ResearchThread | null = null;
      updateActiveWorkspaceLocal((ws) => {
        const remaining = ws.threads.filter((t) => t.id !== threadId);
        if (remaining.length === 0) {
          replacementThread = {
            id: `thr_${Date.now().toString(36)}`,
            title: "پژوهش جدید",
            updatedAt: new Date().toISOString(),
            mode: "grounded",
            messages: [],
          };
          remaining.push(replacementThread);
        }
        return { ...ws, threads: remaining };
      });
      void v2Client.deleteThread(threadId).catch(() => {});
      if (replacementThread) {
        const created = replacementThread as ResearchThread;
        setActiveThreadId(created.id);
        void v2Client
          .upsertThread({
            id: created.id,
            workspaceId: activeWorkspace.id,
            title: created.title,
            messages: [],
          })
          .catch(() => {});
      }
    },
    [activeWorkspace.id, setActiveThreadId, updateActiveWorkspaceLocal]
  );

  const toggleThreadGlobalLibrary = useCallback(
    (threadId: string, includeGlobal: boolean) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        threads: ws.threads.map((t) =>
          t.id === threadId ? { ...t, includeGlobalLibrary: includeGlobal } : t
        ),
      }));
      const target = activeWorkspace.threads.find((t) => t.id === threadId);
      void v2Client
        .upsertThread({
          id: threadId,
          workspaceId: activeWorkspace.id,
          title: target?.title || "پژوهش",
          messages: target?.messages || [],
          includeGlobalLibrary: includeGlobal,
        })
        .catch(() => {});
    },
    [activeWorkspace.id, activeWorkspace.threads, updateActiveWorkspaceLocal]
  );

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsSending(false);
    setStreamingStageLabel(null);
  }, []);

  const sendMessage = useCallback(
    async (
      query: string,
      options?: {
        mode?: ResearchMode;
        thinkingEnabled?: boolean;
        attachedImageName?: string;
        attachedImageDataUrl?: string;
        mentionedDocIds?: string[];
        mentionedDocTitles?: string[];
        mentionedFolderIds?: string[];
        mentionedFolderPaths?: string[];
        replaceLastAssistant?: boolean;
      }
    ) => {
      const clean = query.trim();
      if (!clean) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const now = new Date().toISOString();
      const userMsgId = `msg_u_${Date.now().toString(36)}`;
      const assistantMsgId = `msg_a_${Date.now().toString(36)}`;

      const targetThreadId = effectiveThreadId;
      const existingThread = activeWorkspace.threads.find((t) => t.id === targetThreadId);
      const priorMessages = existingThread?.messages ?? [];
      const historySource = options?.replaceLastAssistant
        ? priorMessages.slice(0, Math.max(0, priorMessages.length - 2))
        : priorMessages;
      const historyPayload = historySource
        .filter((m) => (m.role === "user" || m.role === "assistant") && m.content.trim().length > 0)
        .slice(-8)
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, 1200),
        }));

      const userMessage: ResearchMessage = {
        id: userMsgId,
        role: "user",
        content: clean,
        createdAt: now,
        mode: options?.mode || "grounded",
        thinkingEnabled: options?.thinkingEnabled,
        attachedImageName: options?.attachedImageName,
        attachedImageDataUrl: options?.attachedImageDataUrl,
        mentionedDocIds: options?.mentionedDocIds,
        mentionedDocTitles: options?.mentionedDocTitles,
        mentionedFolderIds: options?.mentionedFolderIds,
        mentionedFolderPaths: options?.mentionedFolderPaths,
      };
      const streamingPlaceholder: ResearchMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        createdAt: now,
        mode: options?.mode || "grounded",
        engineLabel: "در حال پردازش مستند...",
      };

      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        threads: ws.threads.map((t) => {
          if (t.id !== targetThreadId) return t;
          if (options?.replaceLastAssistant) {
            const trimmed = [...t.messages];
            if (trimmed.length > 0 && trimmed[trimmed.length - 1].role === "assistant") {
              trimmed.pop();
            }
            return {
              ...t,
              updatedAt: now,
              messages: [...trimmed, streamingPlaceholder],
            };
          }
          return {
            ...t,
            title: t.messages.length === 0 ? clean.slice(0, 48) : t.title,
            updatedAt: now,
            messages: [...t.messages, userMessage, streamingPlaceholder],
          };
        }),
      }));

      setIsSending(true);
      setStreamingStageLabel("تحلیل پرسش و دامنه امنیتی");

      try {
        await v2Client.streamResearch(
          {
            workspaceId: activeWorkspace.id,
            threadId: targetThreadId,
            query: clean,
            mode: options?.mode || "grounded",
            thinkingEnabled: Boolean(options?.thinkingEnabled),
            attachedImageDataUrl: options?.attachedImageDataUrl,
            history: historyPayload,
            mentionedDocIds: options?.mentionedDocIds || [],
            mentionedFolderIds: options?.mentionedFolderIds || [],
            includeGlobalLibrary: globalEnabledInThread,
            ragConfig,
            airGapped,
          },
          (ev) => {
            if (ev.event === "stage") {
              const label = String(ev.data.label || ev.data.stage || "");
              setStreamingStageLabel(label);
              updateActiveWorkspaceLocal((ws) => ({
                ...ws,
                threads: ws.threads.map((t) =>
                  t.id === targetThreadId
                    ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMsgId ? { ...m, thinkingSummary: label } : m
                        ),
                      }
                    : t
                ),
              }));
            } else if (ev.event === "token") {
              const hasFullText = typeof ev.data.text === "string" && ev.data.text.length > 0;
              const delta = typeof ev.data.delta === "string" ? ev.data.delta : "";
              updateActiveWorkspaceLocal((ws) => ({
                ...ws,
                threads: ws.threads.map((t) =>
                  t.id === targetThreadId
                    ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMsgId
                            ? {
                                ...m,
                                content: hasFullText
                                  ? String(ev.data.text)
                                  : `${m.content}${delta}`,
                              }
                            : m
                        ),
                      }
                    : t
                ),
              }));
            } else if (ev.event === "result") {
              const rawCitations = Array.isArray(ev.data.citations)
                ? (ev.data.citations as NonNullable<ResearchMessage["citations"]>)
                : [];
              const normalizedCitations = rawCitations.map((hit, idx) => ({
                ...hit,
                index: typeof hit.index === "number" && hit.index > 0 ? hit.index : idx + 1,
                pageLabel: hit.pageLabel || "صفحه ۱",
                sourceOrigin: hit.sourceOrigin || "workspace",
              }));
              const mathComputations = Array.isArray(ev.data.mathComputations)
                ? (ev.data.mathComputations as ResearchMessage["mathComputations"])
                : undefined;
              const graphPaths = Array.isArray(ev.data.graphPaths)
                ? (ev.data.graphPaths as string[])
                : undefined;
              const hopCount =
                typeof ev.data.hopCount === "number" ? ev.data.hopCount : undefined;
              const numericWarning =
                typeof ev.data.numericWarning === "string" && ev.data.numericWarning.trim()
                  ? ev.data.numericWarning
                  : undefined;

              updateActiveWorkspaceLocal((ws) => ({
                ...ws,
                threads: ws.threads.map((t) =>
                  t.id === targetThreadId
                    ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMsgId
                            ? {
                                ...m,
                                content: String(ev.data.content || m.content),
                                citations: normalizedCitations,
                                agentSteps: (ev.data.agentSteps as ResearchMessage["agentSteps"]) || [],
                                engineLabel: String(ev.data.engineLabel || "Lenz V2 Hybrid RAG"),
                                abstained: Boolean(ev.data.abstained),
                                abstentionReason: ev.data.abstentionReason
                                  ? String(ev.data.abstentionReason)
                                  : undefined,
                                mathComputations,
                                numericAudit: ev.data.numericAudit as ResearchMessage["numericAudit"],
                                numericWarning,
                                graphPaths,
                                hopCount,
                                queryPlan: ev.data.queryPlan as ResearchMessage["queryPlan"],
                                multiHopTrace: ev.data.multiHopTrace as ResearchMessage["multiHopTrace"],
                                ragProfile: ragConfig.profile,
                              }
                            : m
                        ),
                      }
                    : t
                ),
              }));
            } else if (ev.event === "error") {
              toast.error(String(ev.data.error || "خطا در اجرای جریان پژوهش."));
            }
          },
          controller.signal
        );
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          toast.error(err instanceof Error ? err.message : "ارسال پرسش پژوهشی ناموفق بود.");
          updateActiveWorkspaceLocal((ws) => ({
            ...ws,
            threads: ws.threads.map((t) =>
              t.id === targetThreadId
                ? {
                    ...t,
                    messages: t.messages.map((m) =>
                      m.id === assistantMsgId
                        ? {
                            ...m,
                            content:
                              m.content ||
                              "دریافت پاسخ از هسته پژوهش ناموفق بود. لطفاً مجدداً تلاش کنید.",
                          }
                        : m
                    ),
                  }
                : t
            ),
          }));
        }
      } finally {
        setIsSending(false);
        setStreamingStageLabel(null);
        abortRef.current = null;
      }
    },
    [
      activeWorkspace.id,
      activeWorkspace.threads,
      effectiveThreadId,
      globalEnabledInThread,
      ragConfig,
      airGapped,
      updateActiveWorkspaceLocal,
    ]
  );

  const retryLastMessage = useCallback(async () => {
    const thread = activeWorkspace.threads.find((t) => t.id === effectiveThreadId);
    if (!thread) return;
    const lastUser = [...thread.messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      await sendMessage(lastUser.content, {
        mode: lastUser.mode,
        thinkingEnabled: lastUser.thinkingEnabled,
        attachedImageName: lastUser.attachedImageName,
        attachedImageDataUrl: lastUser.attachedImageDataUrl,
        mentionedDocIds: lastUser.mentionedDocIds,
        mentionedDocTitles: lastUser.mentionedDocTitles,
        mentionedFolderIds: lastUser.mentionedFolderIds,
        mentionedFolderPaths: lastUser.mentionedFolderPaths,
        replaceLastAssistant: true,
      });
    }
  }, [activeWorkspace.threads, effectiveThreadId, sendMessage]);

  const decideAgentStep = useCallback(
    (messageId: string, stepId: string, decision: AgentStepStatus) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        threads: ws.threads.map((t) => ({
          ...t,
          messages: t.messages.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  agentSteps: m.agentSteps?.map((s) =>
                    s.id === stepId ? { ...s, status: decision } : s
                  ),
                }
              : m
          ),
        })),
      }));
    },
    [updateActiveWorkspaceLocal]
  );

  return {
    isSending,
    streamingStageLabel,
    createThread,
    renameThread,
    deleteThread,
    toggleThreadGlobalLibrary,
    sendMessage,
    stopGenerating,
    retryLastMessage,
    decideAgentStep,
  };
}
