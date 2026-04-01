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
        "p-3",
        variant === "plain"
          ? "bg-transparent"
          : "rounded-[8px] outline outline-foreground/8 shadow-2xs bg-background overflow-hidden",
        className,
      )}
    >
      <div
        className="an-markdown text-[13px]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
