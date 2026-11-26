export function supabaseConfig() {
  if (process.env.CATALOG_BACKEND !== "supabase") return null;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key?.startsWith("sb_publishable_"))
    throw new Error("Set SUPABASE_URL and a Supabase publishable key.");
  return { url, key };
}
