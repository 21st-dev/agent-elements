import React, { memo } from "react";
import { TextShimmer } from "../components/text-shimmer";
import type { TimelineStep, StepState } from "../types/timeline";
import type { ToolSize } from "../types/tool-styles";
import { useToolComplete } from "../hooks/use-tool-complete";
import { FileExtIcon } from "../icons/file-ext-icon";
import { ToolRowBase } from "./tool-row-base";
import {
  mapToolInvocationToStep,
  mapToolStateToStepState,
} from "../utils/tool-adapters";

export function EditToolDiffCard({
  step,
  state,
  onComplete,
  showIcon,
}: {
  step: Extract<TimelineStep, { type: "tool-call" }>;
  state: StepState;
  onComplete: () => void;
  showIcon: boolean;
}) {
  useToolComplete(state === "animating", step.duration, onComplete);
  const isPending = state === "animating";
  const fileName = step.filePath?.split("/").pop() ?? step.toolDetail;
  const isWrite = step.toolName === "Write";
  const actionLabel = isWrite
    ? isPending
      ? "Creating"
      : "Created"
    : isPending
      ? "Editing"
      : "Edited";
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [canExpand, setCanExpand] = React.useState(false);
  const diffContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = diffContainerRef.current;
    if (!el || isExpanded) return;
    setCanExpand(el.scrollHeight > el.clientHeight + 1);
  }, [isExpanded, step.diffLines]);

  return (
    <div className="rounded-an-tool-border-radius border border-border overflow-hidden">
      <div className="flex items-center justify-between pl-2.5 pr-2 h-7 border-border border-b bg-muted/30">
        <div className="flex items-center gap-1.5 min-w-0 overflow-hidden bg-background">
          {showIcon && (
            <FileExtIcon filename={fileName} className="w-3 h-3 shrink-0" />
          )}
          {isPending ? (
            <TextShimmer
              as="span"
              duration={1.2}
              className="inline-flex items-center text-xs leading-none h-4 m-0 truncate"
            >
              {actionLabel} {fileName}
            </TextShimmer>
          ) : (
            <span className="text-xs text-muted-foreground truncate">
              {actionLabel} <span>{fileName}</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {step.diffStats && !isPending && (
            <span className="text-[10px] font-mono">
              {step.diffStats.includes("+") && (
                <span className="text-green-600 dark:text-green-400">
                  {step.diffStats.split(" ")[0]}
                </span>
              )}
              {step.diffStats.includes("-") && (
                <span className="text-red-600 dark:text-red-400 ml-1">
                  {step.diffStats
                    .split(" ")
                    .find((s: string) => s.startsWith("-"))}
                </span>
              )}
            </span>
          )}
          {isPending && (
            <svg
              className="w-3 h-3 text-muted-foreground animate-spin"
              viewBox="0 0 16 16"
              fill="none"
            >
              <circle
                cx="8"
                cy="8"
                r="6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="28"
                strokeDashoffset="7"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      </div>
      {step.diffLines && step.diffLines.length > 0 && (
        <div>
          <div
            ref={diffContainerRef}
            className={`overflow-hidden rounded-an-tool-border-radius bg-background p-3 text-[12px] font-mono ${
              isExpanded
                ? "max-h-none"
                : "max-h-[180px] overflow-y-auto overscroll-contain"
            }`}
          >
            {step.diffLines.map((line, i) => (
              <div
                key={i}
                className={`px-2 ${
                  line.type === "add"
                    ? "bg-an-diff-added-bg border-l-2 border-an-diff-added-border text-an-diff-added-text"
                    : line.type === "remove"
                      ? "bg-an-diff-removed-bg border-l-2 border-an-diff-removed-border text-an-diff-removed-text"
                      : "border-l-2 border-transparent text-muted-foreground"
                }`}
              >
                <span className="mr-2 select-none opacity-50">
                  {line.type === "add"
                    ? "+"
                    : line.type === "remove"
                      ? "-"
                      : " "}
                </span>
                {line.content}
              </div>
            ))}
          </div>
          {(canExpand || isExpanded) && (
            <div className="flex justify-center border-t border-border py-1">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {isExpanded ? "Collapse" : "Expand"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function EditToolMinimal({
  step,
  state,
  onComplete,
  showIcon,
  size = "compact",
}: {
  step: Extract<TimelineStep, { type: "tool-call" }>;
  state: StepState;
  onComplete: () => void;
  showIcon: boolean;
  size?: ToolSize;
}) {
  useToolComplete(state === "animating", step.duration, onComplete);
  const fileName = step.filePath?.split("/").pop() ?? step.toolDetail;

  return (
    <ToolRowBase
      size={size}
      icon={
        showIcon ? (
          <FileExtIcon filename={fileName} className="w-full h-full shrink-0" />
        ) : undefined
      }
      shimmerLabel={step.toolName}
      completeLabel={step.toolName}
      isAnimating={state === "animating"}
      detail={fileName}
    />
  );
}

export const EditTool = memo(function EditTool({
  part,
  chatStatus,
  variant = "diff-card",
  showIcon = false,
}: {
  part: any;
  chatStatus?: string;
  variant?: "diff-card" | "minimal";
  showIcon?: boolean;
}) {
  const toolName = (part.type as string)?.replace("tool-", "") || "Edit";
  const step = mapToolInvocationToStep(part.toolCallId ?? part.id ?? "edit", {
    toolName,
    args: part.input ?? part.args ?? {},
    state:
      part.state === "output-available"
        ? "result"
        : part.state === "input-streaming"
          ? "partial-call"
          : "call",
    result: part.output ?? part.result,
  });
  const stepState = mapToolStateToStepState(
    part.state === "output-available"
      ? "result"
      : part.state === "input-streaming"
        ? "partial-call"
        : "call",
  );
  const noop = () => {};

  if (variant === "minimal") {
    return (
      <EditToolMinimal
        step={step}
        state={stepState}
        onComplete={noop}
        showIcon={showIcon}
      />
    );
  }
  return (
    <EditToolDiffCard
      step={step}
      state={stepState}
      onComplete={noop}
      showIcon={showIcon}
    />
  );
});
