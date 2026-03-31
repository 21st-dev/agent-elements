import React from "react";
import { cn } from "@/lib/agent-ui/utils/cn";
import { type CardAlign } from "@/lib/agent-ui/data/component-showcase";
import { componentIdFromName } from "@/lib/agent-ui/data/component-docs";

type ComponentCardProps = {
  name: string;
  align?: CardAlign;
  pad?: string;
  id?: string;
  className?: string;
  contentClassName?: string;
  square?: boolean;
  children: React.ReactNode;
};

export function ComponentCard({
  name,
  align = "center",
  pad = "p-4",
  id,
  className,
  contentClassName,
  square = true,
  children,
}: ComponentCardProps) {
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
        "overflow-hidden bg-background relative flex ring-1 ring-foreground/6 shadow-2xs",
        square ? "aspect-square" : "h-full",
        className,
      )}
    >
      <div
        className={cn(
          "an-root w-full flex-1 min-h-0",
          pad,
          alignClass,
          contentClassName,
        )}
        style={{ "--an-max-width": "100%" } as React.CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
