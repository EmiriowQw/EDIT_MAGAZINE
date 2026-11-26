import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { store } from "@/lib/config/store";

export function AdminHeader() {
  return (
    <header className="admin-bar">
      <div className="admin-width admin-bar-inner">
        <Link href="/admin" className="admin-brand">
          {store.name} <span>Управление</span>
        </Link>
        <div className="admin-bar-tools">
          <Link href="/" className="admin-control">
            Витрина <ArrowUpRight size={15} aria-hidden />
          </Link>
          <form action={logoutAction}>
            <button className="admin-control admin-icon" aria-label="Выйти">
              <LogOut size={18} aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
