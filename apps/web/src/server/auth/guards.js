import { hasSupabasePublicEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function requireAuthenticatedUser() {
  if (!hasSupabasePublicEnv()) {
    return {
      user: null,
      source: "fallback",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error("Sesi login tidak valid.");
  }

  return {
    user: data.user,
    source: "supabase",
  };
}

export async function requireSuperAdmin() {
  const auth = await requireAuthenticatedUser();

  if (auth.source === "fallback") {
    return auth;
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("auth_user_id", auth.user.id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const role = data.role;

  if (role !== "Super Admin") {
    throw new Error("Hanya super admin yang dapat melakukan aksi ini.");
  }

  return auth;
}
