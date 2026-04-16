"use client";

import { useEffect, useMemo, useState } from "react";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { getDocNav } from "@/app/utils/doc-nav";
import { AnAgentChat } from "@/lib/agent-ui";
import { createAgentChat } from "@21st-sdk/nextjs";
import { useChat } from "@ai-sdk/react";

export default function TestAgentPage() {
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [chatError, setChatError] = useState<Error | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const { previousHref, nextHref } = getDocNav("/docs/test-agent");
  const chat = useMemo(() => {
    if (!sandboxId || !threadId) return null;
    return createAgentChat({
      agent: "my-agent",
      tokenUrl: "/api/agent/token",
      sandboxId,
      threadId,
      onError: (err) => setChatError(err),
    });
  }, [sandboxId, threadId]);

  useEffect(() => {
    let active = true;

    const readErrorMessage = async (res: Response) => {
      try {
        const data = (await res.json()) as { error?: string };
        return data?.error ?? "";
      } catch {
        return "";
      }
    };

    async function init() {
      try {
        const sandboxRes = await fetch("/api/agent/sandbox", {
          method: "POST",
        });
        if (!sandboxRes.ok) {
          const detail = await readErrorMessage(sandboxRes);
          throw new Error(
            `Sandbox error: ${sandboxRes.status}${detail ? ` • ${detail}` : ""}`,
          );
        }
        const sandboxData = await sandboxRes.json();
        if (!active) return;
        const nextSandboxId = sandboxData.sandboxId as string;
        setSandboxId(nextSandboxId);

        const threadsRes = await fetch(
          `/api/agent/threads?sandboxId=${nextSandboxId}`,
        );
        if (!threadsRes.ok) {
          const detail = await readErrorMessage(threadsRes);
          throw new Error(
            `Threads error: ${threadsRes.status}${detail ? ` • ${detail}` : ""}`,
          );
        }
        const threads = (await threadsRes.json()) as Array<{ id: string }>;
        if (!active) return;
        if (threads.length > 0) {
          setThreadId(threads[0]!.id);
          return;
        }

        const createRes = await fetch("/api/agent/threads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sandboxId: nextSandboxId, name: "Thread 1" }),
        });
        if (!createRes.ok) {
          const detail = await readErrorMessage(createRes);
          throw new Error(
            `Thread create error: ${createRes.status}${detail ? ` • ${detail}` : ""}`,
          );
        }
        const created = (await createRes.json()) as { id: string };
        if (!active) return;
        setThreadId(created.id);
      } catch (err) {
        if (!active) return;
        setInitError(err instanceof Error ? err.message : "Init error");
      }
    }

    init();

    return () => {
      active = false;
    };
  }, []);

  return (
    <DocPageShell>
      <header className="space-y-2">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-medium text-an-foreground">
            Test agent
          </h1>
          <DocNavButton
            title="Test agent"
            description="Live agent run for my-agent."
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="text-base text-muted-foreground">
          Live agent run for <span className="font-mono">my-agent</span>.
        </p>
        {initError && <p className="text-sm text-red-500">{initError}</p>}
        {chatError && (
          <p className="text-sm text-red-500">{chatError.message}</p>
        )}
      </header>
      <div className="space-y-3">
        <div className="border border-border rounded-lg overflow-hidden bg-background h-[720px]">
          {chat ? (
            <TestAgentChat chat={chat} />
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Initializing agent...
            </div>
          )}
        </div>
      </div>
    </DocPageShell>
  );
}

function TestAgentChat({ chat }: { chat: ReturnType<typeof createAgentChat> }) {
  const { messages, status, sendMessage, stop, error } = useChat({ chat });

  const handleSend = async (message: { role: "user"; content: string }) => {
    await sendMessage({ text: message.content });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 text-xs text-muted-foreground border-b border-border">
        Status: {status} • Messages: {messages.length}
        {error ? ` • Error: ${error.message}` : ""}
      </div>
      <div className="flex-1 min-h-0">
        <AnAgentChat
          messages={messages}
          status={status}
          onSend={handleSend}
          onStop={stop}
          error={error}
          showCopyToolbar
        />
      </div>
    </div>
  );
}
