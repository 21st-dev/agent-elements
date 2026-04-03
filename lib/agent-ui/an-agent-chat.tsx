"use client";

import { useRef } from "react";
import { MessageList } from "./components/message-list";
import { InputBar } from "./components/input-bar";
import { WindowChrome } from "./archive/window-chrome";
import { cn } from "./utils/cn";
import type { AgentChatProps } from "./types";

export function AgentChat({
  messages,
  onSend,
  status,
  onStop,
  error,
  classNames,
  slots,
  toolRenderers,
  showWindowChrome,
  modelSelector,
  modeSelector,
  attachments,
  showCopyToolbar,
  questionTool,
  className,
}: AgentChatProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const ResolvedInputBar = slots?.InputBar ?? InputBar;
  const shouldShowChrome = showWindowChrome ?? false;

  const pendingQuestion = findPendingQuestion(messages, questionTool);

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
        questionBar={
          pendingQuestion
              ? {
                  id: pendingQuestion.id,
                  question: pendingQuestion.question,
                  questionIndex: pendingQuestion.questionIndex,
                  totalQuestions: pendingQuestion.totalQuestions,
                  onPreviousQuestion: pendingQuestion.onPreviousQuestion,
                  onNextQuestion: pendingQuestion.onNextQuestion,
                  submitLabel: pendingQuestion.submitLabel,
                  skipLabel: pendingQuestion.skipLabel,
                  allowSkip: pendingQuestion.allowSkip,
                onSubmit: (answer) => {
                  questionTool?.onAnswer?.({
                    toolCallId: pendingQuestion.toolCallId,
                    question: pendingQuestion.question,
                    answer,
                  });
                },
              }
            : undefined
        }
      />
    </div>
  );
}

function findPendingQuestion(
  messages: AgentChatProps["messages"],
  questionTool: AgentChatProps["questionTool"],
) {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message?.role !== "assistant") continue;
    const parts = message.parts ?? [];
    for (let p = parts.length - 1; p >= 0; p -= 1) {
      const part = parts[p] as {
        type?: string;
        toolCallId?: string;
        input?: {
          question?: import("./components/input/question-prompt").QuestionConfig;
          questionIndex?: number;
          totalQuestions?: number;
          onPreviousQuestion?: () => void;
          onNextQuestion?: () => void;
          submitLabel?: string;
          skipLabel?: string;
          allowSkip?: boolean;
        };
        output?: {
          answer?: import("./components/input/question-prompt").QuestionAnswer;
        };
      };
      if (part?.type !== "tool-Question") continue;
      if (!part.input?.question) continue;
      if (part.output?.answer) return null;
      return {
        id: part.toolCallId ?? `question-${i}-${p}`,
        toolCallId: part.toolCallId,
        question: part.input.question,
        questionIndex: part.input.questionIndex,
        totalQuestions: part.input.totalQuestions,
        onPreviousQuestion: part.input.onPreviousQuestion,
        onNextQuestion: part.input.onNextQuestion,
        submitLabel: questionTool?.submitLabel ?? part.input.submitLabel,
        skipLabel: questionTool?.skipLabel ?? part.input.skipLabel,
        allowSkip: questionTool?.allowSkip ?? part.input.allowSkip,
      };
    }
  }
  return null;
}

// Legacy component alias kept for compatibility.
export const AnAgentChat = AgentChat;
