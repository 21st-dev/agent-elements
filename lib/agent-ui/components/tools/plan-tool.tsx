import React, { memo, useState } from "react";
import {
  IconChevronsDown,
  IconChevronsUp,
  IconFileDescription,
} from "@tabler/icons-react";
import { TextShimmer } from "../text-shimmer";
import { Markdown } from "../markdown";
import { IconSpinner } from "../../icons";
import { areToolPropsEqual, getToolStatus } from "../../utils/format-tool";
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
      onApprove?: () => void;
      approveLabel?: string;
    };
    output?: {
      success?: boolean;
      message?: string;
    };
  };
  chatStatus?: string;
};

function getPlanFileName(plan: Plan) {
  const rawId = plan.id?.trim();
  if (!rawId) return "plan-working.md";
  if (rawId.endsWith(".md")) return rawId;
  return `plan-${rawId}.md`;
}

export const PlanTool = memo(function PlanTool({
  part,
  chatStatus,
}: PlanToolProps) {
  const { isPending } = getToolStatus(part, chatStatus);
  const plan = part.input?.plan;
  const [isExpanded, setIsExpanded] = useState(false);
  const [isApproved, setIsApproved] = useState(false);

  if (!plan) return null;

  const fileName = getPlanFileName(plan);
  const summary = plan.summary?.trim() ?? "";
  const hasSummary = summary.length > 0;

  const approveLabel = part.input?.approveLabel ?? "Approve";
  const isAlreadyApproved =
    isApproved || plan.status === "approved" || plan.status === "completed";
  const approveText = isAlreadyApproved ? "Approved" : approveLabel;

  const handleApprove = () => {
    if (isAlreadyApproved) return;
    setIsApproved(true);
    if (typeof part.input?.onApprove === "function") {
      part.input.onApprove();
    }
  };

  return (
    <div className="an-tool-plan rounded-an-tool-border-radius border border-border bg-an-tool-background overflow-hidden">
      <div className="h-7 pl-3 pr-2.5 flex items-center justify-between">
        <div className="min-w-0 flex items-center gap-1">
          <IconFileDescription className="w-3.5 h-3.5 text-an-tool-color-muted shrink-0" />
          <span className="text-xs text-an-tool-color-muted truncate">
            {fileName}
          </span>
          {isPending && (
            <IconSpinner className="w-3.5 h-3.5 text-an-tool-color-muted" />
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-label={isExpanded ? "Collapse plan" : "Expand plan"}
          className="size-5 inline-flex items-center justify-center text-an-tool-color-muted"
        >
          {isExpanded ? (
            <IconChevronsUp className="w-3.5 h-3.5" />
          ) : (
            <IconChevronsDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      <div className="border-t border-border bg-background px-3 pt-2">
        <div className="space-y-1.5">
          {isPending ? (
            <TextShimmer
              as="span"
              duration={1.2}
              className="inline-flex text-sm"
            >
              {plan.title}
            </TextShimmer>
          ) : (
            <div className="text-sm text-an-tool-color">{plan.title}</div>
          )}

          {hasSummary ? (
            <div className="relative">
              <div
                className={cn(
                  "text-sm text-an-tool-color-muted",
                  !isExpanded && "max-h-[94px] overflow-hidden",
                )}
              >
                <Markdown content={summary} className="text-sm" />
              </div>

              {!isExpanded && (
                <div className="absolute inset-x-0 bottom-0 h-16 pb-2 -mr-1">
                  <div className="absolute inset-x-0 bottom-0 h-full w-full bg-linear-to-b from-transparent from-0% to-background to-50%" />
                  <div className="h-full flex items-end justify-between relative">
                    <button
                      type="button"
                      onClick={() => setIsExpanded(true)}
                      className="-mx-2 h-5 px-1.5 rounded-[4px] text-xs text-muted-foreground hover:text-an-tool-color"
                    >
                      Read detailed plan
                    </button>
                    <button
                      type="button"
                      onClick={handleApprove}
                      disabled={isAlreadyApproved}
                      className="h-5 px-1.5 rounded-[4px] text-xs bg-an-primary-color text-an-send-button-color disabled:opacity-60"
                    >
                      {approveText}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-an-tool-color-muted">
              No plan summary provided.
            </div>
          )}
        </div>

        {(isExpanded || !hasSummary) && (
          <div className="mt-2 flex items-center justify-between pb-2.5">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="-mx-2 h-5 px-1.5 rounded-[4px] text-xs text-muted-foreground hover:text-an-tool-color"
            >
              {isExpanded ? "Hide detailed plan" : "Read detailed plan"}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              disabled={isAlreadyApproved}
              className="h-5 px-1.5 rounded-[4px] text-xs bg-an-primary-color text-an-send-button-color disabled:opacity-60"
            >
              {approveText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}, areToolPropsEqual);
