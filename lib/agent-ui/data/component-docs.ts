export type ComponentBlockType = "code" | "usage" | "example";

export type ComponentTextBlock = {
  type: "code" | "usage";
  title: string;
  content: string;
};

export type ComponentExampleBlock = {
  type: "example";
  title: string;
  previewId: string;
  code: string;
};

export type ComponentBlock = ComponentTextBlock | ComponentExampleBlock;

export type ComponentDoc = {
  name: string;
  blocks?: ComponentBlock[];
};

export const componentIdFromName = (name: string) => name.toLowerCase();

const defaultCodeSnippet = (name: string) =>
  `import { ${name} } from "@/lib/agent-ui";\n\nexport function Example() {\n  return (\n    <${name} />\n  );\n}`;

const defaultUsageText = (name: string) =>
  `Use ${name} to present the ${name} UI building block in your chat experience.`;

export const buildComponentBlocks = (name: string): ComponentBlock[] => [
  {
    type: "code",
    title: "Code",
    content: defaultCodeSnippet(name),
  },
  {
    type: "usage",
    title: "Usage",
    content: defaultUsageText(name),
  },
  {
    type: "example",
    title: "Example",
    previewId: name,
    code: `export function Example() {\n  return (\n    <${name} />\n  );\n}`,
  },
];

export const COMPONENT_DOCS: ComponentDoc[] = [
  {
    name: "MessageList",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { MessageList } from "@/lib/agent-ui";
import type { UIMessage } from "ai";

const messages: UIMessage[] = [
  {
    id: "msg-1",
    role: "user",
    parts: [{ type: "text", text: "Share the latest status." }],
    createdAt: new Date(),
  },
  {
    id: "msg-2",
    role: "assistant",
    parts: [{ type: "text", text: "All systems are green." }],
  },
];

export function Example() {
  return <MessageList messages={messages} status="ready" />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "MessageList renders the full chat transcript. Pass UIMessage entries via messages and the current ChatStatus via status. Optional slots, classNames, and toolRenderers let you customize per-message rendering and tool UI.",
      },
      {
        type: "example",
        title: "Basic transcript",
        previewId: "MessageList/basic",
        code: `const messages: UIMessage[] = [
  {
    id: "msg-1",
    role: "user",
    parts: [{ type: "text", text: "Share the latest status." }],
  },
  {
    id: "msg-2",
    role: "assistant",
    parts: [{ type: "text", text: "All systems are green." }],
  },
];

<MessageList messages={messages} status="ready" />`,
      },
      {
        type: "example",
        title: "With timestamps",
        previewId: "MessageList/timestamps",
        code: `const messages: UIMessage[] = [
  {
    id: "msg-1",
    role: "user",
    parts: [{ type: "text", text: "Can you summarize this?" }],
    createdAt: new Date(),
  },
  {
    id: "msg-2",
    role: "assistant",
    parts: [{ type: "text", text: "Here is the summary." }],
  },
];

<MessageList messages={messages} status="ready" />`,
      },
    ],
  },
  {
    name: "InputBar",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { InputBar } from "@/lib/agent-ui";\n\nexport function Example() {\n  return (\n    <InputBar\n      onSend={({ content }) => console.log(content)}\n      status=\"ready\"\n      onStop={() => {}}\n    />\n  );\n}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use InputBar to collect user prompts, attach files, and surface model/mode controls in the chat composer.",
      },
      {
        type: "example",
        title: "Basic input",
        previewId: "InputBar/basic",
        code: `<InputBar\n  onSend={handleSend}\n  status=\"ready\"\n  onStop={handleStop}\n/>`,
      },
      {
        type: "example",
        title: "With attachments",
        previewId: "InputBar/attachments",
        code: `<InputBar\n  onSend={handleSend}\n  status=\"ready\"\n  onStop={handleStop}\n  onAttach={onAttach}\n  attachedImages={images}\n  attachedFiles={files}\n  onRemoveImage={onRemoveImage}\n  onRemoveFile={onRemoveFile}\n/>`,
      },
      {
        type: "example",
        title: "Focus outline",
        previewId: "InputBar/outline",
        code: `<div style={{ "--an-input-focus-outline": "#0ea5e9" } as React.CSSProperties }>
  <InputBar
    onSend={handleSend}
    status="ready"
    onStop={handleStop}
    autoFocus
  />
</div>`,
      },
      {
        type: "example",
        title: "Mode selector (inline)",
        previewId: "InputBar/mode",
        code: `<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  modeSelector={{
    modes,
    activeMode,
    onModeChange,
  }}
/>`,
      },
      {
        type: "example",
        title: "Info bar",
        previewId: "InputBar/info",
        code: `<InputBar
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  infoBar={{
    title: "Syncing workspace",
    description: "We will keep watching for changes.",
    onClose: () => {},
  }}
/>`,
      },
    ],
  },
  { name: "UserMessage" },
  { name: "StreamingMarkdown" },
  { name: "MessageActions" },
  { name: "WindowChrome" },
  { name: "DateDivider" },
  { name: "ImageThumb" },
  { name: "AttachmentButton" },
  { name: "ModelPopover" },
  { name: "ModelBadge" },
  { name: "ModeSelector" },
  { name: "InlineModeSelector" },
  { name: "SettingsPopover" },
  { name: "SendButtonUnified" },
  { name: "ToggleSwitch" },
  { name: "ContextItems" },
  { name: "FileChip" },
  { name: "ImageThumbInput" },
  { name: "TextShimmer" },
  { name: "BashTool" },
  { name: "EditTool" },
  { name: "WriteTool" },
  { name: "SearchTool" },
  { name: "TodoTool" },
  { name: "PlanTool" },
  { name: "TaskTool" },
  { name: "McpTool" },
  { name: "ThinkingTool" },
  { name: "GenericTool" },
  { name: "ApproveTool" },
];
