import { useRef, useState } from "react";
import { Copy, Download, FileJson, FileText, LockKeyhole, Upload, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useProject } from "@/store";
import { safeLoad } from "@/store/storage";
import { exportJson, exportMarkdown } from "@/engine/export";
import { Button } from "@/components/ui/button";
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
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => copyText(markdown, "Markdown brief")}>
            <Copy size={14} /> Copy Markdown
          </Button>
          <Button
            variant="outline"
            onClick={() => downloadFile("clariscope-brief.md", markdown, "text/markdown")}
          >
            <Download size={14} /> Download .md
          </Button>
          <Button
            variant="outline"
            onClick={() => downloadFile("clariscope-backup.json", json, "application/json")}
          >
            <FileJson size={14} /> Export JSON
          </Button>
        </div>
      </div>

      <section className="border border-border rounded-md bg-card overflow-hidden">
        <div className="panel-heading">
          <span className="font-medium text-xs flex items-center gap-2">
            <FileText size={14} /> Markdown Brief Preview (5 Sections)
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => copyText(json, "JSON state")}
          >
            <Copy size={12} /> Copy JSON
          </Button>
        </div>
        <pre className="p-5 text-xs overflow-auto max-h-[420px] whitespace-pre-wrap break-words font-mono">
          {markdown}
        </pre>
      </section>

      <section
        className="p-6 border border-border rounded-md bg-card space-y-4"
        aria-label="Privacy and data controls"
      >
        <div className="flex items-center gap-2">
          <LockKeyhole size={16} className="text-primary" />
          <h2 className="font-semibold text-sm">Privacy &amp; Data Controls</h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          All data stays in your browser (<code className="font-mono">localStorage</code> key{" "}
          <code className="font-mono">clariscope.v1</code>). ClariScope makes zero network requests
          and uses zero external APIs.
        </p>

        <div className="flex flex-wrap gap-3 items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadFile("clariscope-backup.json", json, "application/json")}
          >
            <Download size={13} /> Export JSON backup
          </Button>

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
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={13} /> Import JSON backup
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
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
      </section>
    </div>
  );
}
