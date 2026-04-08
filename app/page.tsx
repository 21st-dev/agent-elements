"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  type CardAlign,
  COMPONENT_SHOWCASES,
  type ComponentShowcase,
} from "@/lib/agent-ui/data/component-showcase";
import { SIDEBAR_SECTIONS } from "@/lib/agent-ui/data/sidebar";
import { cn } from "@/lib/agent-ui/utils/cn";

type ShowcaseCardProps = {
  showcase: ComponentShowcase | undefined;
  align?: CardAlign;
  pad?: string;
  className?: string;
  contentClassName?: string;
  children?: ReactNode;
};

const alignClassByType: Record<CardAlign, string> = {
  stretch: "",
  bottom: "flex flex-col items-end justify-center",
  center: "flex flex-col items-center justify-center",
};

function ShowcaseCard({
  showcase,
  align,
  pad,
  className,
  contentClassName,
  children,
}: ShowcaseCardProps) {
  if (!showcase) {
    return null;
  }

  return (
    <div
      className={cn(
        "overflow-hidden bg-background relative flex h-full border border-border",
        className,
      )}
    >
      <div
        className={cn(
          "an-root w-full flex-1 min-h-0",
          pad ?? showcase.pad ?? "p-4",
          alignClassByType[align ?? showcase.align ?? "center"],
          cn(showcase.contentClassName, contentClassName),
        )}
        style={{ "--an-max-width": "100%" } as CSSProperties}
      >
        {children ?? showcase.node}
      </div>
    </div>
  );
}

export default function Home() {
  const archiveLabels = new Set(
    SIDEBAR_SECTIONS.find((section) => section.title === "Archive")?.items.map(
      (item) => item.label,
    ) ?? [],
  );
  const showcases = COMPONENT_SHOWCASES.filter(
    (component) => !archiveLabels.has(component.name),
  );
  const get = (name: string) =>
    showcases.find((component) => component.name === name);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
        <ShowcaseCard showcase={get("MessageList")} className="h-[400px]" />
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard
            showcase={get("TextShimmer")}
            className="flex-1"
            align="center"
          />
          <ShowcaseCard
            showcase={get("ThinkingTool")}
            className="flex-1"
            align="center"
          />
          <ShowcaseCard
            showcase={get("GenericTool")}
            className="flex-1"
            align="center"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
        <ShowcaseCard showcase={get("Markdown")} className="h-[400px]" />
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard showcase={get("InputBar")} className="flex-1" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
        <ShowcaseCard
          showcase={get("EditTool")}
          className="h-[400px]"
          align="center"
        />
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard
            showcase={get("BashTool")}
            className="flex-1"
            align="center"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
        <ShowcaseCard
          showcase={get("ToolGroup")}
          className="h-[400px]"
          align="center"
        />
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard
            showcase={get("TodoTool")}
            className="flex-1"
            align="center"
          />
        </div>
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard
            showcase={get("PlanTool")}
            className="flex-1"
            align="center"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
        <ShowcaseCard
          showcase={get("SearchTool")}
          className="h-[400px]"
          align="center"
        />
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard
            showcase={get("ToolGroup")}
            className="flex-1"
            align="center"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
        <ShowcaseCard
          showcase={get("McpTool")}
          className="h-[400px]"
          contentClassName="[&>div]:w-full"
          align="center"
        />
        <div className="flex flex-col gap-3 h-full">
          <ShowcaseCard
            showcase={get("ErrorMessage")}
            className="flex-1"
            align="center"
          />
          <ShowcaseCard
            showcase={get("FileAttachment")}
            className="flex-1"
            contentClassName="[&>div]:w-full"
            align="center"
          />
          <ShowcaseCard
            showcase={get("SpiralLoader")}
            className="flex-1"
            contentClassName="items-start"
            align="center"
          />
        </div>
      </div>
    </div>
  );
}
