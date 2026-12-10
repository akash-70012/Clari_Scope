import type { BlockLevel, Item, ProjectType } from "@/types";
export type TemplateCategory =
  | "pages"
  | "deadline"
  | "budget"
  | "payment_gateway"
  | "definition_of_done"
  | "design_reference"
  | "hosting"
  | "content_ownership"
  | "product_count"
  | "categories"
  | "shipping"
  | "tax"
  | "inventory"
  | "returns_policy"
  | "platforms"
  | "backend"
  | "auth_method"
  | "push_notifications"
  | "store_accounts"
  | "deliverable_format"
  | "revisions";
export interface Field {
  category: TemplateCategory;
  label: string;
  blockLevel: BlockLevel;
  questionTemplate: string;
  whyItMatters: string;
  dependency?: { categories?: string[]; labels?: string[]; textPattern?: RegExp };
}
const field = (
  category: TemplateCategory,
  label: string,
  blockLevel: BlockLevel,
  questionTemplate: string,
  whyItMatters: string,
  dependency?: Field["dependency"],
): Field => ({
  category,
  label,
  blockLevel,
  questionTemplate,
  whyItMatters,
  ...(dependency ? { dependency } : {}),
});
const q: BlockLevel = "blocks_quote",
  d: BlockLevel = "blocks_design_dev",
  n: BlockLevel = "nice_to_know";
const deadline = field(
  "deadline",
  "deadline",
  q,
  "What is the required delivery date or agreed duration?",
  "A concrete deadline is needed to assess delivery feasibility.",
);
const budget = field(
  "budget",
  "budget",
  q,
  "What budget range is allocated to this project?",
  "A budget establishes the scope that can be agreed.",
);
const design = field(
  "design_reference",
  "design reference",
  d,
  "Can you share a design reference or an approved visual direction?",
  "A concrete reference prevents conflicting design expectations.",
);
const hosting = field(
  "hosting",
  "hosting",
  d,
  "Where will the project be hosted, and who will manage hosting?",
  "Hosting affects deployment and technical setup.",
);
const gateway = field(
  "payment_gateway",
  "payment gateway",
  q,
  "Which payment gateway and payment methods should be supported?",
  "Gateway requirements affect integration scope and cost.",
);
const loginAuth = field(
  "auth_method",
  "auth method",
  q,
  "What sign-in methods should login support?",
  "Authentication affects security and account flows.",
  { labels: ["login"] },
);
export const templates: Record<ProjectType, Field[]> = {
  Website: [
    field(
      "pages",
      "page list",
      q,
      "Which pages should the website include? Please list their names.",
      "A page list defines the extent of the website.",
    ),
    deadline,
    budget,
    { ...gateway, dependency: { labels: ["online payment", "payment", "checkout"] } },
    field(
      "definition_of_done",
      "definition of done",
      q,
      "What criteria must be met for you to consider the website complete?",
      "Clear acceptance criteria establish when the work is done.",
    ),
    design,
    hosting,
    field(
      "content_ownership",
      "content ownership",
      n,
      "Who will supply and own the final content, copy, and photos?",
      "Content responsibilities prevent delays and ownership disputes.",
      { textPattern: /\b(?:content|copy|photos)\b/i },
    ),
    loginAuth,
  ],
  "E-commerce": [
    field(
      "product_count",
      "product count",
      q,
      "How many products will be included at launch?",
      "Catalog size determines data and setup effort.",
    ),
    field(
      "categories",
      "product categories",
      q,
      "What product categories will the store have?",
      "Categories define catalog organization.",
    ),
    gateway,
    field(
      "shipping",
      "shipping",
      q,
      "Which shipping regions, methods, and rates are required?",
      "Shipping rules determine checkout behavior.",
    ),
    field(
      "tax",
      "tax",
      q,
      "Which tax rules and regions apply?",
      "Tax rules change checkout requirements.",
    ),
    field(
      "inventory",
      "inventory",
      d,
      "How should inventory and stock updates be managed?",
      "Inventory affects store integrations.",
    ),
    field(
      "returns_policy",
      "returns policy",
      d,
      "What returns and refund policy should be shown?",
      "Returns requirements affect customer-facing flows.",
    ),
    hosting,
    deadline,
    budget,
    design,
    loginAuth,
  ],
  "Mobile App": [
    field(
      "platforms",
      "platforms",
      q,
      "Should the app support iOS, Android, or both?",
      "Platforms define build and testing scope.",
    ),
    field(
      "pages",
      "number of screens",
      q,
      "How many screens are required, and what are they?",
      "Named screens establish the app’s scope.",
    ),
    field(
      "backend",
      "backend/API",
      q,
      "Is a backend or API available, or must it be built?",
      "Backend responsibilities determine implementation scope.",
    ),
    field(
      "auth_method",
      "auth method",
      q,
      "What sign-in methods should the app support?",
      "Authentication affects security and account flows.",
    ),
    field(
      "push_notifications",
      "push notifications",
      d,
      "Are push notifications required, and for which events?",
      "Notification events determine integrations.",
    ),
    field(
      "store_accounts",
      "store accounts",
      d,
      "Who will provide and manage the app store accounts?",
      "Store accounts are needed for release.",
    ),
    deadline,
    budget,
  ],
  "UI/UX": [
    field(
      "pages",
      "number of screens",
      q,
      "How many screens need designs, and what are they?",
      "Screen counts establish the design scope.",
    ),
    field(
      "deliverable_format",
      "deliverable format",
      q,
      "What format should the final design files use?",
      "The format determines handoff requirements.",
    ),
    design,
    field(
      "revisions",
      "revisions allowed",
      q,
      "How many revision rounds are included?",
      "Revision limits define the design engagement.",
    ),
    deadline,
    budget,
  ],
};
export const allowedCategories = new Set([
  "feature",
  "asset",
  "design",
  "other",
  ...Object.values(templates)
    .flat()
    .map((f) => f.category),
]);
export function isApplicable(field: Field, items: Item[], text: string): boolean {
  if (!field.dependency) return true;
  return Boolean(
    field.dependency.textPattern?.test(text) ||
    items.some(
      (item) =>
        ["Confirmed", "Unclear", "Conditional"].includes(item.status) &&
        (field.dependency?.labels?.includes(item.label) ||
          field.dependency?.categories?.includes(item.category)),
    ),
  );
}
export function topic(item: Item): string {
  return item.category === "design" ? "design_reference" : item.category;
}
