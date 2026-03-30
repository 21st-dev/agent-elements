"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnAgentChat } from "@/lib/agent-ui";
import { createAgentChat } from "@21st-sdk/nextjs";
import { useChat } from "@ai-sdk/react";

export default function TestAgentPage() {
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [chatError, setChatError] = useState<Error | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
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

    async function init() {
      try {
        const sandboxRes = await fetch("/api/agent/sandbox", {
          method: "POST",
        });
        if (!sandboxRes.ok) {
          throw new Error(`Sandbox error: ${sandboxRes.status}`);
        }
        const sandboxData = await sandboxRes.json();
        if (!active) return;
        const nextSandboxId = sandboxData.sandboxId as string;
        setSandboxId(nextSandboxId);

        const threadsRes = await fetch(
          `/api/agent/threads?sandboxId=${nextSandboxId}`,
        );
        if (!threadsRes.ok) {
          throw new Error(`Threads error: ${threadsRes.status}`);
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
          throw new Error(`Thread create error: ${createRes.status}`);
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
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Test Agent</h1>
        <p className="text-sm text-muted-foreground">
          Live agent run for `my-agent`.
        </p>
        {initError && (
          <p className="text-sm text-red-500">{initError}</p>
        )}
        {chatError && (
          <p className="text-sm text-red-500">{chatError.message}</p>
        )}
      </div>
      <div className="mt-4 border border-border rounded-lg overflow-hidden bg-background h-[720px]">
        {chat ? (
          <TestAgentChat chat={chat} />
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            Initializing agent...
          </div>
        )}
      </div>
    </div>
  );
}

function TestAgentChat({
  chat,
}: {
  chat: ReturnType<typeof createAgentChat>;
}) {
  const { messages, status, sendMessage, stop, error } = useChat({ chat });
  const normalizedMessages = useMemo(
    () =>
      messages.map((msg) => {
        const hasParts = Array.isArray((msg as { parts?: unknown }).parts);
        if (hasParts) return msg;
        const content =
          (msg as { content?: string }).content ??
          (msg as { text?: string }).text;
        if (!content) return msg;
        return {
          ...msg,
          parts: [{ type: "text", text: content }],
        } as typeof msg;
      }),
    [messages],
  );

  const handleSend = async (message: { role: "user"; content: string }) => {
    await sendMessage({ text: message.content });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 text-xs text-muted-foreground border-b border-border">
        Status: {status} • Messages: {normalizedMessages.length}
        {error ? ` • Error: ${error.message}` : ""}
      </div>
      <div className="flex-1 min-h-0">
        <AnAgentChat
          messages={normalizedMessages}
          status={status}
          onSend={handleSend}
          onStop={stop}
          error={error}
          colorMode="auto"
          showCopyToolbar
        />
      </div>
    </div>
  );
}
