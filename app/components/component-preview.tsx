"use client";

import React from "react";
import { COMPONENT_SHOWCASES } from "@/lib/agent-ui/data/component-showcase";
import { componentIdFromName } from "@/lib/agent-ui/data/component-docs";

export function ComponentPreview({ name }: { name: string }) {
  const component = COMPONENT_SHOWCASES.find(
    (item) => componentIdFromName(item.name) === componentIdFromName(name),
  );

  if (!component) return null;
  return <>{component.node}</>;
}
