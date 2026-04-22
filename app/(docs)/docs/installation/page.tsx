import Link from "next/link";
import { CliCommands } from "@/app/components/cli-commands";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { getDocNav } from "@/app/utils/doc-nav";

const SHADCN_INIT_COMMAND = "npx shadcn@latest init";

const USAGE_EXAMPLE = `"use client";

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
    <div className="h-[600px] border border-border rounded-lg overflow-hidden bg-background">
      <AgentChat
        messages={messages}
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
      />
    </div>
  );
}`;

export default function InstallationPage() {
  const { previousHref, nextHref } = getDocNav("/docs/installation");

  return (
    <DocPageShell
      sections={[
        { id: "prerequisites", label: "Prerequisites" },
        { id: "init", label: "Initialise shadcn" },
        { id: "add", label: "Add a component" },
        { id: "usage", label: "Usage" },
      ]}
    >
      <header className="space-y-2">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-medium text-an-foreground">
            Installation
          </h1>
          <DocNavButton
            title="Installation"
            description="Install Agent Elements with the shadcn CLI."
            installCommand="npx shadcn@latest add https://agent-elements.21st.dev/r/agent-chat.json"
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="text-base text-muted-foreground">
          Agent Elements is a shadcn registry. Each component installs as
          source into your project under{" "}
          <code className="code-doc">components/agent-elements</code>, ready
          to edit, theme, and extend.
        </p>
      </header>

      <div id="prerequisites" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Prerequisites
        </div>
        <ul className="list-disc pl-5 space-y-1 text-base text-muted-foreground">
          <li>Node 18+</li>
          <li>React 19+</li>
          <li>
            Tailwind CSS v4 (<code className="code-doc">@import &quot;tailwindcss&quot;</code>{" "}
            in your global stylesheet)
          </li>
          <li>A shadcn-initialised project (see below)</li>
        </ul>
      </div>

      <div id="init" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Initialise shadcn
        </div>
        <p className="text-base text-muted-foreground">
          If your project does not yet have a{" "}
          <code className="code-doc">components.json</code>, run:
        </p>
        <DocCodeBlock code={SHADCN_INIT_COMMAND} language="bash" />
        <p className="text-base text-muted-foreground">
          This scaffolds <code className="code-doc">components.json</code>,
          configures the <code className="code-doc">@/*</code> path alias, and
          adds a{" "}
          <code className="code-doc">cn</code> helper. Agent Elements uses
          all of them. See{" "}
          <a
            href="https://ui.shadcn.com/docs/installation"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            shadcn&apos;s installation docs
          </a>{" "}
          for framework-specific steps.
        </p>
      </div>

      <div id="add" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Add a component
        </div>
        <p className="text-base text-muted-foreground">
          Every Agent Elements component is its own registry item. Installing
          one pulls in every piece it needs via{" "}
          <code className="code-doc">registryDependencies</code>. For example,
          adding <code className="code-doc">agent-chat</code> also installs
          MessageList, InputBar, tool renderers, and shared utils:
        </p>
        <CliCommands name="agent-chat" />
        <p className="text-base text-muted-foreground">
          Prefer a smaller footprint? Install only what you need, for example{" "}
          <code className="code-doc">input-bar</code>,{" "}
          <code className="code-doc">markdown</code>, or a single tool card
          like <code className="code-doc">bash-tool</code>. The full list lives
          in the sidebar.
        </p>
      </div>

      <div id="usage" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">Usage</div>
        <p className="text-base text-muted-foreground">
          After install, import directly from your components alias:
        </p>
        <DocCodeBlock code={USAGE_EXAMPLE} language="tsx" />
        <p className="text-base text-muted-foreground">
          Wiring it to a real backend? Pair it with the{" "}
          <a
            href="https://sdk.vercel.ai/"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            Vercel AI SDK
          </a>{" "}
          and pass streamed{" "}
          <code className="code-doc">UIMessage[]</code> into{" "}
          <code className="code-doc">AgentChat</code>. Need a full agent
          (Claude Code or Codex, sandbox, threads, tool approvals) with this
          UI preconfigured? Use the{" "}
          <a
            href="https://21st.dev/agents"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            21st.dev Agent SDK
          </a>
          .
        </p>
      </div>
    </DocPageShell>
  );
}
