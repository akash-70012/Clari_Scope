import type { Item } from "@/types";
export function candidate(
  text: string,
  start: number,
  end: number,
  category: string,
  label: string,
  ruleId: string,
  sourceVersion: number,
  value: string | number = label,
): Item {
  return {
    id: `v${sourceVersion}:${ruleId}:${start}:${end}`,
    category,
    status: "Confirmed",
    label,
    value,
    quote: text.slice(start, end),
    startOffset: start,
    endOffset: end,
    sourceVersion,
    source: { type: "initial" },
    approvalState: "pending",
    ruleId,
    history: [],
  };
}
export function assertSubstring(item: Item, text: string): boolean {
  if (item.status === "Missing")
    return item.quote === null && item.startOffset === null && item.endOffset === null;
  return (
    typeof item.quote === "string" &&
    item.quote.length > 0 &&
    typeof item.startOffset === "number" &&
    typeof item.endOffset === "number" &&
    item.startOffset >= 0 &&
    item.endOffset > item.startOffset &&
    item.endOffset <= text.length &&
    item.quote === text.slice(item.startOffset, item.endOffset)
  );
}
export function dedupeOverlaps(items: Item[]): Item[] {
  const selected: Item[] = [];
  for (const item of [...items].sort(
    (a, b) =>
      (b.endOffset ?? 0) - (b.startOffset ?? 0) - ((a.endOffset ?? 0) - (a.startOffset ?? 0)),
  )) {
    if (
      !selected.some(
        (other) =>
          item.startOffset !== null &&
          item.endOffset !== null &&
          other.startOffset !== null &&
          other.endOffset !== null &&
          item.startOffset < other.endOffset &&
          other.startOffset < item.endOffset,
      )
    )
      selected.push(item);
  }
  return selected.sort((a, b) => (a.startOffset ?? 0) - (b.startOffset ?? 0));
}
const features = [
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
  "e-commerce store",
  "portfolio",
  "testimonials",
  "map",
  "multilingual",
  "seo",
  "analytics",
  "social media links",
  "push notifications",
];
const numberWords = [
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
];
export function extract(text: string, sourceVersion = 1): Item[] {
  const items: Item[] = [];
  function scan(
    regex: RegExp,
    category: string,
    rule: string,
    label: (m: RegExpMatchArray) => string,
    value?: (m: RegExpMatchArray) => string | number,
  ) {
    for (const m of text.matchAll(regex)) {
      const start = m.index;
      const name = label(m);
      items.push(
        candidate(
          text,
          start,
          start + m[0].length,
          category,
          name,
          rule,
          sourceVersion,
          value ? value(m) : name,
        ),
      );
    }
  }
  for (const feature of features)
    scan(
      new RegExp(`\\b${feature.replaceAll(" ", "\\s+")}\\b`, "gi"),
      "feature",
      `feature.${feature.replaceAll(" ", "_")}`,
      () => feature,
    );
  scan(
    new RegExp(`\\b(\\d+|${numberWords.join("|")})(?:\\s+|-)(?:pages?|screens?)\\b`, "gi"),
    "pages",
    "pages.explicit",
    (m) => (/screen/i.test(m[0]) ? "number of screens" : "page count"),
    (m) =>
      /^\d+$/.test(m[1] ?? "") ? Number(m[1]) : numberWords.indexOf((m[1] ?? "").toLowerCase()) + 1,
  );
  scan(
    /(?:[$₹]\s*\d[\d,]*(?:\.\d+)?(?:k)?|\bRs\.?\s*\d[\d,]*|\b\d+(?:\.\d+)?k\s+budget\b)/gi,
    "budget",
    "budget.explicit",
    () => "budget",
    (m) => m[0],
  );
  scan(
    /\b(?:by|before|on)\s+(?:\d{1,2}\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+\d{4})?|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:,?\s+\d{4})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b|\b(?:in|within)\s+\d+\s+(?:days?|weeks?|months?)\b/gi,
    "deadline",
    "deadline.explicit",
    () => "deadline",
    (m) => m[0],
  );
  scan(
    /\b(?:by|before|on)\s+(?:Diwali|Christmas|Eid|Thanksgiving|New Year)\b/gi,
    "deadline",
    "deadline.vague_event",
    () => "deadline",
    (m) => m[0],
  );
  scan(
    /\b(?:I(?:['’]ll|\s+will)|we(?:['’]ll|\s+will))\s+(?:send|provide|supply)\s+(?:the\s+)?(?:logo|content|photos|copy)\b/gi,
    "asset",
    "asset.client",
    (m) =>
      `${/logo/i.test(m[0]) ? "logo" : /photos/i.test(m[0]) ? "photos" : /copy/i.test(m[0]) ? "copy" : "content"} from client`,
  );
  // Template coverage uses explicit evidence, not inferred values.
  const fields: [RegExp, string, string][] = [
    [/\b(?:iOS|Android)\b/gi, "platforms", "platforms"],
    [/\b(?:Figma|Sketch|Adobe XD|PDF|PSD)\b/gi, "deliverable_format", "deliverable format"],
    [/\b\d+\s+products?\b/gi, "product_count", "product count"],
    [/\b(?:Stripe|PayPal|Razorpay)\b/gi, "payment_gateway", "payment gateway"],
    [/\b(?:AWS|Vercel|Netlify|shared hosting)\b/gi, "hosting", "hosting"],
    [/\b(?:email and password|Google sign.in|Apple sign.in|OTP)\b/gi, "auth_method", "auth method"],
    [/\b\d+\s+revisions?\b/gi, "revisions", "revisions allowed"],
    [/\b(?:REST API|GraphQL|Firebase|existing API)\b/gi, "backend", "backend/API"],
  ];
  for (const [pattern, category, label] of fields)
    scan(
      pattern,
      category,
      `${category}.explicit`,
      () => label,
      (m) => m[0],
    );
  return dedupeOverlaps(items);
}
