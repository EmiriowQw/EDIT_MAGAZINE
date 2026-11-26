import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main-content" className="container error-page">
      <span className="eyebrow">404 · НЕБОЛЬШАЯ ПАУЗА</span>
      <h1>
        Свернём
        <br />
        <em>к прекрасному?</em>
      </h1>
      <p>Такой страницы пока нет. Новая история ждёт в каталоге.</p>
      <Link href="/catalog" className={buttonVariants()}>
        Перейти в каталог
      </Link>
    </main>
  );
}
