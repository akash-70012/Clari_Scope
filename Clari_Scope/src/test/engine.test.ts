import { describe, it, expect } from "vitest";
import { runFullCheck as runCheck, validateInput } from "@/engine/pipeline";
import { assertSubstring, extract } from "@/engine/extract";
import { questions } from "@/engine/questions";
import { readiness } from "@/engine/readiness";
import { shield, enforceShield, activeScope } from "@/engine/shield";
import { engineCases, GOLDEN_SAMPLE } from "@/engine/debug-cases";
import { safeLoad, emptyState } from "@/store/storage";
import { reducer } from "@/store";
import { appendHistory } from "@/engine/history";
import type { Item, SourceText } from "@/types";
const sources = (text: string): SourceText[] => [
  { version: 1, kind: "initial", text, createdAt: "2026-12-08T00:00:00Z" },
];
function first(text: string): Item {
  const item = extract(text)[0];
  if (!item) throw new Error("No item");
  return item;
}
describe("Golden sample — exact contract", () => {
  const items = runCheck(GOLDEN_SAMPLE, "Website");
  it("has exactly four Confirmed requirements", () => {
    expect(items.filter((i) => i.status === "Confirmed").map((i) => i.label)).toEqual([
      "website",
      "contact form",
      "online payment",
      "logo from client",
    ]);
  });
  it("has exactly three Unclear requirements", () => {
    expect(items.filter((i) => i.status === "Unclear").map((i) => i.quote)).toEqual([
      "modern",
      "quickly",
      "a few pages",
    ]);
  });
  it("has exactly seven Missing fields without invented evidence", () => {
    const missing = items.filter((i) => i.status === "Missing");
    expect(missing.map((i) => i.label)).toEqual([
      "page list",
      "deadline",
      "budget",
      "payment gateway",
      "definition of done",
      "design reference",
      "hosting",
    ]);
    expect(
      missing.every(
        (i) =>
          i.quote === null &&
          i.startOffset === null &&
          i.endOffset === null &&
          i.value === "To be confirmed",
      ),
    ).toBe(true);
  });
  it("has five quote blockers", () => {
    expect(readiness(items, "Website").verdict).toBe("Not ready (5 blockers)");
  });
  it("has two open design/dev items", () => {
    expect(readiness(items, "Website").designOpen).toBe(2);
  });
  it("deduplicates questions into 5/2/0", () => {
    const list = questions(items, "Website");
    expect(list.filter((q) => q.blockLevel === "blocks_quote")).toHaveLength(5);
    expect(list.filter((q) => q.blockLevel === "blocks_design_dev")).toHaveLength(2);
    expect(list.filter((q) => q.blockLevel === "nice_to_know")).toHaveLength(0);
    expect(list.find((q) => q.topic === "design_reference")?.options).toHaveLength(3);
  });
  it("quotes all non-missing items exactly", () => {
    expect(items.every((i) => assertSubstring(i, GOLDEN_SAMPLE))).toBe(true);
  });
});
describe("Context", () => {
  for (const test of engineCases)
    it(`${test.text} → ${test.status}`, () => {
      expect(
        runCheck(test.text, "Website").find((i) => i.label === test.label && i.status !== "Missing")
          ?.status,
      ).toBe(test.status);
    });
  it("retains entire negation phrase", () => {
    expect(
      runCheck("I do not want user registration", "Website").find(
        (i) => i.label === "user registration",
      )?.quote,
    ).toBe("I do not want user registration");
  });
  it("double negatives require manual review", () => {
    const item = runCheck("We don't not want login", "Website").find((i) => i.label === "login");
    expect(item?.status).toBe("Unclear");
    expect(item?.reason).toBe("needs manual review");
  });
  it("does not spread rejection to a new clause", () => {
    expect(
      runCheck("No login, add a gallery", "Website").find((i) => i.label === "gallery")?.status,
    ).toBe("Confirmed");
  });
});
describe("Extraction", () => {
  it("longest span beats payment", () => {
    expect(extract("ONLINE PAYMENT").map((i) => i.quote)).toEqual(["ONLINE PAYMENT"]);
  });
  for (const [text, count] of [
    ["five pages", 5],
    ["7 pages", 7],
    ["5-page", 5],
    ["twenty pages", 20],
  ] as const)
    it(`normalizes ${text}`, () => {
      expect(extract(text).find((i) => i.category === "pages")?.value).toBe(count);
    });
  for (const text of ["$500", "₹20,000", "Rs 5000", "5k budget"])
    it(`extracts ${text}`, () => {
      expect(extract(text).find((i) => i.category === "budget")?.quote).toBe(text);
    });
  it("before Diwali is Unclear", () => {
    expect(
      runCheck("Deliver before Diwali", "Website").find((i) => i.quote === "before Diwali")?.status,
    ).toBe("Unclear");
  });
  it("does not invent payment dependency when payment is rejected", () => {
    expect(runCheck("No payment", "Website").some((i) => i.category === "payment_gateway")).toBe(
      false,
    );
  });
  it("content ownership emitted only on content mentions", () => {
    expect(
      runCheck("We will provide content", "Website").find((i) => i.category === "content_ownership")
        ?.blockLevel,
    ).toBe("nice_to_know");
  });
});
describe("Input boundaries", () => {
  it("rejects whitespace", () => expect(validateInput(" \n ")).not.toBeNull());
  it("accepts exactly 20,000 characters", () =>
    expect(validateInput("a".repeat(20_000))).toBeNull());
  it("rejects 20,001 characters", () => expect(validateInput("a".repeat(20_001))).not.toBeNull());
});
describe("Shield layers and readiness", () => {
  const item = first("website");
  it("layer 1 requires exact original substring", () => {
    expect(shield({ ...item, quote: "Website" }, sources("website")).failedLayer).toBe(1);
    expect(enforceShield({ ...item, quote: "bad" }, sources("website")).item.status).toBe(
      "Unclear",
    );
  });
  it("layer 2 blocks invalid category", () => {
    expect(enforceShield({ ...item, category: "fabricated" }, sources("website")).blocked).toBe(
      true,
    );
    expect(shield({ ...item, category: "fabricated" }, sources("website")).failedLayer).toBe(2);
  });
  it("layer 3 blocks missing provenance", () =>
    expect(shield({ ...item, sourceVersion: 1, ruleId: "" }, sources("website")).failedLayer).toBe(
      3,
    ));
  it("layer 4 conservatively demotes negation", () => {
    const negative = first("No website");
    expect(shield(negative, sources("No website")).failedLayer).toBe(4);
    expect(enforceShield(negative, sources("No website")).item.status).toBe("Unclear");
  });
  it("layer 5 requires human approval for active scope", () => {
    expect(shield(item, sources("website")).failedLayer).toBe(5);
    expect(activeScope([item], sources("website"))).toHaveLength(0);
    expect(activeScope([{ ...item, approvalState: "approved" }], sources("website"))).toHaveLength(
      1,
    );
  });
  it("pending Confirmed item prevents Ready even with zero quote topics", () => {
    expect(readiness([item], "Website").ready).toBe(false);
    expect(readiness([{ ...item, approvalState: "approved" }], "Website").ready).toBe(true);
  });
  it("open conflicts add a blocker", () => {
    expect(readiness([{ ...item, status: "Conflict Detected" }], "Website").verdict).toBe(
      "Not ready (1 blockers)",
    );
  });
});
describe("All four templates", () => {
  it("Website has seven core gaps without payment", () =>
    expect(runCheck("website", "Website").filter((i) => i.status === "Missing")).toHaveLength(6));
  it("E-commerce includes all eleven fields", () =>
    expect(runCheck("Store", "E-commerce").filter((i) => i.status === "Missing")).toHaveLength(11));
  it("Mobile App includes all eight fields", () =>
    expect(runCheck("App", "Mobile App").filter((i) => i.status === "Missing")).toHaveLength(8));
  it("UI/UX includes all six fields", () =>
    expect(runCheck("Design", "UI/UX").filter((i) => i.status === "Missing")).toHaveLength(6));
});
describe("Local storage, immutable source and append-only history", () => {
  it("recovers corrupted JSON", () => {
    expect(safeLoad("{bad").recovery).not.toBeNull();
    expect(safeLoad("{bad").state.items).toHaveLength(0);
  });
  it("rejects malformed shape", () =>
    expect(safeLoad(JSON.stringify({ ...emptyState(), items: [{}] })).recovery).not.toBeNull());
  it("loads a real request", () => {
    const state = reducer(emptyState(), {
      type: "check",
      text: GOLDEN_SAMPLE,
      projectType: "Website",
    });
    expect(safeLoad(JSON.stringify(state)).state.items).toHaveLength(14);
  });
  it("does not replace pinned source without reset", () => {
    const state = reducer(emptyState(), { type: "check", text: "website", projectType: "Website" });
    expect(
      reducer(state, { type: "check", text: "payment", projectType: "Website" }).sourceTexts[0]
        ?.text,
    ).toBe("website");
  });
  it("appends history without changing earlier entries", () => {
    const original = appendHistory(first("website"), "create", null, "website", "evidence");
    const changed = appendHistory(original, "change", "website", "web app", "user");
    expect(changed.history).toHaveLength(2);
    expect(changed.history[0]).toEqual(original.history[0]);
    expect(original.history).toHaveLength(1);
  });
});
