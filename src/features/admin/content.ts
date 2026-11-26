import "server-only";
import { cache } from "react";
import { categories, collections } from "@/data/mock/catalog";
import { adminDatabase } from "@/lib/admin/database";
import { store } from "@/lib/config/store";
import { supabaseConfig } from "@/lib/supabase/config";
import { ownerCatalogClient, publicCatalogClient } from "@/lib/supabase/server";
import type { Category, Collection } from "@/types/catalog";
import { MEDIA_PREFIX } from "./product-types";

type Settings = {
  name: string;
  logo: string;
  email: string;
  address: string;
  instagram: string;
  delivery: string;
  campaignTitle: string;
  campaignEmphasis: string;
  campaignDescription: string;
  campaignCollection: string;
};
type Content =
  | { kind: "category"; slug: string; data: Category; sort_order: number }
  | { kind: "collection"; slug: string; data: Collection; sort_order: number }
  | { kind: "settings"; slug: "store"; data: Settings; sort_order: number };
type ContentPhoto = { id: string; data: Buffer };

const defaults: Settings = {
  name: store.name,
  logo: store.logo,
  email: store.email,
  address: store.address,
  instagram: store.instagram,
  delivery: "",
  campaignTitle: store.campaign.title,
  campaignEmphasis: store.campaign.emphasis,
  campaignDescription: "Свободный крой и мягкая шерсть для прохладных дней.",
  campaignCollection: store.campaign.collection,
};

export const getCatalogContent = cache(async () => {
  let entries: Content[] = [];
  if (supabaseConfig()) {
    const { data, error } = await publicCatalogClient()
      .from("catalog_content")
      .select("kind,slug,data,sort_order");
    if (error) throw error;
    entries = data as Content[];
  } else if (!process.env.VERCEL) {
    entries = adminDatabase()
      .prepare("SELECT kind, slug, data, sort_order FROM catalog_content")
      .all()
      .map((entry) => ({ ...entry, data: JSON.parse(String(entry.data)) })) as Content[];
  }

  const categoryList = new Map(
    categories.map((item, index) => [item.slug, { ...item, sortOrder: index * 10 }]),
  );
  const collectionList = new Map(
    collections.map((item, index) => [item.slug, { ...item, sortOrder: index * 10 }]),
  );
  let settings = defaults;
  for (const entry of entries) {
    if (entry.kind === "category")
      categoryList.set(entry.slug, { ...entry.data, sortOrder: entry.sort_order });
    else if (entry.kind === "collection")
      collectionList.set(entry.slug, { ...entry.data, sortOrder: entry.sort_order });
    else if (entry.slug === "store") settings = { ...defaults, ...entry.data };
  }
  return {
    categories: [...categoryList.values()].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.slug.localeCompare(b.slug),
    ),
    collections: [...collectionList.values()].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.slug.localeCompare(b.slug),
    ),
    settings,
  };
});

export async function saveCatalogContent(entry: Content, photo?: ContentPhoto) {
  if (supabaseConfig()) {
    const client = await ownerCatalogClient();
    if (photo) {
      const { error } = await client.storage
        .from("edit-catalog")
        .upload(`${photo.id}.webp`, photo.data, { contentType: "image/webp", upsert: false });
      if (error) throw error;
    }
    const { kind, slug, data, sort_order } = entry;
    const { error } = await client.from("catalog_content").upsert({ kind, slug, data, sort_order });
    if (error) throw error;
    return;
  }

  const db = adminDatabase();
  db.exec("BEGIN IMMEDIATE");
  try {
    if (photo) db.prepare("INSERT INTO content_photos VALUES (?, ?)").run(photo.id, photo.data);
    db.prepare(
      `INSERT INTO catalog_content VALUES (?, ?, ?, ?)
      ON CONFLICT(kind, slug) DO UPDATE SET data = excluded.data, sort_order = excluded.sort_order`,
    ).run(entry.kind, entry.slug, JSON.stringify(entry.data), entry.sort_order);
    db.prepare(
      `DELETE FROM content_photos WHERE NOT EXISTS (
        SELECT 1 FROM catalog_content
        WHERE coalesce(json_extract(data, '$.image'), json_extract(data, '$.logo')) = ? || content_photos.id
      )`,
    ).run(MEDIA_PREFIX);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
