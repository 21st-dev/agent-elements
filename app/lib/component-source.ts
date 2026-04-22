import "server-only";

import { readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";

const REPO_ROOT = process.cwd();
const AGENT_UI_ROOT = resolve(REPO_ROOT, "lib/agent-ui");

/**
 * Map from component docs id (kebab-case, matches SIDEBAR id) to the primary
 * source file (relative to repo root).
 */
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

export type ComponentSourceFile = {
  /** Absolute repo-relative path, e.g. "lib/agent-ui/components/agent-chat.tsx" */
  path: string;
  /** Path relative to `lib/agent-ui/`, e.g. "components/agent-chat.tsx" */
  relativePath: string;
  content: string;
  language: string;
};

export function getPrimarySourcePath(componentId: string): string | null {
  return COMPONENT_PRIMARY_FILE[componentId] ?? null;
}

/** Inverse lookup: file path → registry id (if that file IS the primary of some component) */
const PATH_TO_ID: Record<string, string> = Object.fromEntries(
  Object.entries(COMPONENT_PRIMARY_FILE).map(([id, path]) => [path, id]),
);

export type RegistryDependency = {
  id: string;
  name: string;
  href: string;
  relativePath: string;
};

function prettifyName(id: string): string {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/** Guess tree-shiki language from extension. */
function guessLanguage(path: string): string {
  if (path.endsWith(".tsx") || path.endsWith(".jsx")) return "tsx";
  if (path.endsWith(".ts")) return "ts";
  if (path.endsWith(".js")) return "js";
  if (path.endsWith(".css")) return "css";
  if (path.endsWith(".json")) return "json";
  return "text";
}

// Matches runtime `import ... from "..."` / `export ... from "..."` / `import("...")`.
// Excludes type-only statements: `import type ...`, `export type ...` (stripped at build).
const IMPORT_REGEX =
  /(?:import(?!\s+type\b)|export(?!\s+type\b))[^'"`]*?from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;

/**
 * Resolve a relative/absolute TS path to an on-disk file within AGENT_UI_ROOT.
 * Returns null if the path leaves agent-ui or can't be resolved.
 */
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
    return null; // npm package or unrelated alias
  }

  // Only include files that live under lib/agent-ui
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
  for (const candidate of candidates) {
    try {
      await readFile(candidate, "utf-8");
      return candidate;
    } catch {
      // keep trying
    }
  }
  return null;
}

function extractImportSpecs(source: string): string[] {
  const specs: string[] = [];
  for (const match of source.matchAll(IMPORT_REGEX)) {
    const spec = match[1] ?? match[2];
    if (spec) specs.push(spec);
  }
  return specs;
}

/**
 * Read only the primary source file of a component (no transitive walk).
 * Returns null if the id isn't in the registry.
 */
export async function getPrimaryFile(
  componentId: string,
): Promise<ComponentSourceFile | null> {
  const entry = COMPONENT_PRIMARY_FILE[componentId];
  if (!entry) return null;

  const abs = resolve(REPO_ROOT, entry);
  try {
    const content = await readFile(abs, "utf-8");
    return {
      path: entry,
      relativePath: relative(AGENT_UI_ROOT, abs),
      content,
      language: guessLanguage(abs),
    };
  } catch {
    return null;
  }
}

/**
 * Walk local (lib/agent-ui/**) imports transitively and return every other
 * registry component whose primary file appears in the dep graph.
 * Non-component files (types.ts, utils, hooks) are excluded — they're bundled
 * with the component when installed via the registry.
 */
export async function getRegistryDependencies(
  componentId: string,
): Promise<RegistryDependency[]> {
  const entry = COMPONENT_PRIMARY_FILE[componentId];
  if (!entry) return [];

  const visited = new Set<string>();
  const queue: string[] = [resolve(REPO_ROOT, entry)];
  const depIds = new Set<string>();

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

    const repoRel = relative(REPO_ROOT, abs);
    const id = PATH_TO_ID[repoRel];
    if (id && id !== componentId) depIds.add(id);

    for (const spec of extractImportSpecs(content)) {
      const resolved = await resolveImport(abs, spec);
      if (resolved && !visited.has(resolved)) queue.push(resolved);
    }
  }

  return [...depIds]
    .sort()
    .map((id) => ({
      id,
      name: prettifyName(id),
      href: `/docs/${id}`,
      relativePath: relative(AGENT_UI_ROOT, resolve(REPO_ROOT, COMPONENT_PRIMARY_FILE[id])),
    }));
}

