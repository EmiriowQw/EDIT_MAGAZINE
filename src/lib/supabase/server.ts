import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";

function config() {
  const value = supabaseConfig();
  if (!value) throw new Error("The Supabase catalog is disabled.");
  return value;
}

export function publicCatalogClient() {
  const { url, key } = config();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function ownerCatalogClient() {
  const { url, key } = config();
  const jar = await cookies();
  return createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(url).protocol === "https:" && process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values) jar.set(name, value, options);
        } catch {
          // The admin proxy persists refreshed cookies before Server Components render.
        }
      },
    },
  });
}
