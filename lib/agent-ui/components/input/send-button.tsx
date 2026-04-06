import { IconArrowUp, IconPlayerStop } from "@tabler/icons-react";
import { cn } from "../../utils/cn";

export type SendButtonProps = {
  state: "idle" | "typing" | "streaming";
};

export function SendButton({ state }: SendButtonProps) {
  const isStreaming = state === "streaming";
  const isTyping = state === "typing";

  if (isStreaming) {
    return (
      <div className="size-7 rounded-full bg-foreground flex items-center justify-center cursor-pointer">
        <IconPlayerStop className="size-4 text-background" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "size-7 rounded-full flex items-center justify-center",
        isTyping ? "bg-an-send-button-bg" : "bg-foreground/6 opacity-40",
      )}
    >
      <IconArrowUp
        className={
          isTyping
            ? "size-4 text-an-send-button-color"
            : "size-4 text-foreground/30"
        }
      />
    </div>
  );
}
