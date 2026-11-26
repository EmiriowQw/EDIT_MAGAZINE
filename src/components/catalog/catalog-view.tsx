import Link from "next/link";
import { X } from "lucide-react";
import { ProductGrid } from "@/components/catalog/product-grid";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { catalogHref, getCatalog, parseCatalogQuery } from "@/features/products/repository";
import { getPublishedProducts } from "@/features/admin/products";
import { getCatalogContent } from "@/features/admin/content";
import { formatPrice } from "@/lib/utils";
import type { Category, SearchParams } from "@/types/catalog";

export async function CatalogView({
  params,
  category,
}: {
  params: SearchParams;
  category?: Category;
}) {
  const query = parseCatalogQuery({ ...params, ...(category ? { category: category.slug } : {}) });
  const [products, { categories }] = await Promise.all([
    getPublishedProducts(),
    getCatalogContent(),
  ]);
  const result = getCatalog(query, products, categories);
  const basePath = category ? `/catalog/${category.slug}` : "/catalog";
  const colors = [
    ...new Set(products.flatMap((product) => product.colors.map((color) => color.name))),
  ];
  const sizes = [
    ...new Set(products.flatMap((product) => product.variants.map((variant) => variant.size))),
  ];
  const chips = [
    ...(query.q ? [{ label: `Поиск: ${query.q}`, update: { q: "" } }] : []),
    ...(!category && query.category
      ? [
          {
            label: categories.find((c) => c.slug === query.category)?.name || query.category,
            update: { category: "" },
          },
        ]
      : []),
    ...(query.size ? [{ label: `Размер ${query.size}`, update: { size: "" } }] : []),
    ...(query.color ? [{ label: query.color, update: { color: "" } }] : []),
    ...(query.min !== undefined
      ? [{ label: `От ${formatPrice(query.min)}`, update: { min: undefined } }]
      : []),
    ...(query.max !== undefined
      ? [{ label: `До ${formatPrice(query.max)}`, update: { max: undefined } }]
      : []),
    ...(query.available ? [{ label: "В наличии", update: { available: false } }] : []),
  ];
  return (
    <div className="container">
      <Breadcrumbs
        items={
          category
            ? [{ label: "Каталог", href: "/catalog" }, { label: category.name }]
            : [{ label: "Каталог" }]
        }
      />
      <header className="catalog-heading">
        <span className="eyebrow">THE CURATED WARDROBE</span>
        <h1>{category?.name || (query.q ? "Результаты поиска" : "Ваш новый гардероб")}</h1>
        <p>
          {category?.description ||
            "Выразительные силуэты, любимые фактуры и вещи, которые остаются с вами надолго."}
        </p>
      </header>
      <nav className="category-tabs" aria-label="Категории каталога">
        <Link href="/catalog" aria-current={!category && !query.category ? "page" : undefined}>
          Всё
        </Link>
        {categories.map((item) => (
          <Link
            key={item.slug}
            href={`/catalog/${item.slug}`}
            aria-current={query.category === item.slug ? "page" : undefined}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <CatalogToolbar
        query={query}
        count={result.total}
        basePath={basePath}
        colors={colors}
        sizes={sizes}
        categories={categories.map(({ name, slug }) => ({ name, slug }))}
      />
      {chips.length > 0 && (
        <div className="active-filters">
          {chips.map((chip) => (
            <Link
              key={chip.label}
              href={catalogHref(basePath, query, { ...chip.update, page: 1 })}
              className="filter-chip"
              aria-label={`Убрать фильтр: ${chip.label}`}
            >
              {chip.label}
              <X size={12} />
            </Link>
          ))}
          <Link href={basePath} className="filter-chip">
            Сбросить всё
          </Link>
        </div>
      )}
      <div className="catalog-results">
        {result.items.length > 0 ? (
          <>
            <ProductGrid products={result.items} priority />
            {result.pages > 1 && (
              <nav className="pagination" aria-label="Страницы каталога">
                {Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => (
                  <Link
                    key={page}
                    href={catalogHref(basePath, query, { page })}
                    aria-current={result.page === page ? "page" : undefined}
                    aria-label={`Страница ${page}`}
                  >
                    {page}
                  </Link>
                ))}
              </nav>
            )}
          </>
        ) : (
          <div className="empty-state">
            <span className="eyebrow">ПРОДОЛЖИМ ПОИСК?</span>
            <h2>Пока ничего не нашлось</h2>
            <p>
              Попробуйте другой запрос или уберите несколько фильтров. Ваша особенная вещь ещё
              впереди.
            </p>
            <Link className={buttonVariants({ variant: "outline" })} href={basePath}>
              Сбросить фильтры
            </Link>
          </div>
        )}
      </div>
      <p className="demo-note">
        К тестовым товарам добавлена пометка «Демо». Заказы через витрину пока не принимаются.
      </p>
    </div>
  );
}
