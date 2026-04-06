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
                questions: pendingQuestion.questions,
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
                    question:
                      pendingQuestion.questions[
                        pendingQuestion.questionIndex
                          ? pendingQuestion.questionIndex - 1
                          : 0
                      ],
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
          questions?: import("./components/input/question-prompt").QuestionConfig[];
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
      const input = part.input;
      const questions = input?.questions ?? [];
      const firstQuestion = questions[0] ?? input?.question;
      if (!firstQuestion) continue;
      if (part.output?.answer) return null;
      return {
        id: part.toolCallId ?? `question-${i}-${p}`,
        toolCallId: part.toolCallId,
        questions,
        question: firstQuestion,
        questionIndex: input?.questionIndex,
        totalQuestions:
          input?.totalQuestions ??
          (questions.length > 0 ? questions.length : undefined),
        onPreviousQuestion: input?.onPreviousQuestion,
        onNextQuestion: input?.onNextQuestion,
        submitLabel: questionTool?.submitLabel ?? input?.submitLabel,
        skipLabel: questionTool?.skipLabel ?? input?.skipLabel,
        allowSkip: questionTool?.allowSkip ?? input?.allowSkip,
      };
    }
  }
  return null;
}

// Legacy component alias kept for compatibility.
export const AnAgentChat = AgentChat;
