import Link from "next/link";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { getDocNav } from "@/app/utils/doc-nav";
import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Introduction",
  description:
    "Agent Elements is an open-source collection of chat and agent UI components built on shadcn/ui. Messages, tool cards, streaming states, and input controls, installed per-component with the shadcn CLI.",
  path: "/docs",
  keywords: [
    "Agent Elements introduction",
    "shadcn for agents",
    "AI chat components",
    "React agent UI",
    "tool call UI",
    "streaming chat UI",
    "ai-elements alternative",
    "prompt-kit alternative",
  ],
});

const RECIPE_CHAT_WITH_TOOLS = `"use client";

import { AgentChat } from "@/components/agent-elements/agent-chat";
import { BashTool } from "@/components/agent-elements/tools/bash-tool";
import { EditTool } from "@/components/agent-elements/tools/edit-tool";
import type { UIMessage } from "ai";

const messages: UIMessage[] = [/* streamed from your backend */];

export default function Chat() {
  return (
    <AgentChat
      messages={messages}
      status="ready"
      onSend={() => {}}
      onStop={() => {}}
      toolRenderers={{
        Bash: BashTool,
        Edit: EditTool,
      }}
    />
  );
}`;

const RECIPE_COMPOSER = `"use client";

import { InputBar } from "@/components/agent-elements/input-bar";
import { ModeSelector } from "@/components/agent-elements/input/mode-selector";
import { ModelPicker } from "@/components/agent-elements/input/model-picker";
import { IconBulb, IconCursor } from "@tabler/icons-react";

const modes = [
  { id: "agent", label: "Agent", icon: IconCursor },
  { id: "plan", label: "Plan", icon: IconBulb },
];

const models = [
  { id: "sonnet", name: "Sonnet", version: "4.6" },
  { id: "opus", name: "Opus", version: "4.7" },
];

export default function Composer() {
  return (
    <InputBar
      status="ready"
      onSend={({ content }) => console.log(content)}
      onStop={() => {}}
      leftActions={
        <>
          <ModeSelector modes={modes} defaultValue="agent" />
          <ModelPicker models={models} defaultValue="sonnet" />
        </>
      }
    />
  );
}`;

const COMPONENT_GROUPS: Array<{
  title: string;
  items: Array<{ label: string; href: string }>;
}> = [
  {
    title: "Chat surface",
    items: [
      { label: "AgentChat", href: "/docs/agent-chat" },
      { label: "MessageList", href: "/docs/message-list" },
      { label: "UserMessage", href: "/docs/user-message" },
      { label: "ErrorMessage", href: "/docs/error-message" },
      { label: "Markdown", href: "/docs/markdown" },
    ],
  },
  {
    title: "Input",
    items: [
      { label: "InputBar", href: "/docs/input-bar" },
      { label: "Suggestions", href: "/docs/suggestions" },
      { label: "ModelPicker", href: "/docs/model-picker" },
      { label: "ModeSelector", href: "/docs/mode-selector" },
      { label: "SendButton", href: "/docs/send-button" },
      { label: "AttachmentButton", href: "/docs/attachment-button" },
      { label: "FileAttachment", href: "/docs/file-attachment" },
    ],
  },
  {
    title: "Tool cards",
    items: [
      { label: "BashTool", href: "/docs/bash-tool" },
      { label: "EditTool", href: "/docs/edit-tool" },
      { label: "SearchTool", href: "/docs/search-tool" },
      { label: "TodoTool", href: "/docs/todo-tool" },
      { label: "PlanTool", href: "/docs/plan-tool" },
      { label: "ToolGroup", href: "/docs/tool-group" },
      { label: "SubagentTool", href: "/docs/subagent-tool" },
      { label: "McpTool", href: "/docs/mcp-tool" },
      { label: "QuestionTool", href: "/docs/question-tool" },
      { label: "GenericTool", href: "/docs/generic-tool" },
    ],
  },
  {
    title: "Streaming states",
    items: [
      { label: "ThinkingTool", href: "/docs/thinking-tool" },
      { label: "TextShimmer", href: "/docs/text-shimmer" },
      { label: "SpiralLoader", href: "/docs/spiral-loader" },
    ],
  },
];

export default function IntroductionPage() {
  const { previousHref, nextHref } = getDocNav("/docs");

  return (
    <DocPageShell
      sections={[
        { id: "overview", label: "Overview" },
        { id: "at-a-glance", label: "At a glance" },
        { id: "quick-start", label: "Quick start" },
        { id: "recipes", label: "Composition recipes" },
        { id: "works-with", label: "Works with" },
        { id: "agent-sdk", label: "Agent SDK" },
      ]}
    >
      <header id="overview" className="space-y-2 scroll-mt-8">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-medium text-an-foreground">
            Introduction
          </h1>
          <DocNavButton
            title="Introduction"
            description="An open-source chat and agent UI kit built on shadcn/ui."
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="text-base text-muted-foreground">
          Agent Elements is an open-source collection of chat and agent UI
          components (messages, tool cards, streaming states, and input
          controls), built on top of{" "}
          <a
            href="https://ui.shadcn.com"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            shadcn/ui
          </a>
          . Copy them into your project with one command and own the source.
        </p>
        <p className="text-base text-muted-foreground">
          The goal is not to be a framework. It gives you the pieces a
          production agent UI needs (streaming markdown, diffed edits, plan
          approvals, tool invocations, clarifying questions) so you can focus
          on the model side. The API is typed around{" "}
          <code className="code-doc">UIMessage</code> and{" "}
          <code className="code-doc">ChatStatus</code> from the{" "}
          <a
            href="https://sdk.vercel.ai/"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            Vercel AI SDK
          </a>
          , so{" "}
          <code className="code-doc">useChat</code> plugs in directly.
        </p>
      </header>

      <div id="at-a-glance" className="space-y-4 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          At a glance
        </div>
        <p className="text-base text-muted-foreground">
          25 components grouped by role. Install them individually, or add{" "}
          <code className="code-doc">agent-chat</code> to get the full set
          wired together.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {COMPONENT_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-lg border border-border bg-background p-4 space-y-2"
            >
              <div className="text-sm font-medium text-an-foreground">
                {group.title}
              </div>
              <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div id="quick-start" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Quick start
        </div>
        <p className="text-base text-muted-foreground">
          Head to{" "}
          <Link
            href="/docs/installation"
            className="text-an-primary-color hover:underline underline-offset-2"
          >
            Installation
          </Link>{" "}
          for prerequisites, shadcn init, and your first component. In short:
        </p>
        <DocCodeBlock
          code="npx shadcn@latest add https://agent-elements.21st.dev/r/agent-chat.json"
          language="bash"
        />
      </div>

      <div id="recipes" className="space-y-4 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Composition recipes
        </div>

        <div className="space-y-3">
          <div className="text-base font-medium text-an-foreground">
            Chat with tool renderers
          </div>
          <p className="text-base text-muted-foreground">
            Plug Bash and Edit tool cards into{" "}
            <code className="code-doc">AgentChat</code> to render real tool
            invocations from your backend.
          </p>
          <DocCodeBlock code={RECIPE_CHAT_WITH_TOOLS} language="tsx" />
        </div>

        <div className="space-y-3">
          <div className="text-base font-medium text-an-foreground">
            Composer with mode + model pickers
          </div>
          <p className="text-base text-muted-foreground">
            <code className="code-doc">InputBar</code> accepts any React node
            in <code className="code-doc">leftActions</code> /{" "}
            <code className="code-doc">rightActions</code>. Drop in{" "}
            <code className="code-doc">ModeSelector</code> and{" "}
            <code className="code-doc">ModelPicker</code> for a ChatGPT-style
            composer.
          </p>
          <DocCodeBlock code={RECIPE_COMPOSER} language="tsx" />
        </div>
      </div>

      <div id="works-with" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Works with
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a
            href="https://sdk.vercel.ai/"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-border bg-background p-4 hover:bg-muted/40 transition-colors"
          >
            <div className="text-sm font-medium text-an-foreground">
              Vercel AI SDK
            </div>
            <p className="text-sm text-muted-foreground">
              Designed around <code className="code-doc">UIMessage</code>.
              Drop-in with <code className="code-doc">useChat</code>.
            </p>
          </a>
          <Link
            href="/docs/mcp"
            className="rounded-lg border border-border bg-background p-4 hover:bg-muted/40 transition-colors"
          >
            <div className="text-sm font-medium text-an-foreground">MCP</div>
            <p className="text-sm text-muted-foreground">
              Browse and install components from your AI assistant via an MCP
              server.
            </p>
          </Link>
          <Link
            href="/docs/skills"
            className="rounded-lg border border-border bg-background p-4 hover:bg-muted/40 transition-colors"
          >
            <div className="text-sm font-medium text-an-foreground">
              Skills
            </div>
            <p className="text-sm text-muted-foreground">
              Project-aware context so Claude Code and Cursor compose Agent
              Elements correctly.
            </p>
          </Link>
        </div>
      </div>

      <div id="agent-sdk" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Part of the 21st.dev Agent SDK
        </div>
        <p className="text-base text-muted-foreground">
          Agent Elements is the UI layer of the{" "}
          <a
            href="https://21st.dev/agents"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            21st.dev Agent SDK
          </a>
          . If you just want the components, everything on this page works on
          its own, plug them into any React app and wire them to your backend.
        </p>
        <p className="text-base text-muted-foreground">
          If you need a full agent (Claude Code or Codex running in a sandbox,
          with threads, streaming, tool approvals, and this UI out of the
          box), use the SDK directly. You get the same components, preconfigured,
          plus the runtime.
        </p>
        <div className="pt-1">
          <a
            href="https://21st.dev/agents"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-[10px] h-9 px-4 text-sm font-medium bg-foreground text-background hover:bg-foreground/90 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.5),inset_0_0_0_1px_hsl(var(--foreground)/0.14)] active:scale-[0.99] transition-all duration-150"
          >
            Explore the Agent SDK
          </a>
        </div>
      </div>
    </DocPageShell>
  );
}
