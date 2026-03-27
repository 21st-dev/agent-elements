"use client";

import React, { useMemo } from "react";
import type { UIMessage } from "ai";
import { AnAgentChat, InputBar } from "@/lib/agent-ui";

type TextPart = { type: "text"; text: string };
type ToolPartBase = Extract<
  UIMessage["parts"][number],
  { type: `tool-${string}` }
>;

const textPart = (text: string): TextPart => ({ type: "text", text });
const filePart = (filename: string, size?: number) =>
  ({
    type: "file",
    filename,
    size,
  }) as unknown as UIMessage["parts"][number];

function toolPart(
  toolName: string,
  {
    toolCallId,
    state,
    input,
    output,
  }: {
    toolCallId: string;
    state: "input-streaming" | "input-available" | "output-available";
    input?: Record<string, unknown>;
    output?: unknown;
  },
): ToolPartBase {
  return {
    type: `tool-${toolName}` as const,
    toolCallId,
    state,
    input,
    output,
    result: output,
  } as ToolPartBase;
}

function buildConversation(): UIMessage[] {
  return [
    {
      id: "demo-user-1",
      role: "user",
      parts: [
        textPart(
          "Add an info banner to InputBar with a title, description, and a close action. Keep the rounded corners, update the docs, and run tests.",
        ),
      ],
    },
    {
      id: "demo-assistant-1",
      role: "assistant",
      parts: [
        toolPart("Thinking", {
          toolCallId: "think-setup",
          state: "output-available",
          input: {
            thought:
              "Plan: locate InputBar composition and context items; add a top info bar with close action that keeps rounding intact. Then update docs + previews to include the info bar example and outline example. Finally run tests and summarize changes.",
          },
        }),
        textPart(
          "Got it. I will scan InputBar + docs to confirm structure, add a compact info banner that preserves the rounded frame, wire a close handler, update docs/examples, and run tests. I will also add a preview case so the banner state is visible in the component docs, plus a focused example that shows the outline token on the input field.",
        ),
        toolPart("Task", {
          toolCallId: "task-root",
          state: "output-available",
          input: {
            description:
              "Deep pass: map InputBar composition, update docs + previews, and validate with tests",
          },
          output: { totalDurationMs: 11850 },
        }),
        toolPart("Bash", {
          toolCallId: "task-root:1",
          state: "output-available",
          input: { command: 'rg "InputBar" lib/agent-ui app' },
          output: {
            stdout:
              "lib/agent-ui/components/input-bar.tsx\nlib/agent-ui/data/component-docs.ts\napp/components/component-example-preview.tsx\n",
          },
        }),
        toolPart("Read", {
          toolCallId: "task-root:2",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
          output: { content: "..." },
        }),
        toolPart("Read", {
          toolCallId: "task-root:3",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/data/component-docs.ts" },
          output: { content: "..." },
        }),
        toolPart("Read", {
          toolCallId: "task-root:4",
          state: "output-available",
          input: { file_path: "/app/components/component-example-preview.tsx" },
          output: { content: "..." },
        }),
        toolPart("Bash", {
          toolCallId: "scan-1",
          state: "output-available",
          input: { command: 'rg "InputBar" lib/agent-ui' },
          output: { stdout: "lib/agent-ui/components/input-bar.tsx" },
        }),
        toolPart("Read", {
          toolCallId: "scan-2",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
          output: { content: "..." },
        }),
        toolPart("Read", {
          toolCallId: "scan-3",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/data/component-docs.ts" },
          output: { content: "..." },
        }),
        toolPart("Read", {
          toolCallId: "task-docs:1",
          state: "output-available",
          input: { file_path: "/app/components/component-example-preview.tsx" },
          output: { content: "..." },
        }),
        toolPart("Read", {
          toolCallId: "task-docs:2",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/data/component-docs.ts" },
          output: { content: "..." },
        }),
      ],
    },
    {
      id: "demo-assistant-2",
      role: "assistant",
      parts: [
        textPart("Scanning for InputBar usage and docs..."),
        toolPart("Grep", {
          toolCallId: "grep-1",
          state: "output-available",
          input: { pattern: "InputBar", path: "lib/agent-ui" },
          output: {
            results: [
              {
                source: "github",
                title: "lib/agent-ui/components/input-bar.tsx",
                date: "repo",
              },
              {
                source: "github",
                title: "lib/agent-ui/data/component-docs.ts",
                date: "repo",
              },
              {
                source: "github",
                title: "app/components/component-example-preview.tsx",
                date: "repo",
              },
            ],
            tabs: [{ source: "github", label: "Repo", count: 3 }],
          },
        }),
      ],
    },
    {
      id: "demo-assistant-3",
      role: "assistant",
      parts: [
        textPart(
          "Adding the info banner to InputBar and wiring the close action.",
        ),
        toolPart("Edit", {
          toolCallId: "edit-1",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
          output: {
            old_content:
              'export function InputBar(...) {\n  return (\n    <div className="relative ...">\n      ...\n    </div>\n  );\n}\n',
            content:
              'export function InputBar(...) {\n  return (\n    <div className="relative ...">\n      <div className="info-bar">\n        <span className="title">Syncing workspace</span>\n        <span className="desc">We will keep watching for changes.</span>\n        <button aria-label="Close">x</button>\n      </div>\n      ...\n    </div>\n  );\n}\n',
            structuredPatch: [
              {
                lines: [
                  '+  <div className="info-bar">',
                  '+    <span className="title">Syncing workspace</span>',
                  '+    <span className="desc">We will keep watching for changes.</span>',
                  '+    <button aria-label="Close">x</button>',
                  "+  </div>",
                ],
              },
            ],
          },
        }),
        toolPart("Edit", {
          toolCallId: "edit-2",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
          output: {
            old_content:
              'const [infoOpen, setInfoOpen] = useState(true);\n\nreturn (\n  <div className="relative ...">\n    <div className="info-bar">\n      ...\n    </div>\n  </div>\n);\n',
            content:
              'const [infoOpen, setInfoOpen] = useState(true);\n\nreturn (\n  <div className="relative ...">\n    {infoOpen && (\n      <div className="info-bar">\n        ...\n        <button aria-label="Close" onClick={() => setInfoOpen(false)}>x</button>\n      </div>\n    )}\n  </div>\n);\n',
            structuredPatch: [
              {
                lines: [
                  "+  {infoOpen && (",
                  '+    <div className="info-bar">',
                  "+      ...",
                  '+      <button aria-label="Close" onClick={() => setInfoOpen(false)}>x</button>',
                  "+    </div>",
                  "+  )}",
                ],
              },
            ],
          },
        }),
      ],
    },
    {
      id: "demo-assistant-3b",
      role: "assistant",
      parts: [
        textPart(
          "Tightening the banner spacing and aligning it with the rounded shell.",
        ),
        toolPart("Edit", {
          toolCallId: "edit-3",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/components/input-bar.tsx" },
          output: {
            old_content:
              '<div className="info-bar">\n  <span className="title">Syncing workspace</span>\n  <span className="desc">We will keep watching for changes.</span>\n  <button aria-label="Close">x</button>\n</div>',
            content:
              '<div className="info-bar flex items-center gap-2 px-3 py-2 rounded-md">\n  <span className="title text-xs font-medium">Syncing workspace</span>\n  <span className="desc text-xs text-muted-foreground">We will keep watching for changes.</span>\n  <button aria-label="Close">x</button>\n</div>',
            structuredPatch: [
              {
                lines: [
                  '+<div className="info-bar flex items-center gap-2 px-3 py-2 rounded-md">',
                  '+  <span className="title text-xs font-medium">Syncing workspace</span>',
                  '+  <span className="desc text-xs text-muted-foreground">We will keep watching for changes.</span>',
                ],
              },
            ],
          },
        }),
      ],
    },
    {
      id: "demo-user-2",
      role: "user",
      parts: [
        textPart(
          "Nice. Please include a docs example for the info bar state and keep the input outline visible in the preview.",
        ),
      ],
    },
    {
      id: "demo-assistant-4",
      role: "assistant",
      parts: [
        textPart("Updating the InputBar docs and examples."),
        toolPart("Write", {
          toolCallId: "write-1",
          state: "output-available",
          input: { file_path: "/lib/agent-ui/data/component-docs.ts" },
          output: {
            content:
              '{\n  type: "example",\n  title: "Info bar",\n  previewId: "InputBar/info",\n  code: "<InputBar infoBar={{ title: \'Syncing workspace\', description: \'We will keep watching for changes.\', onClose: () => {} }} />",\n}\n',
          },
        }),
        toolPart("Edit", {
          toolCallId: "edit-4",
          state: "output-available",
          input: { file_path: "/app/components/component-example-preview.tsx" },
          output: {
            old_content: 'case "InputBar/base":\n  return <InputBar />;\n',
            content:
              'case "InputBar/base":\n  return <InputBar autoFocus />;\n\ncase "InputBar/info":\n  return (\n    <InputBar\n      autoFocus\n      infoBar={{\n        title: "Syncing workspace",\n        description: "We will keep watching for changes.",\n        onClose: () => {},\n      }}\n    />\n  );\n',
            structuredPatch: [
              {
                lines: [
                  '+case "InputBar/info":',
                  "+  return (",
                  "+    <InputBar",
                  "+      autoFocus",
                  "+      infoBar={{",
                  '+        title: "Syncing workspace",',
                  '+        description: "We will keep watching for changes.",',
                  "+        onClose: () => {},",
                  "+      }}",
                  "+    />",
                  "+  );",
                ],
              },
            ],
          },
        }),
        toolPart("Bash", {
          toolCallId: "bash-docs-1",
          state: "output-available",
          input: { command: "pnpm lint" },
          output: {
            stdout: "Lint complete. 0 errors\n",
            exitCode: 0,
          },
        }),
      ],
    },
    {
      id: "demo-assistant-4b",
      role: "assistant",
      parts: [
        textPart("Quick check on the output diff before tests."),
        toolPart("Bash", {
          toolCallId: "bash-diff-1",
          state: "output-available",
          input: { command: "git diff --stat" },
          output: {
            stdout:
              " lib/agent-ui/components/input-bar.tsx | 14 ++++++++++\n lib/agent-ui/data/component-docs.ts  |  6 +++++\n app/components/component-example-preview.tsx | 18 ++++++++++++++\n 3 files changed, 38 insertions(+)\n",
          },
        }),
      ],
    },
    {
      id: "demo-user-3",
      role: "user",
      parts: [textPart("Run tests afterward and summarize the changes.")],
    },
    {
      id: "demo-assistant-5",
      role: "assistant",
      parts: [
        textPart("Running tests."),
        toolPart("Bash", {
          toolCallId: "bash-1",
          state: "output-available",
          input: { command: "pnpm test" },
          output: {
            stdout:
              "PASS  input-bar.test.tsx\nPASS  docs-inputbar.test.tsx\n\nTests: 12 passed\n",
            exitCode: 0,
          },
        }),
      ],
    },
    {
      id: "demo-assistant-6",
      role: "assistant",
      parts: [
        textPart(
          "All set. Info banner is added to InputBar, docs updated with a new example, and tests are green.",
        ),
      ],
    },
  ];
}

function buildCustomerSupportConversation(): UIMessage[] {
  return [
    {
      id: "support-user-1",
      role: "user",
      parts: [
        textPart(
          "Customer says they were charged twice for order #A-10492 and wants a refund. Please handle and reply.",
        ),
      ],
    },
    {
      id: "support-assistant-1",
      role: "assistant",
      parts: [
        textPart(
          "I will review the ticket, verify the charges, check the refund policy, issue a refund if eligible, and draft the response.",
        ),
        toolPart("Task", {
          toolCallId: "support-task-1",
          state: "output-available",
          input: {
            description:
              "Investigate duplicate charge, validate policy, issue refund, draft reply",
          },
          output: { totalDurationMs: 10450 },
        }),
        toolPart("Search", {
          toolCallId: "support-task-1:1",
          state: "output-available",
          input: { query: "refund policy duplicate charge" },
          output: {
            results: [
              {
                title: "Billing and refunds policy",
                url: "https://help.example.com/policies/refunds",
                snippet:
                  "Duplicate charges are refunded immediately once verified. Processing time 3-5 business days.",
              },
            ],
          },
        }),
        toolPart("Read", {
          toolCallId: "support-task-1:2",
          state: "output-available",
          input: { file_path: "/support/tickets/A-10492.json" },
          output: { content: "..." },
        }),
        toolPart("Read", {
          toolCallId: "support-task-1:3",
          state: "output-available",
          input: { file_path: "/support/orders/A-10492.json" },
          output: { content: "..." },
        }),
      ],
    },
    {
      id: "support-assistant-2",
      role: "assistant",
      parts: [
        textPart("Confirming charge history and payment processor status."),
        toolPart("Bash", {
          toolCallId: "support-task-1:4",
          state: "output-available",
          input: { command: "support-cli payments:lookup A-10492" },
          output: {
            stdout:
              "Charge 1: settled $84.00\nCharge 2: settled $84.00\nDuplicate detected: true\n",
            exitCode: 0,
          },
        }),
        toolPart("Bash", {
          toolCallId: "support-task-1:5",
          state: "output-available",
          input: {
            command: "support-cli refunds:create A-10492 --amount 84.00",
          },
          output: {
            stdout: "Refund created: R-55912 (pending)\n",
            exitCode: 0,
          },
        }),
      ],
    },
    {
      id: "support-assistant-3",
      role: "assistant",
      parts: [
        textPart("Drafting the response and logging the resolution."),
        toolPart("Write", {
          toolCallId: "support-task-1:6",
          state: "output-available",
          input: { file_path: "/support/outgoing/A-10492-response.txt" },
          output: {
            content:
              "Hi Jamie,\n\nThanks for flagging this. We verified a duplicate charge on order A-10492 and have issued a full refund for the extra $84.00. The refund is now pending and should post in 3-5 business days depending on your bank.\n\nIf you see any issues or need a receipt, reply here and I will help right away.\n\nBest,\nSupport Team\n",
          },
        }),
        toolPart("Write", {
          toolCallId: "support-task-1:7",
          state: "output-available",
          input: { file_path: "/support/logs/A-10492-resolution.json" },
          output: {
            content:
              '{\n  "ticketId": "A-10492",\n  "issue": "duplicate_charge",\n  "status": "refund_pending",\n  "refundId": "R-55912",\n  "amount": 84.0,\n  "currency": "USD",\n  "resolutionNote": "Duplicate charge confirmed and refund issued.",\n  "agent": "support-agent-01",\n  "resolvedAt": "2026-03-27T14:22:00Z"\n}\n',
          },
        }),
      ],
    },
    {
      id: "support-assistant-4",
      role: "assistant",
      parts: [
        textPart(
          "All set. Duplicate charge confirmed, refund issued (R-55912), and the customer response is drafted with expected timing.",
        ),
      ],
    },
  ];
}

function buildCustomerSupportWidgetConversation(): UIMessage[] {
  const messages: Array<UIMessage & { createdAt?: string }> = [
    {
      id: "widget-user-1",
      role: "user",
      createdAt: "2026-03-27T15:08:00Z",
      parts: [
        textPart(
          "Hi, my order says delivered but I never received it. Can you help?",
        ),
        filePart("delivery-details.pdf", 182000),
      ],
    },
    {
      id: "widget-assistant-1",
      role: "assistant",
      createdAt: "2026-03-27T15:08:18Z",
      parts: [
        textPart(
          "I can help with that. Can you confirm the delivery address and a good phone number in case the carrier needs it?",
        ),
      ],
    },
    {
      id: "widget-user-2",
      role: "user",
      createdAt: "2026-03-27T15:08:54Z",
      parts: [textPart("Address is 88 Larch St, and my phone is 555-0142.")],
    },
    {
      id: "widget-assistant-2",
      role: "assistant",
      createdAt: "2026-03-27T15:09:20Z",
      parts: [
        textPart(
          "Thanks. I see the carrier marked it delivered yesterday at 4:40pm with no signature required. I can open a carrier investigation right now and, once that is filed, offer a replacement or refund.",
        ),
      ],
    },
    {
      id: "widget-assistant-3",
      role: "assistant",
      createdAt: "2026-03-27T15:10:01Z",
      parts: [
        textPart(
          "Would you prefer a replacement or a refund? If you want, I can also have the carrier re-check the drop-off location.",
        ),
      ],
    },
    {
      id: "widget-user-3",
      role: "user",
      createdAt: "2026-03-27T15:10:30Z",
      parts: [textPart("Replacement please, and yes check the drop-off.")],
    },
    {
      id: "widget-assistant-4",
      role: "assistant",
      createdAt: "2026-03-27T15:11:02Z",
      parts: [
        textPart(
          "Got it. I will start a carrier investigation and send a replacement today. I will follow up once I have the carrier confirmation.",
        ),
      ],
    },
  ];
  return messages as UIMessage[];
}

export default function DemoPage() {
  const messages = useMemo(buildConversation, []);
  const supportMessages = useMemo(buildCustomerSupportConversation, []);
  const widgetMessages = useMemo(buildCustomerSupportWidgetConversation, []);
  const InputBarSlot = (props: React.ComponentProps<typeof InputBar>) => (
    <InputBar {...props} autoFocus />
  );
  const WidgetInputBarSlot = (props: React.ComponentProps<typeof InputBar>) => (
    <InputBar {...props} autoFocus onAttach={() => {}} />
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold text-an-foreground">
            Coding agent demo
          </h1>
          <p className="text-sm text-muted-foreground">
            A realistic coding conversation with planning, tools, diffs, and
            tests.
          </p>
        </div>
        <div className="space-y-3">
          <div
            className="an-root"
            style={
              { "--an-input-focus-outline": "#0ea5e9" } as React.CSSProperties
            }
          >
            <div className="border border-border rounded-lg overflow-hidden bg-background h-[680px]">
              <AnAgentChat
                messages={messages}
                onSend={() => {}}
                status="ready"
                onStop={() => {}}
                colorMode="auto"
                slots={{ InputBar: InputBarSlot }}
                showCopyToolbar={false}
              />
            </div>
          </div>
          <div className="space-y-2 pt-6">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-an-foreground">
                Internal customer support demo
              </h2>
              <p className="text-sm text-muted-foreground">
                A support workflow that verifies billing, issues a refund, and
                drafts the response.
              </p>
            </div>
            <div className="an-root">
              <div className="border border-border rounded-lg overflow-hidden bg-background h-[560px]">
                <AnAgentChat
                  messages={supportMessages}
                  onSend={() => {}}
                  status="ready"
                  onStop={() => {}}
                  colorMode="auto"
                  slots={{ InputBar: InputBarSlot }}
                  showCopyToolbar={true}
                />
              </div>
            </div>
          </div>
          <div className="space-y-2 pt-6">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-an-foreground">
                Customer support chat widget demo
              </h2>
              <p className="text-sm text-muted-foreground">
                A lightweight web chat experience handling a delivery issue.
              </p>
            </div>
            <div className="an-root">
              <div className="border border-border rounded-lg overflow-hidden bg-background h-[520px]">
                <AnAgentChat
                  messages={widgetMessages}
                  onSend={() => {}}
                  status="ready"
                  onStop={() => {}}
                  colorMode="auto"
                  slots={{ InputBar: WidgetInputBarSlot }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
