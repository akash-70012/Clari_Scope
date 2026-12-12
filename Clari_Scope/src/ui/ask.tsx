import { Copy, MessageSquareText, TriangleAlert, Wrench, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GlassCard, GradientButton } from "@/components/design-system";
import { EmptyState } from "@/components/empty-state";
import { useProject } from "@/store";
import { questions, questionGroups, clientMessage } from "@/engine/questions";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  } catch {
    toast.error("Clipboard is unavailable. Select and copy the question text instead.");
  }
}

const GROUP_STYLES = {
  blocks_quote: {
    headerBg: "bg-rose-500/10 border-b border-rose-500/20",
    badgeClass: "status-badge status-Explicitly-Rejected",
    icon: TriangleAlert,
    iconClass: "text-rose-600 dark:text-rose-400",
  },
  blocks_design_dev: {
    headerBg: "bg-amber-500/10 border-b border-amber-500/20",
    badgeClass: "status-badge status-Unclear",
    icon: Wrench,
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  nice_to_know: {
    headerBg: "bg-cyan-500/10 border-b border-cyan-500/20",
    badgeClass: "status-badge status-Conditional",
    icon: Sparkles,
    iconClass: "text-cyan-600 dark:text-cyan-400",
  },
} as const;

export function Ask() {
  const { state } = useProject();
  const list = questions(state.items, state.projectType);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <div className="eyebrow mb-2">Step 04 / Ask</div>
          <h1 className="page-title">The right questions. No guesswork.</h1>
          <div className="mt-2 text-xs text-muted-foreground flex gap-2 items-center">
            <MessageSquareText size={14} className="text-indigo-500" />
            <span>
              {list.length} questions · {state.projectType}
            </span>
          </div>
        </div>
        <GradientButton onClick={() => copy(clientMessage(list))}>
          <Copy size={15} />
          Copy as client message
        </GradientButton>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="No clarification questions needed"
          description="All required topics for this project type have concrete answers."
        />
      ) : (
        <div className="space-y-6">
          {questionGroups.map((group) => {
            const entries = list.filter((q) => q.blockLevel === group.level);
            const style = GROUP_STYLES[group.level];
            const Icon = style.icon;

            return (
              <GlassCard key={group.level} className="overflow-hidden">
                <div
                  className={`px-5 py-4 flex items-center justify-between gap-3 ${style.headerBg}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className={style.iconClass} aria-hidden="true" />
                    <h2 className="font-display font-bold text-sm sm:text-base text-foreground">
                      {group.label}
                    </h2>
                  </div>
                  <span className={style.badgeClass}>{entries.length}</span>
                </div>

                {!entries.length ? (
                  <p className="text-sm text-muted-foreground px-5 py-6">No open questions</p>
                ) : (
                  <div className="divide-y divide-border">
                    {entries.map((q, index) => (
                      <div className="px-5 py-5" key={q.id}>
                        <div className="flex items-start gap-4">
                          <span className="provenance pt-1 shrink-0">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-sm sm:text-base leading-relaxed text-foreground">
                              {q.text}
                            </h3>
                            {q.options.length > 0 && (
                              <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                                {q.options.map((option) => (
                                  <li key={option} className="flex items-start gap-2">
                                    <span className="text-indigo-500">—</span>
                                    <span>{option}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <p className="text-xs text-muted-foreground leading-relaxed mt-3.5">
                              <span className="font-semibold text-foreground">
                                Why this matters:{" "}
                              </span>
                              {q.whyItMatters}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0 rounded-xl"
                            title="Copy question"
                            aria-label={`Copy question: ${q.topic}`}
                            onClick={() =>
                              copy(
                                `${q.text}${q.options.length ? "\n" + q.options.map((o) => `• ${o}`).join("\n") : ""}`,
                              )
                            }
                          >
                            <Copy size={15} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
