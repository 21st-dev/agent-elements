"use client";

import React from "react";
import { COMPONENT_SHOWCASES } from "@/lib/agent-ui/data/component-showcase";
import { ComponentCard } from "@/app/components/component-card";

export default function Home() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
      {COMPONENT_SHOWCASES.map((tile) => (
        <ComponentCard
          key={tile.name}
          name={tile.name}
          align={tile.align}
          pad={tile.pad}
        >
          {tile.node}
        </ComponentCard>
      ))}
    </div>
  );
}
