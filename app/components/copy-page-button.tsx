"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  buildComponentPageMarkdown,
  type ComponentPageApiProp,
} from "@/app/utils/component-page-markdown";

type CopyPageButtonProps = {
  title: string;
  description?: string;
  code?: string;
  usage?: string;
  examples?: Array<{ title: string; code: string }>;
  apiProps?: ComponentPageApiProp[] | null;
  installCommand?: string;
};

export function CopyPageButton({
  title,
  description,
  code,
  usage,
  examples,
  apiProps,
  installCommand,
}: CopyPageButtonProps) {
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
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleCopy}
      disabled={busy}
    >
      <span className="relative inline-flex items-center gap-2">
        <span className="relative inline-flex size-4 items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {copied ? (
              <motion.span
                key="check"
                initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                transition={{ duration: 0.1, ease: "easeOut" }}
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
                transition={{ duration: 0.1, ease: "easeOut" }}
                className="inline-flex"
              >
                <IconCopy className="size-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <span>Copy page</span>
      </span>
    </Button>
  );
}
