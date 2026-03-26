import type { ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TextShimmer } from "../components/text-shimmer";
type ToolSize = "compact";
const TOOL_ROW_STYLES = {
  compact: {
    container: "gap-1.5",
    text: "text-sm",
    textColor: "text-muted-foreground",
    shimmerClass: "inline-flex items-center text-sm leading-none h-4 m-0",
  },
} as const;
import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "../utils/cn";

interface ToolRowBaseProps {
  icon?: ReactNode;
  size?: ToolSize;
  shimmerLabel?: string;
  completeLabel: string;
  isAnimating: boolean;
  detail?: string;
  trailingContent?: ReactNode;
  expandable?: boolean;
  expanded?: boolean;
  onToggleExpand?: () => void;
  showChevronOnHoverOnly?: boolean;
  children?: ReactNode;
}

export function ToolRowBase({
  icon,
  size = "compact",
  shimmerLabel,
  completeLabel,
  isAnimating,
  detail,
  trailingContent,
  expandable = false,
  expanded = false,
  onToggleExpand,
  showChevronOnHoverOnly = false,
  children,
}: ToolRowBaseProps) {
  const s = TOOL_ROW_STYLES[size];
  const isComplete = !isAnimating;
  const canToggle = expandable && (isComplete || expanded);

  const expandMotionProps = {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: "auto" },
    exit: { opacity: 0, height: 0 },
    transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const },
  };

  return (
    <div className="flex flex-col gap-0">
      <div
        className={cn(
          "group flex items-center rounded-an-tool-border-radius max-w-full select-none",
          s.container,
          canToggle ? "cursor-pointer" : "cursor-default",
        )}
        onClick={canToggle ? onToggleExpand : undefined}
      >
        <div
          className={cn(
            "flex items-center gap-1.5 min-w-0",
            s.text,
            s.textColor,
          )}
        >
          {icon && (
            <span className="flex items-center justify-center size-3.5 shrink-0">
              {icon}
            </span>
          )}
          <span className="font-[450] whitespace-nowrap shrink-0">
            {isAnimating && shimmerLabel ? (
              <TextShimmer as="span" duration={1.2} className={s.shimmerClass}>
                {shimmerLabel}
              </TextShimmer>
            ) : (
              completeLabel
            )}
          </span>
          {detail && (
            <span className="font-normal truncate min-w-0 flex-1 text-an-foreground-muted/60">
              {detail}
            </span>
          )}
          {trailingContent}
        </div>
        {expandable && (isComplete || expanded) && (
          <div
            className={cn(
              showChevronOnHoverOnly &&
                !expanded &&
                "opacity-0 group-hover:opacity-100 transition-opacity",
            )}
          >
            <IconChevronRight
              className={cn(
                "shrink-0 text-muted-foreground transition-transform duration-150",
                "size-3.5",
                expanded ? "rotate-90" : "rotate-0",
              )}
            />
          </div>
        )}
      </div>

      {expandable && (
        <AnimatePresence>
          {expanded && children && (
            <motion.div {...expandMotionProps} className="overflow-hidden">
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
