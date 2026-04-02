"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { UIMessage, ChatStatus } from "ai";
import { AnAgentChat } from "@/lib/agent-ui";
import { useTheme } from "next-themes";

type ToolInvocationState = "partial-call" | "call" | "result";
type TextPart = { type: "text"; text: string };
type ToolPartBase = Extract<
  UIMessage["parts"][number],
  { type: `tool-${string}` }
>;

const textPart = (text: string): TextPart => ({ type: "text", text });

let toolInvocationCounter = 0;

function buildContentsFromPatch(
  patches: Array<{ lines?: string[] }> = [],
): { old_content: string; content: string } | null {
  const oldLines: string[] = [];
  const newLines: string[] = [];
  for (const patch of patches) {
    for (const line of patch.lines ?? []) {
      if (line.startsWith("+")) {
        newLines.push(line.slice(1));
        continue;
      }
      if (line.startsWith("-")) {
        oldLines.push(line.slice(1));
        continue;
      }
      if (line.startsWith(" ")) {
        const content = line.slice(1);
        oldLines.push(content);
        newLines.push(content);
      }
    }
  }
  if (!oldLines.length && !newLines.length) return null;
  return {
    old_content: oldLines.join("\n"),
    content: newLines.join("\n"),
  };
}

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
  if (
    output &&
    typeof output === "object" &&
    !Array.isArray(output) &&
    !("old_content" in output) &&
    !("content" in output) &&
    "structuredPatch" in output
  ) {
    const patchContent = buildContentsFromPatch(
      (output as { structuredPatch?: Array<{ lines?: string[] }> })
        .structuredPatch,
    );
    if (patchContent) {
      Object.assign(output as Record<string, unknown>, patchContent);
    }
  }
  return {
    type: `tool-${toolName}` as const,
    toolCallId: `${toolName}-${++toolInvocationCounter}`,
    state: mappedState,
    input,
    output,
    result: output,
  } as ToolPartBase;
}

type PlanStep = {
  id: string;
  title: string;
  status: "completed" | "in_progress" | "pending";
};

function parsePlanSteps(input: string): PlanStep[] {
  const lines = input
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) {
    return [{ id: "s1", title: "Review requirements", status: "pending" }];
  }
  return lines.map((line, index) => {
    const [rawStatus, ...rest] = line.split(/[:|]/);
    const statusValue = rawStatus?.trim().toLowerCase();
    const titleValue = rest.join(":").trim() || line;
    const status: PlanStep["status"] =
      statusValue === "completed" || statusValue === "done"
        ? "completed"
        : statusValue === "in_progress" || statusValue === "in progress"
          ? "in_progress"
          : "pending";
    return { id: `s${index + 1}`, title: titleValue, status };
  });
}

function planToolPart(
  title: string,
  summary: string,
  steps: PlanStep[],
  status:
    | "draft"
    | "awaiting_approval"
    | "approved"
    | "in_progress"
    | "completed" = "in_progress",
) {
  return {
    type: "tool-PlanWrite",
    toolCallId: `plan-${Math.random().toString(36).slice(2, 8)}`,
    state: "output-available",
    input: {
      action: "create",
      plan: {
        id: "plan-custom",
        title,
        summary,
        steps,
        status,
      },
    },
    output: { success: true },
  } as ToolPartBase;
}

const DEFAULT_MARKDOWN_DEMO_TEXT = [
  "## Full UI tour",
  "",
  "This message covers **bold**, _italic_, **_both_**, and inline code like `const ok = true`.",
  "",
  "> Blockquote: keep content structured and readable.",
  "",
  "---",
  "",
  "### Checklist",
  "- [x] Tables",
  "- [x] Task lists",
  "- [x] Code blocks",
  "- [x] Links: [Agent UI docs](https://example.com)",
  "",
  "### Table",
  "| Feature | Status | Notes |",
  "|:--|:--:|--:|",
  "| Streaming | Ready | 120ms |",
  "| Tools | Ready | 9 renderers |",
  "| Markdown | Ready | 100% |",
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
  { name: "--an-tool-border-radius", value: "10px" },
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
  { name: "--an-input-focus-outline", value: "#3b82f6" },
];

const COLOR_VAR_NAMES = new Set([
  "--an-background",
  "--an-background-secondary",
  "--an-background-tertiary",
  "--an-foreground",
  "--an-foreground-muted",
  "--an-foreground-subtle",
  "--an-border-color",
  "--an-border-color-light",
  "--an-primary-color",
  "--an-user-message-bg",
  "--an-user-message-text",
  "--an-input-background",
  "--an-input-border-color",
  "--an-input-color",
  "--an-input-placeholder-color",
  "--an-input-focus-outline",
  "--an-send-button-bg",
  "--an-send-button-color",
  "--an-stop-button-bg",
  "--an-stop-button-color",
  "--an-tool-background",
  "--an-tool-border-color",
  "--an-tool-color",
  "--an-tool-color-muted",
  "--an-code-background",
  "--an-code-color",
  "--an-diff-added-bg",
  "--an-diff-added-border",
  "--an-diff-added-text",
  "--an-diff-removed-bg",
  "--an-diff-removed-border",
  "--an-diff-removed-text",
]);

type Config = {
  cssVars: Record<string, string>;
};

const PAGE_COPY = {
  introTitle: "Custom Conversation",
  introSubtitle: "A complete walkthrough of Agent UI components.",
  headerTitle: "Agent UI showcase",
  headerSubtitle: "This script includes plan, tools, markdown, and code.",
};

function buildConversation(): UIMessage[] {
  return [
    {
      id: "user-question",
      role: "user",
      parts: [
        textPart(
          "why do we use mock search results in search-tool.tsx i want real props please",
        ),
      ],
      createdAt: new Date(),
    } as unknown as UIMessage,
    {
      id: "assistant-response",
      role: "assistant",
      parts: [
        textPart(
          "Got it — I will swap the hardcoded mock results for real props and keep a safe fallback when results are missing.",
        ),
        toolInvocation(
          "Thinking",
          { thought: "Scan search tool usage and shape of results." },
          "result",
          { status: "done" },
        ),
        toolInvocation(
          "Read",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/search-tool.tsx",
          },
          "result",
          { content: "..." },
        ),
        toolInvocation(
          "Read",
          { file_path: "/project/sandbox/repo/lib/agent-ui/types/timeline.ts" },
          "result",
          { content: "..." },
        ),
        toolInvocation(
          "Read",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/utils/tool-adapters.ts",
          },
          "result",
          { content: "..." },
        ),
        toolInvocation(
          "Edit",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/search-tool.tsx",
            old_string: "mock results",
            new_string: "props",
          },
          "result",
          {
            structuredPatch: [
              {
                lines: [
                  "-const { results, sourceTabs } = mockResults[source]",
                  "+const results = props.results ?? input.results ?? []",
                  "+const sourceTabs = props.sourceTabs ?? input.sourceTabs ?? []",
                  "+const hasResults = results.length > 0",
                  "+const hasTabs = sourceTabs.length > 0",
                  "+",
                  "+if (!hasResults && !hasTabs) {",
                  "+  return { results: [], sourceTabs: [] }",
                  "+}",
                ],
              },
            ],
          },
        ),
        textPart(
          "I removed the mock data dependency so SearchTool can consume real results.",
        ),
        textPart(
          'Here is the new usage pattern:\n\n```tsx\n<SearchTool\n  part={part}\n  results={[{ source: "google", title: "Flight SFO→NRT", date: "google.com/flights" }]}\n  sourceTabs={[{ source: "google", label: "Google", count: 1 }]}\n/>\n```',
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-run",
      role: "user",
      parts: [textPart("Can you run tests to be safe?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-approve",
      role: "assistant",
      parts: [
        textPart("Before running that, I need approval."),
        toolInvocation(
          "Approve",
          {
            title: "Approve running a long test suite?",
            detail: "Runs unit, integration, and e2e tests",
            command: "pnpm test --filter ./apps/web -- --runInBand",
            cwd: "/project/sandbox/repo/apps/web",
            approveLabel: "Run tests",
            rejectLabel: "Skip",
          },
          "call",
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-run",
      role: "assistant",
      parts: [
        textPart("Running the command now."),
        toolInvocation("Bash", { command: "pnpm test" }, "result", "OK"),
        textPart("All tests passed."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-followup",
      role: "user",
      parts: [
        textPart(
          "Can you share a quick summary and the updated API shape so I can use it?",
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-summary",
      role: "assistant",
      parts: [
        textPart(
          "Summary:\n- SearchTool now accepts real results and sourceTabs\n- The mock data fallback is removed from the public API\n- Tool adapters still populate search metadata\n",
        ),
        textPart(
          'Usage example:\n\n```tsx\n<SearchTool\n  part={part}\n  results={[{ source: "google", title: "Flight SFO→NRT", date: "google.com/flights" }]}\n  sourceTabs={[{ source: "google", label: "Google", count: 1 }]}\n/>\n```',
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-docs",
      role: "user",
      parts: [textPart("Can you update the README with this example?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-docs",
      role: "assistant",
      parts: [
        textPart("Sure — adding a small README snippet."),
        toolInvocation(
          "Write",
          {
            file_path: "/project/sandbox/repo/README.md",
            content:
              '# Demo\n\nUpdated content.\n\n## Search tool\n```tsx\n<SearchTool\n  part={part}\n  results={[{ source: "google", title: "Flight SFO→NRT", date: "google.com/flights" }]}\n  sourceTabs={[{ source: "google", label: "Google", count: 1 }]}\n/>\n```\n',
          },
          "result",
          { success: true },
        ),
        toolInvocation(
          "Edit",
          {
            file_path: "/project/sandbox/repo/README.md",
            old_string: "## Search tool",
            new_string: "## Search tool (real results)",
          },
          "result",
          {
            old_content:
              "# Demo\n\n## Search tool\nUse the tool with the default props.\n\n```tsx\n<SearchTool part={part} />\n```\n\n## Notes\n- Results are mocked\n",
            content:
              '# Demo\n\n## Search tool (real results)\nPass in results and tabs from your search backend.\n\n### Response shape\n- results: { title, url, snippet? }[]\n- sourceTabs: { source, label, count }[]\n\n```tsx\nconst results = [\n  { title: "Flight SFO→NRT", url: "google.com/flights" },\n];\nconst tabs = [\n  { source: "google", label: "Google", count: 1 },\n];\n\n<SearchTool part={part} results={results} sourceTabs={tabs} />\n```\n\n## Notes\n- Results now come from props\n',
            structuredPatch: [
              {
                lines: [
                  "-## Search tool",
                  "+## Search tool (real results)",
                  " ",
                  "+### Response shape",
                  "+- results: { title, url, snippet? }[]",
                  "+- sourceTabs: { source, label, count }[]",
                  " ",
                  "-<SearchTool part={part} />",
                  "+<SearchTool part={part} results={results} sourceTabs={tabs} />",
                  "+",
                  "+### Example",
                  "+```tsx",
                  "+const results = [",
                  '+  { title: "Flight SFO→NRT", url: "google.com/flights" },',
                  "+];",
                  "+const tabs = [",
                  '+  { source: "google", label: "Google", count: 1 },',
                  "+];",
                  "+",
                  "+<SearchTool part={part} results={results} sourceTabs={tabs} />",
                  "+```",
                ],
              },
            ],
          },
        ),
        toolInvocation(
          "Edit",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/search-tool.tsx",
            old_string: "mockResults",
            new_string: "props",
          },
          "result",
          {
            old_content:
              'const source = toolSteps[0]?.searchSource ?? "web";\nconst { results, sourceTabs } = mockResults[source];\n\nconst totalResults = results.length;\n\nreturn { results, sourceTabs };\n',
            content:
              "const results = props.results ?? input.results ?? [];\nconst sourceTabs = props.sourceTabs ?? input.sourceTabs ?? [];\nconst hasResults = results.length > 0;\nconst hasTabs = sourceTabs.length > 0;\n\nif (!hasResults && !hasTabs) return null;\n\nconst totalResults = results.length;\n\nreturn { results, sourceTabs };\n",
            structuredPatch: [
              {
                lines: [
                  "-const { results, sourceTabs } = mockResults[source]",
                  "+const results = props.results ?? input.results ?? []",
                  "+const sourceTabs = props.sourceTabs ?? input.sourceTabs ?? []",
                  "+const hasResults = results.length > 0",
                  "+const hasTabs = sourceTabs.length > 0",
                  "+",
                  "+if (!hasResults && !hasTabs) return null",
                ],
              },
            ],
          },
        ),
        toolInvocation(
          "WebFetch",
          { url: "https://example.com", format: "markdown" },
          "result",
          { title: "Example", content: "..." },
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-error",
      role: "assistant",
      parts: [
        {
          type: "error",
          title: "Command failed",
          message:
            "The sandbox exited with status 137 while running pnpm test. Try again or reduce concurrency.",
        },
      ],
      createdAt: new Date(),
    } as unknown as UIMessage,
    {
      id: "user-tracking",
      role: "user",
      parts: [textPart("Can you add a todo so we remember to wire real data?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-tracking",
      role: "assistant",
      parts: [
        toolInvocation(
          "TodoWrite",
          {
            action: "add",
            todos: [
              {
                id: "t1",
                content: "Wire SearchTool to live results",
                status: "pending",
                priority: "high",
              },
              {
                id: "t2",
                content: "Add source tab mapping",
                status: "pending",
                priority: "medium",
              },
            ],
          },
          "result",
          { success: true },
        ),
        textPart("Added to the task list."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-extras",
      role: "user",
      parts: [textPart("Can you also check other sources quickly?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-extras",
      role: "assistant",
      parts: [
        textPart("I will scan the repo and summarize."),
        toolInvocation(
          "Task",
          { subagent_type: "explore", description: "Scan repo" },
          "result",
          { totalDurationMs: 4200 },
        ),
        toolInvocation(
          "Agent",
          { subagent_type: "general", description: "Summarize findings" },
          "result",
          { totalDurationMs: 3200 },
        ),
        toolInvocation("ListMcpResources", { server: "mcp" }, "result", {
          resources: [{ uri: "mcp://resource/1", name: "Resource 1" }],
        }),
        toolInvocation("ListMcpResourcesTool", { server: "mcp" }, "result", {
          resources: [{ uri: "mcp://resource/2", name: "Resource 2" }],
        }),
        toolInvocation(
          "ReadMcpResource",
          { uri: "mcp://resource/1" },
          "result",
          { contents: "Example payload" },
        ),
        toolInvocation(
          "ReadMcpResourceTool",
          { uri: "mcp://resource/2" },
          "result",
          { contents: "Another payload" },
        ),
        toolInvocation(
          "mcp__slack__post_message",
          { channel: "#design", text: "Shared initial findings." },
          "result",
          { type: "text", text: "Message sent to #design" },
        ),
        toolInvocation(
          "mcp__notion__search",
          { query: "design system, tokens, theming" },
          "result",
          [
            {
              type: "text",
              text: '[{"id":1,"title":"Design system overview"},{"id":2,"title":"Token inventory"},{"id":3,"title":"Theme rollout"}]',
            },
          ],
        ),
        textPart("I can wire these sources once you confirm the schema."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-exports",
      role: "user",
      parts: [
        textPart(
          "Can you find where SearchTool is exported and update the docs?",
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-exports",
      role: "assistant",
      parts: [
        textPart("Checking exports and updating docs."),
        toolInvocation(
          "Glob",
          { pattern: "**/index.ts", path: "/project/sandbox/repo/lib" },
          "result",
          {
            results: [
              { source: "code", title: "lib/agent-ui/index.ts", date: "" },
              {
                source: "code",
                title: "lib/agent-ui/components/tools/index.ts",
                date: "",
              },
              {
                source: "code",
                title: "lib/agent-ui/components/index.ts",
                date: "",
              },
              {
                source: "code",
                title: "lib/agent-ui/hooks/index.ts",
                date: "",
              },
            ],
            tabs: [{ source: "code", label: "Code", count: 4 }],
          },
        ),
        toolInvocation(
          "Grep",
          { pattern: "SearchTool", path: "/project/sandbox/repo/lib" },
          "result",
          {
            results: [
              {
                source: "code",
                title: "lib/agent-ui/components/tools/search-tool.tsx",
                date: "definition",
              },
              {
                source: "code",
                title: "lib/agent-ui/components/tools/tool-renderer.tsx",
                date: "renderer",
              },
              {
                source: "code",
                title: "lib/agent-ui/data/component-showcase.tsx",
                date: "preview",
              },
            ],
            tabs: [{ source: "code", label: "Code", count: 3 }],
          },
        ),
        toolInvocation(
          "Read",
          { file_path: "/project/sandbox/repo/lib/agent-ui/index.ts" },
          "result",
          { content: "..." },
        ),
        toolInvocation(
          "Edit",
          {
            file_path: "/project/sandbox/repo/README.md",
            old_string: "## Search tool",
            new_string: "## Search tool (real results)",
          },
          "result",
          {
            structuredPatch: [
              { lines: ["-## Search tool", "+## Search tool (real results)"] },
            ],
          },
        ),
        toolInvocation(
          "BashOutput",
          { command: "pnpm lint", exitCode: 0 },
          "result",
          "Lint passed",
        ),
        textPart("Docs updated and lint is clean."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-plan-followup",
      role: "user",
      parts: [textPart("Can you draft a short plan?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-plan-followup",
      role: "assistant",
      parts: [
        textPart(
          "Here's a quick plan. Let me know if you want a to-do list after this.",
        ),
        planToolPart(
          "Search tool cleanup",
          "Replace mock data with real props and update docs.",
          [
            { id: "p1", title: "Locate usage", status: "completed" },
            { id: "p2", title: "Update SearchTool", status: "in_progress" },
            { id: "p3", title: "Refresh docs", status: "pending" },
          ],
          "awaiting_approval",
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-plan-approve",
      role: "user",
      parts: [textPart("Looks good. Go ahead.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-plan-approve",
      role: "assistant",
      parts: [
        planToolPart(
          "Search tool cleanup",
          "Approved and moving into implementation.",
          [
            { id: "p1", title: "Locate usage", status: "completed" },
            { id: "p2", title: "Update SearchTool", status: "in_progress" },
            { id: "p3", title: "Refresh docs", status: "pending" },
          ],
          "in_progress",
        ),
        textPart("Starting with the SearchTool update now."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-plan-complete",
      role: "user",
      parts: [textPart("All set. Did we finish the plan?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-plan-complete",
      role: "assistant",
      parts: [
        planToolPart(
          "Search tool cleanup",
          "Wrap-up: real props wired and docs refreshed.",
          [
            { id: "p1", title: "Locate usage", status: "completed" },
            { id: "p2", title: "Update SearchTool", status: "completed" },
            { id: "p3", title: "Refresh docs", status: "completed" },
          ],
          "completed",
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-plan-todo",
      role: "user",
      parts: [textPart("Yes, add a to-do list too.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-plan-todo",
      role: "assistant",
      parts: [
        toolInvocation(
          "TodoWrite",
          {
            action: "add",
            todos: [
              { id: "t3", content: "Expose results props", status: "pending" },
              { id: "t4", content: "Document usage", status: "pending" },
            ],
          },
          "result",
          { success: true },
        ),
        textPart("Added the follow-up items to the task list."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-todo-progress",
      role: "user",
      parts: [textPart("Mark the first item as done.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-todo-progress",
      role: "assistant",
      parts: [
        toolInvocation(
          "TodoWrite",
          {
            action: "update",
            todos: [
              {
                id: "t3",
                content: "Expose results props",
                status: "completed",
              },
              { id: "t4", content: "Document usage", status: "pending" },
            ],
          },
          "result",
          {
            oldTodos: [
              { id: "t3", content: "Expose results props", status: "pending" },
              { id: "t4", content: "Document usage", status: "pending" },
            ],
          },
        ),
        textPart("Marked it complete."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-todo-finish",
      role: "user",
      parts: [textPart("Update the remaining items too.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-todo-finish",
      role: "assistant",
      parts: [
        toolInvocation(
          "TodoWrite",
          {
            action: "update",
            todos: [
              {
                id: "t3",
                content: "Expose results props",
                status: "completed",
              },
              { id: "t4", content: "Document usage", status: "completed" },
              { id: "t5", content: "Add usage snippet", status: "completed" },
            ],
          },
          "result",
          {
            oldTodos: [
              {
                id: "t3",
                content: "Expose results props",
                status: "completed",
              },
              { id: "t4", content: "Document usage", status: "pending" },
              { id: "t5", content: "Add usage snippet", status: "pending" },
            ],
          },
        ),
        textPart("All items updated."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-notebook",
      role: "user",
      parts: [textPart("I also need a notebook cell updated.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-notebook",
      role: "assistant",
      parts: [
        textPart("Updating the notebook cell output."),
        toolInvocation(
          "NotebookEdit",
          {
            file_path: "/project/sandbox/repo/notebook.ipynb",
            cell_id: "cell-1",
            edit: "Replace output cell",
          },
          "result",
          { success: true },
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-shell",
      role: "user",
      parts: [textPart("Stop the stuck shell process.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-shell",
      role: "assistant",
      parts: [
        toolInvocation("KillShell", { pid: 1234 }, "result", { success: true }),
        toolInvocation("ExitPlanMode", { reason: "Done" }, "result", {
          success: true,
        }),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-approve",
      role: "user",
      parts: [textPart("Before you run it, ask me for approval.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-approve",
      role: "assistant",
      parts: [
        toolInvocation(
          "Approve",
          {
            title: "Run command?",
            detail: "command: echo",
            command:
              "echo \"Hello Julien, this is what an approval card looks like!\"",
            cwd: "~/.../21st-sdk-react",
            rejectLabel: "Reject",
            approveLabel: "Run",
          },
          "result",
          { success: true, status: "approved" },
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-clone",
      role: "user",
      parts: [textPart("Clone the repo so I can reproduce.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-clone",
      role: "assistant",
      parts: [
        toolInvocation("cloning", { repo: "github.com/org/repo" }, "result", {
          success: true,
        }),
        toolInvocation("Skill", { skill: "frontend-design" }, "result", {
          loaded: true,
        }),
        textPart("Repo cloned and tool loaded."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-failure",
      role: "user",
      parts: [textPart("Tests are failing on CI, can you check?")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-failure",
      role: "assistant",
      parts: [
        textPart("I will run the failing suite and inspect the output."),
        toolInvocation(
          "BashOutput",
          { command: "pnpm test search", exitCode: 1 },
          "result",
          "FAIL SearchTool renders results",
        ),
        toolInvocation(
          "Read",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/search-tool.tsx",
          },
          "result",
          { content: "..." },
        ),
        toolInvocation(
          "Read",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/tool-renderer.tsx",
          },
          "result",
          { content: "..." },
        ),
        toolInvocation(
          "Edit",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/search-tool.tsx",
            old_string: "if (!hasResults && !hasTabs)",
            new_string: "if (!hasResults && !hasTabs) return null",
          },
          "result",
          {
            old_content:
              'const source = toolSteps[0]?.searchSource ?? "web";\nconst { results, sourceTabs } = mockResults[source];\n\nif (!hasResults && !hasTabs) {\n  return { results: [], sourceTabs: [] };\n}\n\nreturn { results, sourceTabs };\n',
            content:
              "const results = props.results ?? input.results ?? [];\nconst sourceTabs = props.sourceTabs ?? input.sourceTabs ?? [];\nconst hasResults = results.length > 0;\nconst hasTabs = sourceTabs.length > 0;\n\nif (!hasResults && !hasTabs) return null;\n\nreturn { results, sourceTabs };\n",
            structuredPatch: [
              {
                lines: [
                  "-if (!hasResults && !hasTabs) {",
                  "-  return { results: [], sourceTabs: [] }",
                  "-}",
                  "+if (!hasResults && !hasTabs) return null",
                  " ",
                  "+const initialResults = props.results ?? []",
                  "+const resolvedResults = initialResults.length ? initialResults : input.results ?? []",
                  "+const resolvedTabs = props.sourceTabs ?? input.sourceTabs ?? []",
                ],
              },
            ],
          },
        ),
        toolInvocation(
          "Edit",
          {
            file_path: "/project/sandbox/repo/lib/agent-ui/components/tools/edit-tool.tsx",
            old_string: "diffStyle",
            new_string: 'diffStyle: "unified"',
          },
          "result",
          {
            old_content:
              'options={{ theme: { dark: "github-dark", light: "github-light" }, themeType }}\n',
            content:
              'options={{ theme: { dark: "github-dark", light: "github-light" }, themeType, diffStyle: "unified", disableFileHeader: true }}\n',
            structuredPatch: [
              {
                lines: [
                  '-options={{ theme: { dark: "github-dark", light: "github-light" }, themeType }}',
                  '+options={{ theme: { dark: "github-dark", light: "github-light" }, themeType, diffStyle: "unified", disableFileHeader: true }}',
                ],
              },
            ],
          },
        ),
        toolInvocation(
          "Edit",
          {
            file_path:
              "/project/sandbox/repo/lib/agent-ui/components/tools/tool-renderer.tsx",
            old_string: "tool-WebSearch",
            new_string: "tool-Grep",
          },
          "result",
          {
            structuredPatch: [
              {
                lines: [
                  '-case "tool-WebSearch":',
                  '+case "tool-WebSearch":',
                  '+case "tool-Grep":',
                  '+case "tool-Glob":',
                  " ",
                  "+return (",
                  "+  <SearchTool",
                  "+    part={part}",
                  "+  />",
                  "+)",
                ],
              },
            ],
          },
        ),
        toolInvocation(
          "BashOutput",
          { command: "pnpm test search", exitCode: 0 },
          "result",
          "Search tests passed",
        ),
        textPart("Fix applied and the suite is green."),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-design",
      role: "user",
      parts: [
        {
          type: "data-image",
          data: {
            url: "https://i.pinimg.com/736x/9a/32/36/9a3236b862396b65c44938bfc11dd720.jpg",
          },
        },
        {
          type: "text",
          text: "Can you derive a UI palette from this and suggest two themes?",
        },
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-design",
      role: "assistant",
      parts: [
        textPart(
          "Theme A: Warm neutrals with graphite accents.\nTheme B: Cool slate with soft blue highlights.",
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-markdown",
      role: "user",
      parts: [textPart("Show me the updated markdown doc snippet.")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-markdown",
      role: "assistant",
      parts: [textPart(DEFAULT_MARKDOWN_DEMO_TEXT)],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "user-approve-last",
      role: "user",
      parts: [textPart("Show me the approval card UI")],
      createdAt: new Date(),
    } as UIMessage,
    {
      id: "assistant-approve-last",
      role: "assistant",
      parts: [
        toolInvocation(
          "Approve",
          {
            title: "Run command?",
            detail: "command: echo",
            command:
              "echo \"Hello Julien, this is what an approval card looks like!\"",
            cwd: "~/.../21st-sdk-react",
            rejectLabel: "Reject",
            approveLabel: "Run",
          },
          "result",
          { success: false, status: "rejected" },
        ),
      ],
      createdAt: new Date(),
    } as UIMessage,
  ];
}

export default function CustomPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [config, setConfig] = useState<Config>(() => ({
    cssVars: {
      ...AGENT_UI_VARIABLES.reduce<Record<string, string>>((acc, variable) => {
        acc[variable.name] = variable.value;
        return acc;
      }, {}),
      "--an-attachment-button-style": "plus-circle",
      "--an-attachment-button-position": "left",
      "--an-model-selector-position": "input-bar",
      "--an-model-selector-display": "popover",
      "--an-model-selector-side": "left",
      "--an-mode-selector-position": "inline",
    },
  }));

  const [activeModelId, setActiveModelId] = useState("gpt-4o");
  const [activeMode, setActiveMode] = useState("assist");
  const [attachedImages, setAttachedImages] = useState<
    { id: string; filename: string; url: string; size?: number }[]
  >([]);
  const [attachedFiles, setAttachedFiles] = useState<
    { id: string; filename: string; size?: number }[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [messages, setMessages] = useState<UIMessage[]>(() =>
    buildConversation(),
  );
  const status: ChatStatus = "ready";

  const handleSend = (message: { role: "user"; content: string }) => {
    const imageParts = attachedImages.map((image) => ({
      type: "image" as const,
      url: image.url,
    }));
    const userMessage: UIMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      parts: [textPart(message.content), ...imageParts],
      createdAt: new Date(),
    } as UIMessage;
    setMessages((prev) => [...prev, userMessage]);

    if (attachedImages.length > 0) {
      attachedImages.forEach((image) => URL.revokeObjectURL(image.url));
      setAttachedImages([]);
    }
    if (attachedFiles.length > 0) {
      setAttachedFiles([]);
    }
  };

  const handleStop = () => {
    return;
  };

  const handleAttach = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const images = files
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        id: `${file.name}-${file.size}-${Date.now()}`,
        filename: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      }));
    const otherFiles = files
      .filter((file) => !file.type.startsWith("image/"))
      .map((file) => ({
        id: `${file.name}-${file.size}-${Date.now()}`,
        filename: file.name,
        size: file.size,
      }));
    if (images.length) {
      setAttachedImages((prev) => [...prev, ...images]);
    }
    if (otherFiles.length) {
      setAttachedFiles((prev) => [...prev, ...otherFiles]);
    }
    event.target.value = "";
  };

  const handleRemoveImage = (id: string) => {
    setAttachedImages((prev) => {
      const target = prev.find((image) => image.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((image) => image.id !== id);
    });
  };

  const handleRemoveFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const header = useMemo(
    () => (
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-500">{PAGE_COPY.headerTitle}</div>
          <div className="text-xs text-gray-400">
            {PAGE_COPY.headerSubtitle}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setTheme(
                theme === "light"
                  ? "dark"
                  : theme === "dark"
                    ? "system"
                    : "light",
              )
            }
            className="text-xs border border-neutral-200 rounded-sm px-2 py-1 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Theme: {mounted ? (theme ?? "system") : "system"}
          </button>
          <button
            type="button"
            onClick={() => setMessages(buildConversation())}
            className="text-xs border border-neutral-200 rounded-sm px-2 py-1 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    ),
    [mounted, setTheme, theme],
  );

  const baseVars = useMemo(() => {
    return Object.fromEntries(
      Object.entries(config.cssVars).filter(
        ([key]) => !COLOR_VAR_NAMES.has(key),
      ),
    );
  }, [config.cssVars]);

  const lightVars = useMemo(() => {
    return Object.fromEntries(
      Object.entries(config.cssVars).filter(([key]) =>
        COLOR_VAR_NAMES.has(key),
      ),
    );
  }, [config.cssVars]);

  const previewStyle = useMemo(() => {
    if (mounted && resolvedTheme === "dark") {
      return baseVars;
    }
    return { ...baseVars, ...lightVars };
  }, [baseVars, lightVars, mounted, resolvedTheme]);

  const isHexColor = (value: string) =>
    /^#(?:[0-9a-fA-F]{3,4}){1,2}$/.test(value);
  const isRgbColor = (value: string) => /^rgba?\(/.test(value.trim());

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-4">
        <div>
          <h1 className="text-lg font-medium text-gray-900">
            {PAGE_COPY.introTitle}
          </h1>
          <p className="text-sm text-gray-500">{PAGE_COPY.introSubtitle}</p>
        </div>
        <div className="space-y-2">
          {header}
          <div className="an-root" style={previewStyle as React.CSSProperties}>
            <div
              className="border border-neutral-200 rounded-lg overflow-hidden bg-white"
              style={{ height: "560px" }}
            >
                <AnAgentChat
                  messages={messages}
                  onSend={handleSend}
                  status={status}
                  onStop={handleStop}
                  modelSelector={{
                    models: [
                      { id: "gpt-4o", name: "GPT-4o" },
                    { id: "gpt-4.1", name: "GPT-4.1" },
                    { id: "claude-3.5", name: "Claude 3.5" },
                  ],
                  activeModelId,
                  onModelChange: setActiveModelId,
                }}
                modeSelector={{
                  modes: [
                    { id: "assist", label: "Assist" },
                    { id: "code", label: "Code" },
                    { id: "plan", label: "Plan" },
                  ],
                  activeMode,
                  onModeChange: setActiveMode,
                }}
                attachments={{
                  onAttach: handleAttach,
                  images: attachedImages,
                  files: attachedFiles,
                  onRemoveImage: handleRemoveImage,
                  onRemoveFile: handleRemoveFile,
                  onPaste: () => {},
                  isDragOver: false,
                }}
              />
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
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
                  <div className="flex items-center gap-2">
                    {isHexColor(config.cssVars[variable.name] ?? "") && (
                      <input
                        className="h-8 w-9 rounded-sm border border-neutral-200"
                        type="color"
                        value={config.cssVars[variable.name]}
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
                    )}
                    <input
                      className="border border-neutral-200 rounded-sm px-2 py-1 text-sm font-mono flex-1"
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
                    {isRgbColor(config.cssVars[variable.name] ?? "") && (
                      <span className="text-[10px] text-gray-400">rgb</span>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
