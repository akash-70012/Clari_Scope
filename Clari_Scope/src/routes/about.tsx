import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { statuses } from "@/types";
import { StatusBadge } from "@/ui/status";

const STATE_DESCRIPTIONS: Record<(typeof statuses)[number], string> = {
  Confirmed: "Explicitly stated by the client with a verbatim quote and exact character offsets.",
  Unclear: "Present in the request but vague, hedged, or double-negated; never auto-resolved.",
  Missing:
    "Required by the chosen project template but absent from the source text. Zero fabrication.",
  Conditional:
    'Depends on an unresolved future decision ("if", "maybe", "later"); excluded from active scope.',
  "Explicitly Rejected":
    'Feature or item the client explicitly declined ("don’t want", "skip", "without").',
  "Conflict Detected": "Two statements contradict each other within a message or across replies.",
};

const SHIELD_LAYERS = [
  "1. Exact Substring Match: The quoted phrase exists verbatim at [startOffset, endOffset) in the stored source text.",
  "2. Typed Schema Mapping: The item maps to a valid template category (pages, deadline, budget, feature, asset, etc.).",
  "3. Provenance Tracking: Records whether the item came from the initial request, a numbered reply, or manual selection.",
  "4. Conservative Fallback: Negation, conditional wording, or ambiguity is never marked Confirmed.",
  "5. Human Approval Gate: A matching quote proves provenance, not scope acceptance—the user explicitly approves or rejects.",
];

const BUILT_VS_PLANNED = [
  ["Deterministic Extraction & Context Engine", "Built (Round 1–2)"],
  ["6-State Evidence Model & Evidence Lens", "Built (Round 1–2)"],
  ["5-Layer Evidence Integrity Shield", "Built (Round 1–2)"],
  ["Human Approval Gate, Ambiguity Radar, Living Brief & Timeline", "Built (Round 2)"],
  ["Impact-Ranked Client Questions & Markdown/JSON Export", "Built (Round 2)"],
  ["Reply Merge & Conflict Resolution (5 vs 7 pages)", "Round 3 (Planned)"],
  ["Scope Lock, Scope Change Detector & Before/After View", "Round 3 (Planned)"],
  ["Client Approval Report & 25-Case QA / Self-Check Suite", "Round 3 (Planned)"],
];

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "ClariScope — About" },
      { name: "description", content: "About the ClariScope evidence-first project brief." },
      { property: "og:title", content: "ClariScope — About" },
      { property: "og:description", content: "About the ClariScope evidence-first project brief." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="workspace space-y-10">
      <Button asChild variant="link" className="px-0">
        <Link to="/">
          <ArrowLeft />
          ClariScope workspace
        </Link>
      </Button>

      <section className="space-y-3">
        <div className="eyebrow">About ClariScope</div>
        <h1 className="page-title">A fact-checker for client requests, not a copywriter.</h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Most intake tools turn messy client messages into confident-looking briefs, hiding which
          requirements came from the client and which gaps were quietly guessed. ClariScope isolates
          verbatim facts, flags vague wording, catches negations and conditionals, and requires
          explicit human approval before anything enters active scope.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">The 6-State Evidence Model</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {statuses.map((status) => (
            <div key={status} className="p-4 border border-border rounded-md bg-card space-y-2">
              <StatusBadge status={status} />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {STATE_DESCRIPTIONS[status]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <ShieldCheck size={18} className="text-primary" /> 5-Layer Evidence Integrity Shield
        </h2>
        <ul className="space-y-2 text-xs text-muted-foreground border border-border rounded-md bg-card p-5">
          {SHIELD_LAYERS.map((layer) => (
            <li key={layer} className="leading-relaxed">
              {layer}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Privacy &amp; Optional Cloud Storage</h2>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
          Guest mode: your data never leaves your browser. If you sign in and choose Save to cloud,
          that project is stored in your account (protected by row-level security) and you can
          delete it anytime. No generative AI: every tag traces to a named rule.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Honest Limitations</h2>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
          ClariScope runs 100% client-side with deterministic regex patterns and curated lexicons
          instead of an LLM. This guarantees zero latency, zero hallucination, and full offline
          privacy—at the honest trade-off that unusual phrasing can be missed by regex and fall back
          safely to <code className="font-mono">Missing</code>. Use the “Add as requirement”
          selection tool in Evidence Lens to promote any missed phrase manually with full
          provenance.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Built vs Planned</h2>
        <div className="overflow-auto border border-border rounded-md bg-card">
          <table className="w-full text-xs text-left">
            <thead className="bg-secondary">
              <tr>
                <th className="p-3">Capability</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {BUILT_VS_PLANNED.map(([feature, status]) => (
                <tr key={feature} className="border-t border-border">
                  <td className="p-3">{feature}</td>
                  <td className="p-3 font-medium">{status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
