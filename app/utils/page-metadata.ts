import type { Metadata } from "next";

const BASE_KEYWORDS = [
  "Agent Elements",
  "agent UI",
  "React agent UI",
  "Claude Code UI",
  "Vercel AI SDK",
  "AI SDK UI",
  "shadcn for agents",
  "ai-elements alternative",
  "assistant-ui alternative",
  "prompt-kit alternative",
];

export function buildPageMetadata({
  title,
  description,
  path,
  type = "article",
  keywords,
  publishedTime,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  keywords?: string[];
  publishedTime?: string;
}): Metadata {
  const fullTitle = `${title} · Agent Elements`;
  const mergedKeywords = Array.from(
    new Set([...BASE_KEYWORDS, ...(keywords ?? [])]),
  );
  return {
    title,
    description,
    keywords: mergedKeywords,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type,
      siteName: "Agent Elements",
      locale: "en_US",
      ...(publishedTime && type === "article" ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      creator: "@21st_dev",
      site: "@21st_dev",
    },
  };
}
