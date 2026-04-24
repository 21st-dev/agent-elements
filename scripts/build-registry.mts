/**
 * Build the public shadcn-compatible registry.
 *
 * Reads each agent-ui component, follows its local (lib/agent-ui/**) imports,
 * and emits one JSON file per component to `public/r/{name}.json`. Also writes
 * an index at `public/r/index.json`.
 *
 * Consumers can then run, for example:
 *
 *   npx shadcn@latest add https://agent-elements.21st.dev/r/agent-chat.json
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");
const AGENT_UI_ROOT = resolve(REPO_ROOT, "lib/agent-ui");
const OUT_DIR = resolve(REPO_ROOT, "public/r");
const REGISTRY_BASE_URL = "https://agent-elements.21st.dev/r";
const THEME_CSS_TARGET = "components/agent-elements/agent-ui.css";

/** Must stay in sync with app/lib/component-source.ts → COMPONENT_PRIMARY_FILE */
const COMPONENT_PRIMARY_FILE: Record<string, string> = {
  "agent-chat": "lib/agent-ui/components/agent-chat.tsx",
  "message-list": "lib/agent-ui/components/message-list.tsx",
  "input-bar": "lib/agent-ui/components/input-bar.tsx",
  suggestions: "lib/agent-ui/components/input/suggestions.tsx",
  "model-picker": "lib/agent-ui/components/input/model-picker.tsx",
  "mode-selector": "lib/agent-ui/components/input/mode-selector.tsx",
  "user-message": "lib/agent-ui/components/user-message.tsx",
  "error-message": "lib/agent-ui/components/error-message.tsx",
  markdown: "lib/agent-ui/components/markdown.tsx",
  "send-button": "lib/agent-ui/components/input/send-button.tsx",
  "attachment-button": "lib/agent-ui/components/input/attachment-button.tsx",
  "file-attachment": "lib/agent-ui/components/input/file-attachment.tsx",
  "text-shimmer": "lib/agent-ui/components/text-shimmer.tsx",
  "spiral-loader": "lib/agent-ui/components/spiral-loader.tsx",
  "bash-tool": "lib/agent-ui/components/tools/bash-tool.tsx",
  "edit-tool": "lib/agent-ui/components/tools/edit-tool.tsx",
  "search-tool": "lib/agent-ui/components/tools/search-tool.tsx",
  "todo-tool": "lib/agent-ui/components/tools/todo-tool.tsx",
  "plan-tool": "lib/agent-ui/components/tools/plan-tool.tsx",
  "tool-group": "lib/agent-ui/components/tools/tool-group.tsx",
  "subagent-tool": "lib/agent-ui/components/tools/subagent-tool.tsx",
  "question-tool": "lib/agent-ui/components/question/question-tool.tsx",
  "mcp-tool": "lib/agent-ui/components/tools/mcp-tool.tsx",
  "thinking-tool": "lib/agent-ui/components/tools/thinking-tool.tsx",
  "generic-tool": "lib/agent-ui/components/tools/generic-tool.tsx",
};

// Matches `import ... from "..."` / `export ... from "..."` / `import("...")`,
// including type-only variants (`import type`, `export type`). Type-only
// specifiers must still resolve on disk post-install, otherwise `tsc` in the
// consumer project fails to locate the .d.ts — so we walk them into the graph
// alongside runtime imports.
const IMPORT_REGEX =
  /(?:import|export)(?:\s+type)?[^'"`]*?from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;

function extractImports(src: string): string[] {
  const specs: string[] = [];
  for (const m of src.matchAll(IMPORT_REGEX)) {
    const spec = m[1] ?? m[2];
    if (spec) specs.push(spec);
  }
  return specs;
}

async function resolveImport(
  fromFile: string,
  spec: string,
): Promise<string | null> {
  let basePath: string;
  if (spec.startsWith("./") || spec.startsWith("../")) {
    basePath = resolve(dirname(fromFile), spec);
  } else if (spec.startsWith("@/lib/agent-ui/")) {
    basePath = resolve(REPO_ROOT, spec.slice(2));
  } else {
    return null;
  }

  const repoRelative = relative(REPO_ROOT, basePath);
  if (repoRelative.startsWith("..") || !repoRelative.startsWith("lib/agent-ui"))
    return null;

  const candidates = [
    basePath,
    `${basePath}.tsx`,
    `${basePath}.ts`,
    `${basePath}.jsx`,
    `${basePath}.js`,
    `${basePath}.css`,
    join(basePath, "index.tsx"),
    join(basePath, "index.ts"),
  ];
  for (const c of candidates) {
    try {
      await readFile(c, "utf-8");
      return c;
    } catch {
      /* try next */
    }
  }
  return null;
}

function guessType(path: string): string {
  if (path.endsWith(".ts") && !path.endsWith(".d.ts")) return "registry:lib";
  return "registry:ui";
}

/**
 * Drop the leading `components/` segment so the library's own `components/`
 * folder doesn't collide with shadcn's install root (`components/agent-elements`).
 * Everything under `lib/agent-ui/components/X` lands as `components/agent-elements/X`.
 */
function stripComponentsPrefix(agentUiRelative: string): string {
  return agentUiRelative.replace(/^components\//, "");
}

function rewriteAbsoluteImports(content: string): string {
  // Rewrite `@/lib/agent-ui/...` → `@/components/agent-elements/...`, also
  // stripping the redundant leading `components/` segment.
  return content.replace(
    /(from\s+["']|import\s*\(\s*["'])@\/lib\/agent-ui\/([^"']+)(["'])/g,
    (_match, prefix: string, rest: string, suffix: string) =>
      `${prefix}@/components/agent-elements/${stripComponentsPrefix(rest)}${suffix}`,
  );
}

const EXT_RE = /\.(tsx?|jsx?|css)$/;
const RELATIVE_IMPORT_RE =
  /(from\s+["']|import\s*\(\s*["'])(\.{1,2}\/[^"']+)(["'])/g;

/**
 * Rewrite relative specifiers inside a file so they stay valid after the file
 * moves from `lib/agent-ui/<X>/file` to `components/agent-elements/<X'>/file`
 * (where X' strips the leading `components/`). Imports that cross out of
 * `components/` need one fewer `../`; same-dir imports are unaffected.
 */
function rewriteRelativeImports(
  sourceAbs: string,
  content: string,
): string {
  const sourceRel = relative(AGENT_UI_ROOT, sourceAbs);
  const sourceStripped = stripComponentsPrefix(sourceRel);
  const sourceNewDir = dirname(sourceStripped);

  return content.replace(
    RELATIVE_IMPORT_RE,
    (match, prefix: string, spec: string, suffix: string) => {
      const rawExt = spec.match(EXT_RE)?.[0] ?? "";
      const specNoExt = spec.replace(EXT_RE, "");

      // Resolve to a repo-absolute path (may or may not exist — we only need
      // the directory/name; extension and index-resolution are preserved by
      // re-emitting the same "shape").
      const targetAbs = resolve(dirname(sourceAbs), specNoExt);
      const targetRepoRel = relative(REPO_ROOT, targetAbs);
      if (
        targetRepoRel.startsWith("..") ||
        !targetRepoRel.startsWith("lib/agent-ui")
      ) {
        return match;
      }

      const targetAgentUiRel = relative(AGENT_UI_ROOT, targetAbs);
      const targetStripped = stripComponentsPrefix(targetAgentUiRel);

      let newSpec = relative(sourceNewDir, targetStripped);
      if (!newSpec.startsWith(".")) newSpec = `./${newSpec}`;
      if (rawExt) newSpec += rawExt;

      return `${prefix}${newSpec}${suffix}`;
    },
  );
}

function targetPath(agentUiRelative: string): string {
  return `components/agent-elements/${stripComponentsPrefix(agentUiRelative)}`;
}

async function gatherFiles(
  primaryAbs: string,
): Promise<
  Array<{
    absPath: string;
    repoRelative: string;
    agentUiRelative: string;
    content: string;
  }>
> {
  const visited = new Set<string>();
  const queue: string[] = [primaryAbs];
  const out: Array<{
    absPath: string;
    repoRelative: string;
    agentUiRelative: string;
    content: string;
  }> = [];

  while (queue.length > 0) {
    const abs = queue.shift()!;
    if (visited.has(abs)) continue;
    visited.add(abs);

    let content: string;
    try {
      content = await readFile(abs, "utf-8");
    } catch {
      continue;
    }

    out.push({
      absPath: abs,
      repoRelative: relative(REPO_ROOT, abs),
      agentUiRelative: relative(AGENT_UI_ROOT, abs),
      content,
    });

    for (const spec of extractImports(content)) {
      const resolved = await resolveImport(abs, spec);
      if (resolved && !visited.has(resolved)) queue.push(resolved);
    }
  }

  return out;
}

function collectExternalDeps(files: { content: string }[]): string[] {
  const deps = new Set<string>();
  for (const f of files) {
    for (const spec of extractImports(f.content)) {
      if (
        spec.startsWith(".") ||
        spec.startsWith("/") ||
        spec.startsWith("@/")
      )
        continue;
      // Ignore React/Next built-ins — they're already in any React project.
      if (
        spec === "react" ||
        spec === "react-dom" ||
        spec.startsWith("react/") ||
        spec.startsWith("react-dom/") ||
        spec.startsWith("next/")
      ) {
        continue;
      }
      if (spec.startsWith("@")) {
        const parts = spec.split("/");
        if (parts.length >= 2) deps.add(`${parts[0]}/${parts[1]}`);
      } else {
        deps.add(spec.split("/")[0]);
      }
    }
  }
  return [...deps].sort();
}

function collectRegistryDeps(
  selfId: string,
  files: { repoRelative: string }[],
): string[] {
  const selfPath = COMPONENT_PRIMARY_FILE[selfId];
  const deps = new Set<string>();
  for (const [id, path] of Object.entries(COMPONENT_PRIMARY_FILE)) {
    if (path === selfPath) continue;
    const hit = files.some((f) => f.repoRelative === path);
    // shadcn CLI resolves bare names against the default `ui.shadcn.com`
    // registry — not this one. Emit absolute URLs so cross-component deps
    // resolve to items here.
    if (hit) deps.add(`${REGISTRY_BASE_URL}/${id}.json`);
  }
  return [...deps].sort();
}

type RegistryItem = {
  $schema: string;
  name: string;
  type: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: Array<{
    path: string;
    content: string;
    type: string;
    target: string;
  }>;
  css?: Record<string, string | Record<string, unknown>>;
};

async function buildEntry(id: string): Promise<RegistryItem> {
  const primary = COMPONENT_PRIMARY_FILE[id];
  const allFiles = await gatherFiles(resolve(REPO_ROOT, primary));

  // Primary files of OTHER components — excluded from this item's `files`
  // because they're owned by their own registry entries.
  const otherPrimaryPaths = new Set(
    Object.entries(COMPONENT_PRIMARY_FILE)
      .filter(([otherId]) => otherId !== id)
      .map(([, p]) => p),
  );

  // Keep: self-primary + utility/type/hook files that don't belong to another component.
  const ownedFiles = allFiles.filter(
    (f) => !otherPrimaryPaths.has(f.repoRelative),
  );

  const registryFiles = ownedFiles.map((file) => ({
    path: `registry/agent-elements/${file.agentUiRelative}`,
    content: rewriteAbsoluteImports(
      rewriteRelativeImports(file.absPath, file.content),
    ),
    type: guessType(file.absPath),
    target: targetPath(file.agentUiRelative),
  }));

  // Ship the theme stylesheet with every item. Components rely on custom
  // Tailwind v4 utilities (`bg-an-background`, `text-an-foreground`, etc.)
  // whose `@theme inline` declarations live in this file. shadcn dedupes
  // identical file writes across installs, so shipping per-item is cheap.
  const themeCssAbs = resolve(AGENT_UI_ROOT, "agent-ui.css");
  const themeCssContent = await readFile(themeCssAbs, "utf-8");
  registryFiles.push({
    path: `registry/agent-elements/agent-ui.css`,
    content: themeCssContent,
    type: "registry:style",
    target: THEME_CSS_TARGET,
  });

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: id,
    type: "registry:ui",
    dependencies: collectExternalDeps(ownedFiles),
    registryDependencies: collectRegistryDeps(id, allFiles),
    files: registryFiles,
    // Inject the @import into the consumer's globals.css so Tailwind v4 sees
    // the `@theme inline` tokens and generates the `an-*` utilities. The path
    // `../components/agent-elements/...` resolves correctly for both
    // `src/app/globals.css` and `app/globals.css` layouts.
    css: {
      '@import "../components/agent-elements/agent-ui.css"': "",
    },
  };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const items = await Promise.all(
    Object.keys(COMPONENT_PRIMARY_FILE).map(async (id) => {
      try {
        const entry = await buildEntry(id);
        await writeFile(
          join(OUT_DIR, `${id}.json`),
          JSON.stringify(entry, null, 2),
        );
        return {
          id,
          files: entry.files.length,
          dependencies: entry.dependencies?.length ?? 0,
          registryDependencies: entry.registryDependencies?.length ?? 0,
        };
      } catch (err) {
        console.error(`✗ Failed to build ${id}:`, err);
        return null;
      }
    }),
  );

  const successful = items.filter((i): i is NonNullable<typeof i> => Boolean(i));

  const index = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "agent-elements",
    homepage: "https://agent-elements.21st.dev",
    items: successful.map((item) => ({
      name: item.id,
      type: "registry:ui",
    })),
  };

  await writeFile(
    join(OUT_DIR, "index.json"),
    JSON.stringify(index, null, 2),
  );

  console.log(`\nRegistry written to ${relative(REPO_ROOT, OUT_DIR)}`);
  console.log(`  ${successful.length} items built`);
  for (const item of successful) {
    console.log(
      `    • ${item.id.padEnd(22)} ${item.files} files, deps: ${item.dependencies}, registry: ${item.registryDependencies}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
