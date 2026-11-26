import { createClient } from "@supabase/supabase-js";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { DatabaseSync } from "node:sqlite";
import { Writable } from "node:stream";

function loadLocalCatalog() {
  const db = new DatabaseSync(resolve(process.env.ADMIN_DATA_DIR || ".edit-data", "store.sqlite"), {
    readOnly: true,
  });
  db.exec("BEGIN");
  try {
    const hasTable = (name) =>
      !!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name);
    const contents = hasTable("catalog_content")
      ? db.prepare("SELECT * FROM catalog_content").all()
      : [];
    const covers = hasTable("content_photos")
      ? db.prepare("SELECT * FROM content_photos").all()
      : [];
    return {
      products: db.prepare("SELECT id, data, status FROM products ORDER BY id").all(),
      photos: db.prepare("SELECT id, product_id, data FROM photos").all(),
      contents,
      covers,
    };
  } finally {
    db.close();
  }
}

async function signIn(client) {
  const { stdin, stdout } = process;
  if (!stdin.isTTY || !stdout.isTTY) throw new Error("Откройте импорт в интерактивном терминале.");
  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, callback) {
      if (hidden) callback();
      else stdout.write(chunk, encoding, callback);
    },
  });
  const prompt = createInterface({ input: stdin, output, terminal: true, historySize: 0 });
  try {
    const email = (await prompt.question("Почта владельца Supabase: ")).trim();
    stdout.write("Пароль владельца Supabase (скрыт): ");
    hidden = true;
    const password = await prompt.question("");
    stdout.write("\n");
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw new Error("Supabase отклонил вход владельца.");
    const owner = await client.rpc("is_catalog_owner");
    if (owner.error || owner.data !== true) throw new Error("Аккаунт не указан в catalog_owners.");
  } finally {
    prompt.close();
  }
}

async function uploadPhoto(bucket, { id, data }) {
  const path = `${id}.webp`;
  const bytes = Buffer.from(data);
  const result = await bucket.upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (!result.error) return;
  const existing = await bucket.download(path);
  if (existing.error || !bytes.equals(Buffer.from(await existing.data.arrayBuffer())))
    throw result.error;
}

try {
  try {
    process.loadEnvFile(".env.local");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const local = loadLocalCatalog();
  console.log(
    `Локальные записи: товары ${local.products.length}, фото ${local.photos.length}, настройки и разделы ${local.contents.length}.`,
  );
  if (!process.argv.includes("--apply")) {
    console.log("Для переноса в настроенный проект Supabase добавьте --apply.");
  } else {
    const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
    if (!url || !key?.startsWith("sb_publishable_"))
      throw new Error("Укажите SUPABASE_URL и SUPABASE_PUBLISHABLE_KEY.");
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await signIn(client);
    const bucket = client.storage.from("edit-catalog");
    let imported = 0;
    let skipped = 0;

    for (const row of local.products) {
      const existing = await client
        .from("catalog_products")
        .select("id")
        .eq("id", row.id)
        .maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) {
        skipped++;
        continue;
      }
      const photos = local.photos.filter((photo) => photo.product_id === row.id);
      for (const photo of photos) await uploadPhoto(bucket, photo);
      const result = await client.rpc("save_catalog_product", {
        product_data: JSON.parse(row.data),
        product_status: row.status,
        expected_version: 0,
        keep_photos: [],
        new_photos: photos.map(({ id }) => id),
      });
      if (result.error) throw result.error;
      if (result.data === null) skipped++;
      else imported++;
    }

    for (const row of local.contents) {
      const existing = await client
        .from("catalog_content")
        .select("slug")
        .eq("kind", row.kind)
        .eq("slug", row.slug)
        .maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) continue;
      const data = JSON.parse(row.data);
      const cover = local.covers.find(
        ({ id }) => (data.image ?? data.logo) === `/catalog-media/${id}`,
      );
      if (cover) await uploadPhoto(bucket, cover);
      const result = await client
        .from("catalog_content")
        .upsert({ ...row, data }, { ignoreDuplicates: true });
      if (result.error) throw result.error;
    }
    await client.auth.signOut({ scope: "local" });
    console.log(`Перенесено товаров: ${imported}. Пропущено существующих: ${skipped}.`);
  }
} catch (error) {
  console.error(
    error instanceof Error ? error.message : error?.message || "Не удалось перенести каталог.",
  );
  process.exitCode = 1;
}
