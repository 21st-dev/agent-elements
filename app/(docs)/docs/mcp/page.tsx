import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { getDocNav } from "@/app/utils/doc-nav";

const CURSOR_MCP_CONFIG = `{
  "mcpServers": {
    "agent-elements": {
      "command": "npx",
      "args": ["-y", "shadcn@canary", "mcp"],
      "env": {
        "REGISTRY_URL": "https://agent-elements.21st.dev/r/index.json"
      }
    }
  }
}`;

const CLAUDE_CODE_CMD = `claude mcp add agent-elements -- npx -y shadcn@canary mcp \\
  --env REGISTRY_URL=https://agent-elements.21st.dev/r/index.json`;

const EXAMPLE_PROMPTS = [
  "Show me all available Agent Elements components.",
  "Add the AgentChat component to my project and wire it to the Vercel AI SDK.",
  "Show me the API reference and a preview of InputBar.",
  "Build a chat app using AgentChat with BashTool and EditTool renderers, and an InputBar with ModeSelector in the leftActions slot.",
];

export default function McpPage() {
  const { previousHref, nextHref } = getDocNav("/docs/mcp");

  return (
    <DocPageShell
      sections={[
        { id: "overview", label: "Overview" },
        { id: "what", label: "What is MCP?" },
        { id: "setup", label: "Setup" },
        { id: "usage", label: "Usage" },
      ]}
    >
      <header id="overview" className="space-y-2 scroll-mt-8">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-medium text-an-foreground">MCP</h1>
          <DocNavButton
            title="MCP"
            description="Browse and install Agent Elements from your AI assistant."
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="text-base text-muted-foreground">
          The Agent Elements registry is fully compatible with shadcn&apos;s
          Model Context Protocol server. Point any MCP client (Cursor, Claude
          Code, Windsurf) at our registry URL and your assistant can browse,
          preview, and install components without leaving the editor.
        </p>
      </header>

      <div id="what" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">
          What is MCP?
        </div>
        <p className="text-base text-muted-foreground">
          The{" "}
          <a
            href="https://modelcontextprotocol.io"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            Model Context Protocol
          </a>{" "}
          is an open standard that lets AI assistants talk to external tools.
          The{" "}
          <a
            href="https://ui.shadcn.com/docs/mcp"
            className="text-an-primary-color hover:underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            shadcn MCP server
          </a>{" "}
          exposes any shadcn-compatible registry as a set of tools:{" "}
          <code className="code-doc">list</code>,{" "}
          <code className="code-doc">search</code>,{" "}
          <code className="code-doc">view</code>, and{" "}
          <code className="code-doc">add</code>. Because Agent Elements is
          just a registry, it plugs in for free.
        </p>
      </div>

      <div id="setup" className="space-y-4 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">Setup</div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-an-foreground">Cursor</div>
          <p className="text-sm text-muted-foreground">
            Add this to{" "}
            <code className="code-doc">~/.cursor/mcp.json</code> (global) or{" "}
            <code className="code-doc">.cursor/mcp.json</code> (per project):
          </p>
          <DocCodeBlock code={CURSOR_MCP_CONFIG} language="json" />
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-an-foreground">
            Claude Code
          </div>
          <p className="text-sm text-muted-foreground">
            Register the server with the Claude Code CLI:
          </p>
          <DocCodeBlock code={CLAUDE_CODE_CMD} language="bash" />
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium text-an-foreground">
            Other clients
          </div>
          <p className="text-sm text-muted-foreground">
            Any MCP-aware client (Windsurf, Zed, VS Code extensions) works
            with the same pattern: run{" "}
            <code className="code-doc">shadcn@canary mcp</code> with{" "}
            <code className="code-doc">REGISTRY_URL</code> pointing at{" "}
            <code className="code-doc">
              https://agent-elements.21st.dev/r/index.json
            </code>
            .
          </p>
        </div>
      </div>

      <div id="usage" className="space-y-3 scroll-mt-8">
        <div className="text-base font-medium text-an-foreground">Usage</div>
        <p className="text-base text-muted-foreground">
          Once the server is connected, ask your assistant. Prompts like
          these just work:
        </p>
        <ul className="space-y-2">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <li
              key={prompt}
              className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-an-foreground"
            >
              {prompt}
            </li>
          ))}
        </ul>
        <p className="text-base text-muted-foreground">
          The assistant reads component metadata, dependencies, and source
          code directly from the registry, then runs{" "}
          <code className="code-doc">shadcn add</code> for you.
        </p>
      </div>
    </DocPageShell>
  );
}
