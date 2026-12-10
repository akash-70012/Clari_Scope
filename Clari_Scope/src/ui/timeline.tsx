import { History } from "lucide-react";
import { useProject } from "@/store";

export function Timeline() {
  const { state } = useProject();
  const entries = state.decisionLog;

  if (entries.length === 0) {
    return (
      <div className="py-16 text-center border border-border rounded-md bg-card mt-6">
        <History size={28} className="mx-auto text-muted-foreground mb-3" />
        <h2 className="font-semibold text-base">No timeline entries yet</h2>
        <p className="text-xs text-muted-foreground mt-2">
          Every extraction, context classification, edit, and approval decision is recorded here
          chronologically.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3" aria-label="Requirement timeline">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <History size={15} className="text-primary" />
          Chronological Decision Log (Read-only)
        </h2>
        <span className="provenance">{entries.length} ENTRIES</span>
      </div>

      <ol className="space-y-2">
        {entries.map((entry, idx) => (
          <li
            key={`${entry.timestamp}-${entry.itemId}-${entry.action}-${idx}`}
            className="p-4 border border-border rounded-md bg-card text-xs space-y-1.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-primary">{entry.action}</span>
                <span className="provenance">actor: {entry.actor}</span>
                <span className="provenance">v{entry.sourceVersion}</span>
                <span className="status-badge">{entry.approvalState}</span>
              </div>
              <time className="provenance">{new Date(entry.timestamp).toLocaleString()}</time>
            </div>
            <p className="text-muted-foreground">{entry.reason}</p>
            <div className="flex flex-wrap gap-3 text-[11px]">
              <span>
                <span className="text-muted-foreground">From:</span>{" "}
                {entry.previousValue === null ? "null" : String(entry.previousValue)}
              </span>
              <span>
                <span className="text-muted-foreground">To:</span>{" "}
                {entry.newValue === null ? "null" : String(entry.newValue)}
              </span>
            </div>
            {entry.quote && <p className="quote my-1 text-xs">“{entry.quote}”</p>}
            <div className="provenance">item: {entry.itemId}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
