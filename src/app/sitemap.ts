import type { MetadataRoute } from "next";
import { getCatalogContent } from "@/features/admin/content";
import { getPublishedProducts } from "@/features/admin/products";
import { store } from "@/lib/config/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ categories, collections }, products] = await Promise.all([
    getCatalogContent(),
    getPublishedProducts(),
  ]);
  const routes = [
    "",
    "/catalog",
    "/collections",
    "/about",
    "/contact",
    "/delivery",
    "/returns",
    "/size-guide",
    "/privacy",
    "/terms",
    ...categories.map((category) => `/catalog/${category.slug}`),
    ...collections.map((collection) => `/collections/${collection.slug}`),
    ...products.map((product) => `/product/${product.slug}`),
  ];
  return routes.map((route) => ({
    url: new URL(route || "/", store.url).toString(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : route === "/catalog" ? 0.9 : 0.6,
  }));
}
