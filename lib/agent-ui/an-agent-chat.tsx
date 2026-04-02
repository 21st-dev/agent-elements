"use client";

import { useLayoutEffect, useRef } from "react";
import { MessageList } from "./components/message-list";
import { InputBar } from "./components/input-bar";
import { WindowChrome } from "./archive/window-chrome";
import { cn } from "./utils/cn";
import type { AgentChatProps } from "./types";
import { applyTheme } from "./theme";

export function AgentChat({
  messages,
  onSend,
  status,
  onStop,
  error,
  theme,
  colorMode = "auto",
  classNames,
  slots,
  toolRenderers,
  showWindowChrome,
  modelSelector,
  modeSelector,
  attachments,
  showCopyToolbar,
  className,
}: AgentChatProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = rootRef.current;
    if (!element || !theme) return;
    applyTheme(element, theme, colorMode);
  }, [theme, colorMode]);

  const ResolvedInputBar = slots?.InputBar ?? InputBar;
  const shouldShowChrome = showWindowChrome ?? false;

  return (
    <div
      ref={rootRef}
      className={cn(
        "an-root flex flex-col h-full min-h-0",
        classNames?.root,
        className,
      )}
    >
      {shouldShowChrome && <WindowChrome />}

      <MessageList
        messages={
          error
            ? [
                ...messages,
                {
                  id: "agent-chat-error",
                  role: "assistant",
                  parts: [
                    {
                      type: "error",
                      title: "Request failed",
                      message: error.message,
                    },
                  ],
                } as unknown as (typeof messages)[number],
              ]
            : messages
        }
        status={status}
        classNames={classNames}
        slots={slots}
        toolRenderers={toolRenderers}
        showCopyToolbar={showCopyToolbar}
      />

      <ResolvedInputBar
        onSend={onSend}
        status={status}
        onStop={onStop}
        placeholder="Send a message..."
        className={classNames?.inputBar}
        modelSelector={modelSelector}
        modeSelector={modeSelector}
        onAttach={attachments?.onAttach}
        attachedImages={attachments?.images}
        attachedFiles={attachments?.files}
        onRemoveImage={attachments?.onRemoveImage}
        onRemoveFile={attachments?.onRemoveFile}
        onPaste={attachments?.onPaste}
        isDragOver={attachments?.isDragOver}
      />
    </div>
  );
}

// Legacy component alias kept for compatibility.
export const AnAgentChat = AgentChat;
