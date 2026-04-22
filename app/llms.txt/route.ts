import {
  COMPONENT_DOCS,
  componentIdFromName,
} from "@/app/data/component-docs";

const SITE_URL = "https://agent-elements.21st.dev";

export function GET() {
  const lines: string[] = [];

  lines.push("# Agent Elements");
  lines.push("");
  lines.push(
    "> An open-source collection of chat and agent UI components built on shadcn/ui: messages, tool cards, streaming states, and input controls. Install per-component with `npx shadcn@latest add <registry-url>`.",
  );
  lines.push("");
  lines.push("## Get started");
  lines.push("");
  lines.push(`- [Introduction](${SITE_URL}/docs): what Agent Elements is, component inventory, composition recipes.`);
  lines.push(`- [Installation](${SITE_URL}/docs/installation): prerequisites, shadcn init, adding components, usage.`);
  lines.push(`- [MCP](${SITE_URL}/docs/mcp): browse and install Agent Elements from your AI assistant.`);
  lines.push(`- [Skills](${SITE_URL}/docs/skills): project-aware context so Claude Code and Cursor compose Agent Elements correctly.`);
  lines.push(`- [Use cases](${SITE_URL}/docs/use-cases): realistic agent scenarios (coding agents, support chat, etc.).`);
  lines.push("");
  lines.push("## Components");
  lines.push("");
  for (const doc of COMPONENT_DOCS) {
    const id = componentIdFromName(doc.name);
    lines.push(`- [${doc.name}](${SITE_URL}/docs/${id})`);
  }
  lines.push("");
  lines.push("## Registry");
  lines.push("");
  lines.push(`- Index: ${SITE_URL}/r/index.json`);
  lines.push(`- Per-component: ${SITE_URL}/r/<component-id>.json`);
  lines.push("");
  lines.push("## Full docs");
  lines.push("");
  lines.push(`- [llms-full.txt](${SITE_URL}/llms-full.txt): every docs page in a single file.`);
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
