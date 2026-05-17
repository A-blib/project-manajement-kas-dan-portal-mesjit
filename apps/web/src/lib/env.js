export function getSupabaseEnv() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    secretKey: process.env.SUPABASE_SECRET_KEY,
  };
}

export function hasSupabasePublicEnv() {
  const { url, publishableKey } = getSupabaseEnv();

  return Boolean(url && publishableKey);
}

export function hasSupabaseServerEnv() {
  const { url, secretKey } = getSupabaseEnv();

  return Boolean(url && secretKey);
}
