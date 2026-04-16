import { memo } from "react";
import { IconPlus } from "@tabler/icons-react";

export type AttachmentButtonProps = {
  onClick?: () => void;
};

export const AttachmentButton = memo(function AttachmentButton({
  onClick,
}: AttachmentButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="size-7 rounded-full flex items-center justify-center hover:bg-foreground/6 transition-colors cursor-pointer"
      aria-label="Attach"
    >
      <IconPlus className="w-4 h-4 text-foreground/30" strokeWidth={2} />
    </button>
  );
});
