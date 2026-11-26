"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCatalogContent } from "@/features/admin/content";
import { processCatalogPhoto } from "@/features/admin/processing";
import { getAdminProduct, newProductIdentity, saveProduct } from "@/features/admin/products";
import {
  MEDIA_PREFIX,
  PHOTO_LIMIT,
  PHOTO_SIZE_LIMIT,
  productPhotos,
  productStatuses,
} from "@/features/admin/product-types";
import { adminIsSignedIn, requireAdmin, signIn, signOut } from "@/lib/admin/auth";
import { supabaseConfig } from "@/lib/supabase/config";
import { ownerCatalogClient } from "@/lib/supabase/server";
import type { Product } from "@/types/catalog";

const wholeNumber = (max: number, min = 0) =>
  z.string().trim().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(min).max(max));
const ownerLogin = z.object({ email: z.email().max(254), password: z.string().min(1).max(256) });
const details = z.object({
  name: z.string().trim().min(1).max(100),
  price: wholeNumber(10_000_000, 1),
  compareAtPrice: z.union([z.literal(""), wholeNumber(10_000_000, 1)]),
  description: z.string().trim().max(4000),
  material: z.string().trim().max(400),
  care: z.string().trim().max(500),
  category: z.string().min(1).max(64),
  collections: z.array(z.string().min(1).max(64)).max(100),
  status: z.enum(productStatuses),
  featured: z.boolean(),
  isNew: z.boolean(),
  version: wholeNumber(Number.MAX_SAFE_INTEGER),
});
const inventory = z.object({
  colors: z
    .array(
      z.object({ name: z.string().trim().min(1).max(32), hex: z.string().regex(/^#[a-f\d]{6}$/i) }),
    )
    .min(1)
    .max(8),
  sizes: z.array(z.string().trim().min(1).max(16)).min(1).max(12),
  stock: z.array(wholeNumber(99_999)).max(96),
});
const order = z
  .array(
    z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("saved"), src: z.string().max(200) }),
      z.object({
        kind: z.literal("file"),
        index: z
          .number()
          .int()
          .min(0)
          .max(PHOTO_LIMIT - 1),
      }),
    ]),
  )
  .max(PHOTO_LIMIT);

type ActionState = { error?: string };

function readJson(value: FormDataEntryValue | null): unknown {
  if (typeof value !== "string") return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export async function loginAction(_: ActionState, form: FormData): Promise<ActionState> {
  const result = ownerLogin.safeParse({
    email: String(form.get("email") ?? "")
      .trim()
      .toLowerCase(),
    password: form.get("password"),
  });
  if (!result.success) return { error: "Введите почту и пароль." };
  const error = await signIn(result.data.email, result.data.password);
  if (error) return { error };
  redirect("/admin");
}

export async function logoutAction() {
  await requireAdmin();
  await signOut();
  redirect("/admin/login");
}

export async function stageProductPhotosAction(count: number) {
  await requireAdmin();
  const config = supabaseConfig();
  if (!config) return { error: "Загрузка в облако не настроена." };
  if (!Number.isInteger(count) || count < 1 || count > PHOTO_LIMIT) {
    return { error: "Проверьте количество фотографий." };
  }
  const client = await ownerCatalogClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return { error: "Сессия закончилась. Войдите снова." };
  const ownerId = data.user.id;
  const bucket = client.storage.from("edit-uploads");
  const staged = await Promise.all(
    Array.from({ length: count }, async () => {
      const id = randomUUID();
      const upload = await bucket.createSignedUploadUrl(`${ownerId}/${id}`);
      return upload.error ? [] : [{ id, path: upload.data.path, token: upload.data.token }];
    }),
  );
  const uploads = staged.flat();
  if (uploads.length !== count) return { error: "Не удалось подготовить загрузку фотографий." };
  return { uploads, url: config.url, key: config.key };
}

export async function saveProductAction(id: string | null, form: FormData): Promise<ActionState> {
  await requireAdmin();
  if (id !== null && (typeof id !== "string" || id.length > 36))
    return { error: "Карточка не найдена." };
  const existing = id ? await getAdminProduct(id) : undefined;
  if (id && !existing) return { error: "Карточка не найдена." };

  const info = details.safeParse({
    ...Object.fromEntries(form),
    collections: form.getAll("collections"),
    featured: form.has("featured"),
    isNew: form.has("isNew"),
  });
  if (!info.success) {
    const field = info.error.issues[0]?.path[0];
    if (field === "price" || field === "compareAtPrice")
      return { error: "Укажите цену в целых сомах, от 1 до 10 000 000." };
    if (field === "name") return { error: "Укажите название товара, до 100 символов." };
    return { error: "Проверьте поля карточки и длину описания." };
  }
  const data = info.data;
  if (data.version !== (existing?.version ?? 0))
    return { error: "Карточка уже изменилась. Откройте её заново перед сохранением." };
  if (data.compareAtPrice && data.compareAtPrice <= data.price)
    return { error: "Старая цена должна быть выше текущей." };
  const { categories, collections } = await getCatalogContent();
  if (
    !categories.some((category) => category.slug === data.category) ||
    data.collections.some((slug) => !collections.some((collection) => collection.slug === slug))
  ) {
    return { error: "Выберите категории и коллекции из списка." };
  }

  const variants = inventory.safeParse(readJson(form.get("inventory")));
  if (!variants.success)
    return {
      error: "Проверьте цвета, размеры и остатки. Остаток указывается целым числом от 0 до 99 999.",
    };
  const { colors, sizes, stock } = variants.data;
  if (
    new Set(colors.map((color) => color.name.toLowerCase())).size !== colors.length ||
    new Set(sizes.map((size) => size.toLowerCase())).size !== sizes.length ||
    stock.length !== colors.length * sizes.length
  ) {
    return {
      error:
        "У каждого цвета и размера должно быть своё название и указан остаток для каждой пары.",
    };
  }

  const photoOrder = order.safeParse(readJson(form.get("photos")));
  const files = form.getAll("uploads");
  const cloud = supabaseConfig() !== null;
  const staged = z
    .array(z.uuid())
    .max(PHOTO_LIMIT)
    .safeParse(readJson(form.get("staged")) ?? []);
  const fileCount = cloud ? (staged.data?.length ?? 0) : files.length;
  if (
    !photoOrder.success ||
    !staged.success ||
    new Set(staged.data).size !== staged.data.length ||
    (cloud ? files.length > 0 : staged.data.length > 0) ||
    files.length > PHOTO_LIMIT ||
    files.some((file) => typeof file === "string" || !file.size || file.size > PHOTO_SIZE_LIMIT)
  ) {
    return { error: "Добавьте до шести фотографий, не больше 6 МБ каждая." };
  }
  const selected = photoOrder.data;
  const previousPhotos = existing ? productPhotos(existing.product) : [];
  const kept = selected.flatMap((photo) => (photo.kind === "saved" ? [photo.src] : []));
  const added = selected.flatMap((photo) => (photo.kind === "file" ? [photo.index] : []));
  if (
    new Set(kept).size !== kept.length ||
    new Set(added).size !== fileCount ||
    added.length !== fileCount ||
    added.some((index) => index >= fileCount) ||
    kept.some((src) => !previousPhotos.some((photo) => photo.src === src))
  ) {
    return { error: "Список фотографий изменился. Проверьте его и сохраните карточку снова." };
  }
  if (data.status === "published" && (!selected.length || !data.description)) {
    return { error: "Для публикации добавьте хотя бы одно фото и описание." };
  }

  const uploads: { id: string; data: Buffer }[] = [];
  const staging = cloud && staged.data.length ? await ownerCatalogClient() : undefined;
  let stagedPaths: string[] = [];
  try {
    const inputs: Blob[] = files as File[];
    if (staging) {
      const { data, error } = await staging.auth.getUser();
      if (error || !data.user) return { error: "Сессия закончилась. Войдите снова." };
      stagedPaths = staged.data.map((id) => `${data.user!.id}/${id}`);
      for (const path of stagedPaths) {
        const upload = await staging.storage.from("edit-uploads").download(path);
        if (upload.error || !upload.data.size || upload.data.size > PHOTO_SIZE_LIMIT) {
          return { error: "Не удалось прочитать загруженное фото. Попробуйте ещё раз." };
        }
        inputs.push(upload.data);
      }
    }
    for (const file of inputs) {
      uploads.push({ id: randomUUID(), data: await processCatalogPhoto(file) });
    }
  } catch {
    return { error: "Не удалось открыть фото. Проверьте формат файла и попробуйте снова." };
  }

  const photos = selected.map((photo, index) => ({
    src: photo.kind === "saved" ? photo.src : MEDIA_PREFIX + uploads[photo.index].id,
    alt: `${data.name} — фото ${index + 1}`,
  }));
  const identity = existing?.product ?? newProductIdentity();
  const product: Product = {
    id: identity.id,
    slug: identity.slug,
    name: data.name,
    price: data.price,
    compareAtPrice: data.compareAtPrice || undefined,
    category: data.category,
    description: data.description,
    material: data.material,
    care: data.care,
    image: photos[0]?.src ?? "",
    imageAlt: photos[0]?.alt ?? "",
    imagePosition:
      photos[0]?.src === existing?.product.image ? existing?.product.imagePosition : undefined,
    editorialPhoto: existing?.product.editorialPhoto,
    gallery: photos.slice(1),
    colors,
    variants: colors.flatMap((color, colorIndex) =>
      sizes.map((size, sizeIndex) => ({
        id:
          existing?.product.variants.find(
            (variant) => variant.color === color.name && variant.size === size,
          )?.id ?? randomUUID(),
        color: color.name,
        size,
        stock: stock[colorIndex * sizes.length + sizeIndex],
      })),
    ),
    collections: [...new Set(data.collections)],
    isNew: data.isNew,
    featured: data.featured,
    createdAt: existing?.product.createdAt ?? new Date().toISOString(),
    isDemo: existing?.product.isDemo ?? false,
  };
  if (!(await adminIsSignedIn())) return { error: "Сессия закончилась. Войдите снова." };
  try {
    if (
      !(await saveProduct(
        { product, status: data.status, version: data.version },
        uploads,
        kept
          .filter((src) => src.startsWith(MEDIA_PREFIX))
          .map((src) => src.slice(MEDIA_PREFIX.length)),
      ))
    ) {
      return { error: "Карточка уже изменилась. Откройте её заново перед сохранением." };
    }
  } catch (error) {
    console.error("Could not save catalog product", error);
    return { error: "Не удалось сохранить карточку. Попробуйте ещё раз." };
  }
  if (staging && stagedPaths.length) await staging.storage.from("edit-uploads").remove(stagedPaths);
  revalidatePath("/", "layout");
  redirect(`/admin/products/${product.id}?saved=1`);
}
