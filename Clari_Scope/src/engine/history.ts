import type { HistoryEntry, Item } from "@/types";
export function appendHistory(
  item: Item,
  action: string,
  previousValue: unknown,
  newValue: unknown,
  reason: string,
  actor = "engine",
  timestamp = new Date().toISOString(),
): Item {
  const entry: HistoryEntry = {
    timestamp,
    itemId: item.id,
    action,
    previousValue,
    newValue,
    quote: item.quote,
    sourceVersion: item.sourceVersion,
    source: { ...item.source },
    approvalState: item.approvalState,
    actor,
    reason,
  };
  return { ...item, history: [...item.history, entry] };
}
