"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { IconMoonStars } from "@tabler/icons-react";
import { AppLogo } from "@/app/components/app-logo";
import { ShowcaseGrid } from "@/app/components/showcase-grid";
import BgLogo from "@/app/bg-logo";

export default function Home() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="relative h-12 px-6 border-b border-border bg-doc-background overflow-hidden">
        <div className="relative z-10 h-full max-w-6xl mx-auto w-full flex items-center">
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
        </div>
      </header>
      <main className="flex-1 px-6 py-10">
        <div className="max-w-6xl mx-auto space-y-4 py-16">
          <h1 className="text-3xl sm:text-4xl font-medium text-foreground">
            Build agent UIs faster
          </h1>
          <p className="text-base text-muted-foreground text-pretty max-w-md">
            Production-ready React components and docs for chat, tools, and AI
            workflows, ready to drop into your app.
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
        <div className="mt-8 mb-16 max-w-6xl mx-auto relative">
          <div className="pointer-events-none absolute top-[-300px] -z-2 right-0">
            <BgLogo />
          </div>
          <ShowcaseGrid />
        </div>
      </main>
      <footer className="px-4 sm:px-8 py-3 border-t border-border">
        <div className="max-w-6xl mx-auto w-full flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[13px] text-foreground/40">
            Built by{" "}
            <a
              href="https://21st.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground/60 transition-colors"
            >
              21st.dev
            </a>
          </span>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/docs"
              className="text-[13px] text-foreground/40 hover:text-foreground/60 transition-colors"
            >
              Docs
            </Link>
            <a
              href="https://github.com/21st-dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-foreground/40 hover:text-foreground/60 transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://discord.gg/Aq2B7bCp"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-foreground/40 hover:text-foreground/60 transition-colors"
            >
              Discord
            </a>
            <a
              href="https://21st.dev/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-foreground/40 hover:text-foreground/60 transition-colors"
            >
              Blog
            </a>
            <a
              href="https://x.com/21st_dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-foreground/40 hover:text-foreground/60 transition-colors"
            >
              X
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
