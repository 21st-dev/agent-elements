"use client";

import React, { useMemo, useRef, useState } from "react";
import type { UIMessage, ChatStatus } from "ai";
import { AnAgentChat } from "@/lib/agent-ui";

type ToolInvocationState = "partial-call" | "call" | "result";

function toolInvocation(
  toolName: string,
  args: Record<string, unknown> | undefined,
  state: ToolInvocationState,
  result?: unknown,
) {
  return {
    type: "tool-invocation" as const,
    toolInvocation: {
      toolName,
      toolCallId: `${toolName}-${Math.random().toString(36).slice(2, 8)}`,
      args,
      state,
      result,
    },
  } as any;
}

function planToolPart() {
  return {
    type: "tool-PlanWrite",
    toolCallId: `plan-${Math.random().toString(36).slice(2, 8)}`,
    state: "output-available",
    input: {
      action: "create",
      plan: {
        id: "plan-try",
        title: "Agent chat improvements",
        summary: "Implement the change and validate the behavior",
        steps: [
          { id: "s1", title: "Audit current UI", status: "completed" },
          { id: "s2", title: "Implement update", status: "in_progress" },
          { id: "s3", title: "Verify output", status: "pending" },
        ],
        status: "in_progress",
      },
    },
    output: { success: true },
  } as any;
}

const FALLBACK_RESPONSES = [
  () => [
    { type: "text", text: "I can sketch a plan and map out the next steps." },
    planToolPart(),
    { type: "text", text: "Want me to proceed with step two?" },
  ],
  () => [
    { type: "text", text: "I can inspect the code and propose a patch." },
    toolInvocation(
      "Read",
      { file_path: "/project/sandbox/repo/src/components/chat/input.tsx" },
      "result",
      { content: "..." },
    ),
    toolInvocation(
      "Edit",
      {
        file_path: "/project/sandbox/repo/src/components/chat/input.tsx",
        old_string: "TODO",
        new_string: "Updated",
      },
      "result",
      { structuredPatch: [{ lines: ["-TODO", "+Updated"] }] },
    ),
    { type: "text", text: "I kept the change minimal and localized." },
  ],
  () => [
    { type: "text", text: "I can run a quick check and share the output." },
    toolInvocation("Bash", { command: "pnpm lint" }, "result", "Lint passed"),
    { type: "text", text: "No issues found." },
  ],
];

function chunkText(text: string, chunkCount: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  if (words.length === 0) return [""];
  const size = Math.max(1, Math.ceil(words.length / chunkCount));
  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(" "));
  }
  return chunks;
}

function createAssistantResponse(
  message: string,
  fallbackIndex: number,
): { parts: any[] } {
  const lower = message.toLowerCase();
  const parts: any[] = [];

  if (lower.includes("search") || lower.includes("find")) {
    parts.push(
      {
        type: "text",
        text: "I can search the repo and summarize what I find.",
      },
      toolInvocation(
        "Grep",
        { pattern: "auth", path: "/project/sandbox/repo/src" },
        "result",
        { numFiles: 6 },
      ),
      toolInvocation(
        "WebSearch",
        { query: "JWT refresh token rotation" },
        "result",
        { results: [{ title: "JWT Rotation", url: "https://example.com" }] },
      ),
      {
        type: "text",
        text: "Here are a couple of options. Want me to implement one?",
      },
    );
  } else if (
    lower.includes("edit") ||
    lower.includes("change") ||
    lower.includes("refactor")
  ) {
    parts.push(
      {
        type: "text",
        text: "I will update the implementation and share the diff.",
      },
      toolInvocation(
        "Edit",
        {
          file_path: "/project/sandbox/repo/src/lib/jwt.ts",
          old_string: "// TODO",
          new_string: "export function signJwt() {}",
        },
        "result",
        {
          structuredPatch: [
            { lines: ["-// TODO", "+export function signJwt() {}"] },
          ],
        },
      ),
      {
        type: "text",
        text: "Updated the JWT utility and kept the surface small.",
      },
    );
  } else if (
    lower.includes("run") ||
    lower.includes("test") ||
    lower.includes("build")
  ) {
    parts.push(
      { type: "text", text: "Running a quick command now." },
      toolInvocation(
        "Bash",
        { command: "pnpm test" },
        "result",
        "All tests passed",
      ),
      { type: "text", text: "Everything looks green." },
    );
  } else {
    parts.push(
      ...FALLBACK_RESPONSES[fallbackIndex % FALLBACK_RESPONSES.length](),
    );
  }

  return { parts };
}

export default function TryPage() {
  const [messages, setMessages] = useState<UIMessage[]>([
    {
      id: "try-hello",
      role: "assistant",
      parts: [
        {
          type: "text",
          text: "Hi! Try asking me to search, edit, or run a command.",
        },
      ],
      createdAt: new Date(),
    } as UIMessage,
  ]);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const timerRef = useRef<number | null>(null);
  const streamTimersRef = useRef<number[]>([]);
  const fallbackIndexRef = useRef(0);

  const handleSend = (message: { role: "user"; content: string }) => {
    const assistantId = `assistant-${Date.now()}`;
    const userMessage: UIMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      parts: [{ type: "text", text: message.content }],
      createdAt: new Date(),
    } as UIMessage;

    setMessages((prev) => [
      ...prev,
      userMessage,
      {
        id: assistantId,
        role: "assistant",
        parts: [toolInvocation("Thinking", { thought: "" }, "partial-call")],
        createdAt: new Date(),
      } as UIMessage,
    ]);
    setStatus("streaming");

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const response = createAssistantResponse(
        message.content,
        fallbackIndexRef.current,
      );
      fallbackIndexRef.current =
        (fallbackIndexRef.current + 1) % FALLBACK_RESPONSES.length;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, parts: [] } : msg,
        ),
      );

      const steps = response.parts.map((part) => {
        if (part.type === "text") {
          const chunkCount = Math.min(
            5,
            Math.max(3, Math.round(part.text.length / 80)),
          );
          return { kind: "text", chunks: chunkText(part.text, chunkCount) };
        }
        return { kind: "tool", part };
      });

      let stepIndex = 0;
      const runNextStep = () => {
        if (stepIndex >= steps.length) {
          setStatus("ready");
          return;
        }
        const step = steps[stepIndex] as any;
        if (step.kind === "tool") {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId
                ? { ...msg, parts: [...(msg.parts ?? []), step.part] }
                : msg,
            ),
          );
          stepIndex += 1;
          const timer = window.setTimeout(runNextStep, 300);
          streamTimersRef.current.push(timer);
          return;
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? {
                  ...msg,
                  parts: [...(msg.parts ?? []), { type: "text", text: "" }],
                }
              : msg,
          ),
        );

        step.chunks.forEach((chunk: string, index: number) => {
          const timer = window.setTimeout(
            () => {
              setMessages((prev) =>
                prev.map((msg) => {
                  if (msg.id !== assistantId) return msg;
                  const nextParts = [...(msg.parts ?? [])];
                  const lastText = [...nextParts]
                    .reverse()
                    .findIndex((p) => p.type === "text");
                  const textIndex =
                    lastText === -1 ? -1 : nextParts.length - 1 - lastText;
                  if (textIndex >= 0) {
                    const prevText = (nextParts[textIndex] as any).text ?? "";
                    (nextParts[textIndex] as any).text = prevText
                      ? `${prevText} ${chunk}`
                      : chunk;
                  }
                  return { ...msg, parts: nextParts };
                }),
              );

              if (index === step.chunks.length - 1) {
                stepIndex += 1;
                const nextTimer = window.setTimeout(runNextStep, 300);
                streamTimersRef.current.push(nextTimer);
              }
            },
            500 + index * 450,
          );
          streamTimersRef.current.push(timer);
        });
      };

      runNextStep();
    }, 3000);
  };

  const handleStop = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    streamTimersRef.current.forEach((t) => window.clearTimeout(t));
    streamTimersRef.current = [];
    setStatus("ready");
  };

  const handleReset = () => {
    handleStop();
    setMessages([
      {
        id: "try-hello",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Hi! Try asking me to search, edit, or run a command.",
          },
        ],
        createdAt: new Date(),
      } as UIMessage,
    ]);
  };

  const header = useMemo(
    () => (
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">Mocked chat responses</div>
          <div className="text-xs text-gray-400">
            Try: “search auth”, “edit jwt”, “run tests”
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs border border-neutral-200 rounded-sm px-2 py-1 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Reset
        </button>
      </div>
    ),
    [],
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-4">
        <div>
          <h1 className="text-lg font-medium text-gray-900">Try Agent Chat</h1>
          <p className="text-sm text-gray-500">
            Interact with AnAgentChat using mocked tool responses.
          </p>
        </div>
        <div className="space-y-2">
          {header}
          <div
            className="an-root border border-neutral-200 rounded-lg overflow-hidden bg-white"
            style={{ height: "560px" }}
          >
            <AnAgentChat
              messages={messages}
              onSend={handleSend}
              status={status}
              onStop={handleStop}
              colorMode="auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
