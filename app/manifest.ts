import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Agent Elements - Build agent UIs faster",
    short_name: "Agent Elements",
    description:
      "Open-source React components for Claude Code-style agent UIs. Chat, tool calls, plans, approvals, and clarifying questions - built for the Vercel AI SDK and MCP.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a0a0a",
    orientation: "portrait",
    categories: ["developer", "productivity", "utilities"],
    lang: "en-US",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
