"use client";

import React from "react";
import { InputBar } from "@/lib/agent-ui";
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
