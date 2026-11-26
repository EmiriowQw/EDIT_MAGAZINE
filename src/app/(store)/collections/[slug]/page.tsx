import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCatalogContent } from "@/features/admin/content";
import { getPublishedProducts } from "@/features/admin/products";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductGrid } from "@/components/catalog/product-grid";
import { SectionHeading } from "@/components/home/section-heading";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { collections } = await getCatalogContent();
  const collection = collections.find((item) => item.slug === slug);
  return collection
    ? {
        title: collection.title,
        description: collection.description,
        alternates: { canonical: `/collections/${collection.slug}` },
        openGraph: { images: [{ url: collection.image, alt: collection.imageAlt }] },
      }
    : { title: "Коллекция не найдена" };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const { collections } = await getCatalogContent();
  const collection = collections.find((item) => item.slug === slug);
  if (!collection) notFound();
  const products = (await getPublishedProducts()).filter((product) =>
    product.collections.includes(slug),
  );
  return (
    <>
      <div className="container">
        <Breadcrumbs
          items={[{ label: "Коллекции", href: "/collections" }, { label: collection.title }]}
        />
      </div>
      <header className="collection-hero">
        <Image
          src={collection.image}
          alt={collection.imageAlt}
          fill
          sizes="100vw"
          preload
          style={{ objectPosition: collection.imagePosition }}
          unoptimized={collection.image.startsWith("/catalog-media/")}
        />
        <div className="container collection-hero-copy">
          <span className="eyebrow">
            {collection.season} / {collection.subtitle}
          </span>
          <h1>{collection.title}</h1>
          <p>{collection.description}</p>
        </div>
      </header>
      <section className="container section">
        <SectionHeading title="Внутри коллекции" href="/collections" linkText="Все коллекции" />
        <ProductGrid products={products} />
      </section>
      <p className="demo-note">Фотография кампании иллюстрирует концепцию коллекции.</p>
    </>
  );
}
