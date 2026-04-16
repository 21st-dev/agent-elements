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
  "AttachmentButton",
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
];
