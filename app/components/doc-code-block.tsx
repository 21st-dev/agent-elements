import React from "react";
import { cn } from "@/lib/agent-ui/utils/cn";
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
  className,
  variant = "default",
}: {
  code: string;
  language?: string;
  className?: string;
  variant?: "default" | "plain";
}) {
  const trimmed = code.trimEnd();
  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(trimmed || " ", {
    lang: language,
    theme: "github-light",
  });

  return (
    <div
      className={cn(
        variant === "plain"
          ? "bg-transparent"
          : "rounded-an-tool-border-radius border border-border bg-background overflow-hidden",
        className,
      )}
    >
      <div
        className="an-markdown text-[12px]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
