"use client";

import type { CSSProperties } from "react";
import { COMPONENT_SHOWCASES } from "@/lib/agent-ui/data/component-showcase";
import { SIDEBAR_SECTIONS } from "@/lib/agent-ui/data/sidebar";
import { ComponentCard } from "@/app/components/component-card";
import { AttachmentButton, InputBar } from "@/lib/agent-ui";

export default function Home() {
  const archiveLabels = new Set(
    SIDEBAR_SECTIONS.find((section) => section.title === "Archive")?.items.map(
      (item) => item.label,
    ) ?? [],
  );
  const components = COMPONENT_SHOWCASES.filter(
    (component) => !archiveLabels.has(component.name),
  );

  function getNode(name: string) {
    return components.find((component) => component.name === name)?.node;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2 items-stretch">
        <div className="h-[400px]">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="p-0 h-full"
          >
            {getNode("MessageList")}
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <div className="flex-1">
            <ComponentCard
              name="test"
              square={false}
              contentClassName="p-4 h-full items-start"
            >
              {getNode("TextShimmer")}
            </ComponentCard>
          </div>
          <div className="flex-1">
            <ComponentCard
              name="test"
              square={false}
              contentClassName="p-4 h-full items-start"
            >
              {getNode("ThinkingTool")}
            </ComponentCard>
          </div>
          <div className="flex-1">
            <ComponentCard
              name="test"
              square={false}
              contentClassName="p-4 h-full items-start"
            >
              {getNode("GenericTool")}
            </ComponentCard>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 items-stretch">
        <div className="h-[400px]">
          <ComponentCard name="test" square={false} contentClassName="p-0">
            <div className="h-full overflow-y-auto">
              {getNode("StreamingMarkdown")}
            </div>
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="p-4 h-full justify-end"
          >
            {getNode("InputBar")}
          </ComponentCard>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 items-stretch">
        <div className="h-[400px]">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("EditTool")}
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("BashTool")}
          </ComponentCard>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 items-stretch">
        <div className="h-[400px]">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("ApproveTool")}
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("TodoTool")}
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("PlanTool")}
          </ComponentCard>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 items-stretch">
        <div className="h-[400px]">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("SearchTool")}
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("TaskTool")}
          </ComponentCard>
        </div>
      </div>{" "}
      <div className="grid grid-cols-2 gap-2 items-stretch">
        <div className="h-[400px]">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("McpTool")}
          </ComponentCard>
        </div>
        <div className="flex flex-col gap-2 h-full">
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("ErrorMessage")}
          </ComponentCard>
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4"
          >
            {getNode("ContextItems")}
          </ComponentCard>
          <ComponentCard
            name="test"
            square={false}
            contentClassName="w-full [&>div]:w-full p-4 items-start"
          >
            {getNode("SpiralLoader")}
          </ComponentCard>
        </div>
      </div>
    </div>
  );
}
