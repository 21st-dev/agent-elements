import { memo, useState } from "react";
import { IconChevronDown, IconChevronUp, IconMessageCircleQuestion } from "@tabler/icons-react";
import { QuestionPrompt } from "../input/question-prompt";
import type { QuestionAnswer, QuestionConfig } from "../input/question-prompt";
import { areToolPropsEqual } from "../../utils/format-tool";

export type QuestionToolPart = {
  type: string;
  toolCallId?: string;
  state?: string;
  input?: {
    question?: QuestionConfig;
    questionIndex?: number;
    totalQuestions?: number;
    onPreviousQuestion?: () => void;
    onNextQuestion?: () => void;
    submitLabel?: string;
    skipLabel?: string;
    allowSkip?: boolean;
    onSubmitAnswer?: (answer: QuestionAnswer) => void;
  };
  output?: {
    answer?: QuestionAnswer;
  };
};

export type QuestionToolProps = {
  part: QuestionToolPart;
  chatStatus?: string;
};

function formatAnswer(answer: QuestionAnswer) {
  if (answer.kind === "skip") return "Skipped";
  if (answer.kind === "text") return answer.text || "Answered";
  const ids = answer.selectedIds?.length ? answer.selectedIds.join(", ") : "";
  if (answer.text) return ids ? `${ids} (${answer.text})` : answer.text;
  return ids || "Answered";
}

export const QuestionTool = memo(function QuestionTool({ part }: QuestionToolProps) {
  const question = part.input?.question;
  const questionIndex = part.input?.questionIndex ?? 1;
  const totalQuestions = part.input?.totalQuestions ?? 1;
  const canGoPrev = Boolean(part.input?.onPreviousQuestion) && questionIndex > 1;
  const canGoNext = Boolean(part.input?.onNextQuestion) && questionIndex < totalQuestions;
  const [localAnswer, setLocalAnswer] = useState<QuestionAnswer | undefined>(
    undefined,
  );

  if (!question) return null;

  const answer = part.output?.answer ?? localAnswer;

  return (
    <div className="rounded-an-tool-border-radius border border-border bg-an-tool-background overflow-hidden">
      <div className="h-7 border-b border-border px-3 flex items-center justify-between text-xs text-an-tool-color-muted">
        <div className="inline-flex items-center gap-1.5">
          <IconMessageCircleQuestion className="w-3.5 h-3.5" />
          Question
        </div>
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => part.input?.onPreviousQuestion?.()}
            disabled={!canGoPrev}
            className="size-5 inline-flex items-center justify-center rounded-[4px] hover:bg-an-background-secondary disabled:opacity-40"
            aria-label="Previous question"
          >
            <IconChevronUp className="w-3.5 h-3.5" />
          </button>
          <span>
            {questionIndex} of {totalQuestions}
          </span>
          <button
            type="button"
            onClick={() => part.input?.onNextQuestion?.()}
            disabled={!canGoNext}
            className="size-5 inline-flex items-center justify-center rounded-[4px] hover:bg-an-background-secondary disabled:opacity-40"
            aria-label="Next question"
          >
            <IconChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {answer ? (
        <div className="px-3 py-2 text-xs text-an-tool-color-muted">
          <span className="text-an-tool-color">Answer:</span> {formatAnswer(answer)}
        </div>
      ) : (
        <QuestionPrompt
          question={question}
          questionIndex={part.input?.questionIndex}
          totalQuestions={part.input?.totalQuestions}
          onPreviousQuestion={part.input?.onPreviousQuestion}
          onNextQuestion={part.input?.onNextQuestion}
          submitLabel={part.input?.submitLabel}
          skipLabel={part.input?.skipLabel}
          allowSkip={part.input?.allowSkip}
          onSubmit={(nextAnswer) => {
            setLocalAnswer(nextAnswer);
            part.input?.onSubmitAnswer?.(nextAnswer);
          }}
        />
      )}
    </div>
  );
}, areToolPropsEqual);
