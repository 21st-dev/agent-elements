import React, { memo } from "react";
import { MultiFileDiff, type FileContents } from "@pierre/diffs/react";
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
  input,
  output,
}: {
  step: Extract<TimelineStep, { type: "tool-call" }>;
  state: StepState;
  onComplete: () => void;
  showIcon: boolean;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
}) {
  useToolComplete(state === "animating", step.duration, onComplete);
  const isPending = state === "animating";
  const fileName = step.filePath?.split("/").pop() ?? step.toolDetail;
  const isWrite = step.toolName === "Write";
  const [themeType, setThemeType] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setThemeType(isDark ? "dark" : "light");
    };
    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const diffFiles = React.useMemo(() => {
    const fileLabel = fileName || "file";
    const oldFromOutput =
      typeof output?.old_content === "string" ? output.old_content : undefined;
    const newFromOutput =
      typeof output?.content === "string" ? output.content : undefined;
    const oldFromInput =
      !oldFromOutput && typeof input?.old_string === "string"
        ? input.old_string
        : undefined;
    const newFromInput =
      !newFromOutput && typeof input?.new_string === "string"
        ? input.new_string
        : undefined;

    const fallbackOld = step.diffLines
      ?.filter((line) => line.type !== "add")
      .map((line) => line.content)
      .join("\n");
    const fallbackNew = step.diffLines
      ?.filter((line) => line.type !== "remove")
      .map((line) => line.content)
      .join("\n");

    const oldContents = oldFromInput ?? oldFromOutput ?? fallbackOld ?? "";
    const newContents = newFromInput ?? newFromOutput ?? fallbackNew ?? "";

    if (!oldContents && !newContents) return null;

    const oldFile: FileContents = {
      name: fileLabel,
      contents: oldContents,
    };
    const newFile: FileContents = {
      name: fileLabel,
      contents: newContents,
    };

    return { oldFile, newFile };
  }, [fileName, input, output, step.diffLines]);

  return (
    <div className="rounded-an-tool-border-radius border border-an-tool-border-color bg-an-tool-background overflow-hidden">
      <div className="flex items-center justify-between px-2.5 py-0 border-b border-an-tool-border-color h-7">
        <div className="flex items-center gap-1.5 min-w-0">
          {showIcon && (
            <FileExtIcon filename={fileName} className="w-3 h-3 shrink-0" />
          )}
          {isPending ? (
            <TextShimmer as="span" duration={1.2} className="text-xs">
              {isWrite ? "Creating" : "Editing"} {fileName}
            </TextShimmer>
          ) : (
            <span className="text-xs text-an-tool-color-muted truncate">
              {isWrite ? "Created" : "Edited"} {fileName}
            </span>
          )}
        </div>
        {step.diffStats && !isPending && (
          <span className="text-[11px] font-mono text-an-tool-color-muted inline-flex gap-2">
            {step.diffStats.split(" ").map((token) => (
              <span
                key={token}
                className={
                  token.startsWith("+")
                    ? "text-an-diff-added-text"
                    : token.startsWith("-")
                      ? "text-an-diff-removed-text"
                      : undefined
                }
              >
                {token}
              </span>
            ))}
          </span>
        )}
      </div>
      {diffFiles && (
        <div className="an-edit-diff text-[12px]">
          <MultiFileDiff
            oldFile={diffFiles.oldFile}
            newFile={diffFiles.newFile}
            className="an-edit-diff"
            options={{
              theme: { dark: "github-dark", light: "github-light" },
              themeType,
              diffStyle: "unified",
              disableFileHeader: true,
            }}
          />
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
      input={part.input ?? part.args}
      output={part.output ?? part.result}
    />
  );
});
