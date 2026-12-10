import { projectTypes, statuses, type ProjectState, type Item, type SourceText } from "@/types";
import { getSourceText } from "@/engine/source";
export const STORAGE_KEY = "clariscope.v1";
export const emptyState = (): ProjectState => ({
  projectType: "Website",
  sourceTexts: [],
  items: [],
  replies: [],
  decisionLog: [],
  baselines: [],
});
const obj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const provenance = (v: unknown) =>
  obj(v) &&
  ["initial", "reply", "manual"].includes(String(v["type"])) &&
  (v["type"] !== "reply" ||
    (typeof v["replyNumber"] === "number" &&
      Number.isInteger(v["replyNumber"]) &&
      v["replyNumber"] > 0));
const history = (v: unknown) =>
  obj(v) &&
  typeof v["timestamp"] === "string" &&
  typeof v["itemId"] === "string" &&
  typeof v["action"] === "string" &&
  "previousValue" in v &&
  "newValue" in v &&
  (typeof v["quote"] === "string" || v["quote"] === null) &&
  typeof v["sourceVersion"] === "number" &&
  provenance(v["source"]) &&
  ["pending", "approved", "rejected", "needs_clarification"].includes(String(v["approvalState"])) &&
  typeof v["actor"] === "string" &&
  typeof v["reason"] === "string";
function isSource(v: unknown): v is SourceText {
  return (
    obj(v) &&
    typeof v["version"] === "number" &&
    Number.isInteger(v["version"]) &&
    v["version"] > 0 &&
    ["initial", "reply", "manual"].includes(String(v["kind"])) &&
    typeof v["text"] === "string" &&
    typeof v["createdAt"] === "string"
  );
}
function isItem(v: unknown): v is Item {
  return (
    obj(v) &&
    typeof v["id"] === "string" &&
    typeof v["category"] === "string" &&
    statuses.some((s) => s === v["status"]) &&
    typeof v["label"] === "string" &&
    (typeof v["value"] === "string" || typeof v["value"] === "number") &&
    (v["quote"] === null || typeof v["quote"] === "string") &&
    (v["startOffset"] === null || typeof v["startOffset"] === "number") &&
    (v["endOffset"] === null || typeof v["endOffset"] === "number") &&
    typeof v["sourceVersion"] === "number" &&
    provenance(v["source"]) &&
    ["pending", "approved", "rejected", "needs_clarification"].includes(
      String(v["approvalState"]),
    ) &&
    typeof v["ruleId"] === "string" &&
    Array.isArray(v["history"]) &&
    v["history"].every(history)
  );
}
export function safeLoad(raw: string | null): { state: ProjectState; recovery: string | null } {
  if (raw === null) return { state: emptyState(), recovery: null };
  try {
    const v: unknown = JSON.parse(raw);
    if (
      !obj(v) ||
      !projectTypes.some((t) => t === v["projectType"]) ||
      !Array.isArray(v["sourceTexts"]) ||
      !v["sourceTexts"].every(isSource) ||
      !Array.isArray(v["items"]) ||
      !v["items"].every(isItem) ||
      !Array.isArray(v["replies"]) ||
      !v["replies"].every(isSource) ||
      !Array.isArray(v["decisionLog"]) ||
      !v["decisionLog"].every(history) ||
      !Array.isArray(v["baselines"])
    )
      throw new Error("Invalid saved request");
    const state = v as unknown as ProjectState;
    if (
      new Set(state.sourceTexts.map((s) => s.version)).size !== state.sourceTexts.length ||
      state.items.some((i) => !getSourceText(state, i.sourceVersion))
    )
      throw new Error("Invalid source references");
    return { state, recovery: null };
  } catch {
    return {
      state: emptyState(),
      recovery:
        "Your saved request could not be recovered. A fresh workspace is ready; please paste the original request again.",
    };
  }
}
