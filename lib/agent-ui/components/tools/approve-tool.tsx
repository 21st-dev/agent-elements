import { memo, useMemo, useState } from "react";
import { IconTerminal2 } from "@tabler/icons-react";
import { IconSpinner } from "../../icons";
import { areToolPropsEqual, getToolStatus } from "../../utils/format-tool";

export type ApproveToolPart = {
  type: string;
  toolCallId?: string;
  state?: string;
  input?: Record<string, unknown>;
  output?: { success?: boolean; message?: string };
};

export type ApproveToolProps = {
  part: ApproveToolPart;
  chatStatus?: string;
  title?: string;
  command?: string;
  cwd?: string;
  approveLabel?: string;
  rejectLabel?: string;
  onApprove?: () => void;
  onReject?: () => void;
};

export const ApproveTool = memo(function ApproveTool({
  part,
  chatStatus,
  title,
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
    decision === "approved" ? "Approved" : (approveLabel ?? "Next");
  const rejectText =
    decision === "rejected" ? "Skipped" : (rejectLabel ?? "Skip");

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

  const statusConfig = useMemo(() => {
    if (decision === "approved") return { label: "Generating", dots: true };
    if (decision === "rejected") return { label: "Canceled", dots: false };
    if (isPending) return { label: "Starting terminal", dots: true };
    return { label: "Ready", dots: false };
  }, [decision, isPending]);


  return (
    <div className="an-tool-approve rounded-an-tool-border-radius border border-border bg-an-tool-background overflow-hidden">
      {title && (
        <div className="h-7 pl-3 pr-2.5 flex items-center justify-between border-b border-border">
          <div className="min-w-0 flex items-center gap-1">
            <IconTerminal2 className="w-3.5 h-3.5 text-an-tool-color-muted shrink-0" />
            <span className="text-xs text-an-tool-color-muted truncate">
              {title}
            </span>
            {isPending && (
              <IconSpinner className="w-3.5 h-3.5 text-an-tool-color-muted animate-spin" />
            )}
          </div>
        </div>
      )}

      <div className="bg-background">
        <div className="px-3 py-2 space-y-0.5">
          {cwd && (
            <div className="text-xs font-mono text-an-tool-color-muted">
              {cwd}
            </div>
          )}
          {command && (
            <div className="text-xs font-mono text-an-tool-color">
              <span className="text-amber-600 dark:text-amber-400">$ </span>
              <span className="break-all">{command}</span>
            </div>
          )}
        </div>

        <div className="pl-3 pb-2 pr-2 flex items-center justify-between">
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
      </div>
    </div>
  );
}, areToolPropsEqual);
