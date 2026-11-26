import { z } from "zod";
import type { Product } from "@/types/catalog";

export const selectionLimit = 50;
export const selectionId = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/i);
export const cartLineSchema = z.object({
  slug: selectionId,
  variantId: z.string().min(1).max(100),
  quantity: z.number().int().min(1).max(99_999),
});
export const selectionSchema = z.object({
  cart: z.array(cartLineSchema).max(selectionLimit),
  wishlist: z.array(selectionId).max(selectionLimit),
});

export type CartLine = z.infer<typeof cartLineSchema>;
export type SavedProduct = Pick<
  Product,
  "slug" | "name" | "price" | "image" | "imageAlt" | "imagePosition" | "variants" | "isDemo"
>;

export function lineKey(line: Pick<CartLine, "slug" | "variantId">) {
  return `${line.slug}:${line.variantId}`;
}
