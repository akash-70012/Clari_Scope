import { History } from "lucide-react";
import { useProject } from "@/store";
import { GlassCard, OutlineButton } from "@/components/design-system";
import { EmptyState } from "@/components/empty-state";

export function Timeline({ onNewRequest }: { onNewRequest?: (() => void) | undefined }) {
  const { state } = useProject();
  const entries = state.decisionLog;

  if (entries.length === 0) {
    return (
      <EmptyState
        title="No timeline entries yet"
        description="Every extraction, context classification, edit, and approval decision is recorded here chronologically."
        action={
          onNewRequest ? (
            <OutlineButton size="sm" onClick={onNewRequest}>
              + New request
            </OutlineButton>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="mt-6 space-y-4" aria-label="Requirement timeline">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-display font-semibold text-sm flex items-center gap-2">
          <History size={16} className="text-indigo-500" />
          Chronological Decision Log (Read-only)
        </h2>
        <span className="provenance">{entries.length} ENTRIES</span>
      </div>

      <ol className="space-y-3">
        {entries.map((entry, idx) => (
          <li key={`${entry.timestamp}-${entry.itemId}-${entry.action}-${idx}`}>
            <GlassCard className="p-4 text-xs space-y-2 rounded-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {entry.action}
                  </span>
                  <span className="provenance">actor: {entry.actor}</span>
                  <span className="provenance">v{entry.sourceVersion}</span>
                  <span className="status-badge">{entry.approvalState}</span>
                </div>
                <time className="provenance">{new Date(entry.timestamp).toLocaleString()}</time>
              </div>
              <p className="text-muted-foreground">{entry.reason}</p>
              <div className="flex flex-wrap gap-4 text-[11px]">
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
            </GlassCard>
          </li>
        ))}
      </ol>
    </div>
  );
}
