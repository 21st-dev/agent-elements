import { generateAgentElementsOg } from "@/lib/og";

export const alt = "Test agent - Agent Elements";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return generateAgentElementsOg({
    title: "Test agent",
    description:
      "Live Agent Elements chat wired to a real agent sandbox - streaming tool calls, plans, approvals, and clarifying questions end to end.",
    section: "test-agent",
    eyebrow: "LIVE DEMO",
  });
}
