import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Skills",
  description:
    "Give Claude Code and Cursor project-aware context about Agent Elements so they install, compose, and customise components using the right APIs and patterns.",
  path: "/docs/skills",
  keywords: [
    "Agent Elements skill",
    "Claude Code skill",
    "shadcn skill",
    "Cursor skill",
    "AI coding agent",
    "project context",
  ],
});

export default function SkillsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
