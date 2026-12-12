import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  ArrowRight,
  Check,
  LockKeyhole,
  ShieldAlert,
  GitMerge,
  Sparkles,
  Plus,
  Play,
  MoreVertical,
  Globe,
  ShoppingBag,
  Smartphone,
  Palette,
  ChevronDown,
  Info,
  FlaskConical,
  Shield,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  BrandLogo,
  Chip,
  GlassCard,
  GradientButton,
  OutlineButton,
} from "@/components/design-system";
import { ThemeToggle } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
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
import { SaveToCloudButton, SignInDialogButton, UserAccountMenu } from "./cloud-controls";

const steps = ["Paste", "Check", "Review", "Ask", "Merge", "Export"];

const PROJECT_TYPE_ICONS: Record<ProjectType, typeof Globe> = {
  Website: Globe,
  "E-commerce": ShoppingBag,
  "Mobile App": Smartphone,
  "UI/UX": Palette,
};

const SAMPLES: { id: string; label: string; projectType: ProjectType; text: string }[] = [
  {
    id: "golden",
    label: "Golden Brief",
    projectType: "Website",
    text: GOLDEN_SAMPLE,
  },
  {
    id: "negation-conditional",
    label: "Negation & Conditional",
    projectType: "Website",
    text: "We need a portfolio site. I do not want user registration. Add online payment if we decide to sell products. Maybe a blog later.",
  },
  {
    id: "ecommerce",
    label: "E-commerce Store",
    projectType: "E-commerce",
    text: "We need an online store for 40 products, by 15 March, budget ₹50,000. I'll send the photos.",
  },
  {
    id: "hedged-ambiguous",
    label: "Hedged & Ambiguous",
    projectType: "Website",
    text: "Not sure about login. Want something clean and professional, around five pages, ASAP.",
  },
  {
    id: "mobile-mvp",
    label: "Mobile App MVP",
    projectType: "Mobile App",
    text: "We need an iOS and Android booking app with push notifications and user login. No social feed. Budget around $12,000, launch in 8 weeks.",
  },
  {
    id: "uiux-redesign",
    label: "UI/UX Redesign",
    projectType: "UI/UX",
    text: "Looking for a modern Figma redesign of our SaaS dashboard, maybe 10 screens, dark mode if possible. Brand guidelines will be shared.",
  },
];

export function Workspace({
  autoFocusInput = false,
  startDemo = false,
  initialSampleId,
}: {
  autoFocusInput?: boolean;
  startDemo?: boolean;
  initialSampleId?: string | undefined;
}) {
  const { state, ready, recovery, check, reset } = useProject();
  const { cloudEnabled, user } = useAuth();
  const [step, setStep] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [projectType, setProjectType] = useState<ProjectType>("Website");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [activeCloudId, setActiveCloudId] = useState<string | undefined>(undefined);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const initializedRef = useRef(false);

  const checked = state.sourceTexts.length > 0;
  const current = step ?? (checked ? 2 : 0);
  const original = getSourceText(state, 1);
  const hasExistingData = checked || draft.trim().length > 0;

  const failures = state.items
    .map((i) => ({ item: i, result: shield(i, state.sourceTexts) }))
    .filter((r) => r.result.failedLayer !== null && r.result.failedLayer !== 5);

  // Handle initial route params (focus, demo, sample)
  useEffect(() => {
    if (!ready || initializedRef.current) return;
    initializedRef.current = true;

    if (startDemo) {
      reset();
      check(GOLDEN_SAMPLE, "Website");
      setDraft(GOLDEN_SAMPLE);
      setProjectType("Website");
      setDemoMode(true);
      setStep(2);
      return;
    }

    if (initialSampleId) {
      const found = SAMPLES.find((s) => s.id === initialSampleId) ?? SAMPLES[0];
      if (!found) return;
      if (checked) reset();
      setDraft(found.text);
      setProjectType(found.projectType);
      setError(null);
      setStep(0);
      setTimeout(() => textareaRef.current?.focus(), 60);
      return;
    }

    if (autoFocusInput) {
      setStep(0);
      setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [ready, startDemo, initialSampleId, autoFocusInput, checked, check, reset]);

  const resetAll = () => {
    reset();
    setDraft("");
    setError(null);
    setDemoMode(false);
    setActiveCloudId(undefined);
    setStep(0);
    setTimeout(() => textareaRef.current?.focus(), 60);
  };

  const handleNewRequestClick = () => {
    if (hasExistingData) {
      setConfirmOpen(true);
    } else {
      setStep(0);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  // Keyboard shortcut: "N" for + New request (when not typing in an input/textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "n" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      handleNewRequestClick();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const run = () => {
    const message = validateInput(draft);
    setError(message);
    if (message) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      check(draft, projectType);
      setStep(1);
      return;
    }

    setIsChecking(true);
    setTimeout(() => {
      check(draft, projectType);
      setIsChecking(false);
      setStep(1);
    }, 180);
  };

  const loadSample = (sample: (typeof SAMPLES)[number]) => {
    if (checked) {
      reset();
    }
    setDraft(sample.text);
    setProjectType(sample.projectType);
    setError(null);
    setDemoMode(false);
    setStep(0);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const launchDemo = () => {
    reset();
    check(GOLDEN_SAMPLE, "Website");
    setDraft(GOLDEN_SAMPLE);
    setProjectType("Website");
    setDemoMode(true);
    setStep(2);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Confirm New Request Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new request?</AlertDialogTitle>
            <AlertDialogDescription>
              The current brief and pinned source will be removed from this workspace. This cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep this request</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmOpen(false);
                resetAll();
              }}
            >
              Start new request
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Sticky Glass Header + Stepper */}
      <header className="glass-header sticky top-0 z-40 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl shrink-0"
            >
              <BrandLogo size="sm" />
            </Link>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-muted-foreground border-l border-border pl-3">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Local · Private
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* + New request */}
            <GradientButton
              size="sm"
              onClick={handleNewRequestClick}
              aria-label="Start new request (Shortcut: N)"
              className="hidden sm:inline-flex"
            >
              <Plus size={14} />
              <span>New request</span>
              <kbd className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-mono">N</kbd>
            </GradientButton>

            {/* Samples dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <OutlineButton size="sm" aria-label="Load sample request">
                  <Sparkles size={13} className="text-indigo-500" />
                  <span className="hidden md:inline">Samples</span>
                  <ChevronDown size={13} />
                </OutlineButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-xs">Load a sample request</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {SAMPLES.map((sample) => (
                  <DropdownMenuItem
                    key={sample.id}
                    onClick={() => loadSample(sample)}
                    className="text-xs flex items-center justify-between cursor-pointer"
                  >
                    <span>{sample.label}</span>
                    <span className="text-[10px] text-muted-foreground">{sample.projectType}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Demo button */}
            <OutlineButton size="sm" onClick={launchDemo} aria-label="Start demo mode">
              <Play size={13} className="text-indigo-500" />
              <span className="hidden md:inline">Demo</span>
            </OutlineButton>

            {/* Shield badge */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2.5 rounded-xl text-indigo-600 dark:text-indigo-400"
                  aria-label="Integrity shield status"
                >
                  {failures.length ? <ShieldAlert size={16} /> : <ShieldCheck size={16} />}
                  <span className="hidden xl:inline text-xs ml-1.5">
                    {checked
                      ? failures.length
                        ? `${failures.length} integrity failures`
                        : `Layers 1–4 pass`
                      : "Shield"}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="text-xs leading-relaxed w-72">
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

            <ThemeToggle className="h-8 w-8" />

            {/* Optional Cloud Auth & Save (hidden when VITE_SUPABASE_* env vars are absent) */}
            {cloudEnabled && user && (
              <SaveToCloudButton
                state={state}
                checked={checked}
                activeCloudId={activeCloudId}
                onSaved={(id) => setActiveCloudId(id)}
              />
            )}
            {cloudEnabled && !user && <SignInDialogButton />}
            {cloudEnabled && user && <UserAccountMenu />}

            {/* Overflow menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-xl"
                  aria-label="More options"
                >
                  <MoreVertical size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {checked && (
                  <DropdownMenuItem onClick={() => setStep(5)} className="text-xs cursor-pointer">
                    <Shield size={13} className="mr-2" />
                    Privacy &amp; data
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild className="text-xs cursor-pointer">
                  <Link to="/about">
                    <Info size={13} className="mr-2" />
                    About ClariScope
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="text-xs cursor-pointer">
                  <Link to="/debug">
                    <FlaskConical size={13} className="mr-2" />
                    Engine debug
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-xs cursor-pointer">
                  <Link to="/qa">QA (Round 3)</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-xs cursor-pointer">
                  <Link to="/selfcheck">Self-check (Round 3)</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* 6-step Stepper Bar */}
        <div className="border-t border-border/70 bg-background/40">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5">
            {/* Desktop Stepper */}
            <nav
              className="hidden md:flex items-center justify-between gap-2"
              aria-label="Brief steps"
            >
              {steps.map((name, index) => {
                const isActive = current === index;
                const isCompleted = checked && index < current;
                const isDisabled = !checked && index !== 0;

                return (
                  <div key={name} className="flex items-center flex-1 last:flex-none">
                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => setStep(index)}
                      aria-current={isActive ? "step" : undefined}
                      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
                        isDisabled
                          ? "opacity-45 cursor-not-allowed text-muted-foreground"
                          : "cursor-pointer hover:bg-muted/70"
                      } ${isActive ? "text-foreground font-semibold" : "text-muted-foreground"}`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full grid place-items-center text-[11px] font-bold shrink-0 transition-all ${
                          isActive || isCompleted
                            ? "btn-gradient text-white shadow-xs"
                            : "border border-border bg-card text-muted-foreground"
                        }`}
                      >
                        {isCompleted ? <Check size={12} /> : index + 1}
                      </span>
                      <span>{name}</span>
                    </button>
                    {index < steps.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`flex-1 h-[2px] mx-2 rounded-full ${
                          isCompleted
                            ? "bg-gradient-to-r from-indigo-500 to-violet-500"
                            : "bg-border"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Mobile Compact Stepper */}
            <div className="flex md:hidden items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Step {current + 1} of {steps.length}:{" "}
                <span className="gradient-text">{steps[current]}</span>
              </span>
              <div className="flex items-center gap-1" role="navigation" aria-label="Brief steps">
                {steps.map((name, index) => {
                  const isActive = current === index;
                  const isCompleted = checked && index < current;
                  const isDisabled = !checked && index !== 0;
                  return (
                    <button
                      key={name}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => setStep(index)}
                      aria-label={`Step ${index + 1}: ${name}`}
                      aria-current={isActive ? "step" : undefined}
                      className={`w-6 h-6 rounded-full grid place-items-center text-[10px] font-bold transition-all ${
                        isActive || isCompleted
                          ? "btn-gradient text-white"
                          : "border border-border bg-card text-muted-foreground"
                      } ${isDisabled ? "opacity-40" : ""}`}
                    >
                      {isCompleted ? <Check size={10} /> : index + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Guest Local Mode Banner (shown only when cloud is configured and user is signed out) */}
      {cloudEnabled && !user && (
        <div className="border-b border-border bg-muted/50 no-print">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <LockKeyhole size={12} className="text-indigo-500 shrink-0" />
              Local mode: your data stays on this device.
            </span>
          </div>
        </div>
      )}

      {/* Demo Mode Banner */}
      {demoMode && (
        <div className="bg-indigo-500/10 border-b border-indigo-500/25 no-print">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-500 shrink-0" />
              <span className="font-semibold text-foreground">Demo mode active:</span>
              <span className="text-muted-foreground">
                Exploring Golden Brief ({steps[current]} step).
              </span>
            </div>
            <div className="flex items-center gap-2">
              {current < steps.length - 1 && (
                <GradientButton size="sm" onClick={() => setStep(current + 1)}>
                  Next: {steps[current + 1]} <ArrowRight size={12} />
                </GradientButton>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setDemoMode(false)}
              >
                <X size={12} /> Exit demo
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="workspace flex-1 w-full">
        {recovery && (
          <div
            role="alert"
            className="mb-5 border border-amber-500/30 bg-amber-500/10 p-4 rounded-xl text-sm"
          >
            {recovery}
          </div>
        )}

        {!ready ? (
          <div className="py-16 space-y-4 max-w-3xl mx-auto">
            <div className="h-8 w-64 rounded-xl skeleton-shimmer" />
            <div className="h-64 w-full rounded-2xl skeleton-shimmer" />
          </div>
        ) : isChecking ? (
          <div
            className="py-12 space-y-5 max-w-3xl mx-auto"
            aria-busy="true"
            aria-label="Running deterministic check"
          >
            <div className="h-7 w-56 rounded-xl skeleton-shimmer" />
            <div className="h-36 w-full rounded-2xl skeleton-shimmer" />
            <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
          </div>
        ) : (
          <div key={current} className="step-transition">
            {current === 0 ? (
              <div className="max-w-3xl mx-auto space-y-6">
                {/* Top bar with + New request when data exists */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="eyebrow">Step 01 / Paste</div>
                  {hasExistingData && (
                    <OutlineButton size="sm" onClick={handleNewRequestClick}>
                      <Plus size={13} /> New request
                    </OutlineButton>
                  )}
                </div>

                {/* Centered Hero Card */}
                <GlassCard className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h1 className="page-title">What did your client ask for?</h1>
                    <p className="text-sm text-muted-foreground mt-2">
                      Paste an email, chat message, or project request. ClariScope isolates verbatim
                      facts, flags vague wording, and finds missing quote blockers.
                    </p>
                  </div>

                  {/* Project Type Segmented Pills */}
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-foreground block">
                      Project type
                    </span>
                    <div
                      className="flex flex-wrap gap-2"
                      role="radiogroup"
                      aria-label="Project type"
                    >
                      {projectTypes.map((type) => {
                        const Icon = PROJECT_TYPE_ICONS[type];
                        const active = (checked ? state.projectType : projectType) === type;
                        return (
                          <Chip
                            key={type}
                            active={active}
                            disabled={checked && !active}
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              if (!checked) setProjectType(type);
                            }}
                          >
                            <Icon size={13} />
                            {type}
                          </Chip>
                        );
                      })}
                    </div>
                  </div>

                  {/* Textarea */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="client-request" className="text-xs font-semibold">
                        Client request{" "}
                        <span className="text-muted-foreground font-normal ml-1.5">
                          Original source
                        </span>
                      </label>
                      {checked && <span className="status-badge">Pinned request (read-only)</span>}
                    </div>
                    <div className="input-frame">
                      <textarea
                        ref={textareaRef}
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
                        aria-describedby={error ? "input-error" : "input-helper"}
                      />
                      <div className="input-footer">
                        <span className="flex items-center gap-1.5">
                          <LockKeyhole size={12} />
                          {checked
                            ? "Original source · read-only"
                            : "Private · saved on this device"}
                        </span>
                        <span
                          className={
                            draft.length > MAX_CHARS ? "text-destructive font-semibold" : ""
                          }
                        >
                          {(checked ? (original?.text.length ?? 0) : draft.length).toLocaleString()}{" "}
                          / 20,000
                        </span>
                      </div>
                    </div>
                    <p id="input-helper" className="text-[11px] text-muted-foreground mt-2">
                      Tip: Include any timeline, budget, pages, or features mentioned—ClariScope
                      never guesses missing details.
                    </p>
                    {error && (
                      <p
                        id="input-error"
                        role="alert"
                        className="text-destructive text-xs mt-2 font-medium"
                      >
                        {error}
                      </p>
                    )}
                  </div>

                  {/* Action Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-indigo-500" />
                      No generative AI · deterministic rules
                    </span>
                    <GradientButton size="lg" onClick={checked ? () => setStep(2) : run}>
                      {checked ? "Review evidence" : "Run Check"}
                      <ArrowRight size={16} />
                    </GradientButton>
                  </div>
                </GlassCard>

                {/* Try an example: 6 clickable sample chips */}
                <div className="space-y-2.5" aria-label="Sample client requests">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Sparkles size={13} className="text-indigo-500" />
                    <span>Try an example</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLES.map((sample) => (
                      <Chip key={sample.id} onClick={() => loadSample(sample)}>
                        {sample.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                {/* Scope boundary info strip */}
                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
                  <Info size={14} className="text-indigo-500 shrink-0 mt-0.5" />
                  <p>
                    <span className="font-semibold text-foreground">Scope boundary:</span>{" "}
                    ClariScope only extracts what is explicitly stated or missing against the
                    selected project type—it never fabricates requirements or auto-approves scope.
                  </p>
                </div>
              </div>
            ) : current === 1 ? (
              <div className="max-w-3xl mx-auto space-y-6">
                <div>
                  <div className="eyebrow mb-2">Step 02 / Check</div>
                  <h1 className="page-title">Your request is checked.</h1>
                </div>
                <GlassCard className="p-6 sm:p-8 space-y-6">
                  <div className="flex gap-3 items-center text-indigo-600 dark:text-indigo-400">
                    <ShieldCheck size={24} />
                    <h2 className="font-display text-lg font-bold text-foreground">
                      {failures.length
                        ? `${failures.length} items need integrity review`
                        : `All ${state.items.length} items pass layers 1–4`}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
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
                  <p className="text-xs text-muted-foreground">
                    {state.items.filter((i) => i.status === "Confirmed").length} explicitly stated
                    requirements · Human approval pending
                  </p>
                </GlassCard>
                <GradientButton size="lg" onClick={() => setStep(2)}>
                  Review evidence
                  <ArrowRight size={16} />
                </GradientButton>
              </div>
            ) : current === 2 ? (
              <Review onAsk={() => setStep(3)} onNewRequest={handleNewRequestClick} />
            ) : current === 3 ? (
              <Ask />
            ) : current === 4 ? (
              <GlassCard className="py-16 px-6 text-center max-w-2xl mx-auto">
                <div className="flex justify-center text-indigo-500 mb-5">
                  <GitMerge size={36} />
                </div>
                <span className="status-badge mb-3">Round 3</span>
                <h1 className="page-title mt-2">Reply Merge &amp; Conflict Resolution</h1>
                <p className="text-muted-foreground mt-4 max-w-md mx-auto text-sm">
                  Side-by-side reply merging, contradiction detection (e.g. 5 vs 7 pages), and Scope
                  Change Detector are planned for Round 3.
                </p>
                <div className="flex flex-wrap justify-center gap-3 mt-7">
                  <OutlineButton onClick={() => setStep(2)}>Back to Review</OutlineButton>
                  <GradientButton onClick={() => setStep(5)}>
                    Go to Export
                    <ArrowRight size={15} />
                  </GradientButton>
                </div>
              </GlassCard>
            ) : (
              <ExportView onReset={resetAll} />
            )}
          </div>
        )}

        {ready && (
          <footer className="footer no-print">
            <div className="flex flex-wrap gap-4 items-center">
              <span className="font-medium text-foreground">
                ClariScope · Solo entry by Akash Maity
              </span>
              <Link to="/about" className="hover:text-foreground transition-colors">
                About
              </Link>
              <Link to="/debug" className="hover:text-foreground transition-colors">
                Engine debug
              </Link>
              <Link to="/qa" className="hover:text-foreground transition-colors">
                QA
              </Link>
              <Link to="/selfcheck" className="hover:text-foreground transition-colors">
                Self-check
              </Link>
            </div>
            <span className="flex gap-1.5 items-center">
              <LockKeyhole size={12} />
              All data stays in your browser
            </span>
          </footer>
        )}
      </main>

      {/* Mobile Floating Action Button (+ New) */}
      <div className="fixed bottom-5 right-5 z-40 sm:hidden no-print">
        <GradientButton
          size="md"
          onClick={handleNewRequestClick}
          aria-label="New request"
          className="rounded-full shadow-lg px-4"
        >
          <Plus size={16} />
          New
        </GradientButton>
      </div>
    </div>
  );
}
