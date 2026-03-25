"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR_SECTIONS } from "@/lib/agent-ui/data/sidebar";

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-60 shrink-0 border-r border-border bg-background/95">
      <div className="sticky top-0 h-screen overflow-y-auto px-4 py-6">
        <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Agent UI
        </div>
        <nav className="mt-4 space-y-6">
          {SIDEBAR_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block text-sm px-2 py-1 -mx-2 rounded-md transition-colors ${
                      pathname === item.href
                        ? "bg-muted text-foreground"
                        : "text-foreground/80 hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
