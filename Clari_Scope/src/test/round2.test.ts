import { describe, it, expect } from "vitest";
import { runFullCheck } from "@/engine/pipeline";
import { assertSubstring } from "@/engine/extract";
import { readiness } from "@/engine/readiness";
import { exportJson, exportMarkdown } from "@/engine/export";
import { GOLDEN_SAMPLE } from "@/engine/debug-cases";
import { reducer } from "@/store";
import { emptyState, safeLoad } from "@/store/storage";
import type { Item } from "@/types";

const SAMPLES = [
  { name: "Sample A (Golden)", type: "Website" as const, text: GOLDEN_SAMPLE },
  {
    name: "Sample B (Negation & Conditional)",
    type: "Website" as const,
    text: "We need a portfolio site. I do not want user registration. Add online payment if we decide to sell products. Maybe a blog later.",
  },
  {
    name: "Sample C (E-commerce)",
    type: "E-commerce" as const,
    text: "We need an online store for 40 products, by 15 March, budget ₹50,000. I'll send the photos.",
  },
  {
    name: "Sample D (Hedged & Ambiguous)",
    type: "Website" as const,
    text: "Not sure about login. Want something clean and professional, around five pages, ASAP.",
  },
];

describe("Round 2 — All 4 samples & hard rules", () => {
  for (const sample of SAMPLES) {
    it(`${sample.name}: obeys all hard evidence rules`, () => {
      const items = runFullCheck(sample.text, sample.type);
      // Every Confirmed item has an exact verbatim substring match
      for (const item of items.filter((i) => i.status === "Confirmed")) {
        expect(assertSubstring(item, sample.text)).toBe(true);
      }
      // Missing items never get invented values
      for (const item of items.filter((i) => i.status === "Missing")) {
        expect(item.quote).toBeNull();
        expect(item.startOffset).toBeNull();
        expect(item.endOffset).toBeNull();
        expect(item.value).toBe("To be confirmed");
      }
      // Readiness never contains a percentage
      const report = readiness(items, sample.type);
      expect(report.verdict).not.toContain("%");
      expect(report.designMessage).not.toContain("%");
    });
  }

  it("Sample B: classifies negation as Explicitly Rejected and conditionals as Conditional", () => {
    const items = runFullCheck(SAMPLES[1]!.text, "Website");
    expect(items.find((i) => i.label === "portfolio")?.status).toBe("Confirmed");
    expect(items.find((i) => i.label === "user registration")?.status).toBe("Explicitly Rejected");
    expect(items.find((i) => i.label === "online payment")?.status).toBe("Conditional");
    expect(items.find((i) => i.label === "blog")?.status).toBe("Conditional");
  });

  it("Sample C: extracts E-commerce product count, deadline, budget, and photos asset", () => {
    const items = runFullCheck(SAMPLES[2]!.text, "E-commerce");
    expect(items.find((i) => i.category === "product_count")?.status).toBe("Confirmed");
    expect(items.find((i) => i.category === "deadline")?.status).toBe("Confirmed");
    expect(items.find((i) => i.category === "budget")?.status).toBe("Confirmed");
    expect(items.find((i) => i.label === "photos from client")?.status).toBe("Confirmed");
  });

  it("Sample D: keeps hedged login Unclear, clean/professional/ASAP Unclear, five pages Confirmed", () => {
    const items = runFullCheck(SAMPLES[3]!.text, "Website");
    expect(items.find((i) => i.label === "login")?.status).toBe("Unclear");
    expect(items.find((i) => i.label === "clean")?.status).toBe("Unclear");
    expect(items.find((i) => i.label === "professional")?.status).toBe("Unclear");
    expect(items.find((i) => i.quote === "ASAP")?.status).toBe("Unclear");
    expect(items.find((i) => i.category === "pages")?.value).toBe(5);
  });

  it("treats pasted HTML as plain text", () => {
    const html = '<script>alert("xss")</script> We need a website.';
    const state = reducer(emptyState(), { type: "check", text: html, projectType: "Website" });
    expect(state.sourceTexts[0]?.text).toBe(html);
    expect(state.items.find((i) => i.label === "website")?.status).toBe("Confirmed");
  });
});

describe("Round 2 — Human Approval Gate, Ambiguity Radar, Manual Add & Export", () => {
  it("blocks approving Missing items until a concrete value is entered", () => {
    let state = reducer(emptyState(), {
      type: "check",
      text: GOLDEN_SAMPLE,
      projectType: "Website",
    });
    const missing = state.items.find((i) => i.status === "Missing")!;
    expect(missing).toBeDefined();

    // Cannot approve while value is 'To be confirmed'
    const unchanged = reducer(state, { type: "approve", itemId: missing.id });
    expect(unchanged.items.find((i) => i.id === missing.id)?.approvalState).toBe(
      "needs_clarification",
    );

    // Edit to concrete value, then approve
    state = reducer(state, {
      type: "edit",
      itemId: missing.id,
      label: missing.label,
      value: "2026-12-31",
    });
    state = reducer(state, { type: "approve", itemId: missing.id });
    expect(state.items.find((i) => i.id === missing.id)?.approvalState).toBe("approved");
  });

  it("records edit, reject, propose, and manual add in append-only history", () => {
    let state = reducer(emptyState(), {
      type: "check",
      text: GOLDEN_SAMPLE,
      projectType: "Website",
    });
    const website = state.items.find((i) => i.label === "website")!;
    const unclear = state.items.find((i) => i.status === "Unclear")!;
    const contact = state.items.find((i) => i.label === "contact form")!;

    state = reducer(state, { type: "approve", itemId: website.id });
    state = reducer(state, { type: "reject", itemId: contact.id });
    state = reducer(state, {
      type: "propose",
      itemId: unclear.id,
      resolution: "Minimal flat layout with generous whitespace",
    });

    const updatedUnclear = state.items.find((i) => i.id === unclear.id)!;
    expect(updatedUnclear.proposedResolution).toBe("Minimal flat layout with generous whitespace");
    expect(updatedUnclear.approvalState).toBe("pending");
    expect(state.items.find((i) => i.id === contact.id)?.status).toBe("Explicitly Rejected");

    // Manual add validated by shield
    const validManual: Item = {
      id: "v1:manual.selection:0:7",
      category: "feature",
      status: "Confirmed",
      label: "We need",
      value: "We need",
      quote: "We need",
      startOffset: 0,
      endOffset: 7,
      sourceVersion: 1,
      source: { type: "manual" },
      approvalState: "pending",
      ruleId: "manual.selection",
      history: [],
    };
    const invalidManual: Item = { ...validManual, id: "bad", quote: "FABRICATED" };

    const countBefore = state.items.length;
    state = reducer(state, { type: "addManual", item: invalidManual });
    expect(state.items).toHaveLength(countBefore);

    state = reducer(state, { type: "addManual", item: validManual });
    expect(state.items).toHaveLength(countBefore + 1);

    // Export Markdown & JSON round-trip
    const md = exportMarkdown(state);
    expect(md).toContain("## 1. Confirmed Scope (Approved)");
    expect(md).toContain("## 2. Pending Decisions");
    expect(md).toContain("## 3. Open Questions");
    expect(md).toContain("## 4. Explicit Exclusions");
    expect(md).toContain("## 5. Conditional Items");
    expect(md).toContain("website");
    expect(md).not.toContain("%");

    const json = exportJson(state);
    const reloaded = safeLoad(json);
    expect(reloaded.recovery).toBeNull();
    expect(reloaded.state.items).toHaveLength(state.items.length);
  });
});
