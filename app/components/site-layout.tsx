"use client";

import { useState } from "react";
import { IconLayoutSidebarLeftCollapse } from "@tabler/icons-react";
import { Sidebar } from "./sidebar";
import { cn } from "@/lib/agent-ui/utils/cn";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  return (
    <div className="h-dvh overflow-hidden ">
      <div className="flex h-full">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
        />
        <div className="flex-1 min-w-0 flex flex-col h-full">
          <div className="h-12 flex items-center px-4 border-b border-border bg-doc-background">
            <button
              type="button"
              aria-label="Show sidebar"
              onClick={() => setIsSidebarCollapsed(false)}
              className={cn(
                "inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-opacity",
                isSidebarCollapsed
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none",
              )}
            >
              <IconLayoutSidebarLeftCollapse className="h-4 w-4" />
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
