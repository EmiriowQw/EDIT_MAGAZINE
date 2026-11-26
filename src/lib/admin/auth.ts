import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminDatabase } from "./database";
import { supabaseConfig } from "@/lib/supabase/config";
import { ownerCatalogClient } from "@/lib/supabase/server";

const COOKIE = "edit_admin";
const SESSION_AGE = 60 * 60 * 12;
const scryptAsync = promisify(scrypt);
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

function credentials() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!email || !passwordHash || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(passwordHash)) return null;
  return { email, passwordHash, fingerprint: digest(`${email}\n${passwordHash}`) };
}

export function adminIsConfigured() {
  return supabaseConfig() !== null || (!process.env.VERCEL && credentials() !== null);
}

export async function adminIsSignedIn() {
  if (supabaseConfig()) {
    const client = await ownerCatalogClient();
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return false;
    const owner = await client.rpc("is_catalog_owner");
    return !owner.error && owner.data === true;
  }
  if (process.env.VERCEL) return false;
  const config = credentials();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!config || !value || !/^[a-f0-9]{64}$/.test(value)) return false;
  return !!adminDatabase()
    .prepare("SELECT 1 FROM admin_sessions WHERE hash = ? AND expires > ? AND credential = ?")
    .get(digest(value), Date.now(), config.fingerprint);
}

export async function requireAdmin() {
  if (!(await adminIsSignedIn())) redirect("/admin/login");
}

export async function signIn(email: string, password: string) {
  if (supabaseConfig()) {
    const client = await ownerCatalogClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (!error) {
      const owner = await client.rpc("is_catalog_owner");
      if (!owner.error && owner.data === true) return null;
      await client.auth.signOut({ scope: "local" });
    }
    return "Проверьте почту и пароль.";
  }
  if (process.env.VERCEL) return "Доступ владельца ещё не настроен.";
  const config = credentials();
  if (!config) return "Доступ владельца ещё не настроен.";
  const db = adminDatabase();
  const now = Date.now();
  const attempt = db
    .prepare(
      `
    INSERT INTO admin_attempts VALUES (1, 1, ?)
    ON CONFLICT(id) DO UPDATE SET
      attempts = CASE WHEN expires <= ? THEN 1 ELSE attempts + 1 END,
      expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
    WHERE expires <= ? OR attempts < 8
  `,
    )
    .run(now + 15 * 60_000, now, now, now);
  if (Number(attempt.changes) === 0) return "Слишком много попыток. Попробуйте через 15 минут.";

  const [salt, hash] = config.passwordHash.split(":");
  const candidate = (await scryptAsync(password, Buffer.from(salt, "hex"), 64)) as Buffer;
  if (!timingSafeEqual(candidate, Buffer.from(hash, "hex")) || email !== config.email) {
    return "Проверьте почту и пароль.";
  }

  const jar = await cookies();
  const previous = jar.get(COOKIE)?.value;
  if (previous) db.prepare("DELETE FROM admin_sessions WHERE hash = ?").run(digest(previous));
  db.prepare("DELETE FROM admin_sessions WHERE expires <= ? OR credential <> ?").run(
    now,
    config.fingerprint,
  );
  db.exec("DELETE FROM admin_attempts");
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO admin_sessions VALUES (?, ?, ?)").run(
    digest(token),
    now + SESSION_AGE * 1000,
    config.fingerprint,
  );
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production" && process.env.ADMIN_ALLOW_HTTP !== "1",
    path: "/",
    maxAge: SESSION_AGE,
  });
  return null;
}

export async function signOut() {
  if (supabaseConfig()) {
    await (await ownerCatalogClient()).auth.signOut({ scope: "local" });
    return;
  }
  const jar = await cookies();
  const previous = jar.get(COOKIE)?.value;
  if (previous)
    adminDatabase().prepare("DELETE FROM admin_sessions WHERE hash = ?").run(digest(previous));
  jar.delete(COOKIE);
}
