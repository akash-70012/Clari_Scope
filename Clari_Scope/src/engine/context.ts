import type { Item } from "@/types";
import { appendHistory } from "./history";
export const negationPattern =
  /\b(?:don['’]t want|do not want|no need for|without|not required|skip|exclude|never|don['’]t need|no)\b/i;
export const conditionalPattern =
  /\b(?:if(?: we decide)?|maybe|might|possibly|later|depending on|once we|optional)\b/i;
export const hedgePattern = /\b(?:not sure about|unsure|thinking about)\b/i;
export function clauseFor(
  text: string,
  start: number,
  end: number,
): { text: string; start: number } {
  let left = start;
  let right = end;
  while (left > 0 && !/[.!?;\n,]/.test(text[left - 1] ?? "")) left--;
  while (right < text.length && !/[.!?;\n,]/.test(text[right] ?? "")) right++;
  // Coordinating clauses prevent "no login and add a gallery" from rejecting both.
  const before = text.slice(left, start);
  const boundary = /\b(?:but|and (?:add|include|we|it|I))\b/gi;
  const splits = [...before.matchAll(boundary)];
  const last = splits.at(-1);
  if (last) left += last.index + last[0].length;
  const after = text.slice(end, right);
  const next = /\b(?:but|and (?:add|include|we|it|I))\b/i.exec(after);
  if (next) right = end + next.index;
  return { text: text.slice(left, right), start: left };
}
export function contextualize(items: Item[], text: string): Item[] {
  return items.map((item) => {
    if (item.startOffset === null || item.endOffset === null) return item;
    const clause = clauseFor(text, item.startOffset, item.endOffset);
    const limit = item.category === "pages" && /\bno more than\b/i.test(clause.text);
    const negatives = limit
      ? []
      : [...clause.text.matchAll(new RegExp(negationPattern.source, "gi"))];
    const hedge = hedgePattern.test(clause.text);
    const conditional = conditionalPattern.test(clause.text);
    const ambiguous =
      negatives.length > 1 ||
      /\b(?:not without|don['’]t not|do not not|not unnecessary|not unneeded)\b/i.test(clause.text);
    let status: Item["status"] = "Confirmed";
    let ruleId = item.ruleId;
    let reason = "";
    if (item.ruleId === "deadline.vague_event") {
      status = "Unclear";
      reason = "An event name does not specify an exact date or duration.";
    } else if (ambiguous) {
      status = "Unclear";
      ruleId = "context.manual_review";
      reason = "needs manual review";
    } else if (hedge) {
      status = "Unclear";
      ruleId = "context.hedge";
      reason = "The client has not committed to this requirement.";
    } else if (negatives.length) {
      status = "Explicitly Rejected";
      ruleId = "context.negation";
      reason = "The client explicitly excluded this requirement.";
    } else if (conditional) {
      status = "Conditional";
      ruleId = "context.conditional";
      reason = "This requirement depends on a future decision or condition.";
    }
    if (status === "Confirmed") return item;
    const start =
      item.ruleId === "deadline.vague_event"
        ? item.startOffset
        : clause.start + (clause.text.match(/^\s*/)?.[0].length ?? 0);
    const end =
      item.ruleId === "deadline.vague_event"
        ? item.endOffset
        : clause.start + clause.text.trimEnd().length;
    const changed = {
      ...item,
      status,
      ruleId,
      reason,
      quote: text.slice(start, end),
      startOffset: start,
      endOffset: end,
    };
    return appendHistory(changed, "context.classify", item.status, status, reason);
  });
}
