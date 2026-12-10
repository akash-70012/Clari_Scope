import { useState } from "react";
import {
  ArrowRight,
  CircleHelp,
  ShieldCheck,
  Check,
  X,
  Pencil,
  Clock,
  MessageCircleQuestion,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useProject } from "@/store";
import { statuses, type Item } from "@/types";
import { readiness } from "@/engine/readiness";
import { assertSubstring } from "@/engine/extract";
import { getSourceText } from "@/engine/source";
import { StatusBadge, jump } from "./status";
import { Evidence } from "./evidence";
import { AmbiguityRadar } from "./ambiguity-radar";
import { LivingBrief } from "./living-brief";
import { Timeline } from "./timeline";

type ReviewTab = "evidence" | "ambiguity" | "brief" | "timeline";
type ScopeFilter = "all" | "in_scope" | "pending" | "excluded";

function matchesScopeFilter(item: Item, filter: ScopeFilter): boolean {
  if (filter === "all") return true;
  if (filter === "in_scope")
    return item.approvalState === "approved" && item.status !== "Explicitly Rejected";
  if (filter === "excluded")
    return item.approvalState === "rejected" || item.status === "Explicitly Rejected";
  return (
    (item.approvalState === "pending" || item.approvalState === "needs_clarification") &&
    item.status !== "Explicitly Rejected"
  );
}

export function Review({ onAsk }: { onAsk: () => void }) {
  const { state, approve, reject, clarify, pending, edit } = useProject();
  const [tab, setTab] = useState<ReviewTab>("evidence");
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editValue, setEditValue] = useState("");

  const report = readiness(state.items, state.projectType);
  const source = getSourceText(state, 1);
  if (!source) return null;

  const filteredItems = state.items.filter((i) => matchesScopeFilter(i, scopeFilter));

  const startEdit = (item: Item) => {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditValue(item.value === "To be confirmed" ? "" : String(item.value));
  };

  const saveEdit = (item: Item) => {
    if (!editValue.trim()) {
      toast.error("Please enter a concrete value before saving.");
      return;
    }
    edit(item.id, editLabel, editValue.trim(), "Edited interpretation in Review");
    setEditingId(null);
    toast.success("Interpretation updated and logged.");
  };

  const jumpToCard = (itemId: string) => {
    setTab("evidence");
    setScopeFilter("all");
    setTimeout(() => jump(`card-${itemId}`), 50);
  };

  const scopeTabs: { id: ScopeFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: state.items.length },
    {
      id: "in_scope",
      label: "In scope",
      count: state.items.filter((i) => matchesScopeFilter(i, "in_scope")).length,
    },
    {
      id: "pending",
      label: "Pending",
      count: state.items.filter((i) => matchesScopeFilter(i, "pending")).length,
    },
    {
      id: "excluded",
      label: "Excluded",
      count: state.items.filter((i) => matchesScopeFilter(i, "excluded")).length,
    },
  ];

  const reviewTabs: { id: ReviewTab; label: string }[] = [
    { id: "evidence", label: "Evidence Lens" },
    { id: "ambiguity", label: `Ambiguity Radar (${report.counts.Unclear})` },
    { id: "brief", label: "Living Brief" },
    { id: "timeline", label: `Timeline (${state.decisionLog.length})` },
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Step 03 / Review</div>
          <h1 className="page-title">Evidence Lens</h1>
        </div>
        <Button onClick={onAsk}>
          Client questions
          <ArrowRight />
        </Button>
      </div>

      <section className="readiness" aria-label="Readiness">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow">Scope readiness</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  aria-label="How is this calculated?"
                >
                  <CircleHelp size={13} />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="text-xs leading-relaxed">
                Blockers = unresolved Blocks-Quote topics, counted once each, plus open conflicts.
                Ready also requires every Confirmed item to be approved via the Human Approval Gate.
                Confirmed means explicitly stated by the client, not agreed.
              </PopoverContent>
            </Popover>
          </div>
          <h2 className="text-lg font-semibold">{report.verdict}</h2>
          <p className="text-xs text-muted-foreground mt-2">{report.designMessage}</p>
        </div>
        <div>
          <div className="eyebrow mb-3">Quote blockers</div>
          <div className="flex flex-wrap gap-x-2 gap-y-1">
            {report.blockers.map((q) => (
              <Button
                key={q.id}
                variant="link"
                size="sm"
                className="p-0 h-auto text-xs"
                onClick={() =>
                  jumpToCard(
                    q.itemIds.find(
                      (id) => state.items.find((i) => i.id === id)?.status === "Missing",
                    ) ??
                      q.itemIds[0] ??
                      "",
                  )
                }
              >
                {q.topic.replaceAll("_", " ")}
              </Button>
            ))}
            {report.conflicts.map((i) => (
              <Button key={i.id} variant="link" size="sm" onClick={() => jumpToCard(i.id)}>
                {i.label}
              </Button>
            ))}
            {!report.blockers.length && !report.conflicts.length && (
              <span className="text-xs text-muted-foreground">No unresolved quote topics</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3">
            <ShieldCheck size={13} />
            {report.pending} Confirmed items awaiting human approval
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 mt-5" aria-label="Requirement counts">
        {statuses
          .filter((s) => state.items.some((i) => i.status === s))
          .map((status) => (
            <StatusBadge
              key={status}
              status={status}
              count={state.items.filter((i) => i.status === status).length}
            />
          ))}
      </div>

      <div
        className="flex flex-wrap gap-2 mt-6 border-b border-border pb-3"
        role="tablist"
        aria-label="Review views"
      >
        {reviewTabs.map((t) => (
          <Button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            variant={tab === t.id ? "default" : "outline"}
            size="sm"
            className="text-xs"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === "ambiguity" && <AmbiguityRadar onJumpToCard={jumpToCard} />}
      {tab === "brief" && <LivingBrief onJumpToEvidence={jumpToCard} />}
      {tab === "timeline" && <Timeline />}

      {tab === "evidence" && (
        <>
          <div className="flex flex-wrap gap-2 mt-5" role="tablist" aria-label="Scope filter tabs">
            {scopeTabs.map((st) => (
              <Button
                key={st.id}
                role="tab"
                aria-selected={scopeFilter === st.id}
                variant={scopeFilter === st.id ? "secondary" : "ghost"}
                size="sm"
                className="text-xs h-8"
                onClick={() => setScopeFilter(st.id)}
              >
                {st.label} <span className="ml-1.5 opacity-70">({st.count})</span>
              </Button>
            ))}
          </div>

          <div className="evidence-layout">
            <Evidence source={source} items={state.items} />
            <section aria-label="Requirement cards">
              {filteredItems.length === 0 ? (
                <div className="p-8 text-center border border-border rounded-md bg-card text-xs text-muted-foreground">
                  No items in this view.
                </div>
              ) : (
                statuses.map((status) => {
                  const group = filteredItems.filter((i) => i.status === status);
                  if (!group.length) return null;
                  return (
                    <div key={status} className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xs font-semibold">{status}</h2>
                        <span className="provenance">{group.length} ITEMS</span>
                      </div>
                      {group.map((item) => {
                        const sourceText = getSourceText(state, item.sourceVersion)?.text ?? "";
                        const verified = assertSubstring(item, sourceText);
                        const isMissingUnfilled =
                          item.status === "Missing" &&
                          (item.value === "To be confirmed" || !String(item.value).trim());
                        const isEditing = editingId === item.id;

                        return (
                          <article
                            id={`card-${item.id}`}
                            key={item.id}
                            className="requirement"
                            tabIndex={0}
                            aria-label={`${item.label}, ${item.status}`}
                            onClick={() => item.quote && jump(`evidence-${item.id}`)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && item.quote) jump(`evidence-${item.id}`);
                            }}
                          >
                            <div className="flex justify-between gap-3 items-start flex-wrap">
                              <h3 className="font-medium">
                                {item.label}
                                {item.value !== item.label && item.value !== "To be confirmed" && (
                                  <span className="text-xs text-muted-foreground font-normal ml-2">
                                    ({String(item.value)})
                                  </span>
                                )}
                              </h3>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  title={
                                    item.status === "Confirmed"
                                      ? "Confirmed means explicitly stated by the client, not agreed. Approve it to put it in scope."
                                      : undefined
                                  }
                                >
                                  <StatusBadge status={item.status} />
                                </span>
                                <span className="status-badge">
                                  {item.approvalState.replaceAll("_", " ")}
                                </span>
                              </div>
                            </div>

                            <div className="eyebrow mt-2">{item.category.replaceAll("_", " ")}</div>

                            <p className="quote">
                              {item.quote ? `“${item.quote}”` : String(item.value)}
                            </p>

                            {item.proposedResolution && (
                              <p className="text-xs text-primary mb-2">
                                Proposed meaning: {item.proposedResolution}
                              </p>
                            )}

                            {item.reason && (
                              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                                {item.reason}
                              </p>
                            )}

                            <div className="provenance">
                              {item.source.type} · v{item.sourceVersion} · {item.ruleId}
                              {item.startOffset !== null
                                ? ` · [${item.startOffset}, ${item.endOffset})`
                                : ""}
                            </div>

                            {item.quote && (
                              <p
                                className={`text-[10px] mt-2 ${
                                  verified ? "text-primary" : "text-destructive"
                                }`}
                              >
                                {verified
                                  ? "Quote verified ✓"
                                  : "Evidence mismatch — demoted to Unclear"}
                              </p>
                            )}

                            {isEditing ? (
                              <div
                                className="mt-3 pt-3 border-t border-border space-y-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex flex-wrap gap-2">
                                  <Input
                                    value={editLabel}
                                    onChange={(e) => setEditLabel(e.target.value)}
                                    placeholder="Label"
                                    className="h-7 text-xs w-40"
                                    aria-label="Edit label"
                                  />
                                  <Input
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    placeholder="Enter concrete value…"
                                    className="h-7 text-xs flex-1 min-w-[140px]"
                                    aria-label="Edit value"
                                  />
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() => saveEdit(item)}
                                  >
                                    Save
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 text-xs"
                                    onClick={() => setEditingId(null)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div
                                className="mt-3 pt-3 border-t border-border flex flex-wrap gap-1.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Button
                                  size="sm"
                                  variant={
                                    item.approvalState === "approved" ? "default" : "outline"
                                  }
                                  className="h-7 text-[11px] px-2"
                                  disabled={isMissingUnfilled}
                                  title={
                                    isMissingUnfilled
                                      ? "Enter a concrete value via Edit before approving"
                                      : "Approve for active scope"
                                  }
                                  onClick={() => {
                                    approve(item.id);
                                    toast.success(`Approved "${item.label}".`);
                                  }}
                                >
                                  <Check size={12} /> Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant={
                                    item.approvalState === "rejected" ? "destructive" : "outline"
                                  }
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    reject(item.id);
                                    toast.success(`Moved "${item.label}" to Explicit Exclusions.`);
                                  }}
                                >
                                  <X size={12} /> Reject
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => startEdit(item)}
                                >
                                  <Pencil size={12} /> Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant={
                                    item.approvalState === "needs_clarification"
                                      ? "secondary"
                                      : "outline"
                                  }
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    clarify(item.id);
                                    toast.success(`Marked "${item.label}" for clarification.`);
                                  }}
                                >
                                  <MessageCircleQuestion size={12} /> Clarify
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-[11px] px-2"
                                  onClick={() => {
                                    pending(item.id);
                                    toast.success(`Marked "${item.label}" pending.`);
                                  }}
                                >
                                  <Clock size={12} /> Pending
                                </Button>
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
