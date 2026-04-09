import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type DocPageShellProps = {
  children: ReactNode;
  className?: string;
};

export function DocPageShell({ children, className }: DocPageShellProps) {
  return (
    <div
      className={cn(
        "mx-auto max-w-6xl px-0 sm:px-4 lg:px-8 py-8 sm:py-10 lg:py-12",
        className,
      )}
    >
      <div className="flex flex-col gap-10 min-w-0">{children}</div>
    </div>
  );
}
