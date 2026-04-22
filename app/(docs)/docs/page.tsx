import { CliCommands } from "@/app/components/cli-commands";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { getDocNav } from "@/app/utils/doc-nav";
import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Getting Started",
  description:
    "Add Agent Elements to your React project with the shadcn CLI. Each component installs as source into your codebase so you can style and extend it freely.",
  path: "/docs",
  keywords: [
    "Agent Elements install",
    "shadcn registry",
    "shadcn add agent-elements",
    "React agent UI setup",
    "Tailwind agent UI",
    "Next.js AI chat",
    "Vercel AI SDK setup",
    "AI chat quickstart",
  ],
});

const SHADCN_INIT_COMMAND = "npx shadcn@latest init";

const BASIC_CHAT_EXAMPLE = `"use client";

import { AgentChat } from "@/components/agent-elements/components/agent-chat";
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

const INPUT_BAR_EXAMPLE = `"use client";

import { InputBar } from "@/components/agent-elements/components/input-bar";

export default function Composer() {
  return (
    <div className="max-w-xl mx-auto">
      <InputBar
        status="ready"
        onSend={({ content }) => console.log(content)}
        onStop={() => {}}
      />
    </div>
  );
}`;

export default function GettingStartedPage() {
  const { previousHref, nextHref } = getDocNav("/docs");

  return (
    <DocPageShell
      sections={[
        { id: "prerequisites", label: "Prerequisites" },
        { id: "install", label: "Install a component" },
        { id: "examples", label: "Usage examples" },
        { id: "recommended", label: "Recommended setup" },
      ]}
    >
      <header className="space-y-2">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-medium text-an-foreground">
            Getting Started
          </h1>
          <DocNavButton
            title="Getting Started"
            description="Install components with the shadcn CLI."
            installCommand={`npx shadcn@latest add https://agent-elements.21st.dev/r/agent-chat.json`}
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="text-base text-muted-foreground">
          Agent Elements ships as a shadcn registry. Pick a component, run the
          install command, and the source lands directly in your project under{" "}
          <code className="code-doc">components/agent-elements</code>.
        </p>
      </header>

      <div id="prerequisites" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Prerequisites
        </div>
        <p className="text-base text-muted-foreground">
          A React 19 project with Tailwind CSS v4 and the shadcn CLI
          initialised. If you have not run it before:
        </p>
        <DocCodeBlock code={SHADCN_INIT_COMMAND} language="bash" />
        <p className="text-base text-muted-foreground">
          This creates a <code className="code-doc">components.json</code> and
          sets up the <code className="code-doc">@/*</code> path alias we use
          below.
        </p>
      </div>

      <div id="install" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Install a component
        </div>
        <p className="text-base text-muted-foreground">
          Each component is its own registry item. Installing{" "}
          <code className="code-doc">agent-chat</code> pulls in every piece it
          needs (message list, input bar, tool renderers, etc.) via{" "}
          <code className="code-doc">registryDependencies</code>.
        </p>
        <CliCommands name="agent-chat" />
        <p className="text-base text-muted-foreground">
          Prefer a smaller footprint? Install only what you need — for example{" "}
          <code className="code-doc">input-bar</code> or{" "}
          <code className="code-doc">markdown</code>. Browse the sidebar for
          the full list.
        </p>
      </div>

      <div id="examples" className="space-y-4 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Usage examples
        </div>
        <div className="space-y-3">
          <div className="text-base font-medium text-an-foreground">
            Basic chat view
          </div>
          <DocCodeBlock code={BASIC_CHAT_EXAMPLE} language="tsx" />
        </div>

        <div className="space-y-3">
          <div className="text-base font-medium text-an-foreground">
            Input bar only
          </div>
          <DocCodeBlock code={INPUT_BAR_EXAMPLE} language="tsx" />
        </div>
      </div>

      <div id="recommended" className="space-y-2 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Recommended setup
        </div>
        <p className="text-base text-muted-foreground">
          For the full agent workflow (sandbox, threads, streaming), follow the
          guide at{" "}
          <a
            href="https://21st.dev/agents"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            21st.dev/agents
          </a>
          .
        </p>
      </div>
    </DocPageShell>
  );
}
