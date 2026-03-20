export type SidebarSection = {
  title: string;
  items: Array<{ label: string; href: string }>;
};

const COMPONENT_ITEMS = [
  "MessageList",
  "InputBar",
  "UserMessage",
  "StreamingMarkdown",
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
  "SendButtonUnified",
  "ToggleSwitch",
  "ContextItems",
  "FileChip",
  "ImageThumbInput",
  "TextShimmer",
  "BashTool",
  "EditTool",
  "WriteTool",
  "SearchTool",
  "TodoTool",
  "PlanTool",
  "TaskTool",
  "McpTool",
  "ThinkingTool",
  "GenericTool",
];

const componentIdFromName = (name: string) => name.toLowerCase();

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: "Home",
    items: [
      { label: "Overview", href: "/" },
      { label: "Custom", href: "/custom" },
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
];
