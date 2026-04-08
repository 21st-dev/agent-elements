"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconCopy,
} from "@tabler/icons-react";
import {
  buildComponentPageMarkdown,
  type ComponentPageApiProp,
} from "@/app/utils/component-page-markdown";
import { useRouter } from "next/navigation";

type DocNavButtonProps = {
  title: string;
  description?: string;
  code?: string;
  usage?: string;
  examples?: Array<{ title: string; code: string }>;
  apiProps?: ComponentPageApiProp[] | null;
  installCommand?: string;
  previousHref?: string;
  nextHref?: string;
};

export function DocNavButton({
  title,
  description,
  code,
  usage,
  examples,
  apiProps,
  installCommand,
  previousHref,
  nextHref,
}: DocNavButtonProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const markdown = buildComponentPageMarkdown({
        title,
        description,
        url: window.location.href,
        code,
        usage,
        examples,
        apiProps,
        installCommand,
      });
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
    } catch (error) {
      console.error("Failed to copy page", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="inline-flex items-stretch overflow-hidden rounded-[6px] border border-border bg-background h-7">
      <button
        type="button"
        onClick={handleCopy}
        disabled={busy}
        className="inline-flex items-center gap-2 px-2.5 text-sm font-medium transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-60"
      >
        <span className="relative inline-flex size-4 items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                transition={{ duration: 0.12, ease: "easeOut" }}
                className="inline-flex"
              >
                <IconCheck className="size-4" />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                transition={{ duration: 0.12, ease: "easeOut" }}
                className="inline-flex"
              >
                <IconCopy className="size-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <span>Copy page</span>
      </button>
      <span aria-hidden className="self-stretch w-px bg-border" />
      <button
        type="button"
        aria-label="Previous doc"
        onClick={() => previousHref && router.push(previousHref)}
        disabled={!previousHref}
        className="inline-flex items-center justify-center px-2 transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-40"
      >
        <IconArrowUp className="size-4" />
      </button>
      <span aria-hidden className="self-stretch w-px bg-border" />
      <button
        type="button"
        aria-label="Next doc"
        onClick={() => nextHref && router.push(nextHref)}
        disabled={!nextHref}
        className="inline-flex items-center justify-center px-2 transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-40"
      >
        <IconArrowDown className="size-4" />
      </button>
    </div>
  );
}
