"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import {
  IconBrandGithub,
  IconLayoutSidebarLeftCollapse,
  IconMenu2,
  IconMoonStars,
  IconX,
} from "@tabler/icons-react";
import { Sidebar } from "./sidebar";
import { AppLogo } from "@/app/components/app-logo";
import Link from "next/link";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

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
          <div className="h-12 flex items-center px-6 border-b border-border bg-doc-background">
            <Link href="/docs" className="block lg:hidden">
              <AppLogo className="size-5" />
            </Link>
            <button
              type="button"
              aria-label="Toggle sidebar"
              onClick={handleToggleSidebar}
              className={`inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 ${
                isSidebarCollapsed ? "lg:inline-flex" : "lg:hidden"
              }`}
            >
              <IconLayoutSidebarLeftCollapse className="hidden lg:block h-4 w-4" />
              {isMobileSidebarOpen ? (
                <IconX className="lg:hidden h-4 w-4" />
              ) : (
                <IconMenu2 className="lg:hidden h-4 w-4" />
              )}
            </button>
            <div className="ml-auto flex items-center gap-2 lg:hidden">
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
              <a
                href="https://github.com/21st-dev/21st-sdk-react"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <IconBrandGithub className="h-4 w-4" />
              </a>
            </div>
          </div>
          <main className="flex-1 min-h-0 overflow-y-auto px-6 py-6 bg-doc-background">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
