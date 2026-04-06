export type SidebarSection = {
  title: string;
  items: Array<{ label: string; href: string }>;
};

const COMPONENT_ITEMS = [
  "MessageList",
  "InputBar",
  "UserMessage",
  "ErrorMessage",
  "Markdown",
  "SendButton",
  "ContextItems",
  "FileAttachment",
  "ImageThumbInput",
  "TextShimmer",
  "SpiralLoader",
  "BashTool",
  "EditTool",
  "SearchTool",
  "TodoTool",
  "PlanTool",
  "ToolGroup",
  "ApproveTool",
  "QuestionTool",
  "McpTool",
  "ThinkingTool",
  "GenericTool",
];

const ARCHIVE_ITEMS = [
  "MessageActions",
  "WindowChrome",
  "DateDivider",
  "ImageThumb",
  "AttachmentButton",
  "ModelPopover",
  "ModelBadge",
  "ModeSelector",
  "InlineModeSelector",
  "SettingsPopover",
  "ToggleSwitch",
];

const componentIdFromName = (name: string) => name.toLowerCase();

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: "Home",
    items: [
      { label: "Overview", href: "/" },
      { label: "Custom", href: "/custom" },
      { label: "Demo", href: "/demo" },
      { label: "Test Agent", href: "/test-agent" },
      { label: "Try", href: "/try" },
    ],
  },
  {
    title: "Installation",
    items: [{ label: "Install", href: "/installation" }],
  },
  {
    title: "Components",
    items: COMPONENT_ITEMS.map((label) => ({
      label,
      href: `/components/${componentIdFromName(label)}`,
    })),
  },
  {
    title: "Archive",
    items: ARCHIVE_ITEMS.map((label) => ({
      label,
      href: `/components/${componentIdFromName(label)}`,
    })),
  },
];
