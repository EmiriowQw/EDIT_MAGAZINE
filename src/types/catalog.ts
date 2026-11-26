export type Category = {
  slug: string;
  name: string;
  description: string;
  image: string;
};

export type ProductColor = { name: string; hex: string };
export type ProductVariant = { id: string; size: string; color: string; stock: number };
export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  description: string;
  material: string;
  care: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  editorialPhoto?: EditorialPhoto;
  gallery?: { src: string; alt: string }[];
  colors: ProductColor[];
  variants: ProductVariant[];
  collections: string[];
  isNew: boolean;
  featured: boolean;
  createdAt: string;
  isDemo: boolean;
};

export type Collection = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  season: string;
};

export type SearchParams = Record<string, string | string[] | undefined>;
export type CatalogQuery = {
  q: string;
  category: string;
  size: string;
  color: string;
  min?: number;
  max?: number;
  available: boolean;
  sort: "newest" | "price-asc" | "price-desc";
  collection: string;
  page: number;
};
import type { EditorialPhoto } from "@/data/mock/editorial";
