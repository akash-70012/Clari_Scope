import type { ProjectState, ProjectType } from "@/types";
import { safeLoad } from "@/store/storage";
import { shield } from "@/engine/shield";
import { getSourceText } from "@/engine/source";
import { supabase } from "./supabase";

export interface CloudProjectRow {
  id: string;
  user_id: string;
  title: string;
  project_type: ProjectType | string;
  state: unknown;
  updated_at: string;
}

export function defaultProjectTitle(state: ProjectState): string {
  const text = getSourceText(state, 1)?.text.trim() ?? "";
  if (!text) return "Untitled brief";
  return text.slice(0, 40);
}

/**
 * Validates a cloud-stored ProjectState through the exact same safeLoad path
 * used by "Import JSON backup", then runs the 5-layer shield on every item.
 * Rejects any tampered quote, offset, or schema violation.
 */
export function validateAndVerifyProjectState(
  rawState: unknown,
): { ok: true; state: ProjectState } | { ok: false; reason: string } {
  const serialized = typeof rawState === "string" ? rawState : JSON.stringify(rawState);
  const loaded = safeLoad(serialized);
  if (loaded.recovery || loaded.state.sourceTexts.length === 0) {
    return {
      ok: false,
      reason:
        loaded.recovery ?? "Saved project failed schema validation and could not be loaded safely.",
    };
  }

  for (const item of loaded.state.items) {
    const result = shield(item, loaded.state.sourceTexts);
    if (result.failedLayer !== null && result.failedLayer !== 5) {
      return {
        ok: false,
        reason: `Integrity shield rejected "${item.label}" (layer ${result.failedLayer}): ${result.reason}`,
      };
    }
  }

  return { ok: true, state: loaded.state };
}

export async function saveProjectToCloud({
  id,
  userId,
  title,
  state,
}: {
  id?: string | undefined;
  userId: string;
  title: string;
  state: ProjectState;
}): Promise<CloudProjectRow> {
  if (!supabase) {
    throw new Error("Cloud storage is not configured.");
  }
  const cleanTitle = title.trim() || defaultProjectTitle(state);
  const payload = {
    ...(id ? { id } : {}),
    user_id: userId,
    title: cleanTitle,
    project_type: state.projectType,
    state,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("projects")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as CloudProjectRow;
}

export async function listCloudProjects(userId: string): Promise<CloudProjectRow[]> {
  if (!supabase) {
    throw new Error("Cloud storage is not configured.");
  }
  const { data, error } = await supabase
    .from("projects")
    .select("id, user_id, title, project_type, state, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as CloudProjectRow[];
}

export async function renameCloudProject(id: string, title: string): Promise<void> {
  if (!supabase) {
    throw new Error("Cloud storage is not configured.");
  }
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error("Project title cannot be empty.");

  const { error } = await supabase
    .from("projects")
    .update({ title: cleanTitle, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deleteCloudProject(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Cloud storage is not configured.");
  }
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
