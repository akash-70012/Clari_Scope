import { useRef, useState } from "react";
import { Copy, Download, FileJson, FileText, LockKeyhole, Upload, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useProject } from "@/store";
import { safeLoad } from "@/store/storage";
import { exportJson, exportMarkdown } from "@/engine/export";
import { Button } from "@/components/ui/button";
import { GlassCard, GradientButton, OutlineButton } from "@/components/design-system";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard.`);
  } catch {
    toast.error("Clipboard is unavailable. Use Download instead.");
  }
}

export function ExportView({ onReset }: { onReset: () => void }) {
  const { state, importState, reset } = useProject();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const markdown = exportMarkdown(state);
  const json = exportJson(state);

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const loaded = safeLoad(text);
      if (loaded.recovery || loaded.state.sourceTexts.length === 0) {
        setImportError(
          loaded.recovery ?? "Imported file does not contain a valid ClariScope project brief.",
        );
        return;
      }
      importState(loaded.state);
      toast.success("JSON backup imported and verified.");
    } catch {
      setImportError("Could not read the selected file.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Step 06 / Export</div>
          <h1 className="page-title">Export Brief &amp; Local Backup</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Every exported line includes its verbatim client quote or an explicit “To be confirmed”
            marker.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 no-print">
          <GradientButton onClick={() => copyText(markdown, "Markdown brief")}>
            <Copy size={14} /> Copy Markdown
          </GradientButton>
          <OutlineButton
            onClick={() => downloadFile("clariscope-brief.md", markdown, "text/markdown")}
          >
            <Download size={14} /> Download .md
          </OutlineButton>
          <OutlineButton
            onClick={() => downloadFile("clariscope-backup.json", json, "application/json")}
          >
            <FileJson size={14} /> Export JSON
          </OutlineButton>
        </div>
      </div>

      <GlassCard className="overflow-hidden">
        <div className="panel-heading bg-muted/40">
          <span className="font-semibold text-xs flex items-center gap-2">
            <FileText size={14} className="text-indigo-500" /> Markdown Brief Preview (5 Sections)
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs no-print"
            onClick={() => copyText(json, "JSON state")}
          >
            <Copy size={12} /> Copy JSON
          </Button>
        </div>
        <pre className="p-5 text-xs overflow-auto max-h-[460px] whitespace-pre-wrap break-words font-mono leading-relaxed">
          {markdown}
        </pre>
      </GlassCard>

      <GlassCard className="p-6 space-y-4 no-print" aria-label="Privacy and data controls">
        <div className="flex items-center gap-2">
          <LockKeyhole size={16} className="text-indigo-500" />
          <h2 className="font-display font-bold text-sm">Privacy &amp; Data Controls</h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Guest mode: your data never leaves your browser (
          <code className="font-mono">localStorage</code> key{" "}
          <code className="font-mono">clariscope.v1</code>). If you sign in and choose Save to
          cloud, that project is stored in your account (protected by row-level security) and you
          can delete it anytime. No generative AI: every tag traces to a named rule.
        </p>

        <div className="flex flex-wrap gap-3 items-center">
          <OutlineButton
            size="sm"
            onClick={() => downloadFile("clariscope-backup.json", json, "application/json")}
          >
            <Download size={13} /> Export JSON backup
          </OutlineButton>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            aria-label="Import JSON backup file"
            onChange={(e) => {
              void handleImportFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <OutlineButton size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={13} /> Import JSON backup
          </OutlineButton>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="rounded-xl">
                <RotateCcw size={13} /> Clear all data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all local data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes the current brief, source text, and decision log from localStorage.
                  This cannot be undone unless you exported a JSON backup.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep data</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    reset();
                    onReset();
                    toast.success("Workspace cleared.");
                  }}
                >
                  Clear all data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {importError && (
          <p role="alert" className="text-xs text-destructive">
            {importError}
          </p>
        )}
      </GlassCard>
    </div>
  );
}
