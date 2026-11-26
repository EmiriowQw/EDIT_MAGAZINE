import { z } from "zod";
import { getPublishedProducts } from "@/features/admin/products";
import { selectionId, type SavedProduct } from "@/features/shopping/selection";

export async function GET(request: Request) {
  const parsed = z
    .array(selectionId)
    .max(50)
    .safeParse(new URL(request.url).searchParams.getAll("item"));
  if (!parsed.success) return Response.json({ error: "Invalid selection" }, { status: 400 });
  const products: SavedProduct[] = (await getPublishedProducts([...new Set(parsed.data)])).map(
    ({ slug, name, price, image, imageAlt, imagePosition, variants, isDemo }) => ({
      slug,
      name,
      price,
      image,
      imageAlt,
      imagePosition,
      variants,
      isDemo,
    }),
  );
  return Response.json(products, { headers: { "Cache-Control": "no-store" } });
}
