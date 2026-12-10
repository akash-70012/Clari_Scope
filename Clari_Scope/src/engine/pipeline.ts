import type { Item, ProjectType, SourceText } from "@/types";
import { extract } from "./extract";
import { contextualize } from "./context";
import { ambiguity } from "./ambiguity";
import { gaps } from "./gaps";
import { templates } from "./templates";
import { enforceShield } from "./shield";
import { appendHistory } from "./history";
export const MAX_CHARS = 20_000;
export function validateInput(text: string): string | null {
  if (!text.trim()) return "Paste a client request before running a check.";
  if (text.length > MAX_CHARS)
    return "This request exceeds 20,000 characters. Shorten it before running a check.";
  return null;
}
export function runCheck(text: string, projectType: ProjectType, sourceVersion = 1): Item[] {
  const error = validateInput(text);
  if (error) throw new Error(error);
  const extracted = extract(text, sourceVersion).map((item) =>
    appendHistory(
      item,
      "extracted",
      null,
      item.value,
      "Exact original text matched a named extraction rule.",
    ),
  );
  const sources: SourceText[] = [
    { version: sourceVersion, kind: "initial", text, createdAt: new Date().toISOString() },
  ];
  return contextualize(extracted, text)
    .map((item) => enforceShield(item, sources))
    .filter((result) => !result.blocked)
    .map((result) => result.item);
}
// Preserve the previously implemented full analysis without wiring it to Run Check.
export function runFullCheck(text: string, projectType: ProjectType, sourceVersion = 1): Item[] {
  const error = validateInput(text);
  if (error) throw new Error(error);
  const extracted = extract(text, sourceVersion).map((item) =>
    appendHistory(
      item,
      "extracted",
      null,
      item.value,
      "Exact original text matched a named extraction rule.",
    ),
  );
  const contextual = contextualize(extracted, text);
  const vague = ambiguity(text, sourceVersion);
  // One tag for a hedged feature; curated term tags retain their own precise evidence.
  const all = [
    ...contextual.filter(
      (item) =>
        !vague.some(
          (term) =>
            term.category === item.category &&
            term.startOffset === item.startOffset &&
            term.endOffset === item.endOffset,
        ),
    ),
    ...vague,
  ];
  const items = [...all, ...gaps(all, text, projectType, sourceVersion)].map((item) => {
    const config = templates[projectType].find((f) => f.category === item.category);
    const enriched = config
      ? { ...item, blockLevel: config.blockLevel, whyItMatters: config.whyItMatters }
      : item;
    return item.status === "Missing"
      ? appendHistory(
          enriched,
          "gap.detect",
          null,
          "To be confirmed",
          "Template field lacks explicit evidence.",
        )
      : enriched;
  });
  const sources: SourceText[] = [
    { version: sourceVersion, kind: "initial", text, createdAt: new Date().toISOString() },
  ];
  return items
    .map((item) => enforceShield(item, sources))
    .filter((result) => !result.blocked)
    .map((result) => result.item);
}
