import React, { memo } from "react";
import type { TimelineStep, StepState } from "../types/timeline";
import { useToolComplete } from "../hooks/use-tool-complete";
import { ToolRowBase } from "./tool-row-base";

export function GenericToolRow({
  step,
  state,
  onComplete,
}: {
  step: Extract<TimelineStep, { type: "tool-call" }>;
  state: StepState;
  onComplete: () => void;
}) {
  useToolComplete(state === "animating", step.duration, onComplete);
  const isPending = state === "animating";

  return (
    <ToolRowBase
      shimmerLabel={step.toolName}
      completeLabel={step.toolName}
      isAnimating={isPending}
      detail={step.toolDetail}
    />
  );
}

export const GenericTool = memo(function GenericTool({
  icon,
  title,
  subtitle,
  tooltipContent,
  isPending,
  isError,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  tooltipContent?: string;
  isPending: boolean;
  isError: boolean;
}) {
  const Icon = icon;

  return (
    <ToolRowBase
      icon={Icon ? <Icon className="w-full h-full shrink-0 text-muted-foreground" /> : undefined}
      shimmerLabel={title}
      completeLabel={title}
      isAnimating={isPending}
      detail={subtitle}
    />
  );
});
