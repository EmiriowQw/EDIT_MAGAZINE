"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container error-page">
      <span className="eyebrow">ОДИН МОМЕНТ</span>
      <h1>Нужна небольшая пауза</h1>
      <p>Не удалось загрузить страницу. Попробуйте ещё раз.</p>
      <Button onClick={reset}>Повторить загрузку</Button>
    </div>
  );
}
