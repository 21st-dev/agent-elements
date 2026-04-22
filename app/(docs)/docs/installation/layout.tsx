import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Installation",
  description:
    "Install Agent Elements components with the shadcn CLI. Prerequisites, shadcn init, adding components, and your first usage snippet.",
  path: "/docs/installation",
  keywords: [
    "Agent Elements install",
    "shadcn CLI",
    "shadcn add",
    "React agent UI setup",
    "Tailwind v4 agent UI",
    "Next.js AI chat install",
  ],
});

export default function InstallationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
