"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "motion/react";
import {
  IconBrandGithub,
  IconChevronRight,
  IconMoonStars,
} from "@tabler/icons-react";
import { SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import { cn } from "@/lib/utils";
import { AppLogo } from "@/components/app-logo";

type NavItemProps = {
  href: string;
  label: string;
  isActive: boolean;
  onNavigate?: () => void;
};

type SidebarProps = {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
};

function formatComponentLabel(label: string) {
  return label
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
}

function NavItem({ href, label, isActive, onNavigate }: NavItemProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-2.5 w-full pl-2 pr-2 py-1.5 rounded-md text-sm ",
        "transition-colors duration-50 ease-out hover:duration-0 hover:bg-black/5 hover:text-doc-text dark:hover:bg-white/10",
        isActive
          ? "bg-black/5 text-doc-text dark:bg-white/10"
          : "text-doc-text-muted",
      )}
    >
      <span className="flex-1 text-left">{label}</span>
    </Link>
  );
}

export function Sidebar({
  isCollapsed,
  onToggle,
  isMobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const sidebarWidth = 288;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [showTopMask, setShowTopMask] = useState(false);
  const [showBottomMask, setShowBottomMask] = useState(false);

  useEffect(() => {
    onMobileOpenChange(false);
  }, [pathname, onMobileOpenChange]);

  const renderSections = (onNavigate?: () => void) => {
    const homeSection = SIDEBAR_SECTIONS.find(
      (section) => section.title === "Home",
    );
    const installSection = SIDEBAR_SECTIONS.find(
      (section) => section.title === "Installation",
    );
    const componentsSection = SIDEBAR_SECTIONS.find(
      (section) => section.title === "Components",
    );
    const archiveSection = SIDEBAR_SECTIONS.find(
      (section) => section.title === "Archive",
    );

    const homeItem = homeSection?.items.find((item) => item.href === "/docs");
    const otherHomeItems =
      homeSection?.items.filter((item) => item.href !== "/docs") ?? [];
    const installItems = installSection?.items ?? [];

    const topLinks = [
      ...(homeItem
        ? [{ ...homeItem, label: "Home" }]
        : [{ label: "Home", href: "/docs" }]),
      ...installItems,
      ...otherHomeItems,
    ];

    return (
      <>
        <div className="px-3">
          <div className="flex flex-col gap-0.5 pt-3">
            {topLinks.map((item) => (
              <NavItem
                key={item.href}
                href={item.href}
                label={item.label}
                isActive={pathname === item.href}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>

        <hr className="my-3 border-t border-doc-border" />

        {componentsSection && (
          <div className="px-3">
            <div className="flex flex-col gap-0.5">
              {componentsSection.items.map((item) => (
                <NavItem
                  key={item.href}
                  href={item.href}
                  label={formatComponentLabel(item.label)}
                  isActive={pathname === item.href}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        )}

        {archiveSection && (
          <>
            <div className="my-3 border-t border-doc-border" />
            <div className="px-3">
              <div className="flex items-center h-4 mb-1 pl-2">
                <h3 className="text-[11px] font-semibold text-doc-text-muted uppercase tracking-wide">
                  {archiveSection.title}
                </h3>
              </div>
              <div className="flex flex-col gap-0.5">
                {archiveSection.items.map((item) => (
                  <NavItem
                    key={item.href}
                    href={item.href}
                    label={formatComponentLabel(item.label)}
                    isActive={pathname === item.href}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </>
    );
  };

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const updateMasks = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setShowTopMask(scrollTop > 2);
      setShowBottomMask(scrollTop + clientHeight < scrollHeight - 2);
    };
    updateMasks();
  }, [isCollapsed]);

  return (
    <>
      <AnimatePresence initial={false}>
        {isMobileOpen && (
          <>
            <motion.div
              className="lg:hidden fixed inset-0 z-30 bg-black/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onMobileOpenChange(false)}
            />
            <motion.div
              className="lg:hidden fixed top-14 left-2 right-2 z-40 rounded-[20px] outline outline-foreground/8 bg-doc-background shadow-sm"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.14 }}
            >
              <div className="max-h-[56vh] overflow-y-auto py-2">
                {renderSections(() => onMobileOpenChange(false))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.aside
        className={cn(
          "hidden lg:block shrink-0 border-r overflow-hidden bg-doc-background text-doc-text border-doc-border",
          isCollapsed && "border-transparent",
        )}
        animate={{ width: isCollapsed ? 0 : sidebarWidth }}
        initial={{ width: sidebarWidth }}
        transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
        aria-hidden={isCollapsed}
      >
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div
              className="flex flex-col h-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <div className="shrink-0 h-12 flex items-center pl-5 border-b border-doc-border pr-3">
                <div className="flex items-center justify-between gap-2 w-full">
                  <Link href="/docs">
                    <AppLogo className="size-5" />
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center h-7 w-7 rounded-md text-doc-text-muted hover:text-doc-text hover:bg-black/5 dark:hover:bg-white/10"
                    aria-label="Close sidebar"
                    onClick={onToggle}
                  >
                    <IconChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0">
                <div className="relative h-full">
                  <div
                    ref={scrollRef}
                    onScroll={() => {
                      const el = scrollRef.current;
                      if (!el) return;
                      const { scrollTop, scrollHeight, clientHeight } = el;
                      setShowTopMask(scrollTop > 2);
                      setShowBottomMask(
                        scrollTop + clientHeight < scrollHeight - 2,
                      );
                    }}
                    className="h-full overflow-y-auto pb-4"
                  >
                    {renderSections()}
                  </div>
                  <div
                    className={cn(
                      "pointer-events-none absolute top-0 left-0 right-0 h-8 bg-linear-to-b from-doc-background via-doc-background/60 to-transparent transition-opacity",
                      showTopMask ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div
                    className={cn(
                      "pointer-events-none absolute bottom-0 left-0 right-0 h-10 bg-linear-to-t from-doc-background via-doc-background/60 to-transparent transition-opacity",
                      showBottomMask ? "opacity-100" : "opacity-0",
                    )}
                  />
                </div>
              </div>

              <hr className="border-t border-doc-border" />

              <div className="shrink-0 px-3 h-12 flex items-center">
                <div className="flex items-center gap-2 justify-between w-full">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center h-7 w-7 rounded-md text-doc-text-muted hover:text-doc-text hover:bg-black/5 dark:hover:bg-white/10"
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
                    className="inline-flex items-center justify-center h-7 w-7 rounded-md text-doc-text-muted hover:text-doc-text hover:bg-black/5 dark:hover:bg-white/10"
                    aria-label="GitHub repository"
                  >
                    <IconBrandGithub className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}
