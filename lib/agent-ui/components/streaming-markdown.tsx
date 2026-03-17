import { Streamdown, type Components } from "streamdown";
import { cn } from "../utils/cn";

function fixNumberedListBreaks(text: string): string {
  return text.replace(/^(\d+)\.\s*\n+\s*\n*/gm, "$1. ");
}

interface StreamingMarkdownProps {
  content: string;
  className?: string;
  textContrast?: "normal" | "high";
}

export function StreamingMarkdown({
  content,
  className,
}: StreamingMarkdownProps) {
  const components: Components = {
    h1: ({ children, ...props }) => (
      <h1 className="an-md-h1 text-base font-semibold mt-3 mb-1.5" {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }) => (
      <h2 className="an-md-h2 text-base font-semibold mt-3 mb-1.5" {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }) => (
      <h3 className="an-md-h3 text-sm font-semibold mt-2 mb-1" {...props}>
        {children}
      </h3>
    ),
    h4: ({ children, ...props }) => (
      <h4 className="an-md-h4 text-sm font-medium mt-2 mb-1" {...props}>
        {children}
      </h4>
    ),
    p: ({ children, ...props }) => (
      <p
        className="an-md-p text-sm leading-relaxed"
        style={{
          color: "color-mix(in srgb, var(--an-foreground) 80%, transparent)",
        }}
        {...props}
      >
        {children}
      </p>
    ),
    ul: ({ children, ...props }) => (
      <ul
        className="an-md-ul list-disc list-outside space-y-0.5 text-sm mb-2 pl-4"
        style={{
          color: "color-mix(in srgb, var(--an-foreground) 80%, transparent)",
        }}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ children, ...props }) => (
      <ol
        className="an-md-ol list-decimal list-outside space-y-0.5 text-sm mb-2 pl-5"
        style={{
          color: "color-mix(in srgb, var(--an-foreground) 80%, transparent)",
        }}
        {...props}
      >
        {children}
      </ol>
    ),
    li: ({ children, ...props }) => (
      <li
        className="an-md-li text-sm pl-0.5"
        style={{
          color: "color-mix(in srgb, var(--an-foreground) 80%, transparent)",
        }}
        {...props}
      >
        {children}
      </li>
    ),
    strong: ({ children, ...props }) => (
      <strong
        className="font-medium"
        style={{ color: "var(--an-foreground)" }}
        {...props}
      >
        {children}
      </strong>
    ),
    a: ({ href, children, ...props }) => {
      if (!href) return <span>{children}</span>;
      const isExternal = href.startsWith("http") || href.startsWith("mailto:");
      return (
        <a
          {...props}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="an-md-link hover:underline underline-offset-2"
          style={{ color: "var(--an-primary-color, #3b82f6)" }}
        >
          {children}
        </a>
      );
    },
    blockquote: ({ children, ...props }) => (
      <blockquote
        className="an-md-blockquote pl-3 italic mb-2 text-sm"
        style={{
          borderLeft: "2px solid var(--an-border-color)",
          color: "color-mix(in srgb, var(--an-foreground) 70%, transparent)",
        }}
        {...props}
      >
        {children}
      </blockquote>
    ),
    hr: ({ ...props }) => (
      <hr
        className="an-md-hr my-4"
        style={{ borderColor: "var(--an-border-color)" }}
        {...props}
      />
    ),
    table: ({ children, ...props }) => (
      <div
        className="overflow-x-auto my-3 rounded-lg"
        style={{ border: "1px solid var(--an-border-color)" }}
      >
        <table className="an-md-table w-full text-xs" {...props}>
          {children}
        </table>
      </div>
    ),
    th: ({ children, ...props }) => (
      <th
        className="text-left font-medium px-3 py-2"
        style={{ background: "var(--an-background-secondary)" }}
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }) => (
      <td
        className="px-3 py-2"
        style={{
          borderTop: "1px solid var(--an-border-color)",
          color: "color-mix(in srgb, var(--an-foreground) 80%, transparent)",
        }}
        {...props}
      >
        {children}
      </td>
    ),
  };

  return (
    <div
      className={cn(
        "an-markdown",
        "overflow-hidden wrap-break-word",
        "[&_li>p]:inline [&_li>p]:mb-0",
        className,
      )}
    >
      <Streamdown components={components}>
        {fixNumberedListBreaks(content)}
      </Streamdown>
    </div>
  );
}
