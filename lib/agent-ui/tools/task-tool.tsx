import React, { memo, useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconChevronRight as ChevronRight } from "@tabler/icons-react";
import { toolRegistry } from "./tool-registry";
import { GenericTool } from "./generic-tool";
import { TextShimmer } from "../components/text-shimmer";
import { getToolStatus } from "../utils/format-tool";
import { cn } from "../utils/cn";

interface TaskToolProps {
  part: any;
  nestedTools?: any[];
  chatStatus?: string;
}

const MAX_VISIBLE_TOOLS = 5;

function formatElapsedTime(ms: number): string {
  if (ms < 1000) return "";
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (remainingSeconds === 0) return `${minutes}m`;
  return `${minutes}m ${remainingSeconds}s`;
}

export const TaskTool = memo(function TaskTool({
  part,
  nestedTools = [],
  chatStatus,
}: TaskToolProps) {
  const toolSize = "compact" as const;
  const rowGap = "gap-1.5";
  const rowText = "text-sm";
  const rowTextColor = "text-muted-foreground";
  const shimmerClass = "inline-flex items-center text-sm leading-none h-4 m-0";
  const { isPending, isInterrupted } = getToolStatus(part, chatStatus);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const wasStreamingRef = useRef(isPending);
  const description = part.input?.description || "";
  const [elapsedMs, setElapsedMs] = useState(0);
  const startedAt =
    (part.callProviderMetadata?.custom?.startedAt as number | undefined) ??
    (part.startedAt as number | undefined);
  const hasNestedTools = nestedTools.length > 0;
  const outputDuration =
    part.output?.totalDurationMs ||
    part.output?.duration ||
    part.output?.duration_ms;

  useEffect(() => {
    if (wasStreamingRef.current && !isPending) {
      setIsExpanded(false);
    }
    wasStreamingRef.current = isPending;
  }, [isPending]);

  useEffect(() => {
    if (isPending && isExpanded && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [nestedTools.length, isPending, isExpanded]);

  useEffect(() => {
    if (isPending && startedAt) {
      setElapsedMs(Date.now() - startedAt);
      const interval = setInterval(() => {
        setElapsedMs(Date.now() - startedAt);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPending, startedAt]);

  const getSubtitle = () => {
    if (isPending && hasNestedTools) {
      const lastTool = nestedTools[nestedTools.length - 1];
      const meta = lastTool ? toolRegistry[lastTool.type] : null;
      if (meta) {
        const title = meta.title(lastTool);
        const subtitle = meta.subtitle?.(lastTool);
        return subtitle ? `${title} ${subtitle}` : title;
      }
    }

    if (description) {
      return description.length > 60
        ? description.slice(0, 57) + "..."
        : description;
    }
    return "";
  };

  const subtitle = getSubtitle();
  const elapsedTimeDisplay = formatElapsedTime(
    !isPending && outputDuration ? outputDuration : elapsedMs,
  );

  if (isInterrupted && !part.output) {
    return (
      <div
        className={cn(
          "an-tool-task group flex items-center rounded-an-tool-border-radius w-fit select-none",
          rowGap,
        )}
      >
        <div
          className={cn(
            "flex items-center gap-1.5 min-w-0",
            rowText,
            rowTextColor,
          )}
        >
          <span className="font-medium whitespace-nowrap shrink-0">
            Subagent interrupted
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="an-tool-task">
      <div
        onClick={hasNestedTools ? () => setIsExpanded(!isExpanded) : undefined}
        className={cn(
          "group flex max-w-full items-center rounded-an-tool-border-radius select-none",
          rowGap,
          hasNestedTools && "cursor-pointer",
        )}
      >
        <div className="flex-1 min-w-0 flex items-center gap-1.5">
          <div
            className={cn(
              "flex max-w-full items-center gap-1.5 min-w-0",
              rowText,
              rowTextColor,
            )}
          >
            {isPending ? (
              <TextShimmer
                as="span"
                duration={1.2}
                className={cn(
                  shimmerClass,
                  "font-medium whitespace-nowrap shrink-0",
                )}
              >
                Running Subagent
              </TextShimmer>
            ) : (
              <span className="font-medium whitespace-nowrap shrink-0">
                Completed Subagent
              </span>
            )}
            {subtitle && (
              <span className="min-w-0 flex-1 truncate font-normal text-an-foreground-muted/60">
                {subtitle}
              </span>
            )}
            {elapsedTimeDisplay && (
              <span className="font-normal tabular-nums shrink-0 text-an-foreground-muted/60">
                {elapsedTimeDisplay}
              </span>
            )}
            {hasNestedTools && (
              <ChevronRight
                className={cn(
                  toolSize === "compact" ? "w-3.5 h-3.5" : "w-4 h-4",
                  "text-muted-foreground transition-transform duration-200 ease-out shrink-0",
                  isExpanded && "rotate-90",
                  !isExpanded && "opacity-0 group-hover:opacity-100",
                )}
              />
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {hasNestedTools && isExpanded && (
          <motion.div
            className="relative"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            {isPending && nestedTools.length > MAX_VISIBLE_TOOLS && (
              <div className="absolute inset-x-0 top-0 h-8 z-10 pointer-events-none bg-linear-to-b from-an-background to-transparent" />
            )}
            <div
              ref={scrollRef}
              className={cn(
                "space-y-0",
                isPending &&
                  nestedTools.length > MAX_VISIBLE_TOOLS &&
                  "overflow-y-auto max-h-[120px]",
              )}
            >
              {nestedTools.map((nestedPart, idx) => {
                const nestedMeta = toolRegistry[nestedPart.type];
                if (!nestedMeta) {
                  return (
                    <div
                      key={idx}
                      className={cn(
                        "group flex items-center rounded-an-tool-border-radius w-fit select-none",
                        rowGap,
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center gap-1.5 min-w-0",
                          rowText,
                          rowTextColor,
                        )}
                      >
                        <span className="font-medium whitespace-nowrap shrink-0">
                          {nestedPart.type?.replace("tool-", "")}
                        </span>
                      </div>
                    </div>
                  );
                }
                const { isPending: nestedIsPending, isError: nestedIsError } =
                  getToolStatus(nestedPart, chatStatus);
                return (
                  <GenericTool
                    key={idx}
                    icon={nestedMeta.icon}
                    title={nestedMeta.title(nestedPart)}
                    subtitle={nestedMeta.subtitle?.(nestedPart)}
                    isPending={nestedIsPending}
                    isError={nestedIsError}
                    size={toolSize}
                  />
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
