"use client";

import { useState } from "react";
import {
  IconLayoutSidebarLeftCollapse,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import { Sidebar } from "./sidebar";
import { AppLogo } from "@/components/app-logo";
import Link from "next/link";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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
            <Link href="/" className="block lg:hidden">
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
          </div>
          <main className="flex-1 min-h-0 overflow-y-auto px-6 py-6 bg-doc-background">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
