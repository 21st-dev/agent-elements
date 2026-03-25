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
        code: `<div style={{ "--an-input-focus-outline": "#0ea5e9" } as React.CSSProperties }>\n  <InputBar\n    onSend={handleSend}\n    status=\"ready\"\n    onStop={handleStop}\n    autoFocus\n  />\n</div>`,
      },
      {
        type: "example",
        title: "Mode selector (inline)",
        previewId: "InputBar/mode",
        code: `<InputBar\n  onSend={handleSend}\n  status=\"ready\"\n  onStop={handleStop}\n  modeSelector={{\n    modes,\n    activeMode,\n    onModeChange,\n  }}\n/>`,
      },
      {
        type: "example",
        title: "Info bar",
        previewId: "InputBar/info",
        code: `<InputBar\n  onSend={handleSend}\n  status=\"ready\"\n  onStop={handleStop}\n  infoBar={{\n    title: \"Syncing workspace\",\n    description: \"We will keep watching for changes.\",\n    onClose: () => {},\n  }}\n/>`,
      },
    ],
  },
  {
    name: "UserMessage",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { UserMessage } from "@/lib/agent-ui";
import type { UIMessage } from "ai";

const message: UIMessage = {
  id: "user-1",
  role: "user",
  parts: [{ type: "text", text: "Share the latest status." }],
};

export function Example() {
  return <UserMessage message={message} />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "UserMessage renders the user-side bubble for a single UIMessage. It reads text parts and image parts (image, data-image, or file with image/*) and ignores empty content.",
      },
      {
        type: "example",
        title: "Text only",
        previewId: "UserMessage/basic",
        code: `const message: UIMessage = {
  id: "user-1",
  role: "user",
  parts: [{ type: "text", text: "Share the latest status." }],
};

<UserMessage message={message} />`,
      },
      {
        type: "example",
        title: "With image",
        previewId: "UserMessage/images",
        code: `const message: UIMessage = {
  id: "user-2",
  role: "user",
  parts: [
    { type: "text", text: "Here is the screenshot." },
    { type: "data-image", data: { url: imageUrl } },
  ],
};

<UserMessage message={message} />`,
      },
    ],
  },
  {
    name: "StreamingMarkdown",
    blocks: [
      {
        type: "code",
        title: "Code",
        content:
          "import { StreamingMarkdown } from \"@/lib/agent-ui\";\n\n" +
          "const content = [\n" +
          "  \"# Release notes\",\n" +
          "  \"\",\n" +
          "  \"- Added streaming markdown\",\n" +
          "  \"- Improved tool rendering\",\n" +
          "  \"\",\n" +
          "  \"## Example\",\n" +
          "  \"\",\n" +
          "  \"Use \\\"StreamingMarkdown\\\" to render assistant text as it streams.\",\n" +
          "  \"\",\n" +
          "  \"```ts\",\n" +
          "  \"console.log(\\\"Hello from markdown\\\");\",\n" +
          "  \"```\",\n" +
          "].join(\\\"\\n\\\");\n\n" +
          "export function Example() {\n" +
          "  return <StreamingMarkdown content={content} />;\n" +
          "}",
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "StreamingMarkdown renders assistant text with markdown styling during streaming updates. It supports headings, lists, tables, blockquotes, and code fences (via the Streamdown code plugin), plus external links with proper target/rel handling.",
      },
      {
        type: "example",
        title: "Release note snippet",
        previewId: "StreamingMarkdown/release",
        code:
          "const content = [\n" +
          "  \"# Release notes\",\n" +
          "  \"\",\n" +
          "  \"- Added streaming markdown\",\n" +
          "  \"- Improved tool rendering\",\n" +
          "  \"\",\n" +
          "  \"## Example\",\n" +
          "  \"\",\n" +
          "  \"Use \\\"StreamingMarkdown\\\" to render assistant text as it streams.\",\n" +
          "  \"\",\n" +
          "  \"```ts\",\n" +
          "  \"console.log(\\\"Hello from markdown\\\");\",\n" +
          "  \"```\",\n" +
          "].join(\\\"\\n\\\");\n\n" +
          "<StreamingMarkdown content={content} />",
      },
      {
        type: "example",
        title: "Tables + links",
        previewId: "StreamingMarkdown/table",
        code:
          "const content = [\n" +
          "  \"| Tool | Status |\",\n" +
          "  \"| --- | --- |\",\n" +
          "  \"| Search | Ready |\",\n" +
          "  \"| Bash | Ready |\",\n" +
          "  \"\",\n" +
          "  \"Visit [docs](https://example.com) for details.\",\n" +
          "].join(\\\"\\n\\\");\n\n" +
          "<StreamingMarkdown content={content} />",
      },
      {
        type: "example",
        title: "Streaming update",
        previewId: "StreamingMarkdown/streaming",
        code:
          "import { useEffect, useState } from \"react\";\n" +
          "\n" +
          "const fullContent = [\n" +
          "  \"### Working plan\",\n" +
          "  \"\",\n" +
          "  \"- Parse input context\",\n" +
          "  \"- Extract constraints\",\n" +
          "  \"- Draft outline\",\n" +
          "  \"\",\n" +
          "  \"#### Draft\",\n" +
          "  \"We will deliver a tight summary, then provide supporting details.\",\n" +
          "  \"\",\n" +
          "  \"```ts\",\n" +
          "  \"const steps = [\\\"parse\\\", \\\"outline\\\", \\\"draft\\\"];\",\n" +
          "  \"```\",\n" +
          "  \"\",\n" +
          "  \"| Step | Status |\",\n" +
          "  \"| --- | --- |\",\n" +
          "  \"| Parse | Done |\",\n" +
          "  \"| Outline | Done |\",\n" +
          "  \"| Draft | Running |\",\n" +
          "  \"\",\n" +
          "  \"Final answer coming next...\",\n" +
          "].join(\\\"\\n\\\");\n" +
          "\n" +
          "export function Example() {\n" +
          "  const [content, setContent] = useState(\\\"\\\");\n" +
          "  const [isStreaming, setIsStreaming] = useState(false);\n" +
          "\n" +
          "  const runStream = () => {\n" +
          "    setContent(\\\"\\\");\n" +
          "    setIsStreaming(true);\n" +
          "    let i = 0;\n" +
          "    const tick = () => {\n" +
          "      i += 1;\n" +
          "      setContent(fullContent.slice(0, i));\n" +
          "      if (i >= fullContent.length) {\n" +
          "        setIsStreaming(false);\n" +
          "        return;\n" +
          "      }\n" +
          "      setTimeout(tick, 18);\n" +
          "    };\n" +
          "    setTimeout(tick, 120);\n" +
          "  };\n" +
          "\n" +
          "  useEffect(() => {\n" +
          "    runStream();\n" +
          "  }, []);\n" +
          "\n" +
          "  return (\n" +
          "    <div className=\\\"space-y-2\\\">\n" +
          "      <div className=\\\"flex items-center justify-between\\\">\n" +
          "        <div className=\\\"text-xs text-muted-foreground\\\">\n" +
          "          {isStreaming ? \\\"Streaming...\\\" : \\\"Idle\\\"}\n" +
          "        </div>\n" +
          "        <button\n" +
          "          type=\\\"button\\\"\n" +
          "          onClick={runStream}\n" +
          "          className=\\\"text-xs px-2 py-1 rounded-md border border-border bg-background hover:bg-muted transition-colors\\\"\n" +
          "        >\n" +
          "          Replay\n" +
          "        </button>\n" +
          "      </div>\n" +
          "      <StreamingMarkdown content={content} />\n" +
          "    </div>\n" +
          "  );\n" +
          "}",
      },
    ],
  },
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
