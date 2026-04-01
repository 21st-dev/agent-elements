import React, { memo } from "react";
import {
  IconPlayerSkipForward as SkipForward,
  IconFileCode as FileCode2,
} from "@tabler/icons-react";
import { IconSpinner, CheckIcon } from "../../icons";
import { getToolStatus } from "../../utils/format-tool";
import { cn } from "../../utils/cn";

export type PlanStep = {
  id: string;
  title: string;
  description?: string;
  files?: readonly string[] | string[];
  estimatedComplexity?: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "completed" | "skipped";
};

export type Plan = {
  id: string;
  title: string;
  summary?: string;
  steps: readonly PlanStep[] | PlanStep[];
  status:
    | "draft"
    | "awaiting_approval"
    | "approved"
    | "in_progress"
    | "completed";
};

export type PlanToolProps = {
  part: {
    type: string;
    toolCallId: string;
    state?: string;
    input?: {
      action?: "create" | "update" | "approve" | "complete";
      plan?: Plan;
    };
    output?: {
      success?: boolean;
      message?: string;
    };
  };
  chatStatus?: string;
};

const StepStatusIcon = ({
  status,
  isPending,
}: {
  status: PlanStep["status"];
  isPending?: boolean;
}) => {
  if (isPending && status === "in_progress") {
    return (
      <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border border-an-foreground-muted/60">
        <IconSpinner className="w-2.5 h-2.5 text-an-foreground-muted/70" />
      </div>
    );
  }

  switch (status) {
    case "completed":
      return (
        <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border border-an-foreground-muted/40">
          <CheckIcon className="w-2 h-2 text-an-foreground-muted/70" />
        </div>
      );
    case "in_progress":
      return (
        <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border border-an-foreground-muted/60">
          <IconSpinner className="w-2.5 h-2.5 text-an-foreground-muted/70" />
        </div>
      );
    case "skipped":
      return (
        <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border border-an-foreground-muted/40">
          <SkipForward className="w-2 h-2 text-an-foreground-muted/70" />
        </div>
      );
    default:
      return (
        <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border border-an-foreground-muted/60" />
      );
  }
};

const ComplexityBadge = ({
  complexity,
}: {
  complexity?: "low" | "medium" | "high";
}) => {
  if (!complexity) return null;
  return (
    <span className="text-sm text-an-foreground/60">({complexity})</span>
  );
};

export const PlanTool = memo(function PlanTool({
  part,
  chatStatus,
}: PlanToolProps) {
  const { isPending } = getToolStatus(part, chatStatus);

  const plan = part.input?.plan;
  if (!plan) return null;

  const steps = plan.steps || [];
  const completedCount = steps.filter((s) => s.status === "completed").length;
  const inProgressCount = steps.filter(
    (s) => s.status === "in_progress",
  ).length;
  const totalSteps = steps.length;

  const getProgressText = () => {
    if (totalSteps === 0) return null;
    if (completedCount === totalSteps)
      return `${completedCount} of ${totalSteps} Completed`;
    if (inProgressCount > 0)
      return `${completedCount} of ${totalSteps} Completed, ${inProgressCount} in progress`;
    return `${completedCount} of ${totalSteps} Completed`;
  };

  return (
    <div className="space-y-2 text-sm leading-relaxed text-an-foreground/80">
      {plan.summary && <div>{plan.summary}</div>}

      {totalSteps > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-an-foreground/60">
            {getProgressText()}
          </span>
          {isPending && (
            <IconSpinner className="w-3.5 h-3.5 text-an-foreground/60" />
          )}
        </div>
      )}

      <div className="space-y-2">
        {steps.map((step) => (
          <div key={step.id} className="flex items-start gap-2">
            <div className="mt-[2px]">
              <StepStatusIcon status={step.status} isPending={isPending} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "text-sm",
                    (step.status === "completed" ||
                      step.status === "skipped") &&
                      "line-through",
                    step.status === "completed" || step.status === "skipped"
                      ? "text-an-foreground/60"
                      : "text-an-foreground/80",
                  )}
                >
                  {step.title}
                </span>
                <ComplexityBadge complexity={step.estimatedComplexity} />
              </div>
              {step.description && (
                <p className="text-sm mt-0.5 leading-relaxed text-an-foreground/70">
                  {step.description}
                </p>
              )}
              {step.files && step.files.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-1.5 text-sm text-an-foreground/60">
                  {step.files.map((file, fileIdx) => (
                    <span
                      key={fileIdx}
                      className="inline-flex items-center gap-1"
                    >
                      <FileCode2 className="w-2.5 h-2.5" />
                      {file.split("/").pop()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {plan.status === "awaiting_approval" && (
        <div className="text-sm text-an-foreground/60">
          Awaiting your approval to proceed
        </div>
      )}

      {plan.status === "completed" && (
        <div className="text-sm text-an-foreground/60">
          Plan completed successfully
        </div>
      )}
    </div>
  );
});
