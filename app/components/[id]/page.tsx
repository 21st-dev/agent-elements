"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  COMPONENT_SHOWCASES,
  componentIdFromName,
} from "@/lib/agent-ui/data/component-showcase";
import { ComponentCard } from "@/app/components/component-card";

export default function ComponentPage() {
  const params = useParams();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const component = COMPONENT_SHOWCASES.find(
    (item) => componentIdFromName(item.name) === id,
  );

  if (!component) {
    return (
      <div className="flex flex-col gap-3 max-w-3xl">
        <Link href="/" className="text-sm text-muted-foreground hover:text-an-foreground">
          Back to overview
        </Link>
        <h1 className="text-2xl font-semibold text-an-foreground">
          Component not found
        </h1>
        <p className="text-sm text-muted-foreground">
          No component matches the requested id.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-1">
        <Link href="/" className="text-sm text-muted-foreground hover:text-an-foreground">
          Back to overview
        </Link>
        <h1 className="text-2xl font-semibold text-an-foreground">
          {component.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Agent UI component preview.
        </p>
      </div>
      <ComponentCard
        name={component.name}
        align={component.align}
        pad={component.pad}
        className="aspect-[4/3] min-h-[320px] max-w-3xl border border-border"
        contentClassName="max-w-none"
      >
        {component.node}
      </ComponentCard>
    </div>
  );
}
