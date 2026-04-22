import { generateAgentElementsOg } from "@/lib/og";

export const alt = "Agent Elements - Build agent UIs faster";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return generateAgentElementsOg({
    title: "Build agent UIs faster",
    description:
      "Open-source React components for Claude Code-style agent UIs. Chat, tool calls, plans, approvals, and live terminal output.",
    eyebrow: "DOCUMENTATION",
  });
}
