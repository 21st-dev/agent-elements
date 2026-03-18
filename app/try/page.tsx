"use client";

import React, { useMemo, useRef, useState } from "react";
import type { UIMessage, ChatStatus } from "ai";
import { AnAgentChat } from "@/lib/agent-ui";

type ToolInvocationState = "partial-call" | "call" | "result";

type TextPart = { type: "text"; text: string };
type ToolPartBase = Extract<
  UIMessage["parts"][number],
  { type: `tool-${string}` }
>;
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
  const input = mappedState === "input-streaming" ? args : (args ?? {});
  const output =
    mappedState === "output-available" ? (result ?? null) : undefined;
  return {
    type: `tool-${toolName}` as const,
    toolCallId: `${toolName}-${Math.random().toString(36).slice(2, 8)}`,
    state: mappedState,
    input,
    output,
  } as ToolPartBase;
}

const DEFAULT_MARKDOWN_DEMO_TEXT = [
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
  'export const sample: Preview = { id: "ui", ready: true };',
  "```",
  "",
  "### Notes",
  "Use short paragraphs to keep scanning easy. Add a final sentence to anchor the",
  "demo output and confirm the renderer behaves well across elements.",
].join("\n");

const AGENT_UI_VARIABLES = [
  { name: "--an-font-family", value: "system-ui, sans-serif" },
  { name: "--an-text-size", value: "14px" },
  { name: "--an-text-size-sm", value: "13px" },
  { name: "--an-text-size-xs", value: "11px" },
  { name: "--an-line-height", value: "1.6" },
  { name: "--an-font-weight", value: "400" },
  { name: "--an-font-weight-medium", value: "500" },
  { name: "--an-font-weight-semibold", value: "600" },
  { name: "--an-border-radius", value: "16px" },
  { name: "--an-message-border-radius", value: "var(--an-border-radius)" },
  { name: "--an-input-border-radius", value: "var(--an-border-radius)" },
  { name: "--an-tool-border-radius", value: "var(--an-border-radius)" },
  { name: "--an-code-border-radius", value: "var(--an-border-radius)" },
  { name: "--an-user-message-padding", value: "10px 14px" },
  { name: "--an-input-padding", value: "12px 16px" },
  { name: "--an-send-button-size", value: "32px" },
  { name: "--an-stop-button-size", value: "32px" },
  { name: "--an-send-button-border-radius", value: "9999px" },
  { name: "--an-background", value: "#ffffff" },
  { name: "--an-background-secondary", value: "#f0f0f0" },
  { name: "--an-background-tertiary", value: "#f8f8f8" },
  { name: "--an-foreground", value: "#1a1a1a" },
  { name: "--an-foreground-muted", value: "#737373" },
  { name: "--an-foreground-subtle", value: "#a3a3a3" },
  { name: "--an-border-color", value: "#e4e4e7" },
  { name: "--an-border-color-light", value: "#ededf0" },
  { name: "--an-primary-color", value: "#3b82f6" },
  { name: "--an-user-message-bg", value: "#f5f5f5" },
  { name: "--an-user-message-text", value: "#1a1a1a" },
  { name: "--an-input-background", value: "#ffffff" },
  { name: "--an-input-border-color", value: "#e4e4e7" },
  { name: "--an-input-color", value: "#1a1a1a" },
  { name: "--an-input-placeholder-color", value: "#a3a3a3" },
  { name: "--an-input-focus-outline", value: "#3b82f6" },
  { name: "--an-send-button-bg", value: "#3b82f6" },
  { name: "--an-send-button-color", value: "#ffffff" },
  { name: "--an-stop-button-bg", value: "#1a1a1a" },
  { name: "--an-stop-button-color", value: "#ffffff" },
  { name: "--an-tool-background", value: "#f7f7f8" },
  { name: "--an-tool-border-color", value: "#e4e4e7" },
  { name: "--an-tool-color", value: "#1a1a1a" },
  { name: "--an-tool-color-muted", value: "#737373" },
  { name: "--an-code-background", value: "#1e1e1e" },
  { name: "--an-code-color", value: "#d4d4d4" },
  { name: "--an-code-font-family", value: "ui-monospace, monospace" },
  { name: "--an-code-font-size", value: "13px" },
  { name: "--an-diff-added-bg", value: "rgba(34, 197, 94, 0.1)" },
  { name: "--an-diff-added-border", value: "rgba(34, 197, 94, 0.5)" },
  { name: "--an-diff-added-text", value: "#15803d" },
  { name: "--an-diff-removed-bg", value: "rgba(239, 68, 68, 0.1)" },
  { name: "--an-diff-removed-border", value: "rgba(239, 68, 68, 0.5)" },
  { name: "--an-diff-removed-text", value: "#dc2626" },
];

const buildFallbackResponses = (markdownText: string) => [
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
      {
        structuredPatch: [
          {
            lines: [
              " export function ChatInput() {",
              "-  // TODO: wire key handlers",
              "+  const handleKeyDown = (event) => {",
              "+    if (event.key === \"Enter\" && !event.shiftKey) {",
              "+      event.preventDefault();",
              "+      onSubmit();",
              "+    }",
              "+  }",
              "   return (",
              "-    <textarea placeholder=\"TODO\" />",
              "+    <textarea onKeyDown={handleKeyDown} placeholder=\"Message\" />",
              "   );",
              " }",
            ],
          },
        ],
      },
    ),
    textPart("I kept the change minimal and localized."),
  ],
  () => [
    textPart("I can run a quick check and share the output."),
    toolInvocation("Bash", { command: "pnpm lint" }, "result", "Lint passed"),
    textPart("No issues found."),
  ],
  () => [textPart(markdownText)],
];

function chunkText(text: string, chunkCount: number): string[] {
  const chunks: string[] = [];
  if (!text) return [""];
  const size = Math.max(1, Math.ceil(text.length / chunkCount));
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

function createAssistantResponse(
  message: string,
  fallbackIndex: number,
  markdownText: string,
): { parts: AssistantPart[] } {
  const lower = message.toLowerCase();
  const parts: AssistantPart[] = [];
  const fallbackResponses = buildFallbackResponses(markdownText);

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
              {
                lines: [
                  " import { sign } from \"jose\";",
                  "",
                  " export type JwtPayload = {",
                  "   sub: string;",
                  "   exp: number;",
                  " }",
                  "",
                  "-// TODO",
                  "+export function signJwt(payload: JwtPayload, secret: string) {",
                  "+  return sign(payload, secret, {",
                  "+    algorithm: \"HS256\",",
                  "+  });",
                  "+}",
                ],
              },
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
    parts.push(textPart(markdownText));
  } else {
    parts.push(
      ...fallbackResponses[
        ((fallbackIndex % fallbackResponses.length) +
          fallbackResponses.length) %
          fallbackResponses.length
      ](),
    );
  }

  return { parts };
}

export default function TryPage() {
  const [config, setConfig] = useState(() => ({
    headerTitle: "Mocked chat responses",
    headerSubtitle:
      "Try: “search auth”, “edit jwt”, “run tests”, “markdown demo”",
    introTitle: "Try Agent Chat",
    introSubtitle: "Interact with AnAgentChat using mocked tool responses.",
    initialAssistantText:
      "Hi! Try asking me to search, edit, or run a command.",
    markdownDemoText: DEFAULT_MARKDOWN_DEMO_TEXT,
    chatHeight: 560,
    fallbackMode: "cycle" as "cycle" | "fixed",
    fixedFallbackIndex: 0,
    streamDelayMs: 3000,
    toolStepDelayMs: 300,
    textChunkBaseDelayMs: 500,
    textChunkStaggerMs: 450,
    chunkMin: 3,
    chunkMax: 5,
    chunkChars: 80,
    cssVars: AGENT_UI_VARIABLES.reduce<Record<string, string>>(
      (acc, variable) => {
        acc[variable.name] = variable.value;
        return acc;
      },
      {},
    ),
  }));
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
      const fallbackIndex =
        config.fallbackMode === "fixed"
          ? config.fixedFallbackIndex
          : fallbackIndexRef.current;
      const response = createAssistantResponse(
        message.content,
        fallbackIndex,
        config.markdownDemoText,
      );
      if (config.fallbackMode === "cycle") {
        fallbackIndexRef.current = fallbackIndexRef.current + 1;
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId ? { ...msg, parts: [] } : msg,
        ),
      );

      const steps: StreamStep[] = response.parts.map((part): StreamStep => {
        if (isTextPart(part)) {
          const chunkCount = Math.min(
            config.chunkMax,
            Math.max(
              config.chunkMin,
              Math.round(part.text.length / config.chunkChars),
            ),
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
          const timer = window.setTimeout(runNextStep, config.toolStepDelayMs);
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
                      text: prevText ? `${prevText}${chunk}` : chunk,
                    };
                  }
                  return { ...msg, parts: nextParts };
                }),
              );

              if (index === step.chunks.length - 1) {
                stepIndex += 1;
                const nextTimer = window.setTimeout(
                  runNextStep,
                  config.toolStepDelayMs,
                );
                streamTimersRef.current.push(nextTimer);
              }
            },
            config.textChunkBaseDelayMs + index * config.textChunkStaggerMs,
          );
          streamTimersRef.current.push(timer);
        });
      };

      runNextStep();
    }, config.streamDelayMs);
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
            text: config.initialAssistantText,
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
          <div className="text-sm text-gray-500">{config.headerTitle}</div>
          <div className="text-xs text-gray-400">{config.headerSubtitle}</div>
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
    [config.headerTitle, config.headerSubtitle],
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-4">
        <div>
          <h1 className="text-lg font-medium text-gray-900">
            {config.introTitle}
          </h1>
          <p className="text-sm text-gray-500">{config.introSubtitle}</p>
        </div>
        <div className="space-y-2">
          {header}
          <div className="an-root" style={config.cssVars}>
            <div
              className="border border-neutral-200 rounded-lg overflow-hidden bg-white"
              style={{ height: `${config.chatHeight}px` }}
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
          <div className="border border-neutral-200 rounded-lg bg-white p-4 space-y-4">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Playground Controls
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Intro title
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  value={config.introTitle}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      introTitle: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Intro subtitle
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  value={config.introSubtitle}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      introSubtitle: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Header title
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  value={config.headerTitle}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      headerTitle: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Header subtitle
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  value={config.headerSubtitle}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      headerSubtitle: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1 sm:col-span-2">
                Initial assistant message
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  value={config.initialAssistantText}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      initialAssistantText: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Chat height (px)
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={320}
                  max={900}
                  value={config.chatHeight}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      chatHeight: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Stream delay (ms)
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={0}
                  value={config.streamDelayMs}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      streamDelayMs: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Tool step delay (ms)
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={0}
                  value={config.toolStepDelayMs}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      toolStepDelayMs: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Text base delay (ms)
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={0}
                  value={config.textChunkBaseDelayMs}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      textChunkBaseDelayMs: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Text stagger (ms)
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={0}
                  value={config.textChunkStaggerMs}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      textChunkStaggerMs: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Chunk min
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={1}
                  value={config.chunkMin}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      chunkMin: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Chunk max
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={1}
                  value={config.chunkMax}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      chunkMax: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Chunk chars
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={20}
                  value={config.chunkChars}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      chunkChars: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Fallback mode
                <select
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  value={config.fallbackMode}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      fallbackMode: event.target.value as "cycle" | "fixed",
                    }))
                  }
                >
                  <option value="cycle">Cycle</option>
                  <option value="fixed">Fixed</option>
                </select>
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1">
                Fixed fallback index
                <input
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm"
                  type="number"
                  min={0}
                  max={3}
                  value={config.fixedFallbackIndex}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      fixedFallbackIndex: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="text-xs text-gray-600 flex flex-col gap-1 sm:col-span-2">
                Markdown demo text
                <textarea
                  className="border border-neutral-200 rounded-sm px-2 py-1 text-sm min-h-[120px]"
                  value={config.markdownDemoText}
                  onChange={(event) =>
                    setConfig((prev) => ({
                      ...prev,
                      markdownDemoText: event.target.value,
                    }))
                  }
                />
              </label>
            </div>
          </div>
          <div className="border border-neutral-200 rounded-lg bg-white p-4 space-y-4">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Agent UI CSS variables
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {AGENT_UI_VARIABLES.map((variable) => (
                <label
                  key={variable.name}
                  className="text-xs text-gray-600 flex flex-col gap-1"
                >
                  <span className="font-mono text-[11px] text-gray-500">
                    {variable.name}
                  </span>
                  <input
                    className="border border-neutral-200 rounded-sm px-2 py-1 text-sm font-mono"
                    value={config.cssVars[variable.name] ?? ""}
                    onChange={(event) =>
                      setConfig((prev) => ({
                        ...prev,
                        cssVars: {
                          ...prev.cssVars,
                          [variable.name]: event.target.value,
                        },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
