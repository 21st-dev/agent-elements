import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { getDocNav } from "@/app/utils/doc-nav";

const INSTALL_COMMAND = "npm install 21st-sdk-react";

const TAILWIND_IMPORTS = `/* app.css or main.css */
@source "../node_modules/21st-sdk-react/dist/**/*.{js,jsx,ts,tsx}";
@import "21st-sdk-react/styles/tailwind";
@import "tailwindcss";`;

const BASIC_CHAT_EXAMPLE = `import { AgentChat } from "21st-sdk-react";
import type { UIMessage } from "ai";
import "./app.css";

const messages: UIMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    parts: [{ type: "text", text: "Welcome to Agent UI." }],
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

const INPUT_BAR_EXAMPLE = `import { InputBar } from "21st-sdk-react";
import "./app.css";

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
    <DocPageShell>
      <header className="space-y-2">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-medium text-an-foreground">
            Getting Started
          </h1>
          <DocNavButton
            title="Getting Started"
            description="Install the package and import the styles."
            installCommand={INSTALL_COMMAND}
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="text-base text-muted-foreground">
          Install the package and import the styles.
        </p>
      </header>

      <div id="install" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">Install</div>
        <DocCodeBlock code={INSTALL_COMMAND} language="bash" />
      </div>

      <div id="styles" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          Import styles
        </div>
        <div className="space-y-3">
          <p className="text-base text-muted-foreground">
            Import order matters. Load the Agent UI styles before{" "}
            <code className="code-doc">@import &quot;tailwindcss&quot;</code> so
            tokens are registered first.
          </p>
          <DocCodeBlock code={TAILWIND_IMPORTS} language="css" />
          <p className="text-base text-muted-foreground">
            The <code className="code-doc">@source</code> path is relative to
            your CSS file. Adjust it if your styles live in a nested directory.
          </p>
        </div>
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
