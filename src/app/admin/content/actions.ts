"use server";

import { randomUUID } from "node:crypto";
import { access } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCatalogContent, saveCatalogContent } from "@/features/admin/content";
import { processCatalogPhoto } from "@/features/admin/processing";
import { MEDIA_PREFIX } from "@/features/admin/product-types";
import { requireAdmin } from "@/lib/admin/auth";

type State = { error?: string; saved?: boolean };

const validSlug = z
  .string()
  .trim()
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const localAsset = z
  .string()
  .max(140)
  .regex(/^\/images\/[a-z0-9_-]+\.(?:webp|png|jpe?g|svg|avif)$/i);
const text = (max: number) => z.string().trim().max(max);

const taxonomy = z.object({
  slug: validSlug,
  title: text(100).min(1),
  description: text(2000).min(1),
  sortOrder: z
    .string()
    .regex(/^\d{1,5}$/)
    .transform(Number),
  subtitle: text(100),
  season: text(80),
  imageAlt: text(220),
  image: text(140),
});

const settings = z.object({
  name: text(45).min(1),
  logo: text(140),
  email: z.union([z.email().max(254), z.literal("")]),
  instagram: z.union([
    z.url({ protocol: /^https$/, hostname: /^(www\.)?instagram\.com$/i }).max(240),
    z.literal(""),
  ]),
  address: text(300),
  delivery: text(4000),
  campaignTitle: text(45).min(1),
  campaignEmphasis: text(45).min(1),
  campaignDescription: text(160).min(1),
  campaignCollection: validSlug,
});

async function hasAsset(path: string) {
  if (!localAsset.safeParse(path).success) return false;
  try {
    await access(join(process.cwd(), "public", path.slice(1)));
    return true;
  } catch {
    return false;
  }
}

async function contentImage(
  file: FormDataEntryValue | null,
  path: string,
  previous: string,
  required: boolean,
) {
  if (file instanceof File && file.size) {
    if (file.size > 3 * 1024 * 1024) return { error: "Файл должен быть не больше 3 МБ." };
    try {
      const photo = { id: randomUUID(), data: await processCatalogPhoto(file) };
      return { path: MEDIA_PREFIX + photo.id, photo };
    } catch {
      return { error: "Загрузите фото в формате JPEG, PNG или WebP." };
    }
  }
  if (path ? path !== previous && !(await hasAsset(path)) : required) {
    return { error: "Загрузите файл или укажите существующее изображение из public/images." };
  }
  return { path };
}

export async function saveContentAction(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const values = Object.fromEntries(form);
  const current = await getCatalogContent();
  const kind = form.get("kind");

  if (kind === "settings") {
    const parsed = settings.safeParse(values);
    if (!parsed.success) return { error: "Проверьте поля, адрес Instagram и электронную почту." };
    if (!current.collections.some((item) => item.slug === parsed.data.campaignCollection))
      return { error: "Выберите коллекцию для кампании." };
    const logo = await contentImage(
      form.get("logoFile"),
      parsed.data.logo,
      current.settings.logo,
      false,
    );
    if (logo.path === undefined) return { error: logo.error };
    await saveCatalogContent(
      { kind, slug: "store", sort_order: 0, data: { ...parsed.data, logo: logo.path } },
      logo.photo,
    );
  } else if (kind === "category" || kind === "collection") {
    const parsed = taxonomy.safeParse({ subtitle: "", season: "", imageAlt: "", ...values });
    if (!parsed.success) return { error: "Проверьте название, описание, адрес и порядок." };
    const { slug, title, description, sortOrder, subtitle, season, imageAlt } = parsed.data;
    const previous = (kind === "category" ? current.categories : current.collections).find(
      (item) => item.slug === slug,
    );
    const original = form.get("original");
    if (original ? original !== slug || !previous : previous)
      return { error: "Такой адрес уже существует или изменился." };
    const {
      path: image,
      photo,
      error,
    } = await contentImage(
      form.get("cover"),
      parsed.data.image || previous?.image || "",
      previous?.image ?? "",
      true,
    );
    if (image === undefined) return { error };
    if (kind === "category") {
      await saveCatalogContent(
        { kind, slug, sort_order: sortOrder, data: { slug, name: title, description, image } },
        photo,
      );
    } else {
      const oldCollection = current.collections.find((item) => item.slug === slug);
      await saveCatalogContent(
        {
          kind,
          slug,
          sort_order: sortOrder,
          data: {
            slug,
            title,
            description,
            image,
            imageAlt: imageAlt || title,
            subtitle,
            season,
            imagePosition:
              image === oldCollection?.image ? oldCollection?.imagePosition : undefined,
          },
        },
        photo,
      );
    }
  } else {
    return { error: "Раздел не найден." };
  }
  revalidatePath("/", "layout");
  return { saved: true };
}
