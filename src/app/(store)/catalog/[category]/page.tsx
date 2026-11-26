import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogResults } from "@/components/catalog/catalog-results";
import { getCatalogContent } from "@/features/admin/content";
import type { SearchParams } from "@/types/catalog";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<SearchParams> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const { categories } = await getCatalogContent();
  const category = categories.find((item) => item.slug === slug);
  return category
    ? {
        title: category.name,
        description: category.description,
        alternates: { canonical: `/catalog/${category.slug}` },
      }
    : { title: "Категория не найдена" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const { categories } = await getCatalogContent();
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  return <CatalogResults category={category} searchParams={searchParams} />;
}
