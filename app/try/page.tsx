"use client";

import React, { useMemo, useRef, useState } from "react";
import type { UIMessage, ChatStatus } from "ai";
import { AnAgentChat } from "@/lib/agent-ui";

type ToolInvocationState = "partial-call" | "call" | "result";

type TextPart = { type: "text"; text: string };
type ToolPartBase = Extract<UIMessage["parts"][number], { type: `tool-${string}` }>;
type AssistantPart = TextPart | ToolPartBase;
type StreamStep =
  | { kind: "text"; chunks: string[] }
  | { kind: "tool"; part: AssistantPart };

function isTextPart(part: unknown): part is TextPart {
  return (
    typeof part === "object" &&
    part !== null &&
    (part as TextPart).type === "text" &&
    typeof (part as TextPart).text === "string"
  );
}

const textPart = (text: string): TextPart => ({ type: "text", text });

function toolInvocation(
  toolName: string,
  args: Record<string, unknown> | undefined,
  state: ToolInvocationState,
  result?: unknown,
) {
  const mappedState: ToolPartBase["state"] =
    state === "partial-call"
      ? "input-streaming"
      : state === "call"
        ? "input-available"
        : "output-available";
  const input = mappedState === "input-streaming" ? args : args ?? {};
  const output = mappedState === "output-available" ? (result ?? null) : undefined;
  return {
    type: `tool-${toolName}` as const,
    toolCallId: `${toolName}-${Math.random().toString(36).slice(2, 8)}`,
    state: mappedState,
    input,
    output,
  } as ToolPartBase;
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
  } as ToolPartBase;
}

const markdownDemoText = [
  "## Markdown showcase",
  "",
  "This response is packed with elements: **bold**, _italic_, **_both_**, and inline code like `const ok = true`.",
  "",
  "> Blockquote: stay concise, show structure, keep it readable.",
  "",
  "---",
  "",
  "### Checklist",
  "- [x] Tables",
  "- [x] Task lists",
  "- [x] Code blocks",
  "- [x] Links: [Agent UI docs](https://example.com)",
  "",
  "### Table (alignment)",
  "| Feature | Status | Notes |",
  "|:--|:--:|--:|",
  "| Streaming | Ready | 120ms |",
  "| Tools | Ready | 9 renderers |",
  "| Markdown | Ready | 100% |",
  "",
  "### Nested lists",
  "1. Primary",
  "   - Secondary A",
  "     - Tertiary alpha",
  "   - Secondary B",
  "2. Another item",
  "",
  "### Code",
  "```ts",
  "type Preview = {",
  "  id: string;",
  "  ready: boolean;",
  "};",
  "",
  "export const sample: Preview = { id: \"ui\", ready: true };",
  "```",
  "",
  "### Notes",
  "Use short paragraphs to keep scanning easy. Add a final sentence to anchor the",
  "demo output and confirm the renderer behaves well across elements.",
].join("\n");

const FALLBACK_RESPONSES = [
  () => [
    textPart("I can sketch a plan and map out the next steps."),
    planToolPart(),
    textPart("Want me to proceed with step two?"),
  ],
  () => [
    textPart("I can inspect the code and propose a patch."),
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
    textPart("I kept the change minimal and localized."),
  ],
  () => [
    textPart("I can run a quick check and share the output."),
    toolInvocation("Bash", { command: "pnpm lint" }, "result", "Lint passed"),
    textPart("No issues found."),
  ],
  () => [
    textPart(markdownDemoText),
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
): { parts: AssistantPart[] } {
  const lower = message.toLowerCase();
  const parts: AssistantPart[] = [];

  if (lower.includes("search") || lower.includes("find")) {
    parts.push(
      textPart("I can search the repo and summarize what I find."),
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
      textPart("Here are a couple of options. Want me to implement one?"),
    );
  } else if (
    lower.includes("edit") ||
    lower.includes("change") ||
    lower.includes("refactor")
  ) {
    parts.push(
      textPart("I will update the implementation and share the diff."),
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
      textPart("Updated the JWT utility and kept the surface small."),
    );
  } else if (
    lower.includes("run") ||
    lower.includes("test") ||
    lower.includes("build")
  ) {
    parts.push(
      textPart("Running a quick command now."),
      toolInvocation(
        "Bash",
        { command: "pnpm test" },
        "result",
        "All tests passed",
      ),
      textPart("Everything looks green."),
    );
  } else if (lower.includes("markdown") || lower.includes("md")) {
    parts.push(textPart(markdownDemoText));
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

      const steps: StreamStep[] = response.parts.map((part): StreamStep => {
        if (isTextPart(part)) {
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
      const step = steps[stepIndex];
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
                parts: [...(msg.parts ?? []), textPart("")],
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
                    .findIndex((p) => isTextPart(p));
                  const textIndex =
                    lastText === -1 ? -1 : nextParts.length - 1 - lastText;
                  if (textIndex >= 0 && isTextPart(nextParts[textIndex])) {
                    const prevText = nextParts[textIndex].text;
                    nextParts[textIndex] = {
                      ...nextParts[textIndex],
                      text: prevText ? `${prevText} ${chunk}` : chunk,
                    };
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
            Try: “search auth”, “edit jwt”, “run tests”, “markdown demo”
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
