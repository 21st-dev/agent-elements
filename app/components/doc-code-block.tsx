import React from "react";
import { createHighlighter } from "shiki";

let highlighterPromise: ReturnType<typeof createHighlighter> | null = null;

async function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-light", "github-dark"],
      langs: ["tsx", "ts", "js", "jsx", "json", "bash", "text"],
    });
  }
  return highlighterPromise;
}

export async function DocCodeBlock({
  code,
  language = "tsx",
}: {
  code: string;
  language?: string;
}) {
  const trimmed = code.trimEnd();
  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(trimmed || " ", {
    lang: language,
    theme: "github-light",
  });

  return (
    <div className="rounded-an-tool-border-radius border border-border bg-background overflow-hidden">
      <div
        className="an-markdown text-[12px]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
