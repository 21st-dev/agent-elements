import {
  COMPONENT_DOCS,
  componentIdFromName,
  type ComponentBlock,
} from "@/app/data/component-docs";

const SITE_URL = "https://agent-elements.21st.dev";

function codeFence(code: string, lang = "tsx") {
  return ["```" + lang, code.trim(), "```"].join("\n");
}

function blockToMarkdown(block: ComponentBlock): string {
  if (block.type === "code") {
    const lang = /^\s*type\s|^type\s/.test(block.content) ? "ts" : "tsx";
    return [`### ${block.title}`, "", codeFence(block.content, lang)].join(
      "\n",
    );
  }
  if (block.type === "usage") {
    return [`### ${block.title}`, "", block.content.trim()].join("\n");
  }
  // example
  return [`### Example: ${block.title}`, "", codeFence(block.code, "tsx")].join(
    "\n",
  );
}

function renderIntroduction(): string {
  return [
    "# Introduction",
    "",
    `URL: ${SITE_URL}/docs`,
    "",
    "Agent Elements is an open-source collection of chat and agent UI components (messages, tool cards, streaming states, and input controls), built on top of shadcn/ui. Copy them into your project with one command and own the source.",
    "",
    "The API is typed around `UIMessage` and `ChatStatus` from the Vercel AI SDK, so `useChat` plugs in directly. Agent Elements also serves as the UI layer of the 21st.dev Agent SDK — if you want a full Claude Code or Codex agent with a sandbox and this UI preconfigured, use the SDK directly at https://21st.dev/agents.",
    "",
    "## Component groups",
    "",
    "- **Chat surface**: AgentChat, MessageList, UserMessage, ErrorMessage, Markdown",
    "- **Input**: InputBar, Suggestions, ModelPicker, ModeSelector, SendButton, AttachmentButton, FileAttachment",
    "- **Tool cards**: BashTool, EditTool, SearchTool, TodoTool, PlanTool, ToolGroup, SubagentTool, McpTool, QuestionTool, GenericTool",
    "- **Streaming states**: ThinkingTool, TextShimmer, SpiralLoader",
    "",
    "## Quick start",
    "",
    codeFence(
      "npx shadcn@latest add https://agent-elements.21st.dev/r/agent-chat.json",
      "bash",
    ),
  ].join("\n");
}

function renderInstallation(): string {
  return [
    "# Installation",
    "",
    `URL: ${SITE_URL}/docs/installation`,
    "",
    "## Prerequisites",
    "",
    "- Node 18+",
    "- React 19+",
    '- Tailwind CSS v4 (`@import "tailwindcss"` in your global stylesheet)',
    "- A shadcn-initialised project",
    "",
    "## Initialise shadcn",
    "",
    codeFence("npx shadcn@latest init", "bash"),
    "",
    "This scaffolds `components.json`, configures the `@/*` path alias, and adds a `cn` helper. Agent Elements uses all of them.",
    "",
    "## Add a component",
    "",
    "Every Agent Elements component is its own registry item. Installing one pulls in every piece it needs via `registryDependencies`.",
    "",
    codeFence(
      "npx shadcn@latest add https://agent-elements.21st.dev/r/agent-chat.json",
      "bash",
    ),
    "",
    "## Usage",
    "",
    codeFence(
      `"use client";

import { AgentChat } from "@/components/agent-elements/agent-chat";
import type { UIMessage } from "ai";

const messages: UIMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    parts: [{ type: "text", text: "Welcome to Agent Elements." }],
  },
];

export default function App() {
  return (
    <AgentChat
      messages={messages}
      status="ready"
      onSend={() => {}}
      onStop={() => {}}
    />
  );
}`,
      "tsx",
    ),
  ].join("\n");
}

function renderMcp(): string {
  return [
    "# MCP",
    "",
    `URL: ${SITE_URL}/docs/mcp`,
    "",
    "The Agent Elements registry is compatible with the shadcn Model Context Protocol server. Point any MCP client (Cursor, Claude Code, Windsurf) at the registry URL and your assistant can browse, preview, and install components without leaving the editor.",
    "",
    "## Cursor setup",
    "",
    "Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (per project):",
    "",
    codeFence(
      `{
  "mcpServers": {
    "agent-elements": {
      "command": "npx",
      "args": ["-y", "shadcn@canary", "mcp"],
      "env": {
        "REGISTRY_URL": "https://agent-elements.21st.dev/r/index.json"
      }
    }
  }
}`,
      "json",
    ),
    "",
    "## Claude Code setup",
    "",
    codeFence(
      "claude mcp add agent-elements -- npx -y shadcn@canary mcp --env REGISTRY_URL=https://agent-elements.21st.dev/r/index.json",
      "bash",
    ),
    "",
    "## Example prompts",
    "",
    "- Show me all available Agent Elements components.",
    "- Add the AgentChat component to my project and wire it to the Vercel AI SDK.",
    "- Show me the API reference and a preview of InputBar.",
    "- Build a chat app using AgentChat with BashTool and EditTool renderers.",
  ].join("\n");
}

function renderSkills(): string {
  return [
    "# Skills",
    "",
    `URL: ${SITE_URL}/docs/skills`,
    "",
    "Skills give AI assistants like Claude Code and Cursor project-aware context about Agent Elements. When installed, your assistant knows how to find, install, compose, and customise components using the correct APIs, prop shapes, and styling patterns.",
    "",
    "## Install",
    "",
    codeFence("npx skills add 21st-dev/agent-elements", "bash"),
    "",
    "## What's included",
    "",
    "- Project detection (reads `components.json`)",
    "- Component catalog with API shapes and prop defaults",
    "- Composition patterns (AgentChat + tool renderers, InputBar + AI SDK, etc.)",
    "- Theming guardrails",
    "- Registry access for on-demand installs",
  ].join("\n");
}

function renderComponent(doc: (typeof COMPONENT_DOCS)[number]): string {
  const id = componentIdFromName(doc.name);
  const blocks = doc.blocks ?? [];
  const parts: string[] = [
    `## ${doc.name}`,
    "",
    `URL: ${SITE_URL}/docs/${id}`,
    "",
    `Install: \`npx shadcn@latest add ${SITE_URL}/r/${id}.json\``,
    "",
  ];
  for (const block of blocks) {
    parts.push(blockToMarkdown(block));
    parts.push("");
  }
  return parts.join("\n");
}

export function GET() {
  const parts: string[] = [];

  parts.push("# Agent Elements: Full docs");
  parts.push("");
  parts.push(`Source: ${SITE_URL}/llms-full.txt`);
  parts.push("");
  parts.push("---");
  parts.push("");

  parts.push(renderIntroduction());
  parts.push("");
  parts.push("---");
  parts.push("");
  parts.push(renderInstallation());
  parts.push("");
  parts.push("---");
  parts.push("");
  parts.push(renderMcp());
  parts.push("");
  parts.push("---");
  parts.push("");
  parts.push(renderSkills());
  parts.push("");
  parts.push("---");
  parts.push("");
  parts.push("# Components");
  parts.push("");
  for (const doc of COMPONENT_DOCS) {
    parts.push(renderComponent(doc));
    parts.push("---");
    parts.push("");
  }

  return new Response(parts.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
