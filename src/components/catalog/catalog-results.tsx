import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/catalog-view";
import CatalogLoading from "@/components/catalog/catalog-loading";
import type { Category, SearchParams } from "@/types/catalog";

type Props = { searchParams: Promise<SearchParams>; category?: Category };

async function Results({ searchParams, category }: Props) {
  return <CatalogView params={await searchParams} category={category} />;
}

export function CatalogResults(props: Props) {
  return (
    <Suspense fallback={<CatalogLoading />}>
      <Results {...props} />
    </Suspense>
  );
}
