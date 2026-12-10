export const projectTypes = ["Website", "E-commerce", "Mobile App", "UI/UX"] as const;
export type ProjectType = (typeof projectTypes)[number];
export const statuses = [
  "Confirmed",
  "Unclear",
  "Missing",
  "Conditional",
  "Explicitly Rejected",
  "Conflict Detected",
] as const;
export type Status = (typeof statuses)[number];
export type BlockLevel = "blocks_quote" | "blocks_design_dev" | "nice_to_know";
export type ApprovalState = "pending" | "approved" | "rejected" | "needs_clarification";
export interface Provenance {
  type: "initial" | "reply" | "manual";
  replyNumber?: number;
}
export interface HistoryEntry {
  timestamp: string;
  itemId: string;
  action: string;
  previousValue: unknown;
  newValue: unknown;
  quote: string | null;
  sourceVersion: number;
  source: Provenance;
  approvalState: ApprovalState;
  actor: string;
  reason: string;
}
export interface Item {
  id: string;
  category: string;
  status: Status;
  label: string;
  value: string | number;
  quote: string | null;
  startOffset: number | null;
  endOffset: number | null;
  sourceVersion: number;
  source: Provenance;
  approvalState: ApprovalState;
  ruleId: string;
  reason?: string;
  blockLevel?: BlockLevel;
  whyItMatters?: string;
  proposedResolution?: string;
  linkedTo?: string;
  history: HistoryEntry[];
}
export interface SourceText {
  version: number;
  kind: "initial" | "reply" | "manual";
  text: string;
  createdAt: string;
}
export interface ProjectState {
  projectType: ProjectType;
  sourceTexts: SourceText[];
  items: Item[];
  replies: SourceText[];
  decisionLog: HistoryEntry[];
  baselines: unknown[];
}
