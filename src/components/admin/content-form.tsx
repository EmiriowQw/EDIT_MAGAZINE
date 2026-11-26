"use client";

import { useActionState, type ReactNode } from "react";
import { saveContentAction } from "@/app/admin/content/actions";

export function ContentForm({ children }: { children: ReactNode }) {
  const [result, action, pending] = useActionState(saveContentAction, {});
  return (
    <form action={action} className="admin-fields admin-surface">
      <fieldset disabled={pending} className="admin-fields">
        {children}
        {result.error && (
          <p className="admin-error" role="alert">
            {result.error}
          </p>
        )}
        {result.saved && (
          <p className="admin-success" role="status">
            Изменения сохранены.
          </p>
        )}
        <button type="submit" className="admin-primary">
          {pending ? "Сохраняем…" : "Сохранить"}
        </button>
      </fieldset>
    </form>
  );
}
