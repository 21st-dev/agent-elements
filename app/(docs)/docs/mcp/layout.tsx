import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "MCP",
  description:
    "Use Agent Elements from your AI assistant via the Model Context Protocol. Configure Cursor, Claude Code, or any MCP client to browse, preview, and install components directly.",
  path: "/docs/mcp",
  keywords: [
    "Agent Elements MCP",
    "shadcn MCP server",
    "Cursor MCP",
    "Claude Code MCP",
    "Model Context Protocol",
    "AI assistant components",
  ],
});

export default function McpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
