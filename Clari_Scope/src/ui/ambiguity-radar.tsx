import { useState } from "react";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { useProject } from "@/store";
import { candidateMeanings } from "@/engine/ambiguity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard, OutlineButton } from "@/components/design-system";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "./status";

export function AmbiguityRadar({
  onJumpToCard,
  onNewRequest,
}: {
  onJumpToCard: (itemId: string) => void;
  onNewRequest?: (() => void) | undefined;
}) {
  const { state, propose } = useProject();
  const unclearItems = state.items.filter((i) => i.status === "Unclear");
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});

  if (unclearItems.length === 0) {
    return (
      <EmptyState
        title="No ambiguous wording detected"
        description="Every extracted phrase in this request was either concrete, conditional, or explicitly rejected."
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
    <div className="mt-6 space-y-4">
      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2.5 text-xs">
          <Sparkles size={15} className="text-indigo-500 shrink-0" />
          <span className="font-semibold text-foreground">The client decides, not the tool.</span>
          <span className="text-muted-foreground">
            Pick a candidate meaning or enter a custom interpretation. Items stay pending until
            approved.
          </span>
        </div>
        <span className="status-badge status-Unclear">{unclearItems.length} Unclear</span>
      </GlassCard>

      {unclearItems.map((item) => {
        const options = candidateMeanings(item);
        const customValue = customInputs[item.id] ?? "";
        const selected = item.proposedResolution ?? "";

        return (
          <article
            key={item.id}
            className="requirement requirement-Unclear space-y-4 cursor-default"
            aria-label={`Ambiguity: ${item.label}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-semibold text-sm text-foreground">
                    {item.label}
                  </h3>
                  <StatusBadge status={item.status} />
                  <span className="status-badge">
                    {item.approvalState === "approved" ? "Approved" : "Needs your approval"}
                  </span>
                </div>
                {item.quote && <p className="quote mt-2">“{item.quote}”</p>}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-8 rounded-xl"
                onClick={() => onJumpToCard(item.id)}
              >
                Jump to Evidence <ArrowUpRight size={13} />
              </Button>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-muted-foreground mb-2">
                Candidate meanings
              </legend>
              {options.map((option) => (
                <label
                  key={option}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                    selected === option
                      ? "border-indigo-500/60 bg-indigo-500/10 font-medium text-foreground"
                      : "border-border bg-card/50 hover:bg-muted/60"
                  }`}
                >
                  <input
                    type="radio"
                    name={`ambiguity-${item.id}`}
                    value={option}
                    checked={selected === option}
                    onChange={() => {
                      propose(item.id, option);
                      toast.success("Proposed resolution recorded (pending approval).");
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Input
                value={customValue}
                onChange={(e) =>
                  setCustomInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                placeholder="Or enter a custom client-confirmed meaning…"
                className="flex-1 min-w-[200px] h-9 text-xs rounded-xl"
                aria-label={`Custom meaning for ${item.label}`}
              />
              <OutlineButton
                size="sm"
                disabled={!customValue.trim()}
                onClick={() => {
                  propose(item.id, customValue.trim());
                  toast.success("Custom resolution recorded (pending approval).");
                }}
              >
                Set custom meaning
              </OutlineButton>
            </div>

            {item.proposedResolution && (
              <p className="text-xs text-indigo-600 dark:text-indigo-400">
                Proposed resolution:{" "}
                <span className="font-semibold">{item.proposedResolution}</span> (still{" "}
                {item.approvalState})
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
