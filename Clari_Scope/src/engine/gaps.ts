import type { Item, ProjectType } from "@/types";
import { templates, isApplicable } from "./templates";
export function gaps(
  items: Item[],
  text: string,
  projectType: ProjectType,
  sourceVersion = 1,
): Item[] {
  const missing: Item[] = [];
  for (const field of templates[projectType]) {
    if (!isApplicable(field, items, text)) continue;
    // Vague wording is not a concrete page list, deadline, or design reference.
    const covered = items.some(
      (item) =>
        ["Confirmed", "Unclear"].includes(item.status) &&
        item.category === field.category &&
        !item.ruleId.startsWith("ambiguity.") &&
        item.ruleId !== "deadline.vague_event",
    );
    if (covered) continue;
    missing.push({
      id: `v${sourceVersion}:gap.${field.category}`,
      category: field.category,
      status: "Missing",
      label: field.label,
      value: "To be confirmed",
      quote: null,
      startOffset: null,
      endOffset: null,
      sourceVersion,
      source: { type: "initial" },
      approvalState: "needs_clarification",
      ruleId: `gap.${field.category}`,
      reason: "No explicit source evidence covers this template field.",
      blockLevel: field.blockLevel,
      whyItMatters: field.whyItMatters,
      history: [],
    });
  }
  return missing;
}
