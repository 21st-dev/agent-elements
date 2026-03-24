import React from "react";
import { cn } from "@/lib/agent-ui/utils/cn";
import { type CardAlign } from "@/lib/agent-ui/data/component-showcase";
import { componentIdFromName } from "@/lib/agent-ui/data/component-docs";

export function ComponentCard({
  name,
  align = "center",
  pad = "p-4",
  id,
  className,
  contentClassName,
  children,
}: {
  name: string;
  align?: CardAlign;
  pad?: string;
  id?: string;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
}) {
  const alignClass =
    align === "stretch"
      ? ""
      : align === "bottom"
        ? "flex flex-col items-end justify-center"
        : "flex flex-col items-center justify-center";

  return (
    <div
      id={id ?? componentIdFromName(name)}
      className={cn(
        "aspect-square overflow-hidden bg-background relative",
        className,
      )}
    >
      <div className="absolute left-3 top-2 text-[11px] text-muted-foreground">
        {name}
      </div>
      <div
        className={cn("an-root w-full h-full", pad, "pt-7", alignClass, contentClassName)}
        style={{ "--an-max-width": "100%" } as React.CSSProperties}
      >
        <div className="w-full">{children}</div>
      </div>
    </div>
  );
}
