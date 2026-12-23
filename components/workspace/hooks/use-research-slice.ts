"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { v2Client } from "@/lib/v2-client";
import type { ResearchMessage, ResearchThread, WorkspaceRecord } from "@/lib/types";

interface UseResearchSliceParams {
  activeWorkspace: WorkspaceRecord;
  effectiveThreadId: string;
  setActiveThreadId: React.Dispatch<React.SetStateAction<string>>;
  globalEnabledInThread: boolean;
  updateActiveWorkspaceLocal: (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => void;
}

interface SendMessageOptions {
  mentionedDocIds?: string[];
  mentionedDocTitles?: string[];
  mentionedFolderIds?: string[];
  mentionedFolderPaths?: string[];
  replaceLastAssistant?: boolean;
}

// The server creates the conversation with its first answer.
export function newThread(): ResearchThread {
  return {
    id: `thr_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`,
    title: "پژوهش جدید",
    updatedAt: new Date().toISOString(),
    messages: [],
  };
}

export function useResearchSlice({
  activeWorkspace,
  effectiveThreadId,
  setActiveThreadId,
  globalEnabledInThread,
  updateActiveWorkspaceLocal,
}: UseResearchSliceParams) {
  const [isSending, setIsSending] = useState(false);
  const [streamingStageLabel, setStreamingStageLabel] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const patchThread = useCallback(
    (threadId: string, patch: (thread: ResearchThread) => ResearchThread) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        threads: ws.threads.map((t) => (t.id === threadId ? patch(t) : t)),
      }));
    },
    [updateActiveWorkspaceLocal]
  );

  const createThread = useCallback(() => {
    const thread = newThread();
    updateActiveWorkspaceLocal((ws) => ({ ...ws, threads: [thread, ...ws.threads] }));
    setActiveThreadId(thread.id);
  }, [updateActiveWorkspaceLocal, setActiveThreadId]);

  /** Show the change at once, and take it back when the server refuses it. */
  const saveThread = useCallback(
    async (threadId: string, change: Partial<Pick<ResearchThread, "title" | "includeGlobalLibrary">>) => {
      const before = activeWorkspace.threads.find((t) => t.id === threadId);
      if (!before) return;
      patchThread(threadId, (t) => ({ ...t, ...change }));
      try {
        await v2Client.upsertThread({
          id: threadId,
          workspaceId: activeWorkspace.id,
          title: before.title,
          ...change,
        });
      } catch (err) {
        patchThread(threadId, (t) => ({
          ...t,
          title: before.title,
          includeGlobalLibrary: before.includeGlobalLibrary,
        }));
        toast.error(err instanceof Error ? err.message : "ذخیره تغییر گفت‌وگو ناموفق بود.");
      }
    },
    [activeWorkspace.id, activeWorkspace.threads, patchThread]
  );

  const renameThread = useCallback(
    (threadId: string, newTitle: string) => {
      const clean = newTitle.trim();
      if (clean) void saveThread(threadId, { title: clean });
    },
    [saveThread]
  );

  const toggleThreadGlobalLibrary = useCallback(
    (threadId: string, includeGlobal: boolean) => {
      void saveThread(threadId, { includeGlobalLibrary: includeGlobal });
    },
    [saveThread]
  );

  const deleteThread = useCallback(
    async (threadId: string) => {
      const target = activeWorkspace.threads.find((t) => t.id === threadId);
      try {
        await v2Client.deleteThread(threadId);
      } catch (err) {
        // A conversation without messages may exist only on this screen.
        const onlyHere = (err as { status?: number }).status === 404 && !target?.messages.length;
        if (!onlyHere) {
          toast.error(err instanceof Error ? err.message : "حذف گفت‌وگو ناموفق بود.");
          return;
        }
      }
      const replacement = newThread();
      updateActiveWorkspaceLocal((ws) => {
        const remaining = ws.threads.filter((t) => t.id !== threadId);
        return { ...ws, threads: remaining.length > 0 ? remaining : [replacement] };
      });
    },
    [activeWorkspace.threads, updateActiveWorkspaceLocal]
  );

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const sendMessage = useCallback(
    async (query: string, options?: SendMessageOptions) => {
      const clean = query.trim();
      if (!clean) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const now = new Date().toISOString();
      const stamp = Date.now().toString(36);
      const assistantMsgId = `msg_a_${stamp}`;

      const existing = activeWorkspace.threads.find((t) => t.id === effectiveThreadId);
      const created = existing ? null : newThread();
      const targetThreadId = existing?.id ?? created!.id;
      if (created) {
        updateActiveWorkspaceLocal((ws) => ({ ...ws, threads: [created, ...ws.threads] }));
        setActiveThreadId(created.id);
      }
      const priorMessages = existing?.messages ?? [];
      const lastAnswer = priorMessages.at(-1);
      const historySource = options?.replaceLastAssistant ? priorMessages.slice(0, -2) : priorMessages;
      const history = historySource
        .filter((m) => !m.failed && m.content.trim().length > 0)
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));

      const question: ResearchMessage = {
        id: `msg_u_${stamp}`,
        role: "user",
        content: clean,
        createdAt: now,
        mentionedDocIds: options?.mentionedDocIds,
        mentionedDocTitles: options?.mentionedDocTitles,
        mentionedFolderIds: options?.mentionedFolderIds,
        mentionedFolderPaths: options?.mentionedFolderPaths,
      };
      const pendingAnswer: ResearchMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        createdAt: now,
        engineLabel: "در حال پردازش مستند...",
      };
      const patchAnswer = (patch: (message: ResearchMessage) => ResearchMessage) =>
        patchThread(targetThreadId, (t) => ({
          ...t,
          messages: t.messages.map((m) => (m.id === assistantMsgId ? patch(m) : m)),
        }));
      const failAnswer = (reason: string) =>
        patchAnswer((m) => ({
          ...m,
          content: reason,
          engineLabel: undefined,
          thinkingSummary: undefined,
          failed: true,
        }));

      patchThread(targetThreadId, (t) => ({
        ...t,
        title: t.messages.length === 0 && t.title === "پژوهش جدید" ? clean.slice(0, 48) : t.title,
        updatedAt: now,
        messages: options?.replaceLastAssistant
          ? [...t.messages.slice(0, t.messages.at(-1)?.role === "assistant" ? -1 : undefined), pendingAnswer]
          : [...t.messages, question, pendingAnswer],
      }));

      setIsSending(true);
      setStreamingStageLabel("تحلیل پرسش و دامنه امنیتی");
      let answered = false;

      try {
        await v2Client.streamResearch(
          {
            workspaceId: activeWorkspace.id,
            threadId: targetThreadId,
            // A failed answer was never saved, so there is nothing to replace.
            replaceLast: Boolean(options?.replaceLastAssistant && !lastAnswer?.failed),
            query: clean,
            history,
            mentionedDocIds: options?.mentionedDocIds || [],
            mentionedDocTitles: options?.mentionedDocTitles || [],
            mentionedFolderIds: options?.mentionedFolderIds || [],
            mentionedFolderPaths: options?.mentionedFolderPaths || [],
            includeGlobalLibrary: globalEnabledInThread,
          },
          (ev) => {
            if (ev.event === "stage") {
              const label = String(ev.data.label || ev.data.stage || "");
              setStreamingStageLabel(label);
              patchAnswer((m) => ({ ...m, thinkingSummary: label }));
            } else if (ev.event === "token") {
              const text = String(ev.data.text || "");
              const delta = String(ev.data.delta || "");
              patchAnswer((m) => ({ ...m, content: text || `${m.content}${delta}` }));
            } else if (ev.event === "result") {
              answered = true;
              const { saved, ...answer } = ev.data as Partial<ResearchMessage> & { saved?: boolean };
              patchAnswer((m) => ({
                ...m,
                ...answer,
                content: answer.content || m.content,
                numericWarning: answer.numericWarning || undefined,
                abstentionReason: answer.abstentionReason || undefined,
              }));
              if (saved === false) {
                toast.info("این گفت‌وگو ذخیره نمی‌شود، چون در این فضای کاری اجازه نوشتن ندارید.");
              }
            } else if (ev.event === "error") {
              answered = true;
              const reason = String(ev.data.error || "پاسخ ساخته نشد. لطفاً دوباره تلاش کنید.");
              failAnswer(reason);
              toast.error(reason);
            }
          },
          controller.signal
        );
        if (!answered) failAnswer("ارتباط پیش از کامل شدن پاسخ قطع شد. لطفاً دوباره تلاش کنید.");
      } catch (err) {
        if (controller.signal.aborted) {
          if (!answered) failAnswer("تولید پاسخ متوقف شد.");
        } else {
          const reason = err instanceof Error ? err.message : "ارسال پرسش پژوهشی ناموفق بود.";
          failAnswer(reason);
          toast.error(reason);
        }
      } finally {
        // A newer question may have replaced this one.
        if (abortRef.current === controller) {
          setIsSending(false);
          setStreamingStageLabel(null);
          abortRef.current = null;
        }
      }
    },
    [
      activeWorkspace.id,
      activeWorkspace.threads,
      effectiveThreadId,
      globalEnabledInThread,
      patchThread,
      setActiveThreadId,
      updateActiveWorkspaceLocal,
    ]
  );

  const retryLastMessage = useCallback(async () => {
    const thread = activeWorkspace.threads.find((t) => t.id === effectiveThreadId);
    const lastUser = thread?.messages.findLast((m) => m.role === "user");
    if (!lastUser) return;
    await sendMessage(lastUser.content, {
      mentionedDocIds: lastUser.mentionedDocIds,
      mentionedDocTitles: lastUser.mentionedDocTitles,
      mentionedFolderIds: lastUser.mentionedFolderIds,
      mentionedFolderPaths: lastUser.mentionedFolderPaths,
      replaceLastAssistant: true,
    });
  }, [activeWorkspace.threads, effectiveThreadId, sendMessage]);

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
  };
}
