import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Play,
  ShieldCheck,
  LockKeyhole,
  Monitor,
  CheckCircle2,
  TriangleAlert,
  ClipboardPaste,
  ScanSearch,
  Eye,
  MessageCircleQuestion,
  GitMerge,
  FileDown,
  Layers,
  UserCheck,
  History,
  Sparkles,
  XCircle,
  ScanLine,
} from "lucide-react";
import {
  BrandLogo,
  FloatingBadge,
  GlassCard,
  GradientButton,
  GradientText,
  OutlineButton,
  SectionHeading,
} from "@/components/design-system";
import { ThemeToggle } from "@/lib/theme";
import { statuses, type Status } from "@/types";
import { StatusBadge } from "./status";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Paste",
    desc: "Drop in a raw client email, chat log, or brief.",
    icon: ClipboardPaste,
  },
  {
    step: "02",
    title: "Check",
    desc: "Deterministic rules extract facts, hedges, and gaps.",
    icon: ScanSearch,
  },
  {
    step: "03",
    title: "Review",
    desc: "Inspect verbatim quotes and approve scope items.",
    icon: Eye,
  },
  {
    step: "04",
    title: "Ask",
    desc: "Send impact-ranked clarification questions to the client.",
    icon: MessageCircleQuestion,
  },
  {
    step: "05",
    title: "Merge",
    desc: "Reconcile client replies and resolve conflicts.",
    icon: GitMerge,
  },
  {
    step: "06",
    title: "Export",
    desc: "Download a quote-verified brief and JSON backup.",
    icon: FileDown,
  },
];

const FEATURES = [
  {
    title: "Evidence Lens",
    desc: "Every requirement links directly to its verbatim client quote and exact character offsets—click any card to highlight its source.",
    icon: ScanSearch,
  },
  {
    title: "6-state model",
    desc: "Separates Confirmed facts from Unclear hedges, Missing gaps, Conditional wishes, Explicit Rejections, and Conflicts.",
    icon: Layers,
  },
  {
    title: "Human Approval Gate",
    desc: "Nothing enters active scope automatically. A matching quote proves provenance; you decide what gets approved.",
    icon: UserCheck,
  },
  {
    title: "Living timeline & Conflict resolution",
    desc: "Every edit, resolution, and approval is logged chronologically so scope changes never vanish.",
    icon: History,
  },
];

const BEFORE_AFTER = [
  {
    before: "AI rewrites messy emails into confident bullet points, hiding guesses.",
    after: "Every item stays tagged with its exact verbatim quote or marked Missing.",
  },
  {
    before: "Vague words like 'modern' or 'ASAP' silently turn into unpriced scope.",
    after: "Hedged and vague phrases are isolated in Ambiguity Radar for client sign-off.",
  },
  {
    before: "Negations ('no login') or 'maybe later' get misread as required features.",
    after: "Conservative fallback marks them Explicitly Rejected or Conditional.",
  },
  {
    before: "You discover missing budget or deadline details after sending the quote.",
    after: "Readiness verdict blocks quoting until critical gaps are answered.",
  },
];

const SIX_STATE_MEANINGS: Record<Status, string> = {
  Confirmed: "Explicitly stated by the client with a verbatim quote.",
  Unclear: "Present in the text, but vague or hedged—needs clarification.",
  Missing: "Required by the project template, but absent from the message.",
  Conditional: "Depends on a future decision ('if', 'maybe', 'later').",
  "Explicitly Rejected": "Explicitly declined by the client ('no', 'without', 'skip').",
  "Conflict Detected": "Two statements contradict each other and need resolution.",
};

export function Landing() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Glass Navbar */}
      <header className="glass-header sticky top-0 z-40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl"
          >
            <BrandLogo />
          </Link>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground"
            aria-label="Landing navigation"
          >
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              Features
            </button>
            <Link to="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <GradientButton asChild size="sm">
              <Link to="/app" search={{ focus: true }}>
                Get started
                <ArrowRight size={14} />
              </Link>
            </GradientButton>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
          {/* Two-tone radial mesh accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[440px] w-[820px] rounded-full opacity-35 blur-3xl"
            style={{
              background:
                "radial-gradient(circle at 30% 40%, rgba(79,70,229,0.45), transparent 60%), radial-gradient(circle at 75% 50%, rgba(6,182,212,0.35), transparent 60%)",
            }}
          />

          <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-6">
              <Sparkles size={13} />
              Evidence-first requirement intake
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground max-w-3xl mx-auto leading-[1.1]">
              Every requirement has <GradientText>evidence.</GradientText>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Paste a client message. ClariScope separates what was stated from what was guessed,
              asks the right questions, and keeps every change on record.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <GradientButton asChild size="lg">
                <Link to="/app" search={{ focus: true }}>
                  Get started
                  <ArrowRight size={16} />
                </Link>
              </GradientButton>
              <OutlineButton asChild size="lg">
                <Link to="/app" search={{ demo: true }}>
                  <Play size={15} className="text-indigo-600 dark:text-indigo-400" />
                  Watch 2-min demo
                </Link>
              </OutlineButton>
            </div>

            <div className="mt-4">
              <Link
                to="/app"
                search={{ sample: "golden" }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline underline-offset-4"
              >
                Try a sample request
                <ArrowRight size={12} />
              </Link>
            </div>

            {/* Trust Row */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Monitor size={14} className="text-indigo-500" />
                Runs in your browser
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-border">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-cyan-500" />
                No AI guessing: every tag traces to a rule
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-border">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LockKeyhole size={14} className="text-violet-500" />
                Your data never leaves your device
              </span>
            </div>

            {/* Product Preview + Floating Proof Badges */}
            <div className="relative mt-14 max-w-5xl mx-auto">
              {/* Floating Badges (desktop) */}
              <div className="hidden lg:block absolute -top-5 -left-4 z-10">
                <FloatingBadge>
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  <span>Quote verified: 4/4 match</span>
                </FloatingBadge>
              </div>
              <div
                className="hidden lg:block absolute -top-4 -right-4 z-10"
                style={{ animationDelay: "1.2s" }}
              >
                <FloatingBadge>
                  <TriangleAlert size={14} className="text-amber-500" />
                  <span>5 blockers found before quoting</span>
                </FloatingBadge>
              </div>
              <div
                className="hidden lg:block absolute -bottom-5 right-10 z-10"
                style={{ animationDelay: "2.1s" }}
              >
                <FloatingBadge>
                  <ShieldCheck size={14} className="text-indigo-500" />
                  <span>Human approval required</span>
                </FloatingBadge>
              </div>

              {/* Mobile Proof Badges */}
              <div className="flex lg:hidden flex-wrap justify-center gap-2 mb-4">
                <FloatingBadge className="animate-none">
                  <CheckCircle2 size={13} className="text-emerald-500" />
                  <span>Quote verified: 4/4 match</span>
                </FloatingBadge>
                <FloatingBadge className="animate-none">
                  <TriangleAlert size={13} className="text-amber-500" />
                  <span>5 blockers found before quoting</span>
                </FloatingBadge>
                <FloatingBadge className="animate-none">
                  <ShieldCheck size={13} className="text-indigo-500" />
                  <span>Human approval required</span>
                </FloatingBadge>
              </div>

              {/* Browser-frame Mockup */}
              <GlassCard
                className="overflow-hidden text-left border border-indigo-500/20"
                style={{ boxShadow: "var(--shadow-lg)" }}
              >
                {/* Browser Chrome */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/60">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="px-4 py-1 rounded-full bg-background/80 border border-border text-[11px] font-mono text-muted-foreground">
                    clariscope
                  </div>
                  <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hidden sm:flex items-center gap-1">
                    <ShieldCheck size={12} />
                    Evidence Lens
                  </div>
                </div>

                {/* Mockup Body: Static Replica */}
                <div className="p-4 sm:p-6 space-y-4">
                  {/* Top Summary Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10">
                    <div className="flex items-center gap-2.5">
                      <TriangleAlert
                        size={16}
                        className="text-amber-600 dark:text-amber-400 shrink-0"
                      />
                      <span className="font-display font-bold text-sm text-foreground">
                        Not ready (5 blockers)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="status-badge status-Confirmed">4 Confirmed</span>
                      <span className="status-badge status-Unclear">3 Unclear</span>
                      <span className="status-badge">7 Missing</span>
                    </div>
                  </div>

                  {/* Two-column Evidence Lens Preview */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Left: Highlighted Source Text */}
                    <div className="rounded-xl border border-border bg-card/80 p-4 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground border-b border-border pb-2">
                        <span className="font-medium text-foreground flex items-center gap-1.5">
                          <LockKeyhole size={12} /> Original request
                        </span>
                        <span className="font-mono">SOURCE V1</span>
                      </div>
                      <p className="text-xs sm:text-[13px] leading-7 text-foreground/90">
                        Hi, we need a{" "}
                        <span className="source-highlight status-Unclear">modern</span>{" "}
                        <span className="source-highlight status-Confirmed">website</span> for our
                        studio with{" "}
                        <span className="source-highlight status-Unclear">a few pages</span>, a{" "}
                        <span className="source-highlight status-Confirmed">contact form</span>, and{" "}
                        <span className="source-highlight status-Confirmed">online payment</span>.
                        We need it <span className="source-highlight status-Unclear">quickly</span>{" "}
                        and we will send our{" "}
                        <span className="source-highlight status-Confirmed">logo from client</span>{" "}
                        next week.
                      </p>
                    </div>

                    {/* Right: Requirement Cards */}
                    <div className="space-y-2.5">
                      <div className="p-3.5 rounded-xl border border-border border-l-[3px] border-l-emerald-500 bg-card/90 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-foreground">
                            online payment
                          </span>
                          <span className="status-badge status-Confirmed">Confirmed</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground italic">
                          “online payment” · [112, 126) · Quote verified ✓
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl border border-border border-l-[3px] border-l-amber-500 bg-card/90 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-foreground">
                            timeline / quickly
                          </span>
                          <span className="status-badge status-Unclear">Unclear</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground italic">
                          “quickly” · Ambiguity Radar: needs target date
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl border border-border border-l-[3px] border-l-slate-400 bg-card/90 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-foreground">budget</span>
                          <span className="status-badge">Missing</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          To be confirmed · Blocks quote
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-24 border-t border-border/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeading
              eyebrow="Workflow"
              title="How it works"
              description="Six deterministic steps from messy client message to a signed-off, quote-ready brief."
              align="center"
            />

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 relative">
              {HOW_IT_WORKS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="relative flex flex-col">
                    {idx < HOW_IT_WORKS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:block absolute top-8 left-[60%] right-[-40%] h-[2px] bg-gradient-to-r from-indigo-500/40 to-cyan-500/40"
                      />
                    )}
                    <GlassCard className="p-5 flex-1 flex flex-col items-start gap-3 hover:-translate-y-0.5 transition-transform duration-150">
                      <div className="flex items-center justify-between w-full">
                        <span className="btn-gradient w-10 h-10 rounded-xl grid place-items-center text-white shadow-sm">
                          <Icon size={18} />
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                    </GlassCard>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why It Is Different */}
        <section id="features" className="py-16 sm:py-24 border-t border-border/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeading
              eyebrow="Built for accuracy"
              title="Why it is different"
              description="ClariScope is a fact-checker for client requests, not a copywriter that invents plausible details."
              align="center"
            />

            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <GlassCard
                    key={feat.title}
                    className="p-6 flex flex-col gap-4 hover:-translate-y-0.5 transition-transform duration-150"
                  >
                    <span className="btn-gradient w-11 h-11 rounded-xl grid place-items-center text-white shadow-sm">
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base text-foreground">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* Before / After Strip */}
        <section className="py-16 sm:py-20 border-t border-border/60">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
            <SectionHeading
              eyebrow="Comparison"
              title="Traditional intake vs ClariScope"
              align="center"
            />

            <GlassCard className="mt-10 overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2 border-b border-border bg-muted/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <div className="px-5 py-3 flex items-center gap-2">
                  <XCircle size={14} className="text-rose-500" /> Traditional intake
                </div>
                <div className="px-5 py-3 flex items-center gap-2 border-t md:border-t-0 md:border-l border-border text-foreground">
                  <CheckCircle2 size={14} className="text-emerald-500" /> ClariScope
                </div>
              </div>
              {BEFORE_AFTER.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-2 border-b last:border-b-0 border-border text-xs sm:text-sm"
                >
                  <div className="px-5 py-4 text-muted-foreground">{row.before}</div>
                  <div className="px-5 py-4 font-medium text-foreground border-t md:border-t-0 md:border-l border-border bg-indigo-500/[0.03]">
                    {row.after}
                  </div>
                </div>
              ))}
            </GlassCard>
          </div>
        </section>

        {/* Six States Row */}
        <section className="py-16 sm:py-20 border-t border-border/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeading
              eyebrow="Evidence taxonomy"
              title="Six states, zero ambiguity"
              description="Every phrase—and every missing requirement—receives an explicit, rule-backed state."
              align="center"
            />

            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {statuses.map((status) => (
                <GlassCard key={status} className="p-5 flex flex-col gap-2.5">
                  <div>
                    <StatusBadge status={status} />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {SIX_STATE_MEANINGS[status]}
                  </p>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Band */}
        <section className="py-16 sm:py-20 px-4 sm:px-6">
          <div className="max-w-[1100px] mx-auto rounded-3xl p-8 sm:p-14 text-center text-white relative overflow-hidden btn-gradient shadow-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(6,182,212,0.7), transparent 55%), radial-gradient(circle at 85% 80%, rgba(255,255,255,0.25), transparent 50%)",
              }}
            />
            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
                Stop building from guesses.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/85">
                Start your next project brief with verified quotes, clear blockers, and an audit
                trail—100% locally in your browser.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to="/app"
                  search={{ focus: true }}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-white text-indigo-700 font-semibold text-sm shadow-md transition-transform duration-150 hover:-translate-y-[1px] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600"
                >
                  Get started
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Slim Footer */}
      <footer className="border-t border-border bg-card/40 backdrop-blur-sm">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2 font-medium text-foreground">
            <ScanLine size={14} className="text-indigo-500" />
            ClariScope · Solo entry by Akash Maity
          </span>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link to="/qa" className="hover:text-foreground transition-colors">
              /qa
            </Link>
            <Link to="/debug" className="hover:text-foreground transition-colors">
              /debug
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
