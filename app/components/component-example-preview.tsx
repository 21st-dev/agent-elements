"use client";

import React, { useEffect, useState } from "react";
import {
  InputBar,
  UserMessage,
  Markdown,
  ContextItems,
  FileAttachment,
  ImageThumbInput,
  TextShimmer,
  BashTool,
  EditTool,
  SearchTool,
  TodoTool,
  PlanTool,
  QuestionTool,
  ToolGroup,
  ApproveTool,
  McpTool,
  ThinkingTool,
  GenericTool,
  ErrorMessage,
} from "@/lib/agent-ui";
import { parseMcpToolType } from "@/lib/agent-ui/components/tools/tool-registry";
import type { UIMessage } from "ai";
import { COMPONENT_SHOWCASES } from "@/lib/agent-ui/data/component-showcase";
import { componentIdFromName } from "@/lib/agent-ui/data/component-docs";
import { MessageList } from "@/lib/agent-ui";
import { SpiralLoader } from "@/app/components/spiral-loader";

const noop = () => {};
const sampleImage =
  "https://bookface-images.s3.us-west-2.amazonaws.com/logos/be01a565268eca83f355d987df976e910f16117f.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIAQC4NIECAHUL43LJA%2F20260325%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260325T085434Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEN7%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJGMEQCIH2JP9BXYK4FgJzD%2FjpNXrN%2BtfTDg%2B%2F%2FMUGQTvpxxJyeAiBHa4E3JK%2BFQYh1hm2PiX4iEnMM6UPwDFgjR2tODbp4tyruAwim%2F%2F%2F%2F%2F%2F%2F%2F%2F%2F8BEAAaDDAwNjIwMTgxMTA3MiIM0D2mga0PlkqMDl%2BfKsIDa3HXlbOXJMD3tcNTFYgKLMMTqay00xADEJyvOBVRAzWWqSGfl2OYdLvyXoIUlh8%2BTui5GVNrV7MunX7eWmMgFHXZCUeT%2ByaqcX%2BX9Z85b1wEKbWOTcy1R9my0ck7iqHXSU6ULrjaSC5qa4%2Brmid5nrC3e8x9XZaB8OvtkkPlt8k%2Fws%2Bq%2FcOCXaHPZZqqdk%2FjDzAtxBv94fOZNGuVY7K%2FC1FFQTwaW%2B7VI3lPG9EcG94Atc3QcK1ZCnoFbeTavVijUgGxFP2gbw%2FTK2tLvRUH32%2BnDy46pZ2K%2Bnr0sQ72MRTMEeZpAv6kujp9li4htH88nFvNExQUu0912alF2RX9rupbOeXh%2B%2Fb5OzGR8p5XIcFU5xVTX2uEDdf8ue2Rh08mVHGWmniIdrlku%2Fb%2FUe9%2FHBIX49%2Bpktii%2F9v%2F%2FfnVtC%2BO%2BAUfc6U0Ki%2FxbnLW3l%2FOqCZW0rDkIsZanJTQGIqYvFRCFX%2Fr%2BKY8zqZavQzpv62X9AAHJ%2F%2Fyzpl4qemr0mYM%2BtRF3g45T1GjwQSAqWAStlAfzAxmo6m2ZlySYIA6bYiMOVDcGlzaRr5tdpoMh9pdfkPGf4LG4xklfMAmlx5Bh%2BumMJfgjc4GOqYBfZnxfqHi76ukZnQsEULdEg3mhw7Fd8F53HHZQnDMd%2Fx%2FII0o7b9V6XXzIfKVxKdcfbhCj6XrWczL%2Ft2z1LsCVL4b5PcFt7BWmNrUpyeZXVgIluvUvA3mdMMtCksejw%2F%2BolTYDXrqkvGVGixjGazjkpzwut4pVEUtXezsBgWXjtgec8CpM7BU6u2%2FJEe9TVcQbbCmNT9jbK4M97FoZEShhtuOljgNNw%3D%3D&X-Amz-SignedHeaders=host&X-Amz-Signature=2880e1a6162c1cc91ca527c49512526542bf084ca2257e12bd3505accd752ab4";

export function ComponentExamplePreview({ previewId }: { previewId: string }) {
  if (previewId === "InputBar/outline") {
    return <InputBarFocusPreview />;
  }
  if (previewId === "InputBar/basic") {
    return <InputBar onSend={noop} status="ready" onStop={noop} />;
  }
  if (previewId === "InputBar/attachments") {
    return (
      <InputBar
        onSend={noop}
        status="ready"
        onStop={noop}
        onAttach={noop}
        attachedImages={[
          { id: "img-3", filename: "input.png", url: sampleImage },
        ]}
        attachedFiles={[{ id: "file-3", filename: "spec.md", size: 3200 }]}
        onRemoveImage={noop}
        onRemoveFile={noop}
      />
    );
  }
  if (previewId === "InputBar/mode") {
    return (
      <InputBar
        onSend={noop}
        status="ready"
        onStop={noop}
        modeSelector={{
          modes: [
            { id: "assist", label: "Assist" },
            { id: "code", label: "Code" },
            { id: "plan", label: "Plan" },
          ],
          activeMode: "assist",
          onModeChange: noop,
        }}
      />
    );
  }
  if (previewId === "InputBar/info") {
    return (
      <InputBar
        onSend={noop}
        status="ready"
        onStop={noop}
        infoBar={{
          title: "Syncing workspace",
          description: "We will keep watching for changes.",
          onClose: noop,
        }}
      />
    );
  }
  if (previewId === "InputBar/info-bottom") {
    return (
      <InputBar
        onSend={noop}
        status="ready"
        onStop={noop}
        infoBar={{
          title: "Syncing workspace",
          description: "We will keep watching for changes.",
          onClose: noop,
          position: "bottom",
        }}
      />
    );
  }
  if (previewId === "InputBar/question") {
    return <InputBarQuestionPreview />;
  }
  if (previewId === "MessageList/basic") {
    return (
      <MessageList
        messages={basicMessages}
        status="ready"
        className="h-[280px]"
      />
    );
  }
  if (previewId === "MessageList/timestamps") {
    return (
      <MessageList
        messages={timestampMessages as UIMessage[]}
        status="ready"
        className="h-[280px]"
      />
    );
  }
  if (previewId === "Markdown/release") {
    return <Markdown content={streamingReleaseContent} />;
  }
  if (previewId === "Markdown/table") {
    return <Markdown content={streamingTableContent} />;
  }
  if (previewId === "Markdown/streaming") {
    return <MarkdownStreamingPreview />;
  }
  if (previewId === "ContextItems/thumbnail") {
    return (
      <ContextItems
        images={thumbnailImages}
        files={thumbnailFiles}
        previewStyle="thumbnail"
      />
    );
  }
  if (previewId === "ContextItems/chips") {
    return (
      <ContextItems images={chipImages} files={chipFiles} previewStyle="chip" />
    );
  }
  if (previewId === "FileAttachment/basic") {
    return (
      <div className="flex flex-col gap-2">
        <FileAttachment id="file-1" filename="report.pdf" size={23000} />
        <FileAttachment
          id="file-2"
          filename="design.png"
          size={120000}
          isImage
          url={sampleImage}
        />
      </div>
    );
  }
  if (previewId === "FileAttachment/image") {
    return (
      <FileAttachment
        id="img-1"
        filename="hero.png"
        isImage
        url={sampleImage}
        display="image-only"
        onRemove={noop}
      />
    );
  }
  if (previewId === "FileAttachment/removable") {
    return (
      <FileAttachment
        id="file-3"
        filename="notes.md"
        size={4200}
        onRemove={noop}
      />
    );
  }
  if (previewId === "ImageThumbInput/basic") {
    return (
      <div className="flex items-center gap-2">
        <ImageThumbInput id="img-1" filename="logo.png" url={sampleImage} />
        <ImageThumbInput
          id="img-2"
          filename="logo-broken.png"
          url="https://example.com/404.png"
        />
      </div>
    );
  }
  if (previewId === "TextShimmer/inline") {
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className="text-foreground/70">Status</span>
        <TextShimmer as="span" duration={1.4} spread={80}>
          Syncing metadata
        </TextShimmer>
      </div>
    );
  }
  if (previewId === "TextShimmer/delayed") {
    return (
      <div className="text-sm">
        <TextShimmer as="span" duration={2.2} spread={140} delay={0.6}>
          Calculating risk score
        </TextShimmer>
      </div>
    );
  }
  if (previewId === "TextShimmer/fast") {
    return (
      <div className="text-sm">
        <TextShimmer as="span" duration={0.9} spread={60}>
          Rapid sync
        </TextShimmer>
      </div>
    );
  }
  if (previewId === "SpiralLoader/sizes") {
    return (
      <div className="flex items-center gap-4">
        <SpiralLoader size={16} />
        <SpiralLoader size={24} />
        <SpiralLoader size={32} />
      </div>
    );
  }
  if (previewId === "BashTool/terminal") {
    return <BashTool part={bashToolPart} />;
  }
  if (previewId === "BashTool/pending") {
    return <BashTool part={bashToolPendingPart} />;
  }
  if (previewId === "EditTool/diff") {
    return <EditTool part={editToolPart} />;
  }
  if (previewId === "EditTool/collapsible") {
    return <EditTool part={editToolLargePart} isCollapsible />;
  }
  if (previewId === "EditTool/pending") {
    return <EditTool part={editToolPendingPart} />;
  }
  if (previewId === "EditTool/patch") {
    return <EditTool part={editToolPatchPart} />;
  }
  if (previewId === "EditTool/write") {
    return <EditTool part={editToolWritePart} />;
  }
  if (previewId === "EditTool/missing-path") {
    return <EditTool part={editToolMissingPathPart} />;
  }
  if (previewId === "SearchTool/rich") {
    return <SearchTool part={searchToolPart} />;
  }
  if (previewId === "SearchTool/pending") {
    return <SearchTool part={searchToolPendingPart} />;
  }
  if (previewId === "SearchTool/alt") {
    return <SearchTool part={searchToolAltPart} />;
  }
  if (previewId === "ErrorMessage/basic") {
    return (
      <ErrorMessage
        title="Command failed"
        message="The sandbox exited with status 137 while running pnpm test."
      />
    );
  }
  if (previewId === "ApproveTool/basic") {
    return (
      <ApproveTool
        part={approveToolPart}
        title="Approve running a long test suite?"
        command="pnpm test --filter ./apps/web -- --runInBand"
        cwd="/project/sandbox/repo/apps/web"
        approveLabel="Run tests"
        rejectLabel="Skip"
      />
    );
  }
  if (previewId === "ApproveTool/pending") {
    return (
      <ApproveTool
        part={approveToolPendingPart}
        chatStatus="streaming"
        title="Starting a terminal session"
        command="pnpm lint"
        cwd="/project/sandbox/repo"
        approveLabel="Next"
        rejectLabel="Skip"
      />
    );
  }
  if (previewId === "ApproveTool/no-header") {
    return (
      <ApproveTool
        part={approveToolPart}
        command="pnpm lint"
        cwd="/project/sandbox/repo"
        approveLabel="Next"
        rejectLabel="Skip"
      />
    );
  }
  if (previewId === "TodoTool/new") {
    return <TodoTool part={todoNewPart} />;
  }
  if (previewId === "TodoTool/single") {
    return <TodoTool part={todoSinglePart} />;
  }
  if (previewId === "TodoTool/multiple") {
    return <TodoTool part={todoMultiplePart} />;
  }
  if (previewId === "TodoTool/pending") {
    return <TodoTool part={todoPendingPart} />;
  }
  if (previewId === "PlanTool/in-progress") {
    return <PlanTool part={planInProgressPart} />;
  }
  if (previewId === "PlanTool/approval") {
    return <PlanTool part={planApprovalPart} />;
  }
  if (previewId === "PlanTool/completed") {
    return <PlanTool part={planCompletedPart} />;
  }
  if (previewId === "PlanTool/pending") {
    return <PlanTool part={planPendingPart} chatStatus="streaming" />;
  }
  if (previewId === "QuestionTool/single") {
    return <QuestionTool part={questionSinglePart} />;
  }
  if (previewId === "QuestionTool/multi") {
    return <QuestionTool part={questionMultiPart} />;
  }
  if (previewId === "QuestionTool/text") {
    return <QuestionTool part={questionTextPart} />;
  }
  if (previewId === "ToolGroup/completed") {
    return (
      <ToolGroup part={taskCompletedPart} nestedTools={toolGroupNestedTools} />
    );
  }
  if (previewId === "ToolGroup/pending") {
    return (
      <ToolGroup
        part={taskPendingPart}
        nestedTools={toolGroupNestedTools}
        chatStatus="streaming"
      />
    );
  }
  if (previewId === "ToolGroup/interrupted") {
    return <ToolGroup part={taskInterruptedPart} chatStatus="ready" />;
  }
  if (previewId === "McpTool/complete") {
    return <McpTool part={mcpCompletePart} mcpInfo={mcpInfo} />;
  }
  if (previewId === "McpTool/pending") {
    return (
      <McpTool part={mcpPendingPart} mcpInfo={mcpInfo} chatStatus="streaming" />
    );
  }
  if (previewId === "McpTool/interrupted") {
    return (
      <McpTool part={mcpInterruptedPart} mcpInfo={mcpInfo} chatStatus="ready" />
    );
  }
  if (previewId === "ThinkingTool/collapsed") {
    return <ThinkingTool part={thinkingCollapsedPart} />;
  }
  if (previewId === "GenericTool/completed") {
    return (
      <GenericTool
        title="Custom tool"
        subtitle="Preview"
        isPending={false}
        isError={false}
      />
    );
  }
  if (previewId === "GenericTool/pending") {
    return (
      <GenericTool
        title="Fetching records"
        subtitle="db.orders"
        isPending={true}
        isError={false}
      />
    );
  }
  if (previewId === "GenericTool/error") {
    return (
      <GenericTool
        title="Write failed"
        subtitle="permissions"
        isPending={false}
        isError={true}
      />
    );
  }
  if (previewId === "UserMessage/basic") {
    return <UserMessage message={userTextMessage} />;
  }
  if (previewId === "UserMessage/images") {
    return <UserMessage message={userImageMessage} />;
  }

  const component = COMPONENT_SHOWCASES.find(
    (item) => componentIdFromName(item.name) === componentIdFromName(previewId),
  );
  if (!component) return null;
  return <>{component.node}</>;
}

function InputBarQuestionPreview() {
  return (
    <InputBar
      onSend={noop}
      status="ready"
      onStop={noop}
      questionBar={{
        id: "question-1",
        questions: questionSingleSet,
        submitLabel: "Submit",
        skipLabel: "Skip",
        onSubmit: noop,
      }}
    />
  );
}

function InputBarFocusPreview() {
  return (
    <div
      style={{ "--an-input-focus-outline": "#0ea5e9" } as React.CSSProperties}
    >
      <InputBar onSend={noop} status="ready" onStop={noop} />
    </div>
  );
}

function MarkdownStreamingPreview() {
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const runStream = () => {
    setContent("");
    setIsStreaming(true);
    let i = 0;
    const tick = () => {
      i += 1;
      setContent(streamingFullContent.slice(0, i));
      if (i >= streamingFullContent.length) {
        setIsStreaming(false);
        return;
      }
      window.setTimeout(tick, 18);
    };
    window.setTimeout(tick, 120);
  };

  useEffect(() => {
    runStream();
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          {isStreaming ? "Streaming..." : "Idle"}
        </div>
        <button
          type="button"
          onClick={runStream}
          className="text-xs px-2 py-1 rounded-md border border-border bg-background hover:bg-muted transition-colors"
        >
          Replay
        </button>
      </div>
      <Markdown content={content} />
    </div>
  );
}

const basicMessages: UIMessage[] = [
  {
    id: "msg-basic-1",
    role: "user",
    parts: [{ type: "text", text: "Share the latest status." }],
  },
  {
    id: "msg-basic-2",
    role: "assistant",
    parts: [{ type: "text", text: "All systems are green." }],
  },
];

const timestampMessages: Array<UIMessage & { createdAt?: Date }> = [
  {
    id: "msg-time-1",
    role: "user",
    parts: [{ type: "text", text: "Can you summarize this?" }],
    createdAt: new Date(),
  },
  {
    id: "msg-time-2",
    role: "assistant",
    parts: [{ type: "text", text: "Here is the summary." }],
  },
];

const userTextMessage: UIMessage = {
  id: "user-text-1",
  role: "user",
  parts: [{ type: "text", text: "Share the latest status." }],
};

const userImageMessage: UIMessage = {
  id: "user-image-1",
  role: "user",
  parts: [
    { type: "text", text: "Here is the screenshot." },
    { type: "data-image", data: { url: sampleImage } },
  ],
};

const streamingReleaseContent = [
  "# Release notes",
  "",
  "- Added streaming markdown",
  "- Improved tool rendering",
  "",
  "## Example",
  "",
  'Use "Markdown" to render assistant text as it streams.',
  "",
  "```ts",
  'console.log("Hello from markdown");',
  "```",
].join("\n");

const streamingTableContent = [
  "",
  "| Tool | Status |",
  "| --- | --- |",
  "| Search | Ready |",
  "| Bash | Ready |",
  "",
  "",
  "Visit [docs](https://example.com) for details.",
].join("\n");

const bashToolPart = {
  type: "tool-Bash",
  toolCallId: "bash-1",
  state: "output-available",
  input: { command: "ls -la" },
  output: { stdout: "app\nlib\nREADME.md" },
};

const bashToolPendingPart = {
  type: "tool-Bash",
  toolCallId: "bash-2",
  state: "input-streaming",
  input: { command: "git status" },
};

const editToolPart = {
  type: "tool-Edit",
  toolCallId: "edit-1",
  state: "output-available",
  input: { file_path: "/app/page.tsx" },
  output: {
    old_content:
      "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return <div>Old content</div>;\n}\n",
    content:
      "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Release notes</h1>\n      <p>New layout applied.</p>\n    </div>\n  );\n}\n",
  },
};

const editToolLargePart = {
  type: "tool-Edit",
  toolCallId: "edit-1b",
  state: "output-available",
  input: { file_path: "/app/page.tsx" },
  output: {
    old_content:
      "export const metadata = { title: 'Old' };\n\nexport default function Page() {\n  return (\n    <div>\n      <h1>Dashboard</h1>\n      <p>Old copy here.</p>\n      <section>\n        <h2>Highlights</h2>\n        <ul>\n          <li>Shipping ETA</li>\n          <li>Billing status</li>\n          <li>Support inbox</li>\n        </ul>\n      </section>\n      <section>\n        <h2>Activity</h2>\n        <p>Recent items...</p>\n      </section>\n    </div>\n  );\n}\n",
    content:
      "export const metadata = { title: 'Updated' };\n\nexport default function Page() {\n  return (\n    <div>\n      <header>\n        <h1>Release notes</h1>\n        <p>New layout applied.</p>\n      </header>\n      <section>\n        <h2>Highlights</h2>\n        <ul>\n          <li>Sync latency improvements</li>\n          <li>Workspace search redesign</li>\n          <li>Billing transparency</li>\n        </ul>\n      </section>\n      <section>\n        <h2>Activity</h2>\n        <p>Recent items with timestamps...</p>\n      </section>\n      <section>\n        <h2>More</h2>\n        <p>Additional details and links.</p>\n      </section>\n    </div>\n  );\n}\n",
  },
};

const editToolPendingPart = {
  type: "tool-Edit",
  toolCallId: "edit-2",
  state: "input-streaming",
  input: {
    file_path: "/app/page.tsx",
    old_string: "const title = 'Old';\n",
    new_string: "const title = 'Updated';\n",
  },
};

const editToolPatchPart = {
  type: "tool-Edit",
  toolCallId: "edit-3",
  state: "output-available",
  input: { file_path: "/app/page.tsx" },
  output: {
    structuredPatch: [
      {
        lines: ["-const title = 'Old';", "+const title = 'Updated';"],
      },
    ],
  },
};

const editToolWritePart = {
  type: "tool-Write",
  toolCallId: "write-1",
  state: "output-available",
  input: { file_path: "/app/new.tsx" },
  output: { content: "export const Demo = () => null\n" },
};

const editToolMissingPathPart = {
  type: "tool-Edit",
  toolCallId: "edit-4",
  state: "output-available",
  input: { old_string: "foo", new_string: "bar" },
};

const approveToolPart = {
  type: "tool-Approve",
  toolCallId: "approve-1",
  state: "input-available",
  input: {},
};

const approveToolPendingPart = {
  type: "tool-Approve",
  toolCallId: "approve-2",
  state: "input-available",
  input: {},
};

const searchResultsDefault = {
  results: [
    {
      source: "google",
      title: "United UA837 SFO→NRT · $1,105 economy",
      date: "google.com/flights",
    },
    {
      source: "expedia",
      title: "SFO–Tokyo · 14 results from $1,089",
      date: "expedia.com",
    },
    {
      source: "google",
      title: "ANA NH7 Direct SFO→NRT · $1,240 rt",
      date: "google.com/flights",
    },
  ],
  tabs: [
    { source: "google", label: "Google", count: 5 },
    { source: "expedia", label: "Expedia", count: 4 },
  ],
};

const searchResultsAlt = {
  results: [
    {
      source: "arxiv",
      title: "Quantum error correction below threshold · Acharya 2024",
      date: "arxiv.org",
    },
    {
      source: "arxiv",
      title: "Interferometric parity measurement · Aghaee 2025",
      date: "arxiv.org",
    },
    {
      source: "scholar",
      title: "Utility of quantum computing · Kim et al · 567 cites",
      date: "scholar.google.com",
    },
  ],
  tabs: [
    { source: "arxiv", label: "arXiv", count: 3 },
    { source: "scholar", label: "Scholar", count: 2 },
  ],
};

const searchToolPart = {
  type: "tool-WebSearch",
  toolCallId: "search-1",
  state: "output-available",
  input: { query: "best flights to Tokyo" },
  output: searchResultsDefault,
};

const searchToolPendingPart = {
  type: "tool-WebSearch",
  toolCallId: "search-2",
  state: "input-streaming",
  input: { query: "redis sliding window rate limiting" },
};

const searchToolAltPart = {
  type: "tool-WebSearch",
  toolCallId: "search-3",
  state: "output-available",
  input: { query: "quantum error correction" },
  output: searchResultsAlt,
};

const todoNewPart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-1",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      {
        content: "Tighten spacing",
        status: "in_progress",
        activeForm: "Tightening spacing",
      },
      { content: "Ship updates", status: "pending" },
    ],
  },
  output: { oldTodos: [] },
};

const todoSinglePart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-2",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "completed" },
      { content: "Ship updates", status: "pending" },
    ],
  },
  output: {
    oldTodos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "in_progress" },
      { content: "Ship updates", status: "pending" },
    ],
  },
};

const todoMultiplePart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-3",
  state: "output-available",
  input: {
    todos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "completed" },
      { content: "Ship updates", status: "in_progress" },
    ],
  },
  output: {
    oldTodos: [
      { content: "Audit components", status: "completed" },
      { content: "Tighten spacing", status: "pending" },
      { content: "Ship updates", status: "pending" },
    ],
  },
};

const todoPendingPart = {
  type: "tool-TodoWrite",
  toolCallId: "todo-4",
  state: "input-streaming",
  input: {
    todos: [{ content: "Ship updates", status: "in_progress" }],
  },
  output: {
    oldTodos: [{ content: "Ship updates", status: "pending" }],
  },
};

const planInProgressPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-1",
  state: "output-available",
  input: {
    plan: {
      id: "plan-1",
      title: "Refresh UI previews",
      summary:
        "Unify tool card spacing and interaction patterns so docs previews feel cohesive across all tool components.\n\n1. Standardize card chrome (header height, borders, radius, and muted labels) for Plan, Approve, Edit, Search, and Todo previews.\n2. Align content density and typography so title, metadata, and body text read consistently at a glance.\n3. Normalize interaction states: loading shimmer, pending indicators, hover affordances, and disabled action buttons.\n4. Validate responsive behavior on narrow widths, including truncation rules and action-row wrapping.\n5. Run a visual QA pass in both light and dark themes and tighten spacing where cards feel too loose or cramped.\n\nOutcome: preview gallery feels intentionally designed, easier to scan, and stable across viewport sizes.",
    },
  },
};

const planApprovalPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-2",
  state: "output-available",
  input: {
    plan: {
      id: "plan-2",
      title: "Ship settings refresh",
      summary:
        "Before rollout, validate settings states end to end:\n\n- Sidebar collapse/expand behavior on desktop and mobile overlay.\n- Theme toggle interactions and persisted theme state on reload.\n- Approval card behavior for pending, approved, and interrupted flows.\n- Empty states and overflow behavior when content exceeds viewport height.\n\nAfter this review, we can approve and ship the refresh safely.",
    },
  },
};

const planCompletedPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-3",
  state: "output-available",
  input: {
    plan: {
      id: "plan-3",
      title: "Finalize preview update",
      summary:
        "All preview cards now share one interaction model and spacing scale.\n\nCompleted:\n- Unified card framing and separators.\n- Harmonized label hierarchy and content rhythm.\n- Updated all examples to consistent action placement.\n- Verified responsive behavior and scroll interactions.\n\nFinal verification passed; changes are ready for release.",
    },
  },
};

const planPendingPart = {
  type: "tool-PlanWrite",
  toolCallId: "plan-4",
  state: "input-streaming",
  input: {
    plan: {
      id: "plan-4",
      title: "Expand tool docs",
      summary:
        "Drafting a fuller documentation plan with rationale, edge cases, and expected outcomes per section.\n\nThis update extends examples with realistic payloads, richer summaries, and clearer before/after intent so readers can copy patterns directly.",
    },
  },
};

const questionSingleSet = [
  {
    kind: "single" as const,
    title: "Which direction should I take?",
    options: [
      { id: "small", label: "Small patch" },
      { id: "full", label: "Full refactor" },
    ],
    allowCustom: true,
  },
  {
    kind: "single" as const,
    title: "How cautious should the rollout be?",
    options: [
      { id: "safe", label: "Safe and incremental" },
      { id: "fast", label: "Fast rollout" },
    ],
    allowCustom: true,
  },
];

const questionMultiSet = [
  {
    kind: "multi" as const,
    title: "What should I include?",
    options: [
      { id: "tests", label: "Tests" },
      { id: "docs", label: "Docs" },
      { id: "refactor", label: "Refactor" },
    ],
    allowCustom: true,
    minSelections: 1,
  },
  {
    kind: "multi" as const,
    title: "Which teams should review it?",
    options: [
      { id: "design", label: "Design" },
      { id: "frontend", label: "Frontend" },
      { id: "platform", label: "Platform" },
    ],
    allowCustom: true,
    minSelections: 1,
  },
];

const questionTextSet = [
  {
    kind: "text" as const,
    title: "What output format do you want?",
    placeholder: "e.g. concise bullets with file paths",
  },
  {
    kind: "text" as const,
    title: "Any constraints I should follow?",
    placeholder: "e.g. keep API stable, avoid new deps",
  },
];

const questionSinglePart = {
  type: "tool-Question",
  toolCallId: "question-1",
  state: "input-available",
  input: {
    questions: questionSingleSet,
    submitLabel: "Submit",
    skipLabel: "Skip",
  },
};

const questionMultiPart = {
  type: "tool-Question",
  toolCallId: "question-2",
  state: "input-available",
  input: {
    questions: questionMultiSet,
    submitLabel: "Submit",
    skipLabel: "Skip",
  },
};

const questionTextPart = {
  type: "tool-Question",
  toolCallId: "question-3",
  state: "input-available",
  input: {
    questions: questionTextSet,
    submitLabel: "Submit",
    skipLabel: "Skip",
  },
};

const toolGroupNestedTools = [
  {
    type: "tool-Bash",
    state: "output-available",
    input: { command: "pnpm lint" },
  },
  {
    type: "tool-Grep",
    state: "output-available",
    input: { pattern: "InputBar" },
  },
  {
    type: "tool-Read",
    state: "output-available",
    input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
  },
];

const taskCompletedPart = {
  type: "tool-Task",
  toolCallId: "task-1",
  state: "output-available",
  input: { description: "Collect previews", subagent_type: "explore" },
  output: { totalDurationMs: 6200 },
};

const taskPendingPart = {
  type: "tool-Task",
  toolCallId: "task-2",
  state: "input-streaming",
  input: { description: "Audit spacing", subagent_type: "explore" },
  callProviderMetadata: { custom: { startedAt: Date.now() - 3200 } },
};

const taskInterruptedPart = {
  type: "tool-Task",
  toolCallId: "task-3",
  state: "input-streaming",
  input: { description: "Gather diffs", subagent_type: "explore" },
};

const mcpInfo =
  parseMcpToolType("tool-ListMcpResources") ??
  ({
    serverName: "mcp",
    toolName: "list_resources",
    displayName: "List Resources",
    category: "list",
  } as const);

const mcpCompletePart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-1",
  state: "output-available",
  input: { query: "resources" },
  output: [
    {
      type: "text",
      text: '[{"id":"res_1","name":"Billing"},{"id":"res_2","name":"Support"}]',
    },
  ],
};

const mcpPendingPart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-2",
  state: "input-streaming",
  input: { query: "resources" },
};

const mcpInterruptedPart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-3",
  state: "input-streaming",
  input: { query: "resources" },
};

const thinkingCollapsedPart = {
  type: "tool-Thinking",
  toolCallId: "think-1",
  state: "output-available",
  input: { thought: "Reviewing component coverage and preview density." },
};

const thinkingStreamingPart = {
  type: "tool-Thinking",
  toolCallId: "think-2",
  state: "input-streaming",
  input: {
    thought:
      "Drafting a response with tool coverage and previews.\n" +
      "First outline the sections, then refine the examples and polish copy.\n" +
      "Keep the final response concise and actionable.",
  },
};

const thumbnailImages = [
  {
    id: "img-1",
    filename: "logo.png",
    url: sampleImage,
    size: 128000,
  },
  {
    id: "img-2",
    filename: "cover.png",
    url: sampleImage,
    size: 92000,
  },
];

const thumbnailFiles = [{ id: "file-1", filename: "notes.md", size: 2400 }];

const chipImages = [
  {
    id: "img-3",
    filename: "logo.png",
    url: sampleImage,
    size: 128000,
  },
];

const chipFiles = [
  { id: "file-2", filename: "specs.yaml", size: 7800 },
  { id: "file-3", filename: "brief.pdf", size: 154000 },
];

const streamingFullContent = [
  "### Working plan",
  "",
  "- Parse input context",
  "- Extract constraints",
  "- Draft outline",
  "",
  "#### Draft",
  "We will deliver a tight summary, then provide supporting details.",
  "",
  "```ts",
  'const steps = ["parse", "outline", "draft"];',
  "```",
  "",
  "| Step | Status |",
  "| --- | --- |",
  "| Parse | Done |",
  "| Outline | Done |",
  "| Draft | Running |",
  "",
  "Final answer coming next...",
].join("\n");
