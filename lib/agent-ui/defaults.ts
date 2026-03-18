export type AgentUiConfig = {
  messageStyle: "bubble-right" | "full-width";
  messageDensity: "relaxed" | "compact" | "dense";
  inputStyle: "rounded-sm" | "flat" | "bordered";
  sendButtonStyle: "circle-icon" | "pill-text" | "minimal";
  stopButtonStyle: "circle-square" | "pill-text";
  thinkingDisplay: "collapsed" | "streaming" | "hidden";
  codeActionDisplay: "diff-card" | "minimal" | "hidden";
  bashDisplay: "terminal-card" | "minimal" | "hidden";
  searchDisplay: "rich-group" | "minimal" | "hidden";
  showToolIcons: boolean;
  messageShadow: boolean;
  stickyUserMessages: boolean;
  showDateDivider: boolean;
  inputBarPlaceholder: string;
  toolCallStyle: "normal" | "compact";
  textContrast: "normal" | "high";
  showCopyButton: boolean;
  attachmentButtonStyle: "plus-circle" | "paperclip" | "hidden";
  attachmentButtonPosition: "left" | "right";
  modelSelectorPosition: "input-bar" | "hidden";
  modelSelectorDisplay: "popover" | "badge";
  modelSelectorSide: "left" | "right";
  modeSelectorPosition: "inline" | "popover" | "hidden";
  inputFill: boolean;
  inputShadow: boolean;
  showWindowChrome: boolean;
  attachmentPreviewStyle: "thumbnail" | "chip" | "hidden";
};

export const AGENT_UI_DEFAULTS: AgentUiConfig = {
  messageStyle: "bubble-right",
  messageDensity: "relaxed",
  inputStyle: "bordered",
  sendButtonStyle: "circle-icon",
  stopButtonStyle: "circle-square",
  thinkingDisplay: "collapsed",
  codeActionDisplay: "diff-card",
  bashDisplay: "terminal-card",
  searchDisplay: "rich-group",
  showToolIcons: false,
  messageShadow: false,
  stickyUserMessages: false,
  showDateDivider: false,
  inputBarPlaceholder: "Send a message...",
  toolCallStyle: "compact",
  textContrast: "normal",
  showCopyButton: true,
  attachmentButtonStyle: "hidden",
  attachmentButtonPosition: "left",
  modelSelectorPosition: "hidden",
  modelSelectorDisplay: "popover",
  modelSelectorSide: "right",
  modeSelectorPosition: "hidden",
  inputFill: false,
  inputShadow: false,
  showWindowChrome: false,
  attachmentPreviewStyle: "thumbnail",
};
