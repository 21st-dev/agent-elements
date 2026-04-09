import { getComponentProps } from "./api-reference";
import {
  COMPONENT_DOCS,
  buildComponentBlocks,
  type ComponentTextBlock,
  componentIdFromName,
} from "@/app/data/component-docs";
import { SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { ComponentPreview } from "@/app/components/component-preview";
import { ComponentExamplePreview } from "@/app/components/component-example-preview";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { Markdown } from "@/lib/agent-ui/components/markdown";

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
        <h1 className="text-2xl font-medium text-an-foreground">
          Component not found
        </h1>
        <p className="text-base text-muted-foreground">
          No component matches the requested id.
        </p>
      </div>
    );
  }

  const apiProps = getComponentProps(component.name);
  const archiveLabels = new Set(
    SIDEBAR_SECTIONS.find((section) => section.title === "Archive")?.items.map(
      (item) => item.label,
    ) ?? [],
  );
  const docItems = SIDEBAR_SECTIONS.filter(
    (section) => section.title === "Components" || section.title === "Archive",
  ).flatMap((section) => section.items);
  const currentHref = `/components/${componentIdFromName(component.name)}`;
  const currentIndex = docItems.findIndex((item) => item.href === currentHref);
  const previousHref =
    currentIndex > 0 ? docItems[currentIndex - 1]?.href : undefined;
  const nextHref =
    currentIndex >= 0 ? docItems[currentIndex + 1]?.href : undefined;
  const description = getComponentDescription(
    component.name,
    usageBlock?.content,
    archiveLabels.has(component.name),
  );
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
    <div className="mx-auto max-w-6xl px-0 sm:px-4 lg:px-8 py-8 sm:py-10 lg:py-12 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_220px] gap-y-8 xl:gap-y-10 gap-x-14">
      <div className="order-2 xl:order-1 flex flex-col gap-10 min-w-0">
        <div id="overview" className="space-y-2 scroll-mt-8">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-medium text-an-foreground">
              {component.name}
            </h1>
            <DocNavButton
              title={component.name}
              description={description}
              code={codeBlock?.content}
              usage={usageBlock?.content}
              examples={exampleBlocks.map((block) => ({
                title: block.title,
                code: block.code,
              }))}
              apiProps={apiProps}
              installCommand="npm install 21st-sdk-react"
              previousHref={previousHref}
              nextHref={nextHref}
            />
          </div>
          <p className="text-base text-muted-foreground">{description}</p>
        </div>
        <div className="rounded-[8px] bg-doc-surface outline outline-foreground/8 overflow-hidden w-full">
          <div className="w-full min-h-[200px] flex items-center justify-center p-6">
            <div
              className="mx-auto max-w-(--an-max-width,420px) w-full"
              style={{ "--an-max-width": "420px" } as React.CSSProperties}
            >
              <ComponentPreview name={component.name} />
            </div>
          </div>
          {codeBlock && (
            <div className="border-t border-foreground/8">
              <DocCodeBlock
                code={codeBlock.content}
                language="tsx"
                variant="plain"
              />
            </div>
          )}
        </div>
        <div id="installation" className="space-y-3 scroll-mt-8">
          <div className="text-base font-medium text-an-foreground">
            Installation
          </div>
          <DocCodeBlock
            code="npm install 21st-sdk-react"
            language="bash"
            variant="default"
          />
        </div>
        {usageBlock && (
          <div id="usage" className="space-y-3 scroll-mt-8">
            <div className="text-base font-medium text-an-foreground">
              Usage
            </div>
            <Markdown
              content={usageBlock.content}
              className="text-base text-muted-foreground [&_.an-md-p]:text-base [&_.an-md-li]:text-base [&_.an-md-ul]:text-base [&_.an-md-ol]:text-base [&_.an-md-blockquote]:text-base [&_.an-md-table]:text-base [&_a]:text-an-primary-color [&_a]:underline-offset-2 [&_a:hover]:underline"
            />
          </div>
        )}
        {exampleBlocks.length > 0 && (
          <div id="examples" className="space-y-4 scroll-mt-8">
            <div className="text-base font-medium text-an-foreground">
              Examples
            </div>
            {exampleBlocks.map((block) => (
              <div
                key={block.title}
                id={`example-${componentIdFromName(block.title)}`}
                className="rounded-[8px] border border-border bg-background overflow-hidden"
              >
                <div className="px-3 py-2 text-base font-medium text-an-foreground border-b border-foreground/8">
                  {block.title}
                </div>
                <div className="p-4 bg-background border-b border-foreground/8">
                  <ComponentExamplePreview previewId={block.previewId} />
                </div>
                <DocCodeBlock
                  code={block.code}
                  language="tsx"
                  variant="plain"
                />
              </div>
            ))}
          </div>
        )}
        {apiProps && apiProps.length > 0 && (
          <div id="api" className="space-y-4 scroll-mt-8">
            <div className="text-base font-medium text-an-foreground">
              API reference
            </div>
            <div className="rounded-[8px] border border-border overflow-hidden text-sm">
              <div className="grid grid-cols-[160px_1fr_90px] gap-3 px-3 py-2 font-medium text-muted-foreground border-b border-border">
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
                    <div className="text-muted-foreground font-mono text-sm">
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
      <aside className="hidden xl:block order-1 xl:order-2">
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
                  <div className="flex flex-col gap-1 pl-4">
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

function getComponentDescription(
  componentName: string,
  usageContent?: string,
  isArchive = false,
): string {
  if (isArchive) return "Agent UI component preview.";
  if (!usageContent) return `${componentName} component documentation.`;

  const normalized = usageContent.replace(/\s+/g, " ").trim();
  if (!normalized) return `${componentName} component documentation.`;

  const firstSentence =
    normalized.match(/^(.+?[.!?])(?:\s|$)/)?.[1] ?? normalized;
  return firstSentence.length > 140
    ? `${firstSentence.slice(0, 137).trim()}...`
    : firstSentence;
}
