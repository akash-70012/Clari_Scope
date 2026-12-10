import type { Item } from "@/types";
import { candidate } from "./extract";
import { appendHistory } from "./history";
export interface AmbiguityRule {
  pattern: RegExp;
  category: string;
  label: string;
  options: string[];
}
const termMeanings: Record<string, string[]> = {
  simple: [
    "A small set of essential features",
    "A short, linear user journey",
    "Minimal visual decoration",
  ],
  clean: [
    "Generous whitespace and a restrained layout",
    "Consistent typography and alignment",
    "Few visible controls per screen",
  ],
  professional: [
    "A formal corporate visual style",
    "An industry reference you provide",
    "Polished typography and consistent branding",
  ],
  "user-friendly": [
    "Complete a named task in a few steps",
    "Accessible navigation and readable labels",
    "Usability testing with your target audience",
  ],
  fast: [
    "An agreed page-load time",
    "An agreed response time for key actions",
    "A performance target on named devices",
  ],
  secure: [
    "Specific security standards",
    "Login and access controls",
    "A security checklist you provide",
  ],
  responsive: [
    "Mobile and desktop layouts",
    "Named devices and breakpoints",
    "A device test checklist you provide",
  ],
  attractive: [
    "A visual reference you provide",
    "An approved color and typography direction",
    "A reviewed design mockup",
  ],
  minimal: [
    "Only essential content and controls",
    "A restrained color palette",
    "Few decorative elements",
  ],
  premium: [
    "A high-end visual reference",
    "Custom photography and typography",
    "Polished interactions and detailed layouts",
  ],
  small: [
    "A specific number of pages or screens",
    "A limited feature list",
    "A defined audience or catalog size",
  ],
  big: [
    "A specific number of pages or screens",
    "A large catalog or content volume",
    "A named set of advanced features",
  ],
};
export const ambiguityRules: AmbiguityRule[] = [
  {
    pattern: /\bmodern\b/gi,
    category: "design",
    label: "modern",
    options: [
      "Minimal flat layout with generous whitespace",
      "Bold gradients and animations",
      "Match a reference site you provide",
    ],
  },
  {
    pattern: /\b(?:quickly|asap|soon)\b/gi,
    category: "deadline",
    label: "deadline",
    options: [
      "A specific calendar date",
      "An agreed number of days or weeks",
      "A flexible launch window",
    ],
  },
  {
    pattern: /\ba few pages\b/gi,
    category: "pages",
    label: "page list",
    options: ["3–5 named pages", "6–10 named pages", "A page list you provide"],
  },
  ...Object.entries(termMeanings).map(([term, options]) => ({
    pattern: new RegExp(`\\b${term}\\b`, "gi"),
    category: "design",
    label: term,
    options,
  })),
  {
    pattern: /\blike\s+[\p{L}\p{N}-]+/giu,
    category: "design",
    label: "brand reference",
    options: [
      "Match the visual style",
      "Match the functionality",
      "Specific elements you identify",
    ],
  },
  {
    pattern: /\bbefore\s+(?:Diwali|Christmas|Eid|the holidays)\b/gi,
    category: "deadline",
    label: "deadline",
    options: [
      "A specific date and year",
      "A date relative to the holiday",
      "A flexible launch window",
    ],
  },
];
export function ambiguity(text: string, sourceVersion = 1): Item[] {
  const items: Item[] = [];
  for (const rule of ambiguityRules)
    for (const m of text.matchAll(rule.pattern)) {
      const base = candidate(
        text,
        m.index,
        m.index + m[0].length,
        rule.category,
        rule.label,
        `ambiguity.${rule.label.replaceAll(" ", "_")}`,
        sourceVersion,
        m[0],
      );
      items.push(
        appendHistory(
          {
            ...base,
            status: "Unclear",
            reason: "This wording has multiple possible meanings; the client must clarify.",
          },
          "ambiguity.detect",
          null,
          "Unclear",
          "Curated ambiguity rule; never auto-resolved.",
        ),
      );
    }
  return items;
}
export function candidateMeanings(item: Item): string[] {
  return (
    ambiguityRules.find(
      (r) => r.label === item.label && new RegExp(r.pattern.source, "i").test(item.quote ?? ""),
    )?.options ?? ["Include it now", "Exclude it", "Discuss the condition first"]
  );
}
