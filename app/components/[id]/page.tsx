import React from "react";
import {
  COMPONENT_DOCS,
  buildComponentBlocks,
  type ComponentTextBlock,
  componentIdFromName,
} from "@/lib/agent-ui/data/component-docs";
import { ComponentCard } from "@/app/components/component-card";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { ComponentPreview } from "@/app/components/component-preview";
import { ComponentExamplePreview } from "@/app/components/component-example-preview";

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ id: string | string[] }>;
}) {
  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams.id)
    ? resolvedParams.id[0]
    : resolvedParams.id;
  const normalizedId = (rawId ?? "").toLowerCase();
  const collapsedId = normalizedId.replace(/[^a-z0-9]/g, "");
  const component = COMPONENT_DOCS.find((item) => {
    const base = componentIdFromName(item.name);
    return base === normalizedId || base.replace(/[^a-z0-9]/g, "") === collapsedId;
  });
  const blocks = component ? component.blocks ?? buildComponentBlocks(component.name) : [];
  const codeBlock = blocks.find(
    (block): block is ComponentTextBlock => block.type === "code",
  );
  const usageBlock = blocks.find(
    (block): block is ComponentTextBlock => block.type === "usage",
  );
  const exampleBlocks = blocks.filter((block) => block.type === "example");

  if (!component) {
    return (
      <div className="flex flex-col gap-3 max-w-3xl">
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
    <div className="mx-auto max-w-5xl px-8 py-12 flex flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-an-foreground">
          {component.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Agent UI component preview.
        </p>
      </div>
      <div className="rounded-an-tool-border-radius border border-border bg-background overflow-hidden w-full">
        <ComponentCard
          name={component.name}
          className="w-full min-h-[200px] aspect-auto"
          contentClassName="max-w-none"
        >
          <div className="w-full h-full flex items-center justify-center">
            <div
              className="mx-auto max-w-(--an-max-width,420px) w-full"
              style={{ "--an-max-width": "420px" } as React.CSSProperties}
            >
              <ComponentPreview name={component.name} />
            </div>
          </div>
        </ComponentCard>
        {codeBlock && (
          <div className="border-t border-border px-3 py-2">
            <DocCodeBlock
              code={codeBlock.content}
              language="tsx"
              variant="plain"
            />
          </div>
        )}
      </div>
      <div className="space-y-2">
        <div className="text-sm font-semibold text-an-foreground">
          Installation
        </div>
        <DocCodeBlock
          code="npm install 21st-sdk-react"
          language="bash"
          className="p-3"
          variant="default"
        />
      </div>
      {usageBlock && (
        <div className="space-y-2">
          <div className="text-sm font-semibold text-an-foreground">Usage</div>
          <div className="text-sm text-muted-foreground whitespace-pre-wrap">
            {usageBlock.content}
          </div>
        </div>
      )}
      {exampleBlocks.length > 0 && (
        <div className="space-y-3">
          <div className="text-sm font-semibold text-an-foreground">Examples</div>
          {exampleBlocks.map((block) => (
            <div
              key={block.title}
              className="rounded-an-tool-border-radius border border-border bg-background overflow-hidden"
            >
              <div className="px-3 py-2 text-sm font-medium text-an-foreground border-b border-border">
                {block.title}
              </div>
              <div className="p-4 bg-background">
                <ComponentExamplePreview previewId={block.previewId} />
              </div>
              <div className="border-t border-border px-3 py-2">
              <DocCodeBlock code={block.code} language="tsx" variant="plain" />
            </div>
          </div>
        ))}
        </div>
      )}
    </div>
  );
}
