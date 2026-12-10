import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Play, Check, X, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { projectTypes, type ProjectType, type Item } from "@/types";
import { engineCases, GOLDEN_SAMPLE } from "@/engine/debug-cases";
import { runCheck, runFullCheck, validateInput } from "@/engine/pipeline";
import { readiness } from "@/engine/readiness";
import { questions } from "@/engine/questions";

export const Route = createFileRoute("/debug")({
  head: () => ({
    meta: [
      { title: "ClariScope — Engine Debug" },
      {
        name: "description",
        content:
          "Inspect deterministic evidence checks, golden sample contract, and conservative classification test cases.",
      },
      { property: "og:title", content: "ClariScope — Engine Debug" },
      {
        property: "og:description",
        content: "Inspect raw evidence and named extraction rules locally.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Debug,
});

function Debug() {
  const [text, setText] = useState(GOLDEN_SAMPLE);
  const [type, setType] = useState<ProjectType>("Website");
  const [result, setResult] = useState<Item[] | null>(() => runFullCheck(GOLDEN_SAMPLE, "Website"));
  const [error, setError] = useState<string | null>(null);

  const goldenItems = runFullCheck(GOLDEN_SAMPLE, "Website");
  const goldenReadiness = readiness(goldenItems, "Website");
  const goldenQuestions = questions(goldenItems, "Website");

  const goldenChecks = [
    {
      name: "4 Confirmed (website, contact form, online payment, logo from client)",
      expected: "4 Confirmed",
      actual: `${goldenItems.filter((i) => i.status === "Confirmed").length} Confirmed`,
      pass:
        JSON.stringify(goldenItems.filter((i) => i.status === "Confirmed").map((i) => i.label)) ===
        JSON.stringify(["website", "contact form", "online payment", "logo from client"]),
    },
    {
      name: "3 Unclear (modern, quickly, a few pages)",
      expected: "3 Unclear",
      actual: `${goldenItems.filter((i) => i.status === "Unclear").length} Unclear`,
      pass:
        JSON.stringify(goldenItems.filter((i) => i.status === "Unclear").map((i) => i.quote)) ===
        JSON.stringify(["modern", "quickly", "a few pages"]),
    },
    {
      name: "7 Missing",
      expected: "7 Missing",
      actual: `${goldenItems.filter((i) => i.status === "Missing").length} Missing`,
      pass: goldenItems.filter((i) => i.status === "Missing").length === 7,
    },
    {
      name: "Readiness verdict",
      expected: "Not ready (5 blockers)",
      actual: goldenReadiness.verdict,
      pass: goldenReadiness.verdict === "Not ready (5 blockers)",
    },
    {
      name: "Design/dev items still open",
      expected: "2 design/dev items still open",
      actual: goldenReadiness.designMessage,
      pass: goldenReadiness.designMessage === "2 design/dev items still open",
    },
    {
      name: "Ask groups 5 / 2 / 0",
      expected: "5 / 2 / 0",
      actual: `${goldenQuestions.filter((q) => q.blockLevel === "blocks_quote").length} / ${
        goldenQuestions.filter((q) => q.blockLevel === "blocks_design_dev").length
      } / ${goldenQuestions.filter((q) => q.blockLevel === "nice_to_know").length}`,
      pass:
        goldenQuestions.filter((q) => q.blockLevel === "blocks_quote").length === 5 &&
        goldenQuestions.filter((q) => q.blockLevel === "blocks_design_dev").length === 2 &&
        goldenQuestions.filter((q) => q.blockLevel === "nice_to_know").length === 0,
    },
  ];

  return (
    <main className="workspace">
      <Button asChild variant="link" className="px-0">
        <Link to="/">
          <ArrowLeft />
          ClariScope workspace
        </Link>
      </Button>
      <div className="flex items-center gap-3 mt-8 mb-6">
        <FlaskConical />
        <h1 className="page-title">Engine debug</h1>
      </div>
      <div className="flex justify-between items-center mb-3 gap-3 flex-wrap">
        <label htmlFor="debug-input" className="text-sm font-medium">
          Source text
        </label>
        <Select
          value={type}
          onValueChange={(v) => {
            const next = projectTypes.find((t) => t === v);
            if (next) setType(next);
          }}
        >
          <SelectTrigger className="w-40" aria-label="Project type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {projectTypes.map((t) => (
              <SelectItem value={t} key={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="input-frame">
        <textarea
          id="debug-input"
          className="source-input min-h-40"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Source text for a deterministic check"
        />
      </div>
      {error && (
        <p role="alert" className="text-destructive mt-3">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2 mt-4">
        <Button
          onClick={() => {
            const e = validateInput(text);
            setError(e);
            if (!e) setResult(runFullCheck(text, type));
          }}
        >
          <Play />
          Run full pipeline
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const e = validateInput(text);
            setError(e);
            if (!e) setResult(runCheck(text, type));
          }}
        >
          Run extract/context only
        </Button>
      </div>

      {result && (
        <section className="mt-8">
          <h2 className="font-semibold mb-3">Raw JSON · {result.length} items</h2>
          <pre className="p-5 border border-border rounded-md bg-card overflow-auto whitespace-pre-wrap break-words text-[11px] max-h-[500px]">
            {JSON.stringify(result, null, 2)}
          </pre>
        </section>
      )}

      <h2 className="text-lg font-semibold mt-10 mb-4">Golden Sample Contract</h2>
      <div className="overflow-auto border border-border rounded-md bg-card">
        <table className="w-full text-xs text-left">
          <thead className="bg-secondary">
            <tr>
              <th className="p-3">Check</th>
              <th className="p-3">Expected</th>
              <th className="p-3">Actual</th>
              <th className="p-3">Result</th>
            </tr>
          </thead>
          <tbody>
            {goldenChecks.map((check) => (
              <tr key={check.name} className="border-t border-border">
                <td className="p-3">{check.name}</td>
                <td className="p-3">{check.expected}</td>
                <td className="p-3">{check.actual}</td>
                <td className={`p-3 ${check.pass ? "text-primary" : "text-destructive"}`}>
                  <span className="flex items-center gap-1">
                    {check.pass ? <Check size={12} /> : <X size={12} />}{" "}
                    {check.pass ? "Pass" : "Fail"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-lg font-semibold mt-10 mb-4">
        Engine checks · {engineCases.length} sentences
      </h2>
      <div className="overflow-auto border border-border rounded-md bg-card">
        <table className="w-full text-xs text-left">
          <thead className="bg-secondary">
            <tr>
              <th className="p-3">Sentence</th>
              <th className="p-3">Expected</th>
              <th className="p-3">Actual</th>
              <th className="p-3">Result</th>
            </tr>
          </thead>
          <tbody>
            {engineCases.map((test) => {
              const item = runCheck(test.text, "Website").find(
                (i) => i.label === test.label && i.status !== "Missing",
              );
              const actual = item?.status;
              const pass =
                actual === test.status && (test.value === undefined || item?.value === test.value);
              return (
                <tr key={test.text} className="border-t border-border">
                  <td className="p-3 min-w-60">{test.text}</td>
                  <td className="p-3">
                    {test.status}
                    {test.value !== undefined ? ` · ${test.value}` : ""}
                  </td>
                  <td className="p-3">
                    {actual ?? "Not found"}
                    {test.value !== undefined ? ` · ${item?.value ?? "Not found"}` : ""}
                  </td>
                  <td className={`p-3 ${pass ? "text-primary" : "text-destructive"}`}>
                    <span className="flex items-center gap-1">
                      {pass ? <Check size={12} /> : <X size={12} />} {pass ? "Pass" : "Fail"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
