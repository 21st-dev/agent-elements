import { generateAgentElementsOg } from "@/lib/og";

export const alt = "Getting Started - Agent Elements";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return generateAgentElementsOg({
    title: "Getting Started",
    description:
      "Install Agent Elements, load the Tailwind tokens, and drop AgentChat or InputBar into your app.",
    section: "docs",
    eyebrow: "GETTING STARTED",
  });
}
