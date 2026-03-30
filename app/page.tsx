"use client";

import React from "react";
import { COMPONENT_SHOWCASES } from "@/lib/agent-ui/data/component-showcase";
import { SIDEBAR_SECTIONS } from "@/lib/agent-ui/data/sidebar";
import { ComponentCard } from "@/app/components/component-card";

export default function Home() {
  const archiveLabels = new Set(
    SIDEBAR_SECTIONS.find((section) => section.title === "Archive")?.items.map(
      (item) => item.label,
    ) ?? [],
  );
  const components = COMPONENT_SHOWCASES.filter(
    (component) => !archiveLabels.has(component.name),
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-px bg-doc-border border border-doc-border">
      {components.map((component) => (
        <ComponentCard
          key={component.name}
          name={component.name}
          align={component.align}
          pad={component.pad}
          contentClassName={component.contentClassName}
        >
          {component.node}
        </ComponentCard>
      ))}
    </div>
  );
}
