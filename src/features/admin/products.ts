import { randomUUID } from "node:crypto";
import { products } from "@/data/mock/catalog";
import { adminDatabase } from "@/lib/admin/database";
import type { Product } from "@/types/catalog";
import { MEDIA_PREFIX, type AdminProduct, type ProductStatus } from "./product-types";
import { supabaseConfig } from "@/lib/supabase/config";
import { ownerCatalogClient, publicCatalogClient } from "@/lib/supabase/server";

type Row = { data: string; status: ProductStatus; version: number };
type UploadedPhoto = { id: string; data: Buffer };
const seeds = products.map((product): AdminProduct => ({
  product,
  status: "published",
  version: 0,
}));

function readRow(row: Omit<Row, "data"> & { data: string | Product }): AdminProduct {
  return {
    product: typeof row.data === "string" ? (JSON.parse(row.data) as Product) : row.data,
    status: row.status,
    version: row.version,
  };
}

async function readCloudProducts(published: boolean, slugs?: string[]) {
  const client = published ? publicCatalogClient() : await ownerCatalogClient();
  const items: AdminProduct[] = [];
  const pageSize = 500;
  for (let from = 0; ; from += pageSize) {
    let query = client
      .from("catalog_products")
      .select("data,status,version")
      .order("id")
      .range(from, from + pageSize - 1);
    if (published) query = query.eq("status", "published");
    if (slugs) query = query.in("slug", slugs);
    const { data, error } = await query;
    if (error) throw error;
    items.push(...data.map(readRow));
    if (data.length < pageSize) break;
  }
  return items.sort((a, b) => b.product.createdAt.localeCompare(a.product.createdAt));
}

export async function listAdminProducts() {
  if (supabaseConfig()) return readCloudProducts(false);
  const items = new Map(seeds.map((item) => [item.product.id, item]));
  if (process.env.VERCEL) return [...items.values()];
  for (const row of adminDatabase().prepare("SELECT data, status, version FROM products").all()) {
    const item = readRow(row as Row);
    items.set(item.product.id, item);
  }
  return [...items.values()].sort((a, b) => b.product.createdAt.localeCompare(a.product.createdAt));
}

export async function getAdminProduct(id: string) {
  if (supabaseConfig()) {
    const { data, error } = await (
      await ownerCatalogClient()
    )
      .from("catalog_products")
      .select("data,status,version")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? readRow(data) : undefined;
  }
  const row = adminDatabase()
    .prepare("SELECT data, status, version FROM products WHERE id = ?")
    .get(id);
  return row ? readRow(row as Row) : seeds.find((item) => item.product.id === id);
}

export async function getPublishedProducts(slugs?: string[]) {
  if (slugs?.length === 0) return [];
  const items = supabaseConfig() ? await readCloudProducts(true, slugs) : await listAdminProducts();
  return items
    .filter(
      ({ status, product }) => status === "published" && (!slugs || slugs.includes(product.slug)),
    )
    .map(({ product }) => product);
}

export function newProductIdentity() {
  const id = randomUUID();
  return { id, slug: `item-${id}` };
}

export async function saveProduct(
  item: AdminProduct,
  uploads: UploadedPhoto[],
  keptPhotoIds: string[],
) {
  if (supabaseConfig()) return saveCloudProduct(item, uploads, keptPhotoIds);
  const db = adminDatabase();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = db
      .prepare(
        `
      INSERT INTO products (id, slug, data, status, version)
      SELECT ?, ?, ?, ?, 1 WHERE ? = 0 OR EXISTS (SELECT 1 FROM products WHERE id = ?)
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, status = excluded.status,
        version = products.version + 1 WHERE products.version = ?
    `,
      )
      .run(
        item.product.id,
        item.product.slug,
        JSON.stringify(item.product),
        item.status,
        item.version,
        item.product.id,
        item.version,
      );
    if (Number(result.changes) === 0) {
      db.exec("ROLLBACK");
      return false;
    }
    const deletePhoto = db.prepare("DELETE FROM photos WHERE id = ? AND product_id = ?");
    for (const photo of db
      .prepare("SELECT id FROM photos WHERE product_id = ?")
      .all(item.product.id)) {
      if (!keptPhotoIds.includes(String(photo.id)))
        deletePhoto.run(String(photo.id), item.product.id);
    }
    const addPhoto = db.prepare("INSERT INTO photos (id, product_id, data) VALUES (?, ?, ?)");
    for (const photo of uploads) addPhoto.run(photo.id, item.product.id, photo.data);
    db.exec("COMMIT");
    return true;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export async function readCatalogPhoto(id: string, includePrivate: boolean) {
  if (supabaseConfig()) {
    const client = includePrivate ? await ownerCatalogClient() : publicCatalogClient();
    const { data: photo, error } = await client
      .from("catalog_photos")
      .select("id")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!photo) {
      const { data, error } = await client
        .from("catalog_content")
        .select("slug")
        .or(`data->>image.eq.${MEDIA_PREFIX + id},data->>logo.eq.${MEDIA_PREFIX + id}`)
        .limit(1);
      if (error) throw error;
      if (!data.length) return undefined;
    }
    const { data, error: storageError } = await client.storage
      .from("edit-catalog")
      .download(`${id}.webp`);
    if (storageError) throw storageError;
    return new Uint8Array(await data.arrayBuffer());
  }
  if (process.env.VERCEL) return undefined;
  const db = adminDatabase();
  const asset = db.prepare("SELECT data FROM content_photos WHERE id = ?").get(id);
  if (asset) return asset.data as Uint8Array;
  return db
    .prepare(
      `
    SELECT photos.data FROM photos JOIN products ON photos.product_id = products.id
    WHERE photos.id = ? AND (products.status = 'published' OR ? = 1)
  `,
    )
    .get(id, Number(includePrivate))?.data as Uint8Array | undefined;
}

async function saveCloudProduct(
  item: AdminProduct,
  uploads: UploadedPhoto[],
  keptPhotoIds: string[],
) {
  const client = await ownerCatalogClient();
  const bucket = client.storage.from("edit-catalog");
  const uploaded: string[] = [];
  async function remove(paths: string[]) {
    if (!paths.length) return;
    const { error } = await bucket.remove(paths);
    if (error) console.error("Could not remove unreferenced catalog photos", error.message);
  }
  for (const photo of uploads) {
    const path = `${photo.id}.webp`;
    const { error } = await bucket.upload(path, photo.data, {
      contentType: "image/webp",
      upsert: false,
    });
    if (error) {
      await remove(uploaded);
      throw error;
    }
    uploaded.push(path);
  }
  const { data, error } = await client.rpc("save_catalog_product", {
    product_data: item.product,
    product_status: item.status,
    expected_version: item.version,
    keep_photos: keptPhotoIds,
    new_photos: uploads.map((photo) => photo.id),
  });
  // A transport failure can leave the outcome unknown. Keep the files in that case.
  if (error) throw error;
  if (data === null) {
    await remove(uploaded);
    return false;
  }
  await remove((data as string[]).map((id) => `${id}.webp`));
  return true;
}
