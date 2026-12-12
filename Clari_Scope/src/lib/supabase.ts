import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function createSupabaseClientIfConfigured(
  url: string | undefined,
  anonKey: string | undefined,
): SupabaseClient | null {
  const cleanUrl = url?.trim();
  const cleanKey = anonKey?.trim();
  if (!cleanUrl || !cleanKey) {
    return null;
  }
  return createClient(cleanUrl, cleanKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

const env = import.meta.env as Record<string, string | undefined>;
export const supabase: SupabaseClient | null = createSupabaseClientIfConfigured(
  env["VITE_SUPABASE_URL"],
  env["VITE_SUPABASE_ANON_KEY"],
);

export const isCloudConfigured = supabase !== null;
