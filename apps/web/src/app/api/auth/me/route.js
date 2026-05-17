import { NextResponse } from "next/server";
import { hasSupabaseServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAuthenticatedUser } from "@/server/auth/guards";

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();

    if (auth.source === "fallback" || !hasSupabaseServerEnv()) {
      return NextResponse.json({
        user: null,
        source: "fallback",
      });
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, auth_user_id, auth_email, full_name, username, role, status")
      .eq("auth_user_id", auth.user.id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({
      user: {
        id: data.id,
        authUserId: data.auth_user_id,
        email: data.auth_email,
        name: data.full_name,
        username: data.username,
        role: data.role,
        status: data.status,
      },
      source: "supabase",
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Gagal memuat profile user." },
      { status: 401 },
    );
  }
}
