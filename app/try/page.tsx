"use client";

import { useRef, useState } from "react";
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

const CONFIG = {
  headerTitle: "Mocked chat responses",
  headerSubtitle: "Try: \"search auth\", \"edit jwt\", \"run tests\", \"markdown demo\"",
  introTitle: "Try Agent Chat",
  introSubtitle: "Interact with AnAgentChat using mocked tool responses.",
  initialAssistantText: "Hi! Try asking me to search, edit, or run a command.",
  markdownDemoText: DEFAULT_MARKDOWN_DEMO_TEXT,
  chatHeightClass: "h-[560px]",
  fallbackMode: "cycle" as "cycle" | "fixed",
  fixedFallbackIndex: 0,
  streamDelayMs: 3000,
  toolStepDelayMs: 300,
  textChunkBaseDelayMs: 500,
  textChunkStaggerMs: 450,
  chunkMin: 3,
  chunkMax: 5,
  chunkChars: 80,
};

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
              '+    if (event.key === "Enter" && !event.shiftKey) {',
              "+      event.preventDefault();",
              "+      onSubmit();",
              "+    }",
              "+  }",
              "   return (",
              '-    <textarea placeholder="TODO" />',
              '+    <textarea onKeyDown={handleKeyDown} placeholder="Message" />',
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
                ' import { sign } from "jose";',
                "",
                " export type JwtPayload = {",
                "   sub: string;",
                "   exp: number;",
                " }",
                "",
                "-// TODO",
                "+export function signJwt(payload: JwtPayload, secret: string) {",
                "+  return sign(payload, secret, {",
                '+    algorithm: "HS256",',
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
  const [messages, setMessages] = useState<UIMessage[]>([
    {
      id: "try-hello",
      role: "assistant",
      parts: [
        {
          type: "text",
          text: CONFIG.initialAssistantText,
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
        CONFIG.fallbackMode === "fixed"
          ? CONFIG.fixedFallbackIndex
          : fallbackIndexRef.current;
      const response = createAssistantResponse(
        message.content,
        fallbackIndex,
        CONFIG.markdownDemoText,
      );
      if (CONFIG.fallbackMode === "cycle") {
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
            CONFIG.chunkMax,
            Math.max(
              CONFIG.chunkMin,
              Math.round(part.text.length / CONFIG.chunkChars),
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
          const timer = window.setTimeout(runNextStep, CONFIG.toolStepDelayMs);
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
                  CONFIG.toolStepDelayMs,
                );
                streamTimersRef.current.push(nextTimer);
              }
            },
            CONFIG.textChunkBaseDelayMs + index * CONFIG.textChunkStaggerMs,
          );
          streamTimersRef.current.push(timer);
        });
      };

      runNextStep();
    }, CONFIG.streamDelayMs);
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
            text: CONFIG.initialAssistantText,
          },
        ],
        createdAt: new Date(),
      } as UIMessage,
    ]);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold text-an-foreground">
            {CONFIG.introTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{CONFIG.introSubtitle}</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">
                {CONFIG.headerTitle}
              </div>
              <div className="text-xs text-muted-foreground">
                {CONFIG.headerSubtitle}
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs border border-border rounded-md px-2 py-1 bg-background text-muted-foreground hover:text-an-foreground transition-colors"
            >
              Reset
            </button>
          </div>
          <div className="an-root">
            <div className={`border border-border rounded-lg overflow-hidden bg-background ${CONFIG.chatHeightClass}`}>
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
    </div>
  );
}
