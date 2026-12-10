import { useMemo, useRef, useState } from "react";
import { LockKeyhole, CheckCheck, CircleAlert, Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { Item, SourceText } from "@/types";
import { assertSubstring } from "@/engine/extract";
import { allowedCategories } from "@/engine/templates";
import { useProject } from "@/store";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { jump } from "./status";

const MANUAL_CATEGORIES = [...allowedCategories].sort();

function getTextOffset(
  container: HTMLElement,
  targetNode: Node,
  targetOffset: number,
): number | null {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let total = 0;
  let node = walker.nextNode();
  while (node) {
    if (node === targetNode) {
      return total + targetOffset;
    }
    total += node.textContent?.length ?? 0;
    node = walker.nextNode();
  }
  return null;
}

export function Evidence({ source, items }: { source: SourceText; items: Item[] }) {
  const { addManual } = useProject();
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{
    quote: string;
    startOffset: number;
    endOffset: number;
  } | null>(null);
  const [category, setCategory] = useState<string>("feature");

  const slices = useMemo(() => {
    const relevant = items.filter(
      (i) =>
        i.sourceVersion === source.version &&
        i.startOffset !== null &&
        i.endOffset !== null &&
        assertSubstring(i, source.text),
    );
    const points = [
      ...new Set([
        0,
        source.text.length,
        ...relevant.flatMap((i) => [i.startOffset ?? 0, i.endOffset ?? 0]),
      ]),
    ].sort((a, b) => a - b);
    const seen = new Set<string>();
    return points.slice(0, -1).map((start, index) => {
      const end = points[index + 1] ?? source.text.length;
      const covering = relevant.filter(
        (i) => (i.startOffset ?? 0) <= start && (i.endOffset ?? 0) >= end,
      );
      const selected = covering.sort(
        (a, b) => (a.status === "Confirmed" ? 1 : 0) - (b.status === "Confirmed" ? 1 : 0),
      )[0];
      const first = selected && !seen.has(selected.id);
      if (selected) seen.add(selected.id);
      return { start, end, covering, selected, first };
    });
  }, [items, source]);

  const verified = items
    .filter((i) => i.sourceVersion === source.version)
    .every((i) => assertSubstring(i, source.text));

  const handleSelectionChange = () => {
    const container = containerRef.current;
    const sel = window.getSelection();
    if (!container || !sel || sel.rangeCount === 0 || sel.isCollapsed) {
      return;
    }
    const range = sel.getRangeAt(0);
    if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
      return;
    }
    const rawStart = getTextOffset(container, range.startContainer, range.startOffset);
    const rawEnd = getTextOffset(container, range.endContainer, range.endOffset);
    if (rawStart === null || rawEnd === null) return;
    const startOffset = Math.min(rawStart, rawEnd);
    const endOffset = Math.max(rawStart, rawEnd);
    const quote = source.text.slice(startOffset, endOffset);
    if (!quote.trim() || startOffset === endOffset) return;
    setSelection({ quote, startOffset, endOffset });
  };

  const handleAddManual = () => {
    if (!selection) return;
    const item: Item = {
      id: `v${source.version}:manual.selection:${selection.startOffset}:${selection.endOffset}:${Date.now()}`,
      category,
      status: "Confirmed",
      label: selection.quote.trim(),
      value: selection.quote.trim(),
      quote: selection.quote,
      startOffset: selection.startOffset,
      endOffset: selection.endOffset,
      sourceVersion: source.version,
      source: { type: "manual" },
      approvalState: "pending",
      ruleId: "manual.selection",
      reason: "Manually selected by user from original source text.",
      history: [],
    };
    const result = addManual(item);
    if (!result.ok) {
      toast.error(result.reason ?? "Shield rejected manual requirement.");
      return;
    }
    toast.success(`Added "${item.label}" as Confirmed (pending approval).`);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  };

  return (
    <section className="source-panel" aria-label="Original client request">
      <div className="panel-heading">
        <div className="flex items-center gap-2 font-medium">
          <LockKeyhole size={14} />
          Original request
        </div>
        <span className="provenance">SOURCE V{source.version} · SELECT TEXT TO ADD</span>
      </div>
      <div
        ref={containerRef}
        className="source-text"
        onMouseUp={handleSelectionChange}
        onKeyUp={handleSelectionChange}
      >
        {slices.map((slice) =>
          slice.selected ? (
            <span
              key={slice.start}
              id={slice.first ? `evidence-${slice.selected.id}` : undefined}
              role="button"
              tabIndex={0}
              className={`source-highlight status-${slice.selected.status.replaceAll(" ", "-")}`}
              aria-label={`${source.text.slice(slice.start, slice.end)} — ${slice.covering.map((i) => i.status).join(", ")}`}
              onClick={() => jump(`card-${slice.selected?.id}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  jump(`card-${slice.selected?.id}`);
                }
              }}
            >
              {source.text.slice(slice.start, slice.end)}
              {slice.covering
                .filter((i) => i.id !== slice.selected?.id)
                .map((i) => (
                  <span key={i.id} id={`evidence-${i.id}`} tabIndex={-1} />
                ))}
            </span>
          ) : (
            <span key={slice.start}>{source.text.slice(slice.start, slice.end)}</span>
          ),
        )}
      </div>

      {selection && (
        <div
          className="border-t border-border bg-secondary/70 p-3 flex flex-wrap items-center gap-2"
          role="region"
          aria-label="Add selected phrase as requirement"
        >
          <span className="text-xs font-medium truncate max-w-[200px]">
            “{selection.quote.trim()}”
          </span>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger
              className="h-7 w-[150px] text-xs bg-card"
              aria-label="Requirement category"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MANUAL_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat.replaceAll("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" className="h-7 text-xs" onClick={handleAddManual}>
            <Plus size={12} />
            Add as requirement
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 ml-auto"
            aria-label="Cancel selection"
            onClick={() => setSelection(null)}
          >
            <X size={12} />
          </Button>
        </div>
      )}

      <div className={`input-footer ${verified ? "" : "text-destructive"}`}>
        <span className="flex items-center gap-2">
          {verified ? <CheckCheck size={14} /> : <CircleAlert size={14} />}{" "}
          {verified ? "Quote verified ✓" : "Warning: evidence mismatch — item demoted"}
        </span>
        <span>{source.text.length.toLocaleString()} characters</span>
      </div>
    </section>
  );
}
