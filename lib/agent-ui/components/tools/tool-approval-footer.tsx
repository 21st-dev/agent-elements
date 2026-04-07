import { memo, useMemo, useState } from "react";

export type ToolApproval = {
  approveLabel?: string;
  rejectLabel?: string;
  onApprove?: () => void;
  onReject?: () => void;
};

export type ToolApprovalFooterProps = ToolApproval & {
  isPending?: boolean;
};

export const ToolApprovalFooter = memo(function ToolApprovalFooter({
  isPending,
  approveLabel,
  rejectLabel,
  onApprove,
  onReject,
}: ToolApprovalFooterProps) {
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(
    null,
  );

  const approveText =
    decision === "approved" ? "Approved" : (approveLabel ?? "Next");
  const rejectText =
    decision === "rejected" ? "Skipped" : (rejectLabel ?? "Skip");

  const handleApprove = () => {
    if (decision) return;
    setDecision("approved");
    onApprove?.();
  };

  const handleReject = () => {
    if (decision) return;
    setDecision("rejected");
    onReject?.();
  };

  const statusConfig = useMemo(() => {
    if (decision === "approved") return { label: "Waiting", dots: true };
    if (decision === "rejected") return { label: "Canceled", dots: false };
    if (isPending) return { label: "Starting", dots: true };
    return { label: "Ready", dots: false };
  }, [decision, isPending]);

  return (
    <div className="pl-3 pb-2 pr-2 flex items-center justify-between bg-background">
      <span className="text-xs text-an-tool-color-muted">
        {statusConfig.label}
        {statusConfig.dots && (
          <span className="inline-flex" aria-hidden="true">
            <span className="text-an-tool-color-muted animate-[loading-dots_1.4s_infinite_0.2s]">
              .
            </span>
            <span className="text-an-tool-color-muted animate-[loading-dots_1.4s_infinite_0.4s]">
              .
            </span>
            <span className="text-an-tool-color-muted animate-[loading-dots_1.4s_infinite_0.6s]">
              .
            </span>
          </span>
        )}
      </span>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={handleReject}
          disabled={Boolean(decision)}
          className="h-5 px-1.5 rounded-[4px] text-xs text-muted-foreground hover:text-an-tool-color disabled:opacity-60"
        >
          {rejectText}
        </button>
        <button
          type="button"
          onClick={handleApprove}
          disabled={Boolean(decision)}
          className="h-5 px-1.5 rounded-[4px] text-xs bg-an-primary-color text-an-send-button-color disabled:opacity-60"
        >
          {approveText}
        </button>
      </div>
    </div>
  );
});
