import { Copy, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
export function Ask() {
  const { state } = useProject();
  const list = questions(state.items, state.projectType);
  return (
    <>
      <div className="flex justify-between items-start gap-4">
        <div>
          <div className="eyebrow mb-2">Step 04 / Ask</div>
          <h1 className="page-title">The right questions. No guesswork.</h1>
        </div>
        <Button onClick={() => copy(clientMessage(list))}>
          <Copy />
          Copy as client message
        </Button>
      </div>
      <div className="mt-6 text-xs text-muted-foreground flex gap-2 items-center">
        <MessageSquareText size={14} />
        {list.length} questions · {state.projectType}
      </div>
      <div className="max-w-3xl mt-9">
        {questionGroups.map((group) => {
          const entries = list.filter((q) => q.blockLevel === group.level);
          return (
            <section key={group.level} className="mb-10">
              <div className="flex items-center gap-3 border-b border-border pb-3">
                <h2 className="font-semibold">{group.label}</h2>
                <span className="status-badge">{entries.length}</span>
              </div>
              {!entries.length && (
                <p className="text-sm text-muted-foreground py-6">No open questions</p>
              )}
              {entries.map((q, index) => (
                <div className="question-row" key={q.id}>
                  <div className="flex items-start gap-4">
                    <span className="provenance pt-1">{String(index + 1).padStart(2, "0")}</span>
                    <div className="flex-1">
                      <h3 className="font-medium leading-relaxed">{q.text}</h3>
                      {q.options.length > 0 && (
                        <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                          {q.options.map((option) => (
                            <li key={option}>— {option}</li>
                          ))}
                        </ul>
                      )}
                      <p className="text-xs text-muted-foreground leading-relaxed mt-4">
                        <span className="font-medium text-foreground">Why this matters: </span>
                        {q.whyItMatters}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Copy question"
                      aria-label={`Copy question: ${q.topic}`}
                      onClick={() =>
                        copy(
                          `${q.text}${q.options.length ? "\n" + q.options.map((o) => `• ${o}`).join("\n") : ""}`,
                        )
                      }
                    >
                      <Copy />
                    </Button>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
