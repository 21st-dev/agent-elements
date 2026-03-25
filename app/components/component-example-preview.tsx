"use client";

import React, { useEffect, useState } from "react";
import { InputBar, UserMessage, StreamingMarkdown } from "@/lib/agent-ui";
import type { UIMessage } from "ai";
import { COMPONENT_SHOWCASES } from "@/lib/agent-ui/data/component-showcase";
import { componentIdFromName } from "@/lib/agent-ui/data/component-docs";
import { MessageList } from "@/lib/agent-ui";

const noop = () => {};
const sampleImage =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='80' height='80' fill='%23e2e8f0'/><circle cx='40' cy='40' r='18' fill='%2394a3b8'/></svg>";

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
        attachedImages={[{ id: "img-3", filename: "input.png", url: sampleImage }]}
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
  if (previewId === "StreamingMarkdown/release") {
    return <StreamingMarkdown content={streamingReleaseContent} />;
  }
  if (previewId === "StreamingMarkdown/table") {
    return <StreamingMarkdown content={streamingTableContent} />;
  }
  if (previewId === "StreamingMarkdown/streaming") {
    return <StreamingMarkdownStreamingPreview />;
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

function InputBarFocusPreview() {
  return (
    <div style={{ "--an-input-focus-outline": "#0ea5e9" } as React.CSSProperties}>
      <InputBar onSend={noop} status="ready" onStop={noop} autoFocus />
    </div>
  );
}

function StreamingMarkdownStreamingPreview() {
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
      <StreamingMarkdown content={content} />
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
  "Use \"StreamingMarkdown\" to render assistant text as it streams.",
  "",
  "```ts",
  "console.log(\"Hello from markdown\");",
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
  "const steps = [\"parse\", \"outline\", \"draft\"];",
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
