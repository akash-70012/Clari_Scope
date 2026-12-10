import { useState } from "react";
import { Radio, Sparkles, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { useProject } from "@/store";
import { candidateMeanings } from "@/engine/ambiguity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "./status";

export function AmbiguityRadar({ onJumpToCard }: { onJumpToCard: (itemId: string) => void }) {
  const { state, propose } = useProject();
  const unclearItems = state.items.filter((i) => i.status === "Unclear");
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});

  if (unclearItems.length === 0) {
    return (
      <div className="py-16 text-center border border-border rounded-md bg-card mt-6">
        <Radio size={28} className="mx-auto text-muted-foreground mb-3" />
        <h2 className="font-semibold text-base">No ambiguous wording detected</h2>
        <p className="text-xs text-muted-foreground mt-2 max-w-md mx-auto">
          Every extracted phrase in this request was either concrete, conditional, or explicitly
          rejected.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-md border border-border bg-secondary/50">
        <div className="flex items-center gap-2 text-xs">
          <Sparkles size={14} className="text-primary shrink-0" />
          <span className="font-medium">The client decides, not the tool.</span>
          <span className="text-muted-foreground">
            Pick a candidate meaning or enter a custom interpretation. Items stay pending until
            approved.
          </span>
        </div>
        <span className="status-badge status-Unclear">{unclearItems.length} Unclear</span>
      </div>

      {unclearItems.map((item) => {
        const options = candidateMeanings(item);
        const customValue = customInputs[item.id] ?? "";
        const selected = item.proposedResolution ?? "";

        return (
          <article
            key={item.id}
            className="p-5 rounded-md border border-border bg-card space-y-4"
            aria-label={`Ambiguity: ${item.label}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-sm">{item.label}</h3>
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
                className="text-xs h-7"
                onClick={() => onJumpToCard(item.id)}
              >
                Jump to Evidence <ArrowUpRight size={12} />
              </Button>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-muted-foreground mb-2">
                Candidate meanings
              </legend>
              {options.map((option) => (
                <label
                  key={option}
                  className={`flex items-center gap-3 p-3 rounded border text-xs cursor-pointer transition-colors ${
                    selected === option
                      ? "border-primary bg-accent/40 font-medium"
                      : "border-border hover:bg-secondary/40"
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
                className="flex-1 min-w-[200px] h-8 text-xs"
                aria-label={`Custom meaning for ${item.label}`}
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                disabled={!customValue.trim()}
                onClick={() => {
                  propose(item.id, customValue.trim());
                  toast.success("Custom resolution recorded (pending approval).");
                }}
              >
                Set custom meaning
              </Button>
            </div>

            {item.proposedResolution && (
              <p className="text-xs text-primary">
                Proposed resolution: <span className="font-medium">{item.proposedResolution}</span>{" "}
                (still {item.approvalState})
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
