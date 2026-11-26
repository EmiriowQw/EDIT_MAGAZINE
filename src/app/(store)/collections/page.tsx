import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCatalogContent } from "@/features/admin/content";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Коллекции",
  description: "Редакционные коллекции и подборки витрины.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const { collections, settings } = await getCatalogContent();
  return (
    <div className="container">
      <Breadcrumbs items={[{ label: "Коллекции" }]} />
      <div className="page-intro">
        <span className="eyebrow">ИСТОРИИ В ВЕЩАХ</span>
        <h1>
          Разные грани.
          <br />
          <em>Одна вы.</em>
        </h1>
        <p>
          Каждая коллекция — новое настроение. Найдите то, которое созвучно вашему сегодняшнему дню.
        </p>
      </div>
      <div className="collections-grid">
        {collections.map((collection, index) => (
          <Reveal key={collection.slug}>
            <Link href={`/collections/${collection.slug}`} className="collection-card">
              <div className="collection-card-image">
                <Image
                  src={collection.image}
                  alt={collection.imageAlt}
                  fill
                  sizes="(max-width: 639px) 100vw, 46vw"
                  loading={index === 0 ? "eager" : "lazy"}
                  style={{ objectPosition: collection.imagePosition }}
                  unoptimized={collection.image.startsWith("/catalog-media/")}
                />
              </div>
              <div className="collection-card-caption">
                <div>
                  <span className="eyebrow">{collection.season}</span>
                  <h2>{collection.title}</h2>
                  <p>{collection.description}</p>
                </div>
                <span className="small-caps">{settings.name}</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      <p className="demo-note">
        Концепции коллекций и фотографии представлены для согласования дизайна.
      </p>
    </div>
  );
}
