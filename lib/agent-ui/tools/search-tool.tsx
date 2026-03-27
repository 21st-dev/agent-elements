import React, { memo, useState } from "react";
import type { TimelineStep, StepState } from "../types/timeline";
import type { SourceType } from "../icons/source-icons";
import { IconFileText } from "@tabler/icons-react";
type SearchResult = { source: SourceType; title: string; date: string };
import { ToolTimer } from "./tool-timer";
import { ToolRowBase } from "./tool-row-base";
import {
  mapToolInvocationToStep,
  mapToolStateToStepState,
} from "../utils/tool-adapters";
import { cn } from "../utils/cn";

export function SearchGroupRich({
  toolSteps,
  stepStates,
  onStepComplete,
  results = [],
  sourceTabs = [],
}: {
  toolSteps: Extract<TimelineStep, { type: "tool-call" }>[];
  stepStates: Record<string, StepState>;
  onStepComplete: (id: string) => void;
  results?: SearchResult[];
  sourceTabs?: { source: SourceType; label: string; count: number }[];
}) {
  const [expanded, setExpanded] = useState(false);
  const anyAnimating = toolSteps.some((s) => stepStates[s.id] === "animating");
  const allComplete = toolSteps.every((s) => stepStates[s.id] === "complete");

  const searchQuery =
    toolSteps.find((s) => s.searchQuery)?.searchQuery ?? "searching...";

  const totalResults = results.length;

  return (
    <>
      {toolSteps.map((s) => (
        <ToolTimer
          key={s.id}
          step={s}
          state={stepStates[s.id]!}
          onComplete={() => onStepComplete(s.id)}
        />
      ))}

      <ToolRowBase
        shimmerLabel="Searching..."
        completeLabel={`Found ${totalResults} results`}
        isAnimating={anyAnimating}
        expandable={true}
        expanded={expanded}
        onToggleExpand={() => setExpanded((v) => !v)}
      >
        <div className="mt-2 rounded-an-tool-border-radius overflow-hidden bg-an-tool-background border border-border">
          <div className="flex items-center px-2.5 py-0 border-b border-an-tool-border-color h-7 text-xs gap-1">
            <span className="text-foreground font-medium">Searched for</span>{" "}
            <span className="text-muted-foreground truncate">
              &ldquo;{searchQuery}&rdquo;
            </span>
          </div>
          <div className="max-h-[200px] overflow-y-auto bg-background">
            <div className="flex flex-col gap-1 p-1">
              {results.map((result, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1 rounded-[calc(var(--an-tool-border-radius)-4px)] cursor-default",
                    "hover:bg-muted/50",
                  )}
                >
                  <div className="flex items-center justify-center w-4 h-4 shrink-0 text-muted-foreground">
                    <IconFileText className="w-4 h-4" />
                  </div>
                  <span className="text-sm text-foreground/90 truncate flex-1 min-w-0">
                    {result.title}
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0 whitespace-nowrap">
                    {result.date || result.source}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ToolRowBase>
    </>
  );
}

export const SearchTool = memo(function SearchTool({
  part,
  chatStatus,
  results,
  sourceTabs,
}: {
  part: any;
  chatStatus?: string;
  results?: SearchResult[];
  sourceTabs?: { source: SourceType; label: string; count: number }[];
}) {
  const step = mapToolInvocationToStep(part.toolCallId ?? part.id ?? "search", {
    toolName: part.type?.replace("tool-", "") || "WebSearch",
    args: part.input ?? part.args ?? {},
    state:
      part.state === "output-available"
        ? "result"
        : part.state === "input-streaming"
          ? "partial-call"
          : "call",
    result: part.output ?? part.result,
  });
  const stepState = mapToolStateToStepState(
    part.state === "output-available"
      ? "result"
      : part.state === "input-streaming"
        ? "partial-call"
        : "call",
  );
  const stepStates = { [step.id]: stepState };
  const noop = () => {};

  return (
    <SearchGroupRich
      toolSteps={[step]}
      stepStates={stepStates}
      onStepComplete={noop}
      results={results ?? part.output?.results ?? part.result?.results}
      sourceTabs={sourceTabs ?? part.output?.tabs ?? part.result?.tabs}
    />
  );
});
