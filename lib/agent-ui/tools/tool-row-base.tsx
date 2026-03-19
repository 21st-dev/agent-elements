import type { ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TextShimmer } from "../components/text-shimmer";
import type { ToolSize } from "../types/tool-styles";
import { TOOL_ROW_STYLES } from "../types/tool-styles";
import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "../utils/cn";

interface ToolRowBaseProps {
  size?: ToolSize;
  icon?: ReactNode;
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
  size = "normal",
  icon,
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
          "group flex items-center rounded-an-tool-border-radius w-fit select-none",
          s.container,
          canToggle ? "cursor-pointer" : "cursor-default",
        )}
        onClick={canToggle ? onToggleExpand : undefined}
      >
        {icon && (
          <div
            className={cn(
              "flex items-center justify-center shrink-0",
              s.iconContainer,
            )}
          >
            {icon}
          </div>
        )}
        <div
          className={cn(
            "flex items-center gap-1.5 min-w-0",
            s.text,
            s.textColor,
          )}
        >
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
            <span className="font-normal truncate min-w-0 text-an-foreground-muted/60">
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
            <motion.div
              {...expandMotionProps}
              className={cn("overflow-hidden", icon && s.expandedPl)}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
