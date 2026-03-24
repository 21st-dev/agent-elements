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
  `import { ${name} } from "@/lib/agent-ui";\n\nexport function Example() {\n  return <${name} />;\n}`;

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
    code: `<${name} />`,
  },
];

export const COMPONENT_DOCS: ComponentDoc[] = [
  { name: "MessageList" },
  { name: "InputBar", blocks: [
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
      code: `<InputBar onSend={handleSend} status=\"ready\" onStop={handleStop} />`,
    },
    {
      type: "example",
      title: "With attachments",
      previewId: "InputBar/attachments",
      code: `<InputBar onSend={handleSend} status=\"ready\" onStop={handleStop} onAttach={onAttach} attachedImages={images} attachedFiles={files} onRemoveImage={onRemoveImage} onRemoveFile={onRemoveFile} />`,
    },
    {
      type: "example",
      title: "Inline mode selector",
      previewId: "InputBar/mode",
      code: `<InputBar onSend={handleSend} status=\"ready\" onStop={handleStop} modeSelector={{ modes, activeMode, onModeChange }} />`,
    },
  ]},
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
