import type { Item, SourceText } from "@/types";
import { assertSubstring } from "./extract";
import { allowedCategories } from "./templates";
import { clauseFor, negationPattern, conditionalPattern, hedgePattern } from "./context";
import { ambiguityRules } from "./ambiguity";
import { appendHistory } from "./history";
import { getSourceText } from "./source";
export interface ShieldResult {
  ok: boolean;
  failedLayer: 1 | 2 | 3 | 4 | 5 | null;
  reason: string;
}
export function shield(item: Item, sources: SourceText[]): ShieldResult {
  const source = getSourceText({ sourceTexts: sources }, item.sourceVersion);
  if (!source || !assertSubstring(item, source.text))
    return {
      ok: false,
      failedLayer: 1,
      reason: "Quote or offsets do not match the original source.",
    };
  if (!allowedCategories.has(item.category))
    return {
      ok: false,
      failedLayer: 2,
      reason: "Category is not in the typed template configuration.",
    };
  const kindValid =
    item.source.type === "manual"
      ? ["initial", "reply", "manual"].includes(source.kind)
      : item.source.type === source.kind;
  if (
    !item.ruleId ||
    !item.source ||
    !["initial", "reply", "manual"].includes(item.source.type) ||
    !kindValid ||
    (item.source.type === "reply" &&
      (!Number.isInteger(item.source.replyNumber) || (item.source.replyNumber ?? 0) < 1))
  )
    return {
      ok: false,
      failedLayer: 3,
      reason: "Source provenance is incomplete or inconsistent.",
    };
  if (item.status === "Confirmed" && item.startOffset !== null && item.endOffset !== null) {
    const clause = clauseFor(source.text, item.startOffset, item.endOffset).text;
    const limit = item.category === "pages" && /\bno more than\b/i.test(clause);
    const vague = ambiguityRules.some((r) =>
      new RegExp(r.pattern.source, "i").test(item.quote ?? ""),
    );
    if (
      (!limit && negationPattern.test(clause)) ||
      conditionalPattern.test(clause) ||
      hedgePattern.test(clause) ||
      vague
    )
      return {
        ok: false,
        failedLayer: 4,
        reason: "Negated, conditional, hedged, or ambiguous evidence cannot be Confirmed.",
      };
  }
  if (item.approvalState !== "approved")
    return {
      ok: false,
      failedLayer: 5,
      reason: "Human approval is required before this item enters active scope.",
    };
  if (item.status !== "Confirmed")
    return {
      ok: false,
      failedLayer: 5,
      reason: "Only explicitly stated, approved requirements can enter active scope.",
    };
  return { ok: true, failedLayer: null, reason: "All five integrity layers pass." };
}
export function enforceShield(
  item: Item,
  sources: SourceText[],
): { item: Item; blocked: boolean; result: ShieldResult } {
  const result = shield(item, sources);
  if (result.failedLayer === 2 || result.failedLayer === 3)
    return {
      item: appendHistory(
        { ...item, status: "Unclear", approvalState: "needs_clarification", reason: result.reason },
        "shield.block",
        item.status,
        "Unclear",
        result.reason,
      ),
      blocked: true,
      result,
    };
  if (result.failedLayer === 1 || result.failedLayer === 4)
    return {
      item: appendHistory(
        { ...item, status: "Unclear", approvalState: "needs_clarification", reason: result.reason },
        "shield.demote",
        item.status,
        "Unclear",
        result.reason,
      ),
      blocked: false,
      result,
    };
  return {
    item:
      result.failedLayer === 5
        ? appendHistory(
            item,
            "shield.pending_approval",
            item.approvalState,
            item.approvalState,
            result.reason,
          )
        : item,
    blocked: false,
    result,
  };
}
export function activeScope(items: Item[], sources: SourceText[]): Item[] {
  return items.filter((item) => shield(item, sources).ok);
}
