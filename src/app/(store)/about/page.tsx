import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getCatalogContent } from "@/features/admin/content";

export const metadata: Metadata = { title: "О бренде", alternates: { canonical: "/about" } };

export default async function AboutPage() {
  const { settings } = await getCatalogContent();
  return (
    <div className="container">
      <Breadcrumbs items={[{ label: "О бренде" }]} />
      <div className="page-intro">
        <span className="eyebrow">ФИЛОСОФИЯ {settings.name}</span>
        <h1>
          Ваш стиль.
          <br />
          <em>Ваши правила.</em>
        </h1>
        <p>
          Одежда — способ рассказать о себе без лишних слов. Мы создаём пространство, в котором
          легко услышать собственный голос.
        </p>
      </div>
      <div className="story-layout section">
        <div className="story-photo">
          <Image
            src="/images/knit.jpg"
            alt="Фактурный молочный трикотаж — визуальное настроение бутика"
            fill
            sizes="(max-width: 639px) 100vw, 45vw"
            loading="eager"
          />
        </div>
        <div className="story-copy">
          <span className="eyebrow">МЕНЬШЕ СЛУЧАЙНОГО</span>
          <h2>
            Вещи, с которыми
            <br />
            <em>вам по пути.</em>
          </h2>
          <p>
            Чистый силуэт. Тактильная фактура. Оттенок, к которому хочется возвращаться. Наше
            визуальное направление — про спокойную выразительность и свободу сочетаний.
          </p>
          <p>
            {settings.name} — витрина бутика в Бишкеке. История бренда и ценности будут дополнены
            владельцем.
          </p>
          <Link href="/collections" className="text-link">
            Открыть коллекции
          </Link>
        </div>
      </div>
      <p className="demo-note">
        Редакционный текст для согласования. История и название бренда предварительные.
      </p>
    </div>
  );
}
