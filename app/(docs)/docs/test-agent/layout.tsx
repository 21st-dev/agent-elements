import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Test agent",
  description:
    "Live Agent Elements chat wired to a real agent sandbox: streaming tool calls, plans, approvals, and clarifying questions - end to end, browser-based, with the Vercel AI SDK and @21st-sdk/nextjs.",
  path: "/docs/test-agent",
  keywords: [
    "agent sandbox demo",
    "live agent chat",
    "streaming agent UI",
    "AI SDK live demo",
    "tool approval demo",
    "clarifying question demo",
    "@21st-sdk/nextjs",
    "@21st-sdk/agent",
  ],
});

export default function TestAgentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
