"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { IconMoonStars } from "@tabler/icons-react";
import { AppLogo } from "@/components/app-logo";
import { ShowcaseGrid } from "@/app/components/showcase-grid";

export default function Home() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="h-12 flex items-center px-6 border-b border-border bg-doc-background">
        <Link href="/docs" className="block">
          <AppLogo className="size-5" />
        </Link>
        <div className="ml-auto flex items-center gap-4">
          <Link
            href="/docs"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Docs
          </Link>
          <a
            href="https://21st.dev/agents"
            className="text-sm text-muted-foreground hover:text-foreground"
            target="_blank"
            rel="noreferrer"
          >
            Agent SDK
          </a>
          <button
            type="button"
            className="inline-flex items-center justify-center h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50"
            aria-label="Toggle theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <IconMoonStars className="h-4 w-4" />
          </button>
        </div>
      </header>
      <main className="flex-1 px-6 py-10">
        <div className="max-w-6xl mx-auto space-y-4 py-16">
          <h1 className="text-3xl sm:text-4xl font-medium text-foreground">
            Build agent UIs faster
          </h1>
          <p className="text-base text-muted-foreground text-pretty max-w-md">
            Production-ready React components and docs for chat, tools, and AI
            workflows—ready to drop into your app.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/docs/installation"
              className="inline-flex items-center justify-center h-9 rounded-md bg-foreground px-4 text-sm font-medium text-background hover:opacity-90"
            >
              Get Started
            </Link>
            <Link
              href="/docs/agent-chat"
              className="inline-flex items-center justify-center h-9 rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted/50"
            >
              Explore
            </Link>
          </div>
        </div>
        <div className="mt-8 max-w-6xl mx-auto">
          <ShowcaseGrid />
        </div>
      </main>
    </div>
  );
}
