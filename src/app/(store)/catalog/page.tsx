import type { Metadata } from "next";
import { CatalogResults } from "@/components/catalog/catalog-results";
import type { SearchParams } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Каталог женской одежды",
  description:
    "Откройте демонстрационный каталог: платья, костюмы, верхняя одежда, трикотаж и аксессуары. Цены в кыргызских сомах.",
  alternates: { canonical: "/catalog" },
};

export default function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <CatalogResults searchParams={searchParams} />;
}
