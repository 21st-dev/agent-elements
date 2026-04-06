import type { UIMessage, ChatStatus } from "ai";
import React, { CSSProperties } from "react";
import {
  MessageList,
  InputBar,
  UserMessage,
  ErrorMessage,
  Markdown,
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
  SendButton,
  ToggleSwitch,
  ContextItems,
  FileAttachment,
  ImageThumbInput,
  BashTool,
  EditTool,
  ApproveTool,
  SearchTool,
  TodoTool,
  PlanTool,
  QuestionTool,
  ToolGroup,
  McpTool,
  ThinkingTool,
  GenericTool,
} from "@/lib/agent-ui";
import { TextShimmer } from "@/lib/agent-ui/components/text-shimmer";
import { SpiralLoader } from "@/app/components/spiral-loader";
import { parseMcpToolType } from "@/lib/agent-ui/components/tools/tool-registry";

export type CardAlign = "center" | "stretch" | "bottom";

export const componentIdFromName = (name: string) => name.toLowerCase();

const noop = () => {};
const sampleImage =
  "https://bookface-images.s3.us-west-2.amazonaws.com/logos/be01a565268eca83f355d987df976e910f16117f.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIAQC4NIECAHUL43LJA%2F20260325%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260325T085434Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEN7%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJGMEQCIH2JP9BXYK4FgJzD%2FjpNXrN%2BtfTDg%2B%2F%2FMUGQTvpxxJyeAiBHa4E3JK%2BFQYh1hm2PiX4iEnMM6UPwDFgjR2tODbp4tyruAwim%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDAwNjIwMTgxMTA3MiIM0D2mga0PlkqMDl%2BfKsIDa3HXlbOXJMD3tcNTFYgKLMMTqay00xADEJyvOBVRAzWWqSGfl2OYdLvyXoIUlh8%2BTui5GVNrV7MunX7eWmMgFHXZCUeT%2ByaqcX%2BX9Z85b1wEKbWOTcy1R9my0ck7iqHXSU6ULrjaSC5qa4%2Brmid5nrC3e8x9XZaB8OvtkkPlt8k%2Fws%2Bq%2FcOCXaHPZZqqdk%2FjDzAtxBv94fOZNGuVY7K%2FC1FFQTwaW%2B7VI3lPG9EcG94Atc3QcK1ZCnoFbeTavVijUgGxFP2gbw%2FTK2tLvRUH32%2BnDy46pZ2K%2Bnr0sQ72MRTMEeZpAv6kujp9li4htH88nFvNExQUu0912alF2RX9rupbOeXh%2B%2Fb5OzGR8p5XIcFU5xVTX2uEDdf8ue2Rh08mVHGWmniIdrlku%2Fb%2FUe9%2FHBIX49%2Bpktii%2F9v%2F%2FfnVtC%2BO%2BAUfc6U0Ki%2FxbnLW3l%2FOqCZW0rDkIsZanJTQGIqYvFRCFX%2Fr%2BKY8zqZavQzpv62X9AAHJ%2F%2Fyzpl4qemr0mYM%2BtRF3g45T1GjwQSAqWAStlAfzAxmo6m2ZlySYIA6bYiMOVDcGlzaRr5tdpoMh9pdfkPGf4LG4xklfMAmlx5Bh%2BumMJfgjc4GOqYBfZnxfqHi76ukZnQsEULdEg3mhw7Fd8F53HHZQnDMd%2Fx%2FII0o7b9V6XXzIfKVxKdcfbhCj6XrWczL%2Ft2z1LsCVL4b5PcFt7BWmNrUpyeZXVgIluvUvA3mdMMtCksejw%2F%2BolTYDXrqkvGVGixjGazjkpzwut4pVEUtXezsBgWXjtgec8CpM7BU6u2%2FJEe9TVcQbbCmNT9jbK4M97FoZEShhtuOljgNNw%3D%3D&X-Amz-SignedHeaders=host&X-Amz-Signature=2880e1a6162c1cc91ca527c49512526542bf084ca2257e12bd3505accd752ab4";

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
  {
    id: "msg-user-3",
    role: "user",
    parts: [textPart("Can you also include a mobile preview?")],
  },
  {
    id: "msg-assistant-3",
    role: "assistant",
    parts: [textPart("Yes, the components are fully responsive!")],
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

const streamingMarkdownContent = [
  "# Release Notes",
  "",
  "Welcome to the **Agent UI** showcase! Here's a breakdown of the latest features and improvements designed to enhance your development workflow.",
  "",
  "## ✨ Key Highlights",
  "",
  "- **Streaming Markdown**: Real-time rendering of assistant responses.",
  "- **Interactive Tool Cards**: Native UI for Bash, Search, and planning tools.",
  "- **Responsive Layouts**: Optimized for both side-by-side and mobile views.",
  "",
  "## 📊 Component Status",
  "",
  "| Component | Status | Priority |",
  "| :--- | :--- | :--- |",
  "| MessageList | ✅ Ready | High |",
  "| InputBar | 🧪 Beta | Medium |",
  "| Markdown | ✅ Ready | High |",
  "",
  "## 🛠️ Implementation Example",
  "",
  "Integrating the `Markdown` component is straightforward:",
  "",
  "```tsx",
  "import { Markdown } from '@/lib/agent-ui';",
  "",
  "export function ChatMessage({ content }) {",
  "  return <Markdown content={content} />;",
  "}",
  "```",
  "",
  "> [!TIP]",
  "> Use the `className` prop to customize the typography and spacing of the rendered markdown.",
  "",
  "---",
  "_Last updated: March 2026_",
].join("\n");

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
    old_content:
      "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return <div>Old content</div>;\n}\n",
    content:
      "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Release notes</h1>\n      <p>New layout applied.</p>\n    </div>\n  );\n}\n",
    structuredPatch: [
      {
        lines: [
          "-export const metadata = { title: 'Old' };",
          "+export const metadata = { title: 'Updated' };",
        ],
      },
      {
        lines: [
          "-export default function Page() {",
          "-  return <div>Old content</div>;",
          "-}",
          "+export default function Page() {",
          "+  return (",
          "+    <div>",
          "+      <h1>Release notes</h1>",
          "+      <p>New layout applied.</p>",
          "+    </div>",
          "+  );",
          "+}",
        ],
      },
    ],
  },
};

const approvePart = {
  type: "tool-Approve",
  toolCallId: "approve-1",
  state: "input-available",
  input: {},
};

const searchResultsDefault = {
  results: [
    {
      source: "google",
      title: "United UA837 SFO→NRT · $1,105 economy",
      date: "google.com/flights",
    },
    {
      source: "expedia",
      title: "SFO–Tokyo · 14 results from $1,089",
      date: "expedia.com",
    },
    {
      source: "google",
      title: "ANA NH7 Direct SFO→NRT · $1,240 rt",
      date: "google.com/flights",
    },
  ],
  tabs: [
    { source: "google", label: "Google", count: 5 },
    { source: "expedia", label: "Expedia", count: 4 },
  ],
};

const searchPart = {
  type: "tool-WebSearch",
  toolCallId: "search-1",
  state: "output-available",
  input: { query: "best flights to Tokyo" },
  output: searchResultsDefault,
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
    plan: {
      id: "plan-1",
      title: "Refresh UI previews",
      summary:
        "Unify tool card spacing and interaction patterns so docs previews feel cohesive across all tool components. Also update the plan tool to support inline editing of the plan title and summary. Also update the plan tool to support inline editing of the plan title and summary. Also update the plan tool to support inline editing of the plan title and summary.\n\n1. Standardize card chrome (header height, borders, radius, and muted labels) for Plan, Approve, Edit, Search, and Todo previews.\n2. Align content density and typography so title, metadata, and body text read consistently at a glance.\n3. Normalize interaction states: loading shimmer, pending indicators, hover affordances, and disabled action buttons.\n4. Validate responsive behavior on narrow widths, including truncation rules and action-row wrapping.\n5. Run a visual QA pass in both light and dark themes and tighten spacing where cards feel too loose or cramped.\n\nOutcome: preview gallery feels intentionally designed, easier to scan, and stable across viewport sizes.",
    },
  },
};

const questionPart = {
  type: "tool-Question",
  toolCallId: "question-1",
  state: "input-available",
  input: {
    questions: [
      {
        kind: "single" as const,
        title: "How should we apply this change?",
        options: [
          { id: "small", label: "Small scoped patch" },
          { id: "full", label: "Full refactor" },
        ],
        allowCustom: true,
        customLabel: "Type your own answer",
      },
      {
        kind: "single" as const,
        title: "How much QA should we run?",
        options: [
          { id: "fast", label: "Smoke tests only" },
          { id: "full", label: "Full test suite" },
        ],
        allowCustom: true,
        customLabel: "Type your own answer",
      },
    ],
    submitLabel: "Submit",
    skipLabel: "Skip",
  },
};

const taskPart = {
  type: "tool-Task",
  toolCallId: "task-1",
  state: "output-available",
  input: { description: "Collect previews", subagent_type: "explore" },
  output: { totalDurationMs: 6200 },
};

const nestedToolGroupTools = [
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

const mcpInfo =
  parseMcpToolType("tool-ListMcpResources") ??
  ({
    serverName: "mcp",
    toolName: "list_resources",
    displayName: "List Resources",
    category: "list",
  } as const);

const mcpPart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-1",
  state: "output-available",
  input: { query: "resources" },
  output: [
    {
      type: "text",
      text: '[{"id":"res_1","name":"Billing"},{"id":"res_2","name":"Support"}]',
    },
  ],
};

const thinkingPart = {
  type: "tool-Thinking",
  toolCallId: "think-1",
  state: "output-available",
  input: { thought: "Reviewing component coverage and preview density." },
};

export const COMPONENT_SHOWCASES: Array<{
  name: string;
  node: React.ReactNode;
  align?: CardAlign;
  pad?: string;
  contentClassName?: string;
}> = [
  {
    name: "MessageList",
    align: "stretch" as const,
    pad: "p-3",
    node: (
      <div className="h-full w-full">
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
    node: (
      <div
        className="w-full"
        style={{ "--an-input-focus-outline": "#0ea5e9" } as CSSProperties}
      >
        <InputBar
          onSend={noop}
          status={readyStatus}
          onStop={noop}
          onAttach={noop}
        />
      </div>
    ),
  },
  { name: "UserMessage", node: <UserMessage message={sampleMessages[0]!} /> },
  {
    name: "ErrorMessage",
    node: (
      <ErrorMessage
        title="Command failed"
        message="The sandbox exited with status 137 while running pnpm test."
      />
    ),
  },
  {
    name: "Markdown",
    node: <Markdown content={streamingMarkdownContent} />,
  },
  {
    name: "MessageActions",
    node: <MessageActions content="Copy me" className="opacity-100" />,
  },
  { name: "WindowChrome", node: <WindowChrome /> },
  { name: "DateDivider", node: <DateDivider /> },
  { name: "ImageThumb", node: <ImageThumb src={sampleImage} /> },
  {
    name: "AttachmentButton",
    node: <AttachmentButton variant="paperclip" onClick={noop} />,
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
  { name: "SendButton", node: <SendButton isTyping isStreaming={false} /> },
  { name: "ToggleSwitch", node: <ToggleSwitch checked /> },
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
    name: "FileAttachment",
    node: <FileAttachment id="file-2" filename="report.pdf" size={23000} />,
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
    name: "SpiralLoader",
    node: <SpiralLoader size={32} />,
  },
  {
    name: "BashTool",
    node: <BashTool part={bashPart} />,
    contentClassName: "[&>div]:w-full",
  },
  {
    name: "EditTool",
    node: <EditTool part={editPart} />,
    contentClassName: "[&>div]:w-full",
  },
  {
    name: "ApproveTool",
    node: (
      <ApproveTool
        part={approvePart}
        title="Approve running a long test suite?"
        command="pnpm test --filter ./apps/web -- --runInBand"
        cwd="/project/sandbox/repo/apps/web"
        approveLabel="Run"
        rejectLabel="Skip"
      />
    ),
  },
  { name: "QuestionTool", node: <QuestionTool part={questionPart} /> },
  { name: "SearchTool", node: <SearchTool part={searchPart} /> },
  {
    name: "TodoTool",
    node: <TodoTool part={todoPart} />,
  },
  { name: "PlanTool", node: <PlanTool part={planPart} /> },
  {
    name: "ToolGroup",
    node: <ToolGroup part={taskPart} nestedTools={nestedToolGroupTools} />,
  },
  { name: "McpTool", node: <McpTool part={mcpPart} mcpInfo={mcpInfo} /> },
  { name: "ThinkingTool", node: <ThinkingTool part={thinkingPart} /> },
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
