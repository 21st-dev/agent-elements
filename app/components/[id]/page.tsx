import React from "react";
import fs from "node:fs";
import path from "node:path";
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
    return (
      base === normalizedId || base.replace(/[^a-z0-9]/g, "") === collapsedId
    );
  });
  const blocks = component
    ? (component.blocks ?? buildComponentBlocks(component.name))
    : [];
  const codeBlock = blocks.find(
    (block): block is ComponentTextBlock => block.type === "code",
  );
  const usageBlock = blocks.find(
    (block): block is ComponentTextBlock => block.type === "usage",
  );
  const exampleBlocks = blocks.filter((block) => block.type === "example");
  const exampleSections = exampleBlocks.map((block) => ({
    id: `example-${componentIdFromName(block.title)}`,
    label: block.title,
  }));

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

  const apiProps = getComponentProps(component.name);
  const sections = [
    { id: "overview", label: component.name },
    { id: "installation", label: "Installation" },
    ...(usageBlock ? [{ id: "usage", label: "Usage" }] : []),
    ...(exampleBlocks.length > 0
      ? [{ id: "examples", label: "Examples", children: exampleSections }]
      : []),
    ...(apiProps && apiProps.length > 0
      ? [{ id: "api", label: "API reference" }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-8 py-12 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_220px] gap-y-8 gap-x-14">
      <div className="flex flex-col gap-6 min-w-0">
        <div id="overview" className="space-y-1 scroll-mt-6">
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
            <div className="border-t border-foreground/6 px-3 py-2">
              <DocCodeBlock
                code={codeBlock.content}
                language="tsx"
                variant="plain"
              />
            </div>
          )}
        </div>
        <div id="installation" className="space-y-2 scroll-mt-6">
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
          <div id="usage" className="space-y-2 scroll-mt-6">
            <div className="text-sm font-semibold text-an-foreground">
              Usage
            </div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">
              {usageBlock.content}
            </div>
          </div>
        )}
        {exampleBlocks.length > 0 && (
          <div id="examples" className="space-y-3 scroll-mt-6">
            <div className="text-sm font-semibold text-an-foreground">
              Examples
            </div>
            {exampleBlocks.map((block) => (
              <div
                key={block.title}
                id={`example-${componentIdFromName(block.title)}`}
                className="rounded-an-tool-border-radius border border-border bg-background overflow-hidden"
              >
                <div className="px-3 py-2 text-sm font-medium text-an-foreground border-b border-border">
                  {block.title}
                </div>
                <div className="p-4 bg-background">
                  <ComponentExamplePreview previewId={block.previewId} />
                </div>
                <div className="px-3 py-2">
                  <DocCodeBlock
                    code={block.code}
                    language="tsx"
                    variant="plain"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {apiProps && apiProps.length > 0 && (
          <div id="api" className="space-y-3 scroll-mt-6">
            <div className="text-sm font-semibold text-an-foreground">
              API reference
            </div>
            <div className="rounded-an-tool-border-radius border border-border overflow-hidden">
              <div className="grid grid-cols-[160px_1fr_90px] gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground border-b border-border">
                <div>Prop</div>
                <div>Type</div>
                <div>Required</div>
              </div>
              <div className="divide-y divide-border">
                {apiProps.map((prop) => (
                  <div
                    key={prop.name}
                    className="grid grid-cols-[160px_1fr_90px] gap-3 px-3 py-2 text-sm"
                  >
                    <div className="text-an-foreground font-medium">
                      {prop.name}
                    </div>
                    <div className="text-muted-foreground font-mono text-[12px]">
                      {prop.type}
                    </div>
                    <div className="text-muted-foreground">
                      {prop.required ? "Yes" : "No"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <aside className="hidden xl:block">
        <div className="sticky top-0 pt-4 space-y-3">
          <div className="text-sm font-medium text-muted-foreground">
            On this page
          </div>
          <nav className="flex flex-col gap-2 text-sm">
            {sections.map((section) => (
              <div key={section.id} className="flex flex-col gap-1">
                <a
                  href={`#${section.id}`}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {section.label}
                </a>
                {section.children && (
                  <div className="flex flex-col gap-1 pl-4 text-[13px]">
                    {section.children.map((child) => (
                      <a
                        key={child.id}
                        href={`#${child.id}`}
                        className="text-muted-foreground/80 hover:text-foreground transition-colors"
                      >
                        {child.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </aside>
    </div>
  );
}

type ApiProp = {
  name: string;
  type: string;
  required: boolean;
};

const SOURCE_DIRS = [
  "lib/agent-ui/components",
  "lib/agent-ui/components/tools",
  "app/components",
];

function getComponentProps(componentName: string): ApiProp[] | null {
  const sourceFile = findComponentSource(componentName);
  if (!sourceFile) return null;
  const text = fs.readFileSync(sourceFile, "utf8");
  const interfaceMatch = text.match(
    new RegExp(`interface\\s+${componentName}Props\\s*{([\\s\\S]*?)}`, "m"),
  );
  const typeMatch = text.match(
    new RegExp(`type\\s+${componentName}Props\\s*=\\s*{([\\s\\S]*?)}`, "m"),
  );
  const block = interfaceMatch?.[1] ?? typeMatch?.[1];
  if (!block) return null;

  const props: ApiProp[] = [];
  let i = 0;
  while (i < block.length) {
    const nameMatch = block.slice(i).match(/\s*(\w+)(\?)?:\s*/);
    if (!nameMatch) break;
    const nameIndex = i + (nameMatch.index ?? 0);
    const name = nameMatch[1];
    if (!name) break;
    const required = !nameMatch[2];
    i = nameIndex + nameMatch[0].length;

    let type = "";
    let depth = 0;
    while (i < block.length) {
      const ch = block[i] ?? "";
      if (ch === "{" || ch === "(" || ch === "[") depth += 1;
      if (ch === "}" || ch === ")" || ch === "]") depth -= 1;
      if (ch === ";" && depth <= 0) {
        i += 1;
        break;
      }
      type += ch;
      i += 1;
    }

    const cleaned = type.replace(/\s+/g, " ").trim();
    if (cleaned) {
      props.push({ name, required, type: cleaned });
    }
  }
  return props.length > 0 ? props : null;
}

function findComponentSource(componentName: string): string | null {
  for (const relDir of SOURCE_DIRS) {
    const absDir = path.join(process.cwd(), relDir);
    const found = findComponentInDir(absDir, componentName);
    if (found) return found;
  }
  return null;
}

function findComponentInDir(dir: string, componentName: string): string | null {
  if (!fs.existsSync(dir)) return null;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = findComponentInDir(fullPath, componentName);
      if (nested) return nested;
      continue;
    }
    if (!entry.name.endsWith(".tsx") && !entry.name.endsWith(".ts")) continue;
    const text = fs.readFileSync(fullPath, "utf8");
    if (
      text.includes(`export function ${componentName}`) ||
      text.includes(`export const ${componentName}`) ||
      text.includes(`function ${componentName}`)
    ) {
      return fullPath;
    }
  }
  return null;
}
