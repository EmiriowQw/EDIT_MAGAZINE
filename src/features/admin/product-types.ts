import type { Product } from "@/types/catalog";

export const productStatuses = ["draft", "published", "archived"] as const;
export type ProductStatus = (typeof productStatuses)[number];

export const statusLabels: Record<ProductStatus, string> = {
  draft: "Черновик",
  published: "На витрине",
  archived: "В архиве",
};

export type ProductPhoto = { src: string; alt: string };
export type AdminProduct = { product: Product; status: ProductStatus; version: number };
export const PHOTO_LIMIT = 6;
export const PHOTO_SIZE_LIMIT = 6 * 1024 * 1024;
export const MEDIA_PREFIX = "/catalog-media/";

export function productPhotos(product: Product): ProductPhoto[] {
  return [{ src: product.image, alt: product.imageAlt }, ...(product.gallery ?? [])].filter(
    (photo) => photo.src,
  );
}
