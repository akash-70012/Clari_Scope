import type { Item, ProjectState } from "@/types";
import { questions } from "./questions";

function formatItemLine(item: Item): string {
  const quotePart = item.quote ? ` — Quote: "${item.quote}"` : " — To be confirmed";
  const valuePart =
    item.value !== item.label && item.value !== "To be confirmed" ? ` (${String(item.value)})` : "";
  return `- **${item.label}**${valuePart} [${item.category}]${quotePart}`;
}

export function exportMarkdown(state: ProjectState): string {
  const confirmed = state.items.filter(
    (i) => i.status === "Confirmed" && i.approvalState === "approved",
  );
  const exclusions = state.items.filter(
    (i) => i.status === "Explicitly Rejected" || i.approvalState === "rejected",
  );
  const conditional = state.items.filter(
    (i) => i.status === "Conditional" && i.approvalState !== "rejected",
  );
  const pending = state.items.filter(
    (i) =>
      i.approvalState !== "approved" &&
      i.approvalState !== "rejected" &&
      i.status !== "Explicitly Rejected" &&
      i.status !== "Conditional",
  );
  const openQuestions = questions(state.items, state.projectType);

  const section = (title: string, lines: string[], empty: string) => [
    `## ${title}`,
    ...(lines.length ? lines : [`_${empty}_`]),
    "",
  ];

  return [
    `# ClariScope Living Project Brief (${state.projectType})`,
    "",
    ...section(
      "1. Confirmed Scope (Approved)",
      confirmed.map(formatItemLine),
      "No approved requirements yet.",
    ),
    ...section("2. Pending Decisions", pending.map(formatItemLine), "No pending decisions."),
    ...section(
      "3. Open Questions",
      openQuestions.map(
        (q, idx) =>
          `${idx + 1}. [${q.blockLevel.replaceAll("_", " ")}] ${q.text} — _Why it matters: ${q.whyItMatters}_`,
      ),
      "No open questions.",
    ),
    ...section("4. Explicit Exclusions", exclusions.map(formatItemLine), "No explicit exclusions."),
    ...section("5. Conditional Items", conditional.map(formatItemLine), "No conditional items."),
  ].join("\n");
}

export function exportJson(state: ProjectState): string {
  return JSON.stringify(state, null, 2);
}
