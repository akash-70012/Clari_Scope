import type { BlockLevel, Item, ProjectType } from "@/types";
import { candidateMeanings } from "./ambiguity";
import { templates, topic } from "./templates";
export interface Question {
  id: string;
  topic: string;
  text: string;
  options: string[];
  blockLevel: BlockLevel;
  whyItMatters: string;
  itemIds: string[];
}
export function questions(items: Item[], projectType: ProjectType): Question[] {
  const grouped = new Map<string, Item[]>();
  for (const item of items.filter((i) => i.status === "Unclear" || i.status === "Missing")) {
    const key = topic(item);
    grouped.set(key, [...(grouped.get(key) ?? []), item]);
  }
  const result = [...grouped].map(([key, entries]): Question => {
    const config = templates[projectType].find((f) => f.category === key);
    const vague = entries.filter((i) => i.status === "Unclear");
    const options = [...new Set(vague.flatMap(candidateMeanings))];
    return {
      id: `question.${key}`,
      topic: key,
      text:
        config?.questionTemplate ??
        `Could you clarify what you mean by ${vague.map((i) => `“${i.quote}”`).join(" and ")}?`,
      options,
      blockLevel:
        entries.find((i) => i.blockLevel)?.blockLevel ?? config?.blockLevel ?? "nice_to_know",
      whyItMatters:
        config?.whyItMatters ?? "A precise answer prevents assumptions from entering the scope.",
      itemIds: entries.map((i) => i.id),
    };
  });
  return result.sort(
    (a, b) =>
      questionGroups.findIndex((group) => group.level === a.blockLevel) -
      questionGroups.findIndex((group) => group.level === b.blockLevel),
  );
}
export const questionGroups: { level: BlockLevel; label: string }[] = [
  { level: "blocks_quote", label: "Blocks Quote" },
  { level: "blocks_design_dev", label: "Blocks Design/Dev" },
  { level: "nice_to_know", label: "Nice to Know" },
];
export function clientMessage(list: Question[]): string {
  let number = 0;
  return [
    "Hi! Thanks for sharing your request. Before we agree on the scope, could you clarify the following?",
    ...questionGroups.flatMap((group) => {
      const entries = list.filter((q) => q.blockLevel === group.level);
      return entries.length
        ? [
            "",
            group.label,
            ...entries.map(
              (q) =>
                `${++number}. ${q.text}${q.options.length ? ` Possible meanings: ${q.options.join("; ")}.` : ""}`,
            ),
          ]
        : [];
    }),
    "",
    "Thank you! Your answers will help us establish a clear, evidence-based brief.",
  ].join("\n");
}
