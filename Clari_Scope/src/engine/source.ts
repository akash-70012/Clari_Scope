import type { ProjectState, SourceText } from "@/types";

/** Resolve the original source version without changing its text or offsets. */
export function getSourceText(
  state: Pick<ProjectState, "sourceTexts">,
  version: number,
): SourceText | undefined {
  return state.sourceTexts.find((source) => source.version === version);
}
