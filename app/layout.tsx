import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/app/components/theme-provider";
import { SearchProvider } from "@/app/components/search-context";
import { SearchModal } from "@/app/components/search-modal";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://agent-elements.21st.dev";
const SITE_NAME = "Agent Elements";
const SITE_TITLE = "Agent Elements - Build agent UIs faster";
const SITE_DESCRIPTION =
  "Open-source React components for Claude Code-style agent UIs. Chat, tool calls, plans, approvals, clarifying questions, and live terminal output - drop-in for the AI SDK, MCP, and any LLM app.";

const KEYWORDS = [
  // Core product
  "agent UI",
  "agent UI library",
  "agent UI components",
  "agent chat UI",
  "agent chat components",
  "AI agent UI",
  "AI agent components",
  "Agent Elements",
  // React / framework
  "React agent UI",
  "React AI components",
  "React chat components",
  "Next.js agent UI",
  "Tailwind AI components",
  "TypeScript AI SDK",
  // AI SDK / ecosystem
  "Vercel AI SDK",
  "Vercel AI SDK UI",
  "AI SDK components",
  "AI SDK UIMessage",
  "ai-elements alternative",
  "assistant-ui alternative",
  "prompt-kit alternative",
  "shadcn for agents",
  "shadcn AI",
  // Claude / Anthropic
  "Claude Code UI",
  "Claude Code components",
  "Claude Code clone",
  "Claude agent UI",
  "Anthropic agent UI",
  "Claude tool call UI",
  // Agents domain
  "agent loop UI",
  "agent tool call UI",
  "tool approval UI",
  "clarifying question UI",
  "agent plan UI",
  "agent thinking UI",
  "MCP tool UI",
  "MCP UI components",
  "computer use agent UI",
  "terminal agent UI",
  "sandbox agent UI",
  "subagent UI",
  // Tools shown
  "Bash tool UI",
  "Edit tool UI",
  "diff viewer React",
  "file diff UI",
  "streaming markdown React",
  "LLM streaming UI",
  // Comparisons / adjacent
  "Cursor-style UI",
  "Devin-style UI",
  "Lovable-style UI",
  "Codex UI",
  "chatbot UI components",
  "open source chat UI",
  // Brand
  "21st.dev",
  "21st agents",
];

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: "21st.dev", url: "https://21st.dev" }],
  creator: "21st.dev",
  publisher: "21st.dev",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "x-default": "/",
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: "@21st_dev",
    site: "@21st_dev",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
  classification: "Developer Tools, React UI Library, AI Components",
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title": SITE_NAME,
    "mobile-web-app-capable": "yes",
  },
};

const SOFTWARE_APPLICATION_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SITE_NAME,
  alternateName: ["agent-elements", "Agent Elements by 21st"],
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "React UI Component Library",
  operatingSystem: "Any (Node.js, Browser)",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  softwareVersion: "0.1.0",
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  license: "MIT",
  programmingLanguage: ["TypeScript", "JavaScript", "React", "TSX"],
  runtimePlatform: ["Node.js", "Next.js", "React 19"],
  keywords: KEYWORDS.join(", "),
  image: `${SITE_URL}/opengraph-image`,
  author: {
    "@type": "Organization",
    name: "21st.dev",
    url: "https://21st.dev",
    sameAs: [
      "https://github.com/21st-dev",
      "https://x.com/21st_dev",
      "https://21st.dev",
    ],
  },
  publisher: {
    "@type": "Organization",
    name: "21st.dev",
    url: "https://21st.dev",
  },
  potentialAction: {
    "@type": "ViewAction",
    target: `${SITE_URL}/docs`,
    name: "Read documentation",
  },
};

const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en-US",
  publisher: {
    "@type": "Organization",
    name: "21st.dev",
    url: "https://21st.dev",
  },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/docs?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "21st.dev",
  url: "https://21st.dev",
  logo: `${SITE_URL}/icon.png`,
  sameAs: [
    "https://github.com/21st-dev",
    "https://x.com/21st_dev",
    "https://21st.dev",
    "https://discord.gg/Aq2B7bCp",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(SOFTWARE_APPLICATION_LD),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_LD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_LD) }}
        />
      </head>
      <body className="antialiased bg-doc-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SearchProvider>
            {children}
            <SearchModal />
          </SearchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
