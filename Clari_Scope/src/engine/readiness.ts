import { statuses, type Item, type ProjectType, type Status } from "@/types";
import { questions } from "./questions";
export function readiness(items: Item[], projectType: ProjectType) {
  const open = questions(items, projectType);
  const quoteBlockers = open.filter((q) => q.blockLevel === "blocks_quote");
  const conflicts = items.filter((i) => i.status === "Conflict Detected");
  const pending = items.filter((i) => i.status === "Confirmed" && i.approvalState !== "approved");
  const count = quoteBlockers.length + conflicts.length;
  const counts = Object.fromEntries(
    statuses.map((status) => [status, items.filter((item) => item.status === status).length]),
  ) as Record<Status, number>;
  const designOpen = open.filter((q) => q.blockLevel === "blocks_design_dev").length;
  return {
    ready: count === 0 && pending.length === 0,
    verdict: count === 0 && pending.length === 0 ? "Ready" : `Not ready (${count} blockers)`,
    blockers: quoteBlockers,
    blockerNames: [
      ...quoteBlockers.map((question) => question.topic.replaceAll("_", " ")),
      ...conflicts.map((item) => item.label),
    ],
    counts,
    conflicts,
    pending: pending.length,
    designOpen,
    designMessage: `${designOpen} design/dev items still open`,
  };
}
