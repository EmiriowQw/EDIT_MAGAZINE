import { categories, collections, products } from "@/data/mock/catalog";
import type { CatalogQuery, SearchParams } from "@/types/catalog";

export { categories, collections };
export const PAGE_SIZE = 8;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] || "" : value || "";
const boundedInteger = (value: string, fallback?: number): number | undefined => {
  if (!/^\d+$/.test(value)) return fallback;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= 100_000_000 ? number : fallback;
};

export function parseCatalogQuery(params: SearchParams): CatalogQuery {
  const sort = first(params.sort);
  return {
    q: first(params.q).trim().slice(0, 100),
    category: first(params.category),
    size: first(params.size),
    color: first(params.color),
    min: boundedInteger(first(params.min)),
    max: boundedInteger(first(params.max)),
    available: first(params.available) === "1",
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "newest",
    collection: first(params.collection),
    page: Math.max(1, boundedInteger(first(params.page), 1) || 1),
  };
}

export function getCatalog(query: CatalogQuery, source = products, catalogCategories = categories) {
  const filtered = source.filter((product) => {
    const matchingVariants = product.variants.filter(
      (variant) =>
        (!query.size || variant.size === query.size) &&
        (!query.color || variant.color === query.color),
    );
    return (
      (!query.q ||
        `${product.name} ${product.description} ${catalogCategories.find((c) => c.slug === product.category)?.name ?? ""}`
          .toLocaleLowerCase("ru")
          .includes(query.q.toLocaleLowerCase("ru"))) &&
      (!query.category || product.category === query.category) &&
      (query.min === undefined || product.price >= query.min) &&
      (query.max === undefined || product.price <= query.max) &&
      (!query.collection || product.collections.includes(query.collection)) &&
      matchingVariants.length > 0 &&
      (!query.available || matchingVariants.some((variant) => variant.stock > 0))
    );
  });
  filtered.sort((a, b) =>
    query.sort === "price-asc"
      ? a.price - b.price
      : query.sort === "price-desc"
        ? b.price - a.price
        : b.createdAt.localeCompare(a.createdAt),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  return {
    items: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: filtered.length,
    pages,
    page,
  };
}

export function getProduct(slug: string, source = products) {
  return source.find((product) => product.slug === slug);
}
export function getAllProducts() {
  return products;
}
export function getFeaturedProducts(source = products) {
  return source.filter((product) => product.featured).slice(0, 4);
}
export function getNewProducts(source = products) {
  return source.filter((product) => product.isNew).slice(0, 4);
}
export function getRelatedProducts(slug: string, source = products) {
  const product = getProduct(slug, source);
  if (!product) return [];
  return source
    .filter((item) => item.slug !== slug)
    .sort(
      (a, b) => Number(b.category === product.category) - Number(a.category === product.category),
    )
    .slice(0, 4);
}

export function catalogHref(
  basePath: string,
  query: CatalogQuery,
  updates: Partial<CatalogQuery> = {},
) {
  const next = { ...query, ...updates };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (
      value === undefined ||
      value === "" ||
      value === false ||
      (key === "page" && value === 1) ||
      (key === "sort" && value === "newest")
    )
      continue;
    if (key === "category" && basePath !== "/catalog") continue;
    params.set(key, value === true ? "1" : String(value));
  }
  const suffix = params.toString();
  return suffix ? `${basePath}?${suffix}` : basePath;
}
