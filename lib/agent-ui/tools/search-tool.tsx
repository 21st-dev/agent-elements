import React, { memo, useState, useMemo } from "react";
import type { TimelineStep, StepState } from "../types/timeline";
import type { ToolSize } from "../types/tool-styles";
import type { SourceType } from "../icons/source-icons";
import { IconSearch } from "@tabler/icons-react";
import { SourceIcon } from "../icons/source-icons";
import type { SearchResult } from "../data/search-results";
import { ToolTimer } from "./tool-timer";
import { ToolRowBase } from "./tool-row-base";
import {
  mapToolInvocationToStep,
  mapToolStateToStepState,
} from "../utils/tool-adapters";

export function SearchGroupRich({
  toolSteps,
  stepStates,
  onStepComplete,
  showIcon,
  size = "normal",
  results = [],
  sourceTabs = [],
}: {
  toolSteps: Extract<TimelineStep, { type: "tool-call" }>[];
  stepStates: Record<string, StepState>;
  onStepComplete: (id: string) => void;
  showIcon: boolean;
  size?: ToolSize;
  results?: SearchResult[];
  sourceTabs?: { source: SourceType; label: string; count: number }[];
}) {
  const [expanded, setExpanded] = useState(false);
  const anyAnimating = toolSteps.some((s) => stepStates[s.id] === "animating");
  const allComplete = toolSteps.every((s) => stepStates[s.id] === "complete");

  const searchQuery =
    toolSteps.find((s) => s.searchQuery)?.searchQuery ?? "searching...";

  const totalResults = results.length;

  const headerSources = useMemo(() => {
    const unique = new Set<SourceType>();
    for (const r of results) unique.add(r.source);
    return Array.from(unique);
  }, [results]);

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
        size={size}
        icon={
          showIcon ? (
            <IconSearch className="w-full h-full shrink-0 text-muted-foreground" />
          ) : undefined
        }
        shimmerLabel="Searching..."
        completeLabel={`Found ${totalResults} results`}
        isAnimating={anyAnimating}
        expandable={true}
        expanded={expanded}
        onToggleExpand={() => setExpanded((v) => !v)}
        trailingContent={
          allComplete ? (
            <span className="flex items-center gap-0.5 shrink-0 text-muted-foreground">
              {headerSources.map((src) => (
                <SourceIcon key={src} source={src} size={14} />
              ))}
            </span>
          ) : undefined
        }
      >
        <div className="mt-2 rounded-an-tool-border-radius overflow-hidden bg-an-tool-background border border-border">
          <div className="px-3.5 pt-3 pb-1 border-b border-border bg-an-tool-background">
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-[14px] leading-5 text-muted-foreground shrink-0">
                Searched for
              </span>
              <span className="text-[14px] leading-5 text-foreground truncate min-w-0 font-medium">
                &ldquo;{searchQuery}&rdquo;
              </span>
            </div>
          </div>
          {sourceTabs.length > 0 && (
            <div className="flex items-center gap-0.5 px-2 py-2 overflow-x-auto bg-background border-b border-border">
              {sourceTabs.map((tab, i) => (
                <div
                  key={tab.source}
                  className={`inline-flex items-center gap-1 sm:gap-1.5 h-7 px-2 sm:px-3 rounded-full text-[13px] leading-5 shrink-0 ${
                    i === 0
                      ? "bg-muted"
                      : "bg-transparent text-muted-foreground"
                  }`}
                >
                  <span className="text-muted-foreground">
                    <SourceIcon source={tab.source} size={14} />
                  </span>
                  <span
                    className={
                      i === 0
                        ? "text-foreground font-medium"
                        : "text-muted-foreground"
                    }
                  >
                    {tab.label}
                  </span>
                  <span className="text-[11px] leading-4 font-medium text-muted-foreground">
                    {tab.count}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="max-h-[200px] overflow-y-auto bg-background">
            <div className="flex flex-col gap-px p-1">
              {results.map((result, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-2 py-1 min-h-[28px] rounded-an-tool-border-radius hover:bg-muted/50 cursor-default"
                >
                  <div className="flex items-center justify-center w-5 h-5 shrink-0 text-muted-foreground">
                    <SourceIcon source={result.source} size={14} />
                  </div>
                  <span className="text-[13px] leading-5 text-foreground/80 truncate flex-1 min-w-0">
                    {result.title}
                  </span>
                  <span className="text-[11px] leading-4 text-muted-foreground shrink-0 whitespace-nowrap">
                    {result.date}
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

export function SearchGroupMinimal({
  toolSteps,
  stepStates,
  onStepComplete,
  showIcon,
  size = "compact",
}: {
  toolSteps: Extract<TimelineStep, { type: "tool-call" }>[];
  stepStates: Record<string, StepState>;
  onStepComplete: (id: string) => void;
  showIcon: boolean;
  size?: ToolSize;
}) {
  const anyAnimating = toolSteps.some((s) => stepStates[s.id] === "animating");
  const allComplete = toolSteps.every((s) => stepStates[s.id] === "complete");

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
        size={size}
        icon={
          showIcon ? (
            <IconSearch className="w-full h-full shrink-0 text-muted-foreground" />
          ) : undefined
        }
        shimmerLabel="Search"
        completeLabel="Search"
        isAnimating={anyAnimating}
        detail={allComplete ? "complete" : undefined}
      />
    </>
  );
}

export const SearchTool = memo(function SearchTool({
  part,
  chatStatus,
  variant = "rich-group",
  showIcon = false,
  results,
  sourceTabs,
}: {
  part: any;
  chatStatus?: string;
  variant?: "rich-group" | "minimal";
  showIcon?: boolean;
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

  if (variant === "minimal") {
    return (
      <SearchGroupMinimal
        toolSteps={[step]}
        stepStates={stepStates}
        onStepComplete={noop}
        showIcon={showIcon}
      />
    );
  }
  return (
    <SearchGroupRich
      toolSteps={[step]}
      stepStates={stepStates}
      onStepComplete={noop}
      showIcon={showIcon}
      results={results ?? part.output?.results ?? part.result?.results}
      sourceTabs={sourceTabs ?? part.output?.tabs ?? part.result?.tabs}
    />
  );
});
