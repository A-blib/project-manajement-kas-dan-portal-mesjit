import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/env";

export function createAdminClient() {
  const { url, secretKey } = getSupabaseEnv();

  if (!url || !secretKey) {
    throw new Error("Supabase server environment variables are missing.");
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
