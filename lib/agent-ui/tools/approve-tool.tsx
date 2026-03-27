import React, { memo, useState } from "react";
import { TextShimmer } from "../components/text-shimmer";
import { getToolStatus, areToolPropsEqual } from "../utils/format-tool";

interface ApproveToolProps {
  part: any;
  chatStatus?: string;
  title?: string;
  detail?: string;
  command?: string;
  cwd?: string;
  approveLabel?: string;
  rejectLabel?: string;
  onApprove?: () => void;
  onReject?: () => void;
}

export const ApproveTool = memo(function ApproveTool({
  part,
  chatStatus,
  title,
  detail,
  command,
  cwd,
  approveLabel,
  rejectLabel,
  onApprove,
  onReject,
}: ApproveToolProps) {
  const { isPending } = getToolStatus(part, chatStatus);
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(
    null,
  );

  const approveText =
    decision === "approved" ? "Approved" : (approveLabel ?? "");
  const rejectText = decision === "rejected" ? "Rejected" : (rejectLabel ?? "");

  const handleApprove = () => {
    if (decision) return;
    setDecision("approved");
    if (typeof onApprove === "function") onApprove();
  };

  const handleReject = () => {
    if (decision) return;
    setDecision("rejected");
    if (typeof onReject === "function") onReject();
  };

  return (
    <div className="an-tool-approve rounded-an-tool-border-radius border border-border bg-an-tool-background overflow-hidden">
      <div className="flex items-center justify-between pl-2.5 pr-2 h-7">
        <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
          {isPending ? (
            <TextShimmer
              as="span"
              duration={1.2}
              className="inline-flex items-center text-xs leading-none h-4 m-0 truncate"
            >
              {title}
            </TextShimmer>
          ) : (
            <span className="text-xs text-muted-foreground truncate">
              {title}
            </span>
          )}
          {detail && (
            <span className="text-xs text-an-foreground-muted/60 truncate">
              {detail}
            </span>
          )}
        </div>
      </div>
      <div className="border-t border-border px-2.5 py-1.5 font-mono text-[12px] leading-[16px] overflow-hidden bg-background">
        <div className="text-an-tool-color-muted">{cwd}</div>
        <div className="break-all">
          <span className="text-amber-600 dark:text-amber-400">$ </span>
          <span className="text-foreground">{command}</span>
        </div>
      </div>
      <div className="border-t border-border px-1.5 h-7 bg-background">
        <div className="flex items-center justify-end gap-2 h-full">
          <button
            type="button"
            onClick={handleReject}
            disabled={Boolean(decision)}
            className="text-xs px-2.5 h-5 rounded-sm border border-border text-muted-foreground disabled:opacity-60"
          >
            {rejectText}
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={Boolean(decision)}
            className="text-xs px-2.5 h-5 rounded-sm bg-an-primary-color text-an-send-button-color disabled:opacity-60"
          >
            {approveText}
          </button>
        </div>
      </div>
    </div>
  );
}, areToolPropsEqual);
