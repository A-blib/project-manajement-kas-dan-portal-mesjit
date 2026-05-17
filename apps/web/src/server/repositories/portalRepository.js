import { defaultPortalContent } from "@/data/portal";
import { hasSupabaseServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

const PORTAL_CONTENT_ID = "default";

export async function getPortalContent() {
  if (!hasSupabaseServerEnv()) {
    return {
      content: defaultPortalContent,
      source: "fallback",
    };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("portal_content")
    .select("content")
    .eq("id", PORTAL_CONTENT_ID)
    .single();

  if (error || !data?.content) {
    return {
      content: defaultPortalContent,
      source: "fallback",
    };
  }

  return {
    content: {
      ...defaultPortalContent,
      ...data.content,
    },
    source: "supabase",
  };
}

export async function updatePortalContent(content) {
  if (!hasSupabaseServerEnv()) {
    return {
      content,
      source: "fallback",
      warning: "Supabase env is not configured. Data was not persisted.",
    };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("portal_content")
    .upsert(
      {
        id: PORTAL_CONTENT_ID,
        content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    )
    .select("content")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    content: data.content,
    source: "supabase",
  };
}
