"use client";

import React, { useMemo } from "react";
import { AnAgentChat } from "@/lib/agent-ui";
import { createAgentChat } from "@21st-sdk/nextjs";
import { useChat } from "@ai-sdk/react";

export default function TestAgentPage() {
  const chat = useMemo(() => {
    return createAgentChat({
      agent: "my-agent",
      tokenUrl: "/api/an-token",
      sandboxId: "test-agent-my-agent",
    });
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Test Agent</h1>
        <p className="text-sm text-muted-foreground">
          Live agent run for `my-agent`.
        </p>
      </div>
      <div className="mt-4 border border-border rounded-lg overflow-hidden bg-background h-[720px]">
        <TestAgentChat chat={chat} />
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

  return (
    <AnAgentChat
      messages={messages}
      status={status}
      onSend={(message) =>
        sendMessage({
          role: "user",
          parts: [{ type: "text", text: message.content }],
        })
      }
      onStop={stop}
      error={error}
      colorMode="auto"
      showCopyToolbar
    />
  );
}
