import Link from "next/link";
import { redirect } from "next/navigation";
import { adminIsConfigured, adminIsSignedIn } from "@/lib/admin/auth";
import { LoginForm } from "@/components/admin/login-form";
import { store } from "@/lib/config/store";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await adminIsSignedIn()) redirect("/admin");
  return (
    <div className="admin-login">
      <section className="admin-surface admin-login-card">
        <Link href="/" className="admin-brand">
          {store.name} <span>Витрина</span>
        </Link>
        <h1>Вход для владельца</h1>
        {adminIsConfigured() ? (
          <LoginForm />
        ) : (
          <p className="admin-note">
            Доступ ещё не настроен. Создайте аккаунт владельца командой{" "}
            <code>pnpm.cmd admin:setup</code> и перезапустите сайт.
          </p>
        )}
      </section>
    </div>
  );
}
