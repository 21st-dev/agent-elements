"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { IconMenu3, IconX } from "@tabler/icons-react";
import { Sidebar } from "./sidebar";
import { AppLogo } from "@/app/components/app-logo";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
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
            className={`h-12 items-center px-4 lg:px-6 border-b border-border bg-doc-background flex ${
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
              aria-label={
                isMobileSidebarOpen ? "Close sidebar" : "Open sidebar"
              }
              aria-expanded={isMobileSidebarOpen}
              onClick={handleToggleSidebar}
              className={cn(
                "inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 ml-auto",
                isSidebarCollapsed ? "lg:inline-flex lg:ml-0" : "lg:hidden",
              )}
            >
              {isMobileSidebarOpen ? (
                <IconX className="h-4 w-4" />
              ) : (
                <IconMenu3 className="h-4 w-4" />
              )}
            </button>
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
