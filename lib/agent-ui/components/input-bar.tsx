import React, { memo, useState, useCallback, useRef, useEffect } from "react";
import type { ChatStatus } from "ai";
import type { ModelOption } from "../types";
import { cn } from "../utils/cn";
import { useThemeConfig } from "../theme-config";
import { SendButtonUnified } from "./input/send-button";
import { AttachmentButton } from "./input/attachment-button";
import { ModelPopover, ModelBadge } from "./input/model-selector";
import { ModeSelector } from "./input/mode-selector";
import {
  ContextItems,
  type AttachedImage,
  type AttachedFile,
} from "./input/context-items";
import { useInputTyping } from "./input/input-typing";

export type { AttachedImage, AttachedFile };

interface InputBarProps {
  onSend: (message: { role: "user"; content: string }) => void;
  status: ChatStatus;
  onStop: () => void;
  placeholder?: string;
  className?: string;

  // Attachment support
  onAttach?: () => void;
  attachedImages?: AttachedImage[];
  attachedFiles?: AttachedFile[];
  onRemoveImage?: (id: string) => void;
  onRemoveFile?: (id: string) => void;
  onPaste?: (e: React.ClipboardEvent) => void;
  isDragOver?: boolean;

  // Model selector
  modelSelector?: {
    models: ModelOption[];
    activeModelId?: string;
    onModelChange?: (id: string) => void;
    display?: "popover" | "badge";
    position?: "left" | "right";
  };

  // Mode selector
  modeSelector?: {
    modes: { id: string; label: string; icon?: React.ReactNode }[];
    activeMode?: string;
    onModeChange?: (id: string) => void;
    display?: "inline" | "popover";
  };

  // Controlled mode
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;

  // Typing animation
  typingAnimation?: {
    text: string;
    duration: number;
    image?: string;
    isActive: boolean;
    onComplete: () => void;
  };
}

export const InputBar = memo(function InputBar({
  onSend,
  status,
  onStop,
  placeholder,
  className,
  onAttach,
  attachedImages = [],
  attachedFiles = [],
  onRemoveImage,
  onRemoveFile,
  onPaste,
  isDragOver,
  value: controlledValue,
  onChange: controlledOnChange,
  disabled,
  modelSelector,
  modeSelector,
  typingAnimation,
}: InputBarProps) {
  const [internalInput, setInternalInput] = useState("");
  const isControlled = controlledValue !== undefined;
  const input = isControlled ? controlledValue : internalInput;
  const setInput = useCallback(
    (v: string) => {
      if (isControlled) {
        controlledOnChange?.(v);
      } else {
        setInternalInput(v);
      }
    },
    [isControlled, controlledOnChange],
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const config = useThemeConfig();

  const isStreaming = status === "streaming" || status === "submitted";
  const isTyping = typingAnimation?.isActive ?? false;

  const { displayedText, showImage } = useInputTyping(
    typingAnimation?.text ?? "",
    typingAnimation?.duration ?? 2000,
    isTyping,
    typingAnimation?.onComplete ?? (() => { }),
  );

  const effectivePlaceholder = placeholder ?? config.inputBarPlaceholder;

  // Attachment visibility from config
  const showAttach = config.attachmentButtonStyle !== "hidden";
  const attachRight = config.attachmentButtonPosition === "right";

  // Model selector visibility from config
  const modelCount = modelSelector?.models?.length ?? 0;
  const showModelSelector =
    modelCount >= 1 && config.modelSelectorPosition !== "hidden";
  const modelLeft = config.modelSelectorSide === "left";

  // Mode selector visibility from config
  const hasModes = (modeSelector?.modes?.length ?? 0) > 1;

  const innerRadius = 12;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0";
    const nextHeight = Math.min(el.scrollHeight, 120);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 120 ? "auto" : "hidden";
    el.style.overflowX = "hidden";
  }, [input]);

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming || disabled) return;
    onSend({ role: "user", content: trimmed });
    setInput("");
  }, [input, isStreaming, disabled, onSend, setInput]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const hasInput = input.trim().length > 0;
  const hasContextItems = attachedImages.length > 0 || attachedFiles.length > 0;

  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    if (
      e.target === e.currentTarget ||
      !(e.target as HTMLElement).closest("button, textarea")
    ) {
      textareaRef.current?.focus();
    }
  }, []);

  return (
    <div className={cn("shrink-0 px-3 pb-3", className)}>
      <div className="mx-auto max-w-(--an-max-width,420px)">
        <div
          className={cn(
            "relative cursor-text rounded-an-input-border-radius bg-an-input-background shadow-an-input transition-[border-color,box-shadow] duration-150",
            isDragOver &&
            "ring-2 ring-an-primary-color",
          )}
          onClick={handleContainerClick}
        >
          {/* Context items (attached images/files) */}
          <div
            className={cn(
              "grid transition-[grid-template-rows] duration-200 ease-out grid-rows-[0fr]",
              hasContextItems &&
              config.attachmentPreviewStyle !== "hidden" &&
              "grid-rows-[1fr]",
            )}
          >
            <div className="overflow-hidden">
              <div className="px-3 pt-2.5 pb-0">
                <ContextItems
                  images={attachedImages}
                  files={attachedFiles}
                  previewStyle={config.attachmentPreviewStyle}
                  innerRadius={innerRadius}
                  onRemoveImage={onRemoveImage}
                  onRemoveFile={onRemoveFile}
                />
              </div>
            </div>
          </div>

          {/* Typing animation image */}
          {isTyping && typingAnimation?.image && showImage && (
            <div className="flex gap-2 flex-wrap px-3 pt-3">
              <div className="relative overflow-hidden shrink-0 w-16 h-16 rounded-md">
                <img
                  src={typingAnimation.image}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Text input or typing animation text */}
          <div className="pt-3 pb-0 pr-3 pl-3.5 min-h-[44px]">
            {isTyping ? (
              <div className="w-full text-an-foreground-muted text-an leading-an">
                <span>{displayedText}</span>
                <span className="inline-block w-[2px] h-[1em] ml-px align-text-bottom bg-an-foreground animate-an-blink" />
              </div>
            ) : (
              <>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={onPaste}
                  placeholder={effectivePlaceholder}
                  disabled={disabled}
                  rows={1}
                  className={cn(
                    "peer w-full resize-none bg-transparent border-0 outline-none text-an leading-an text-an-foreground placeholder:text-an-input-placeholder-color",
                    "overflow-hidden",
                    disabled && "opacity-50 cursor-not-allowed",
                  )}
                />
                <div
                  className="pointer-events-none absolute inset-0 rounded-an-input-border-radius outline outline-2 outline-an-input-focus-outline opacity-0 transition-opacity duration-75 peer-focus-visible:opacity-100 peer-focus:opacity-100 z-20"
                />
              </>
            )}
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-2">
            <div className="flex items-center gap-1">
              {!attachRight && showAttach && onAttach && (
                <AttachmentButton
                  style={config.attachmentButtonStyle}
                  borderRadius={innerRadius}
                  onClick={onAttach}
                />
              )}
              {hasModes &&
                modeSelector &&
                config.modeSelectorPosition !== "hidden" && (
                  <ModeSelector
                    modes={modeSelector.modes}
                    activeMode={modeSelector.activeMode}
                    onModeChange={modeSelector.onModeChange}
                    display={
                      config.modeSelectorPosition === "popover"
                        ? "popover"
                        : "inline"
                    }
                    innerRadius={innerRadius}
                  />
                )}
              {modelLeft &&
                showModelSelector &&
                modelSelector &&
                (modelCount > 1 ? (
                  <ModelPopover
                    models={modelSelector.models}
                    activeModelId={modelSelector.activeModelId}
                    onModelChange={modelSelector.onModelChange}
                    innerRadius={innerRadius}
                  />
                ) : (
                  <ModelBadge
                    models={modelSelector.models}
                    activeModelId={modelSelector.activeModelId}
                    innerRadius={innerRadius}
                  />
                ))}
            </div>
            <div className="flex items-center gap-1">
              {!modelLeft &&
                showModelSelector &&
                modelSelector &&
                (modelCount > 1 ? (
                  <ModelPopover
                    models={modelSelector.models}
                    activeModelId={modelSelector.activeModelId}
                    onModelChange={modelSelector.onModelChange}
                    innerRadius={innerRadius}
                  />
                ) : (
                  <ModelBadge
                    models={modelSelector.models}
                    activeModelId={modelSelector.activeModelId}
                    innerRadius={innerRadius}
                  />
                ))}
              {attachRight && showAttach && onAttach && (
                <AttachmentButton
                  style={config.attachmentButtonStyle}
                  borderRadius={innerRadius}
                  onClick={onAttach}
                />
              )}
              {/* Send / Stop button */}
              <div
                onClick={() => {
                  if (isStreaming) {
                    onStop();
                  } else if (hasInput) {
                    handleSubmit();
                  }
                }}
                className="cursor-pointer"
              >
                <SendButtonUnified
                  style={config.sendButtonStyle}
                  stopStyle={config.stopButtonStyle}
                  isTyping={hasInput && !disabled}
                  isStreaming={isStreaming}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
