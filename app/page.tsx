"use client";

import type { UIMessage, ChatStatus } from "ai";
import { cn } from "@/lib/agent-ui/utils/cn";
import {
  MessageList,
  InputBar,
  UserMessage,
  StreamingMarkdown,
  MessageActions,
  WindowChrome,
  DateDivider,
  ImageThumb,
  AttachmentButton,
  ModelPopover,
  ModelBadge,
  ModeSelector,
  InlineModeSelector,
  SettingsPopover,
  SendButtonUnified,
  ToggleSwitch,
  ContextItems,
  FileChip,
  ImageThumbInput,
  BashTool,
  EditTool,
  WriteTool,
  SearchTool,
  TodoTool,
  PlanTool,
  TaskTool,
  McpTool,
  ThinkingTool,
  GenericTool,
} from "@/lib/agent-ui";
import { TextShimmer } from "@/lib/agent-ui/components/text-shimmer";
import { parseMcpToolType } from "@/lib/agent-ui/tools/tool-registry";

const noop = () => {};
const sampleImage =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='80' height='80' fill='%23e2e8f0'/><circle cx='40' cy='40' r='18' fill='%2394a3b8'/></svg>";

const textPart = (text: string): UIMessage["parts"][number] => ({
  type: "text",
  text,
});

const sampleMessages: UIMessage[] = [
  {
    id: "msg-user",
    role: "user",
    parts: [textPart("Hello there")],
  },
  {
    id: "msg-assistant",
    role: "assistant",
    parts: [textPart("Agent UI preview")],
  },
  {
    id: "msg-user-2",
    role: "user",
    parts: [textPart("Show me the latest changes.")],
  },
  {
    id: "msg-assistant-2",
    role: "assistant",
    parts: [textPart("Added tool cards and layout tweaks.")],
  },
];

const models = [
  { id: "model-a", name: "Model A" },
  { id: "model-b", name: "Model B" },
];

const readyStatus: ChatStatus = "ready";

const modes = [
  { id: "agent", label: "Agent" },
  { id: "plan", label: "Plan" },
];

const bashPart = {
  type: "tool-Bash",
  toolCallId: "bash-1",
  state: "output-available",
  input: { command: "ls -la" },
  output: { stdout: "app\nlib\nREADME.md" },
};

const editPart = {
  type: "tool-Edit",
  toolCallId: "edit-1",
  state: "output-available",
  input: { file_path: "/app/page.tsx" },
  output: {
    structuredPatch: [
      { lines: ["-const title = 'Old'", "+const title = 'New'"] },
    ],
  },
};

const writePart = {
  type: "tool-Write",
  toolCallId: "write-1",
  state: "output-available",
  input: {
    file_path: "/app/demo.tsx",
    content: "export const Demo = () => null",
  },
  output: { content: "export const Demo = () => null" },
};

const searchPart = {
  type: "tool-WebSearch",
  toolCallId: "search-1",
  state: "output-available",
  input: { query: "Tailwind CSS v4" },
  output: { results: [] },
};

const todoPart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-1",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      {
        content: "Tighten spacing",
        status: "in_progress",
        activeForm: "Tightening spacing",
      },
      { content: "Ship updates", status: "pending" },
    ],
  },
  output: { oldTodos: [] },
};

const planPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-1",
  state: "output-available",
  input: {
    action: "create" as const,
    plan: {
      id: "plan-1",
      title: "Refresh UI previews",
      summary: "Surface core components and tool UIs with consistent spacing.",
      status: "in_progress" as const,
      steps: [
        {
          id: "step-1",
          title: "Map components",
          status: "completed" as const,
          estimatedComplexity: "low" as const,
        },
        {
          id: "step-2",
          title: "Add tool tiles",
          status: "in_progress" as const,
          estimatedComplexity: "medium" as const,
        },
        {
          id: "step-3",
          title: "Tune layout",
          status: "pending" as const,
          estimatedComplexity: "low" as const,
        },
      ],
    },
  },
};

const taskPart = {
  type: "tool-Task",
  toolCallId: "task-1",
  state: "output-available",
  input: { description: "Collect previews", subagent_type: "explore" },
  output: { totalDurationMs: 6200 },
};

const nestedTaskTools = [
  {
    type: "tool-Bash",
    state: "output-available",
    input: { command: "pnpm lint" },
  },
  {
    type: "tool-Grep",
    state: "output-available",
    input: { pattern: "InputBar" },
  },
  {
    type: "tool-Read",
    state: "output-available",
    input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
  },
];

const mcpInfo = parseMcpToolType("tool-ListMcpResources");

const mcpPart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-1",
  state: "output-available",
  input: { query: "resources" },
  output: [{ type: "text", text: "[]" }],
};

const thinkingPart = {
  type: "tool-Thinking",
  toolCallId: "think-1",
  state: "output-available",
  input: { thought: "Reviewing component coverage and preview density." },
};

type CardAlign = "center" | "stretch" | "bottom";

const tiles: Array<{
  name: string;
  node: React.ReactNode;
  align?: CardAlign;
  pad?: string;
}> = [
  {
    name: "MessageList",
    align: "stretch" as const,
    pad: "p-3",
    node: (
      <div className="h-full w-full flex flex-col">
        <MessageList
          messages={sampleMessages}
          status={readyStatus}
          className="h-full"
        />
      </div>
    ),
  },
  {
    name: "InputBar",
    pad: "p-3",
    node: (
      <div className="w-full">
        <InputBar onSend={noop} status={readyStatus} onStop={noop} />
      </div>
    ),
  },
  {
    name: "UserMessage",
    node: <UserMessage message={sampleMessages[0]!} />,
  },
  {
    name: "StreamingMarkdown",
    node: <StreamingMarkdown content="**Agent UI** _preview_." />,
  },
  {
    name: "MessageActions",
    node: <MessageActions content="Copy me" />,
  },
  {
    name: "WindowChrome",
    node: <WindowChrome />,
  },
  {
    name: "DateDivider",
    node: <DateDivider />,
  },
  {
    name: "ImageThumb",
    node: <ImageThumb src={sampleImage} />,
  },
  {
    name: "AttachmentButton",
    node: <AttachmentButton style="paperclip" onClick={noop} />,
  },
  {
    name: "ModelPopover",
    node: (
      <ModelPopover
        models={models}
        activeModelId="model-a"
        onModelChange={noop}
      />
    ),
  },
  {
    name: "ModelBadge",
    node: <ModelBadge models={models} activeModelId="model-a" />,
  },
  {
    name: "ModeSelector",
    node: <ModeSelector modes={modes} activeMode="agent" onModeChange={noop} />,
  },
  {
    name: "InlineModeSelector",
    node: (
      <InlineModeSelector
        previewConfig={{
          availableModes: ["agent", "plan"],
          defaultMode: "agent",
        }}
      />
    ),
  },
  {
    name: "SettingsPopover",
    node: (
      <SettingsPopover
        previewConfig={{
          availableModes: ["agent", "plan"],
          defaultMode: "agent",
        }}
      />
    ),
  },
  {
    name: "SendButtonUnified",
    node: <SendButtonUnified isTyping isStreaming={false} />,
  },
  {
    name: "ToggleSwitch",
    node: <ToggleSwitch checked />,
  },
  {
    name: "ContextItems",
    node: (
      <ContextItems
        images={[{ id: "img-1", filename: "image.png", url: sampleImage }]}
        files={[{ id: "file-1", filename: "notes.txt", size: 1200 }]}
        previewStyle="thumbnail"
      />
    ),
  },
  {
    name: "FileChip",
    node: <FileChip id="file-2" filename="report.pdf" size={23000} />,
  },
  {
    name: "ImageThumbInput",
    node: (
      <ImageThumbInput id="img-2" filename="preview.png" url={sampleImage} />
    ),
  },
  {
    name: "TextShimmer",
    node: (
      <TextShimmer as="span" duration={1.2} className="text-sm">
        Shimmering status
      </TextShimmer>
    ),
  },
  {
    name: "BashTool",
    node: <BashTool part={bashPart} />,
  },
  {
    name: "EditTool",
    node: <EditTool part={editPart} />,
  },
  {
    name: "WriteTool",
    node: <WriteTool part={writePart} />,
  },
  {
    name: "SearchTool",
    node: <SearchTool part={searchPart} />,
  },
  {
    name: "TodoTool",
    node: <TodoTool part={todoPart} />,
  },
  {
    name: "PlanTool",
    node: <PlanTool part={planPart} />,
  },
  {
    name: "TaskTool",
    node: <TaskTool part={taskPart} nestedTools={nestedTaskTools} />,
  },
  ...(mcpInfo
    ? [
        {
          name: "McpTool",
          node: <McpTool part={mcpPart} mcpInfo={mcpInfo} />,
        },
      ]
    : []),
  {
    name: "ThinkingTool",
    node: <ThinkingTool part={thinkingPart} variant="collapsed" />,
  },
  {
    name: "GenericTool",
    node: (
      <GenericTool
        title="Custom tool"
        subtitle="Preview"
        isPending={false}
        isError={false}
      />
    ),
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
        {tiles.map((tile) => (
          <ComponentCard
            key={tile.name}
            name={tile.name}
            align={tile.align}
            pad={tile.pad}
          >
            {tile.node}
          </ComponentCard>
        ))}
      </div>
    </div>
  );
}

function ComponentCard({
  name,
  align = "center",
  pad = "p-4",
  children,
}: {
  name: string;
  align?: CardAlign;
  pad?: string;
  children: React.ReactNode;
}) {
  const alignClass =
    align === "stretch"
      ? ""
      : align === "bottom"
        ? "flex flex-col items-end justify-center"
        : "flex flex-col items-center justify-center";

  return (
    <div className="aspect-square overflow-hidden bg-background relative">
      <div className="absolute left-3 top-2 text-[11px] text-muted-foreground">
        {name}
      </div>
      <div
        className={cn("an-root w-full h-full", pad, "pt-7", alignClass)}
        style={{ "--an-max-width": "100%" } as React.CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
