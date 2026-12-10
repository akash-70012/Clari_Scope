import { describe, expect, it } from "vitest";
import { extract, assertSubstring, dedupeOverlaps } from "@/engine/extract";
import { runCheck, validateInput } from "@/engine/pipeline";
import { getSourceText } from "@/engine/source";
import { engineCases } from "@/engine/debug-cases";
import { reducer } from "@/store";
import { emptyState, safeLoad, STORAGE_KEY } from "@/store/storage";

describe("Requested extraction/context-only check", () => {
  for (const test of engineCases)
    it(`${test.text}: ${test.status}`, () => {
      const item = runCheck(test.text, "Website").find((item) => item.label === test.label);
      expect(item?.status).toBe(test.status);
      if (test.value !== undefined) expect(item?.value).toBe(test.value);
    });
  it("does not generate ambiguity, template gaps, or readiness items", () => {
    expect(runCheck("A modern website quickly.", "Website").map((item) => item.label)).toEqual([
      "website",
    ]);
  });
  it("records extracted history with original-case evidence and offsets", () => {
    const text = "First line\nAdd ONLINE PAYMENT.";
    const item = runCheck(text, "Website")[0];
    expect(item?.quote).toBe("ONLINE PAYMENT");
    expect(item?.startOffset).toBe(15);
    expect(item?.endOffset).toBe(29);
    expect(item?.history[0]?.action).toBe("extracted");
    expect(item && assertSubstring(item, text)).toBe(true);
  });
  for (const feature of [
    "website",
    "web app",
    "contact form",
    "online payment",
    "payment",
    "login",
    "sign up",
    "user registration",
    "blog",
    "gallery",
    "search",
    "newsletter",
    "chat",
    "dashboard",
    "admin panel",
    "booking",
    "cart",
    "checkout",
    "portfolio",
    "testimonials",
    "map",
    "multilingual",
    "seo",
    "analytics",
  ]) {
    it(`extracts ${feature} with a named rule`, () => {
      const item = extract(feature.toUpperCase())[0];
      expect(item?.label).toBe(feature);
      expect(item?.quote).toBe(feature.toUpperCase());
      expect(item?.ruleId).toBe(`feature.${feature.replaceAll(" ", "_")}`);
    });
  }
  for (const [index, word] of [
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
    "twenty",
  ].entries()) {
    it(`normalizes ${word} pages to ${index + 1}`, () =>
      expect(extract(`${word} pages`)[0]?.value).toBe(index + 1));
  }
  it("keeps the longest overlap", () =>
    expect(dedupeOverlaps(extract("online payment")).map((item) => item.quote)).toEqual([
      "online payment",
    ]));
  for (const trigger of [
    "don't want",
    "do not want",
    "no need for",
    "without",
    "not required",
    "skip",
    "exclude",
    "never",
    "don't need",
    "no",
  ]) {
    it(`rejects ${trigger} payment`, () => {
      const text = `${trigger} payment`;
      const item = runCheck(text, "Website")[0];
      expect(item?.status).toBe("Explicitly Rejected");
      expect(item?.quote).toBe(text);
    });
  }
  for (const trigger of [
    "if",
    "maybe",
    "might",
    "possibly",
    "later",
    "depending on",
    "once we",
    "optional",
  ]) {
    it(`keeps ${trigger} payment conditional`, () =>
      expect(runCheck(`${trigger} payment`, "Website")[0]?.status).toBe("Conditional"));
  }
  for (const trigger of ["not sure about", "unsure", "thinking about"]) {
    it(`keeps ${trigger} payment unclear`, () =>
      expect(runCheck(`${trigger} payment`, "Website")[0]?.status).toBe("Unclear"));
  }
  it("marks double negatives for manual review", () => {
    const item = runCheck("We don't not want login", "Website")[0];
    expect(item?.status).toBe("Unclear");
    expect(item?.reason).toBe("needs manual review");
  });
  it("keeps before Diwali unclear with its exact quote", () => {
    const item = runCheck("Deliver before Diwali", "Website")[0];
    expect(item?.status).toBe("Unclear");
    expect(item?.quote).toBe("before Diwali");
  });
  for (const text of [
    "$500",
    "₹20,000",
    "Rs 5000",
    "5k budget",
    "by 2026-12-20",
    "within 10 days",
  ]) {
    it(`keeps ${text} explicitly stated`, () => {
      const item = runCheck(text, "Website")[0];
      expect(item?.status).toBe("Confirmed");
      expect(item?.quote).toBe(text);
    });
  }
  it("accepts the exact 20,000 character boundary and rejects empty or oversized input", () => {
    expect(validateInput("a".repeat(20_000))).toBeNull();
    expect(validateInput("a".repeat(20_001))).not.toBeNull();
    expect(validateInput(" \n ")).not.toBeNull();
  });
});

describe("Requested local state and original source", () => {
  it("uses clariscope.v1 and safely loads a checked request", () => {
    expect(STORAGE_KEY).toBe("clariscope.v1");
    const state = reducer(emptyState(), {
      type: "check",
      text: "I'll send the logo.",
      projectType: "Website",
    });
    expect(safeLoad(JSON.stringify(state)).state.items[0]?.label).toBe("logo from client");
  });
  it("looks up the requested version instead of array position", () => {
    const state = {
      sourceTexts: [
        { version: 2, kind: "reply" as const, text: "Reply", createdAt: "2026-12-09" },
        { version: 1, kind: "initial" as const, text: "Original\ntext", createdAt: "2026-12-09" },
      ],
    };
    expect(getSourceText(state, 1)?.text).toBe("Original\ntext");
    expect(getSourceText(state, 3)).toBeUndefined();
  });
  it("preserves source and history until an explicit reset", () => {
    const state = reducer(emptyState(), {
      type: "check",
      text: "website\ncontact form",
      projectType: "Website",
    });
    expect(reducer(state, { type: "check", text: "login", projectType: "Website" })).toBe(state);
    const reset = reducer(state, { type: "reset" });
    expect(reset.sourceTexts).toEqual([]);
    expect(reset.decisionLog.slice(0, state.decisionLog.length)).toEqual(state.decisionLog);
    expect(reset.decisionLog.at(-1)?.action).toBe("request.reset");
  });
  it("recovers corrupted JSON and invalid shape with a fresh workspace and message", () => {
    for (const raw of ["{broken", JSON.stringify({ ...emptyState(), items: [{}] })]) {
      const loaded = safeLoad(raw);
      expect(loaded.state).toEqual(emptyState());
      expect(loaded.recovery).not.toBeNull();
    }
  });
});
