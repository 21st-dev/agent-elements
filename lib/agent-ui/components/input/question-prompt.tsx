import { useMemo, useState } from "react";
import { cn } from "../../utils/cn";

export type QuestionOption = {
  id: string;
  label: string;
  description?: string;
};

export type QuestionConfig = {
  kind: "single" | "multi" | "text";
  title: string;
  description?: string;
  options?: QuestionOption[];
  allowCustom?: boolean;
  customLabel?: string;
  customPlaceholder?: string;
  minSelections?: number;
  maxSelections?: number;
  placeholder?: string;
};

export type QuestionAnswer = {
  kind: "single" | "multi" | "text" | "skip";
  selectedIds?: string[];
  text?: string;
};

export type QuestionPromptProps = {
  question: QuestionConfig;
  questionIndex?: number;
  totalQuestions?: number;
  onPreviousQuestion?: () => void;
  onNextQuestion?: () => void;
  submitLabel?: string;
  skipLabel?: string;
  allowSkip?: boolean;
  onSubmit: (answer: QuestionAnswer) => void;
  onSkip?: () => void;
  className?: string;
};

const CUSTOM_ID = "__custom__";

export function QuestionPrompt({
  question,
  questionIndex = 1,
  totalQuestions = 1,
  submitLabel = "Send",
  skipLabel = "Skip",
  allowSkip = true,
  onSubmit,
  onSkip,
  className,
}: QuestionPromptProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [customText, setCustomText] = useState("");
  const [textValue, setTextValue] = useState("");

  const options = question.options ?? [];
  const customEnabled = question.allowCustom ?? false;

  const optionBadge = (idx: number) => String.fromCharCode(65 + idx);

  const canSubmit = useMemo(() => {
    if (question.kind === "text") return textValue.trim().length > 0;

    const selectedNonCustom = selectedIds.filter(
      (id) => id !== CUSTOM_ID,
    ).length;
    const customSelected = selectedIds.includes(CUSTOM_ID);
    const hasCustomText = customText.trim().length > 0;
    const total = selectedNonCustom + (customSelected && hasCustomText ? 1 : 0);

    if (question.kind === "single") {
      return total === 1;
    }

    const min = question.minSelections ?? 1;
    const max = question.maxSelections;
    if (total < min) return false;
    if (typeof max === "number" && total > max) return false;
    return total > 0;
  }, [
    question.kind,
    question.minSelections,
    question.maxSelections,
    selectedIds,
    customText,
    textValue,
  ]);

  const toggleMulti = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (question.kind === "text") {
      onSubmit({ kind: "text", text: textValue.trim() });
      return;
    }

    const selectedNonCustom = selectedIds.filter((id) => id !== CUSTOM_ID);
    const customSelected = selectedIds.includes(CUSTOM_ID);
    const answerText = customSelected ? customText.trim() : undefined;
    onSubmit({
      kind: question.kind,
      selectedIds: selectedNonCustom,
      text: answerText || undefined,
    });
  };

  const handleSkip = () => {
    onSkip?.();
    onSubmit({ kind: "skip" });
  };

  return (
    <div className={cn("px-3 py-2 space-y-2 bg-background", className)}>
      <div className="flex items-center justify-between gap-px">
        <div className="flex items-center gap-2 text-sm text-an-tool-color">
          <span className="h-5 min-w-5 px-1 rounded-[4px] inline-flex items-center justify-center text-sm font-medium bg-background">
            {questionIndex}.
          </span>
          <span>{question.title}</span>
        </div>
      </div>

      {question.kind !== "text" && options.length > 0 && (
        <div className="space-y-px">
          {options.map((option, idx) => {
            const checked = selectedIds.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  if (question.kind === "single") {
                    setSelectedIds([option.id]);
                  } else {
                    toggleMulti(option.id);
                  }
                }}
                className="w-full text-left rounded-md px-2 py-1.5 flex items-center gap-2 hover:bg-an-background-secondary -mx-2"
              >
                <span
                  className={cn(
                    "h-5 min-w-5 px-1 rounded-[4px] inline-flex items-center justify-center text-sm font-medium border",
                    checked
                      ? "bg-an-primary-color text-an-send-button-color border-an-primary-color"
                      : "bg-background text-an-tool-color-muted border-border",
                  )}
                >
                  {optionBadge(idx)}
                </span>
                <span className="text-sm text-an-tool-color">
                  {option.label}
                  {option.description && (
                    <span className="text-an-tool-color-muted">
                      {" "}
                      {option.description}
                    </span>
                  )}
                </span>
              </button>
            );
          })}

          {customEnabled && (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  if (question.kind === "single") {
                    setSelectedIds([CUSTOM_ID]);
                  } else {
                    toggleMulti(CUSTOM_ID);
                  }
                }}
                className="w-full text-left rounded-md px-2 py-1.5 flex items-center gap-2 hover:bg-an-background-secondary -mx-2"
              >
                <span
                  className={cn(
                    "h-5 min-w-5 px-1 rounded-[4px] inline-flex items-center justify-center text-sm font-medium border",
                    selectedIds.includes(CUSTOM_ID)
                      ? "bg-an-primary-color text-an-send-button-color border-an-primary-color"
                      : "bg-background text-an-tool-color-muted border-border",
                  )}
                >
                  {optionBadge(options.length)}
                </span>
                <span className="text-sm text-an-tool-color">
                  {question.customLabel ?? "Other"}
                </span>
              </button>
              {selectedIds.includes(CUSTOM_ID) && (
                <input
                  value={customText}
                  onChange={(event) => setCustomText(event.target.value)}
                  placeholder={question.customPlaceholder ?? "Type your answer"}
                  className="w-full h-7 rounded-md border border-border bg-background px-2 text-sm text-an-tool-color"
                />
              )}
            </div>
          )}
        </div>
      )}

      {question.kind === "text" && (
        <textarea
          value={textValue}
          onChange={(event) => setTextValue(event.target.value)}
          placeholder={question.placeholder ?? "Type your answer"}
          rows={3}
          className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-an-tool-color resize-y"
        />
      )}

      <div className="flex items-center justify-end gap-1.5">
        {allowSkip && (
          <button
            type="button"
            onClick={handleSkip}
            className="h-6 px-2 rounded-[4px] text-sm text-muted-foreground hover:text-an-tool-color"
          >
            {skipLabel}
          </button>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="h-6 px-2.5 rounded-[4px] text-sm bg-an-primary-color text-an-send-button-color disabled:opacity-60"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
