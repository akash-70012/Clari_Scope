import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  CircleHelp,
  Ban,
  GitBranch,
  Pencil,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import type { Item } from "@/types";
import { useProject } from "@/store";
import { questions } from "@/engine/questions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/design-system";
import { StatusBadge } from "./status";

function BriefItemRow({
  item,
  onJumpToEvidence,
}: {
  item: Item;
  onJumpToEvidence: (itemId: string) => void;
}) {
  const { edit } = useProject();
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(item.label);
  const [value, setValue] = useState(String(item.value));

  const saveEdit = () => {
    if (!value.trim()) {
      toast.error("Value cannot be empty.");
      return;
    }
    edit(item.id, label, value, "Inline edit from Living Brief");
    setEditing(false);
    toast.success("Interpretation updated and logged to timeline.");
  };

  return (
    <GlassCard className="p-4 rounded-xl space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1 flex-1 min-w-[200px]">
          {editing ? (
            <div className="flex flex-wrap gap-2 items-center">
              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="h-7 text-xs w-44"
                aria-label="Edit label"
              />
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="h-7 text-xs flex-1 min-w-[160px]"
                aria-label="Edit value"
              />
              <Button size="sm" className="h-7 text-xs" onClick={saveEdit}>
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => {
                  setLabel(item.label);
                  setValue(String(item.value));
                  setEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{item.label}</span>
              <span className="text-xs text-muted-foreground">— {String(item.value)}</span>
              <StatusBadge status={item.status} />
            </div>
          )}
          {item.quote ? (
            <button
              type="button"
              onClick={() => onJumpToEvidence(item.id)}
              className="text-left text-xs text-muted-foreground hover:text-primary flex items-center gap-1 mt-1"
            >
              <span>“{item.quote}”</span>
              <ArrowUpRight size={11} className="shrink-0" />
            </button>
          ) : (
            <p className="text-xs text-muted-foreground">To be confirmed (no quote)</p>
          )}
        </div>
        {!editing && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs"
            onClick={() => setEditing(true)}
            aria-label={`Edit ${item.label}`}
          >
            <Pencil size={12} /> Edit
          </Button>
        )}
      </div>
    </GlassCard>
  );
}

export function LivingBrief({ onJumpToEvidence }: { onJumpToEvidence: (itemId: string) => void }) {
  const { state } = useProject();
  const openQuestions = questions(state.items, state.projectType);

  // Confirmed Scope: approved only, and never negated/conditional/hedged
  const confirmedScope = state.items.filter(
    (i) => i.status === "Confirmed" && i.approvalState === "approved",
  );
  const explicitExclusions = state.items.filter(
    (i) => i.status === "Explicitly Rejected" || i.approvalState === "rejected",
  );
  const conditionalItems = state.items.filter(
    (i) => i.status === "Conditional" && i.approvalState !== "rejected",
  );
  const pendingDecisions = state.items.filter(
    (i) =>
      i.approvalState !== "approved" &&
      i.approvalState !== "rejected" &&
      i.status !== "Explicitly Rejected" &&
      i.status !== "Conditional",
  );

  const sections = [
    {
      title: "Confirmed Scope",
      subtitle: "Approved requirements backed by verbatim client quotes.",
      icon: CheckCircle2,
      items: confirmedScope,
      empty: "No approved requirements yet. Approve Confirmed items in Evidence Lens.",
    },
    {
      title: "Pending Decisions",
      subtitle: "Extracted, unclear, or missing items awaiting human approval or clarification.",
      icon: Clock,
      items: pendingDecisions,
      empty: "No pending decisions.",
    },
    {
      title: "Explicit Exclusions",
      subtitle: "Features or items declined by the client or rejected during review.",
      icon: Ban,
      items: explicitExclusions,
      empty: "No explicit exclusions.",
    },
    {
      title: "Conditional Items",
      subtitle: "Items dependent on a future decision; excluded from confirmed scope.",
      icon: GitBranch,
      items: conditionalItems,
      empty: "No conditional items.",
    },
  ];

  return (
    <div className="mt-6 space-y-8">
      {sections.map((section) => {
        const Icon = section.icon;
        return (
          <section key={section.title} className="space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-2">
                <Icon size={16} className="text-primary" />
                <h2 className="font-semibold text-sm">{section.title}</h2>
                <span className="status-badge">{section.items.length}</span>
              </div>
              <span className="text-xs text-muted-foreground hidden sm:inline">
                {section.subtitle}
              </span>
            </div>
            {section.items.length === 0 ? (
              <p className="text-xs text-muted-foreground py-3">{section.empty}</p>
            ) : (
              <div className="space-y-2">
                {section.items.map((item) => (
                  <BriefItemRow key={item.id} item={item} onJumpToEvidence={onJumpToEvidence} />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <CircleHelp size={16} className="text-primary" />
            <h2 className="font-semibold text-sm">Open Questions</h2>
            <span className="status-badge">{openQuestions.length}</span>
          </div>
          <span className="text-xs text-muted-foreground hidden sm:inline">
            Deduplicated by topic from Unclear and Missing items.
          </span>
        </div>
        {openQuestions.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3">No open questions.</p>
        ) : (
          <div className="space-y-2">
            {openQuestions.map((q) => (
              <div key={q.id} className="p-4 border border-border rounded-md bg-card">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm">{q.text}</span>
                  <span className="provenance shrink-0">{q.blockLevel.replaceAll("_", " ")}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{q.whyItMatters}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
