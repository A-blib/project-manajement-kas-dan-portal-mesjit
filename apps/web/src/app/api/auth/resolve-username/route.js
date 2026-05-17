import { NextResponse } from "next/server";
import { defaultUsers } from "@/data/auth";
import { hasSupabaseServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  const { username } = await request.json();

  if (!username) {
    return NextResponse.json(
      { message: "Username wajib diisi." },
      { status: 400 },
    );
  }

  if (!hasSupabaseServerEnv()) {
    const demoUser = defaultUsers.find((user) => user.username === username);

    return NextResponse.json({
      email: demoUser ? `${demoUser.username}@demo.local` : null,
      source: "fallback",
    });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("auth_email")
    .eq("username", username)
    .eq("status", "Aktif")
    .single();

  if (error || !data?.auth_email) {
    return NextResponse.json(
      { message: "Username tidak memiliki akses aktif." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    email: data.auth_email,
    source: "supabase",
  });
}
