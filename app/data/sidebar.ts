import { componentIdFromName } from "@/app/data/component-docs";

export type SidebarSection = {
  title: string;
  items: Array<{ label: string; href: string }>;
};

const COMPONENT_ITEMS = [
  "AgentChat",
  "MessageList",
  "InputBar",
  "Suggestions",
  "UserMessage",
  "ErrorMessage",
  "Markdown",
  "SendButton",
  "FileAttachment",
  "TextShimmer",
  "SpiralLoader",
  "BashTool",
  "EditTool",
  "SearchTool",
  "TodoTool",
  "PlanTool",
  "ToolGroup",
  "SubagentTool",
  "QuestionTool",
  "McpTool",
  "ThinkingTool",
  "GenericTool",
];

const ARCHIVE_ITEMS = [
  "MessageActions",
  "WindowChrome",
  "DateDivider",
  "AttachmentButton",
  "ModelPopover",
  "ModelBadge",
  "ModeSelector",
  "InlineModeSelector",
  "SettingsPopover",
  "ToggleSwitch",
];

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: "Home",
    items: [
      { label: "Overview", href: "/docs" },
      { label: "Use cases", href: "/docs/use-cases" },
      { label: "Test Agent", href: "/docs/test-agent" },
    ],
  },
  {
    title: "Installation",
    items: [{ label: "Installation", href: "/docs/installation" }],
  },
  {
    title: "Components",
    items: COMPONENT_ITEMS.map((label) => ({
      label,
      href: `/docs/${componentIdFromName(label)}`,
    })),
  },
  {
    title: "Archive",
    items: ARCHIVE_ITEMS.map((label) => ({
      label,
      href: `/docs/${componentIdFromName(label)}`,
    })),
  },
];
