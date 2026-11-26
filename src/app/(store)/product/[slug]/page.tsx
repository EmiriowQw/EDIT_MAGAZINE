import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductGallery } from "@/components/product/product-gallery";
import { VariantSelector } from "@/components/product/variant-selector";
import { ProductGrid } from "@/components/catalog/product-grid";
import { SectionHeading } from "@/components/home/section-heading";
import { getProduct, getRelatedProducts } from "@/features/products/repository";
import { getCatalogContent } from "@/features/admin/content";
import { getPublishedProducts } from "@/features/admin/products";
import { formatPrice } from "@/lib/utils";
import { store } from "@/lib/config/store";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = (await getPublishedProducts([(await params).slug]))[0];
  return product
    ? {
        title: product.name,
        description: product.description,
        alternates: { canonical: `/product/${product.slug}` },
        openGraph: { images: [{ url: product.image, alt: product.imageAlt }] },
      }
    : { title: "Товар не найден" };
}

export default async function ProductPage({ params }: Props) {
  const [products, { categories }] = await Promise.all([
    getPublishedProducts(),
    getCatalogContent(),
  ]);
  const product = getProduct((await params).slug, products);
  if (!product) notFound();
  const category = categories.find((item) => item.slug === product.category);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: new URL(product.image, store.url).toString(),
    sku: product.id,
    additionalProperty: {
      "@type": "PropertyValue",
      name: "Тип каталога",
      value: product.isDemo ? "Демонстрационный товар" : "Каталог; приём заказов закрыт",
    },
  };
  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs
        items={[
          { label: "Каталог", href: "/catalog" },
          ...(category ? [{ label: category.name, href: `/catalog/${category.slug}` }] : []),
          { label: product.name },
        ]}
      />
      <div className="product-layout">
        <ProductGallery
          editorialPhoto={product.editorialPhoto}
          gallery={product.gallery}
          image={product.image}
          alt={product.imageAlt}
          position={product.imagePosition}
        />
        <div className="product-info">
          {product.isNew && <span className="eyebrow">НОВИНКА СЕЗОНА</span>}
          <h1>{product.name}</h1>
          <div className="detail-price">
            <span>{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="old-price">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>
          <p className="product-short-description">{product.description}</p>
          <VariantSelector
            colors={product.colors}
            variants={product.variants}
            isDemo={product.isDemo}
            slug={product.slug}
            name={product.name}
          />
          <div>
            {[
              {
                title: "Описание",
                content: (
                  <>
                    {product.description}
                    {product.isDemo && (
                      <>
                        <br />
                        <br />
                        Фотография-иллюстрация.
                      </>
                    )}
                  </>
                ),
              },
              {
                title: "Состав и уход",
                content: (
                  <>
                    {product.material}
                    <br />
                    <br />
                    {product.care}
                  </>
                ),
              },
              {
                title: "Размерная сетка",
                content: (
                  <>
                    Таблица служит ориентиром для знакомства с интерфейсом. Точные замеры зависят от
                    модели.
                    <br />
                    <Link href="/size-guide">Посмотреть размерную сетку</Link>
                  </>
                ),
              },
              {
                title: "Доставка и возврат",
                content: (
                  <>
                    Условия доставки, примерки и возврата будут опубликованы после подтверждения
                    бутиком.
                    <br />
                    <Link href="/delivery">Информация о доставке</Link> ·{" "}
                    <Link href="/returns">Обмен и возврат</Link>
                  </>
                ),
              },
            ].map((section) => (
              <details className="product-accordion" key={section.title}>
                <summary>
                  {section.title}
                  <ChevronDown size={17} strokeWidth={1.2} />
                </summary>
                <div className="accordion-content">{section.content}</div>
              </details>
            ))}
          </div>
          <p className="demo-product-note">
            {product.isDemo ? "Демонстрационный товар. " : ""}
            Заказы через витрину пока не принимаются.
          </p>
        </div>
      </div>
      <section className="section editorial-section">
        <SectionHeading
          title="Созвучно вашему выбору"
          eyebrow="ПРОДОЛЖЕНИЕ ИСТОРИИ"
          href={category ? `/catalog/${category.slug}` : "/catalog"}
          linkText="Вся категория"
        />
        <ProductGrid products={getRelatedProducts(product.slug, products)} />
      </section>
    </div>
  );
}
