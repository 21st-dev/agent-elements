"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { IconMenu3, IconSearch } from "@tabler/icons-react";
import { Sidebar } from "./sidebar";
import { AppLogo } from "@/app/components/app-logo";
import { ThemeIcon } from "@/app/components/theme-icon";
import { GitHubIcon } from "@/app/components/github-icon";
import { useSearch } from "@/app/components/search-context";
import Link from "next/link";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const { setOpen: setSearchOpen } = useSearch();
  const mainRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Reset the inner scroll container to the top on route change.
    // Next.js scroll restoration only acts on window, so the overflow-y-auto
    // <main> keeps its previous scroll position without this.
    const el = mainRef.current;
    if (!el) return;
    el.scrollTop = 0;
  }, [pathname]);

  const handleToggleSidebar = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches
    ) {
      setIsSidebarCollapsed((prev) => !prev);
      return;
    }
    setIsMobileSidebarOpen((prev) => !prev);
  };

  return (
    <div className="h-dvh overflow-hidden ">
      <div className="flex flex-col lg:flex-row h-full">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileSidebarOpen}
          onMobileOpenChange={setIsMobileSidebarOpen}
        />
        <div className="flex-1 min-w-0 flex flex-col h-full">
          <div
            className={`h-12 items-center px-6 border-b border-border bg-doc-background flex ${
              isSidebarCollapsed ? "lg:flex" : "lg:hidden"
            }`}
          >
            <Link
              href="/"
              className="flex lg:hidden items-center gap-2 text-sm font-medium tracking-tight text-foreground hover:opacity-80 transition-opacity rounded-md"
            >
              <AppLogo className="size-5" />
              <span>Agent Elements</span>
            </Link>
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={handleToggleSidebar}
              className={`inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 ${
                isSidebarCollapsed ? "lg:inline-flex" : "lg:hidden"
              }`}
            >
              <IconMenu3 className="h-4 w-4" />
            </button>
            <div className="ml-auto flex items-center gap-2 lg:hidden">
              <button
                type="button"
                className="inline-flex items-center justify-center h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50"
                aria-label="Search documentation"
                onClick={() => setSearchOpen(true)}
              >
                <IconSearch className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50"
                aria-label="Toggle theme"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
              >
                <ThemeIcon className="h-4 w-4" />
              </button>
              <a
                href="https://github.com/21st-dev/agent-elements"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
          <main
            ref={mainRef}
            className="flex-1 min-h-0 overflow-y-auto px-6 py-6 bg-doc-background"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
