import React, { memo } from "react";
import { PaperclipIcon } from "../../icons/shared-icons";
import { useThemeConfig } from "../../theme-config";

interface AttachmentButtonProps {
  variant?: "plus-circle" | "paperclip" | "hidden";
  onClick?: () => void;
}

export const AttachmentButton = memo(function AttachmentButton({
  variant,
  onClick,
}: AttachmentButtonProps) {
  const config = useThemeConfig();
  const effectiveStyle = variant ?? config.attachmentButtonStyle;

  if (effectiveStyle === "hidden") return null;

  if (effectiveStyle === "plus-circle") {
    return (
      <button
        type="button"
        onClick={onClick}
        className="size-7 flex items-center justify-center hover:bg-foreground/6 transition-colors cursor-pointer rounded-full"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="text-foreground/30"
        >
          <path d="M10 3.59a.66.66 0 0 1 .66.66v5.09h5.09a.66.66 0 0 1 0 1.32h-5.09v5.09a.66.66 0 0 1-1.32 0v-5.09H4.25a.66.66 0 0 1 0-1.32h5.09V4.25a.66.66 0 0 1 .66-.66" />
        </svg>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="size-7 flex items-center justify-center hover:bg-foreground/6 transition-colors cursor-pointer rounde-full"
    >
      <PaperclipIcon />
    </button>
  );
});
