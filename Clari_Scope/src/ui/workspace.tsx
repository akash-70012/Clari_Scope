import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ScanLine,
  ShieldCheck,
  ArrowRight,
  Check,
  LockKeyhole,
  FileText,
  CircleHelp,
  ArrowUpRight,
  RotateCcw,
  ShieldAlert,
  FlaskConical,
  GitMerge,
  Info,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { projectTypes, statuses, type ProjectType } from "@/types";
import { useProject } from "@/store";
import { validateInput, MAX_CHARS } from "@/engine/pipeline";
import { GOLDEN_SAMPLE } from "@/engine/debug-cases";
import { shield } from "@/engine/shield";
import { getSourceText } from "@/engine/source";
import { StatusBadge } from "./status";
import { Review } from "./review";
import { Ask } from "./ask";
import { ExportView } from "./export-view";

const steps = ["Paste", "Check", "Review", "Ask", "Merge", "Export"];

const SAMPLES: { id: string; label: string; projectType: ProjectType; text: string }[] = [
  {
    id: "golden",
    label: "Sample A · Golden Brief",
    projectType: "Website",
    text: GOLDEN_SAMPLE,
  },
  {
    id: "negation-conditional",
    label: "Sample B · Negation & Conditional",
    projectType: "Website",
    text: "We need a portfolio site. I do not want user registration. Add online payment if we decide to sell products. Maybe a blog later.",
  },
  {
    id: "ecommerce",
    label: "Sample C · E-commerce Store",
    projectType: "E-commerce",
    text: "We need an online store for 40 products, by 15 March, budget ₹50,000. I'll send the photos.",
  },
  {
    id: "hedged-ambiguous",
    label: "Sample D · Hedged & Ambiguous",
    projectType: "Website",
    text: "Not sure about login. Want something clean and professional, around five pages, ASAP.",
  },
];

export function Workspace() {
  const { state, ready, recovery, check, reset } = useProject();
  const [step, setStep] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [projectType, setProjectType] = useState<ProjectType>("Website");
  const [error, setError] = useState<string | null>(null);

  const checked = state.sourceTexts.length > 0;
  const current = step ?? (checked ? 2 : 0);
  const original = getSourceText(state, 1);
  const failures = state.items
    .map((i) => ({ item: i, result: shield(i, state.sourceTexts) }))
    .filter((r) => r.result.failedLayer !== null && r.result.failedLayer !== 5);

  const run = () => {
    const message = validateInput(draft);
    setError(message);
    if (message) return;
    check(draft, projectType);
    setStep(1);
  };

  const resetAll = () => {
    reset();
    setDraft("");
    setError(null);
    setStep(0);
  };

  return (
    <div className="min-h-screen">
      <header className="app-header">
        <div className="max-w-[1244px] mx-auto px-5 md:px-8 py-5 flex justify-between items-start gap-3">
          <div className="flex gap-3">
            <div className="logo-mark">
              <ScanLine size={23} />
            </div>
            <div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-xl font-semibold">ClariScope</span>
                <span className="header-subtitle text-xs text-muted-foreground">
                  The Evidence-First Living Project Brief
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed max-w-[620px]">
                Every requirement has evidence. Every uncertainty has a question. Every change has a
                history. Every scope decision requires human approval.
              </p>
            </div>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0 text-primary"
                aria-label="Integrity shield status"
              >
                {failures.length ? <ShieldAlert /> : <ShieldCheck />}
                <span className="hidden md:inline text-xs">
                  {checked
                    ? failures.length
                      ? `${failures.length} integrity failures`
                      : `All ${state.items.length} items pass layers 1–4`
                    : "Evidence first"}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="text-xs leading-relaxed">
              {checked
                ? failures.length
                  ? failures.map((f) => (
                      <p key={f.item.id}>
                        {f.item.label}: layer {f.result.failedLayer} — {f.result.reason}
                      </p>
                    ))
                  : `All ${state.items.length} items pass quote verification, category validation, provenance, and conservative fallback. Layer 5 requires human approval before entering active scope.`
                : "No generative AI: every tag traces to a named deterministic rule."}
            </PopoverContent>
          </Popover>
        </div>
      </header>

      <main className="workspace">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="eyebrow">
            Project workspace <span className="mx-2">/</span>{" "}
            {checked ? state.projectType : "New brief"}
          </span>
          <span className="text-[10px] text-muted-foreground flex gap-1.5 items-center">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Local workspace · All data stays in your browser
          </span>
        </div>

        <nav className="stepper" aria-label="Brief steps">
          {steps.map((name, index) => (
            <Button
              key={name}
              variant="ghost"
              className={`step-button ${current === index ? "active" : ""} ${
                checked && index < current ? "completed" : ""
              }`}
              disabled={!checked && index !== 0}
              onClick={() => setStep(index)}
              aria-current={current === index ? "step" : undefined}
            >
              <span className="step-number">
                {checked && index < current ? <Check size={12} /> : index + 1}
              </span>
              <span>{name}</span>
              {index === 4 && (
                <span className="hidden md:inline text-[8px] uppercase text-muted-foreground ml-1.5">
                  Round 3
                </span>
              )}
            </Button>
          ))}
        </nav>

        {recovery && (
          <div
            role="alert"
            className="mb-5 border border-border bg-secondary p-4 rounded-md text-sm"
          >
            {recovery}
          </div>
        )}

        {!ready ? (
          <div className="py-20 text-center text-muted-foreground">Opening your workspace…</div>
        ) : current === 0 ? (
          <>
            <div className="flex justify-between gap-4 items-start flex-wrap">
              <div>
                <div className="eyebrow mb-3">Step 01 / Paste</div>
                <h1 className="page-title">A clear brief starts here.</h1>
                <p className="text-muted-foreground mt-3 text-sm">
                  The client’s words. The complete picture.
                </p>
              </div>
              <span className="status-badge">
                <FileText size={12} />
                {checked ? "Pinned request" : "New request"}
              </span>
            </div>

            {!checked && (
              <div
                className="mt-6 flex flex-wrap gap-2 items-center"
                aria-label="Sample client requests"
              >
                <span className="text-xs text-muted-foreground flex items-center gap-1 mr-1">
                  <Sparkles size={12} className="text-primary" /> Try a sample:
                </span>
                {SAMPLES.map((sample) => (
                  <Button
                    key={sample.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => {
                      setDraft(sample.text);
                      setProjectType(sample.projectType);
                      setError(null);
                    }}
                  >
                    {sample.label}
                  </Button>
                ))}
              </div>
            )}

            <div className="paste-layout">
              <section>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <label htmlFor="client-request" className="text-xs font-medium">
                    Client request{" "}
                    <span className="text-muted-foreground font-normal ml-2">Original source</span>
                  </label>
                  <Select
                    value={checked ? state.projectType : projectType}
                    onValueChange={(v) => {
                      const type = projectTypes.find((t) => t === v);
                      if (type) setProjectType(type);
                    }}
                    disabled={checked}
                  >
                    <SelectTrigger
                      className="w-full sm:w-[155px] h-8 text-xs bg-card"
                      aria-label="Project type"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {projectTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="input-frame">
                  <textarea
                    id="client-request"
                    className="source-input"
                    placeholder="Paste the original client message, email, or project request…"
                    value={checked ? (original?.text ?? "") : draft}
                    readOnly={checked}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      if (error) setError(validateInput(e.target.value));
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "input-error" : undefined}
                  />
                  <div className="input-footer">
                    <span className="flex items-center gap-1.5">
                      <LockKeyhole size={12} />
                      {checked ? "Original source · read-only" : "Private · saved on this device"}
                    </span>
                    <span className={draft.length > MAX_CHARS ? "text-destructive" : ""}>
                      {(checked ? (original?.text.length ?? 0) : draft.length).toLocaleString()} /
                      20,000
                    </span>
                  </div>
                </div>
                {error && (
                  <p id="input-error" role="alert" className="text-destructive text-xs mt-3">
                    {error}
                  </p>
                )}
                <div className="flex items-center justify-between mt-5">
                  <span className="text-xs text-muted-foreground flex gap-2">
                    <ShieldCheck size={14} />
                    No generative AI
                  </span>
                  <Button size="lg" onClick={checked ? () => setStep(2) : run}>
                    {checked ? "Review evidence" : "Run Check"}
                    <ArrowRight />
                  </Button>
                </div>
              </section>

              <aside className="paste-aside">
                <div className="eyebrow mb-6">The ClariScope standard</div>
                <div className="side-note">
                  <FileText size={20} className="text-primary" />
                  <h3>Evidence, not assumptions.</h3>
                  <p>Every requirement has evidence.</p>
                </div>
                <div className="side-note">
                  <CircleHelp size={20} className="text-primary" />
                  <h3>Clarity, not guesswork.</h3>
                  <p>Every uncertainty has a question.</p>
                </div>
                <div className="side-note">
                  <ShieldCheck size={20} className="text-primary" />
                  <h3>You decide the scope.</h3>
                  <p>Every scope decision requires human approval.</p>
                </div>
              </aside>
            </div>
          </>
        ) : current === 1 ? (
          <>
            <div className="eyebrow mb-3">Step 02 / Check</div>
            <h1 className="page-title">Your request is checked.</h1>
            <section className="mt-8 py-8 border-y border-border">
              <div className="flex gap-3 items-center text-primary">
                <ShieldCheck size={25} />
                <h2 className="text-lg font-medium">
                  {failures.length
                    ? `${failures.length} items need integrity review`
                    : `All ${state.items.length} items pass layers 1–4`}
                </h2>
              </div>
              <div className="flex flex-wrap gap-3 mt-6">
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
              <p className="text-xs text-muted-foreground mt-5">
                {state.items.filter((i) => i.status === "Confirmed").length} explicitly stated
                requirements · Human approval pending
              </p>
            </section>
            <Button className="mt-7" onClick={() => setStep(2)}>
              Review evidence
              <ArrowRight />
            </Button>
          </>
        ) : current === 2 ? (
          <Review onAsk={() => setStep(3)} />
        ) : current === 3 ? (
          <Ask />
        ) : current === 4 ? (
          <div className="py-16 text-center border border-border rounded-md bg-card">
            <div className="flex justify-center text-muted-foreground mb-5">
              <GitMerge size={32} />
            </div>
            <span className="status-badge mb-3">Round 3</span>
            <h1 className="page-title">Reply Merge &amp; Conflict Resolution</h1>
            <p className="text-muted-foreground mt-4 max-w-md mx-auto text-sm">
              Side-by-side reply merging, contradiction detection (e.g. 5 vs 7 pages), and Scope
              Change Detector are planned for Round 3.
            </p>
            <div className="flex justify-center gap-3 mt-7">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back to Review
                <ArrowUpRight />
              </Button>
              <Button onClick={() => setStep(5)}>
                Go to Export
                <ArrowRight />
              </Button>
            </div>
          </div>
        ) : (
          <ExportView onReset={resetAll} />
        )}

        {ready && (
          <footer className="footer">
            <div className="flex flex-wrap gap-4 items-center">
              <span className="flex items-center gap-1.5">
                <ScanLine size={12} />
                ClariScope · Solo entry by Akash Maity
              </span>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-[10px] text-muted-foreground"
                asChild
              >
                <Link to="/about">
                  <Info size={12} />
                  About
                </Link>
              </Button>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-[10px] text-muted-foreground"
                asChild
              >
                <Link to="/debug">
                  <FlaskConical size={12} />
                  Engine debug
                </Link>
              </Button>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-[10px] text-muted-foreground"
                asChild
              >
                <Link to="/qa">QA (Round 3)</Link>
              </Button>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-[10px] text-muted-foreground"
                asChild
              >
                <Link to="/selfcheck">Self-check (Round 3)</Link>
              </Button>
            </div>
            {checked ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-[10px] text-muted-foreground"
                  >
                    <RotateCcw size={12} />
                    Start new request
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Start a new request?</AlertDialogTitle>
                    <AlertDialogDescription>
                      The current brief and pinned source will be removed from this workspace. This
                      cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep this request</AlertDialogCancel>
                    <AlertDialogAction onClick={resetAll}>Start new request</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <span className="flex gap-1 items-center">
                <LockKeyhole size={11} />
                All data stays in your browser
              </span>
            )}
          </footer>
        )}
      </main>
    </div>
  );
}
