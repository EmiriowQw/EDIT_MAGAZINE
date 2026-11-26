"use client";

import Image from "next/image";
import { Camera, ChevronDown, ChevronUp, Plus, Star, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { saveProductAction, stageProductPhotosAction } from "@/app/admin/actions";
import {
  MEDIA_PREFIX,
  PHOTO_LIMIT,
  PHOTO_SIZE_LIMIT,
  productPhotos,
  statusLabels,
  type AdminProduct,
  type ProductStatus,
} from "@/features/admin/product-types";

type Photo = { src: string; file?: File };
type ColorRow = { key: string; name: string; hex: string };
type Props = {
  item?: AdminProduct;
  categories: { slug: string; name: string }[];
  collections: { slug: string; title: string }[];
  cloud: boolean;
};

export function ProductEditor({ item, categories, collections, cloud }: Props) {
  const product = item?.product;
  const [photos, setPhotos] = useState<Photo[]>(() => (product ? productPhotos(product) : []));
  const [colors, setColors] = useState<ColorRow[]>(() =>
    product
      ? product.colors.map((color, index) => ({ ...color, key: String(index) }))
      : [{ key: "0", name: "", hex: "#24211f" }],
  );
  const [sizeText, setSizeText] = useState(() =>
    product ? [...new Set(product.variants.map((variant) => variant.size))].join(", ") : "ONE SIZE",
  );
  const sizes = [
    ...new Set(
      sizeText
        .split(",")
        .map((size) => size.trim().toUpperCase())
        .filter(Boolean),
    ),
  ].slice(0, 13);
  const [status, setStatus] = useState<ProductStatus>(item?.status ?? "draft");
  const [stock, setStock] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (product?.variants ?? []).map((variant) => [
        JSON.stringify([
          product?.colors.findIndex((color) => color.name === variant.color).toString(),
          variant.size.toUpperCase(),
        ]),
        String(variant.stock),
      ]),
    ),
  );
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [pending, startTransition] = useTransition();
  const objectUrls = useRef(new Set<string>());
  const nextColor = useRef(colors.length);

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function addPhotos(files: File[]) {
    setPhotoError("");
    if (photos.length + files.length > PHOTO_LIMIT) {
      setPhotoError("В карточке может быть не больше шести фотографий.");
      return;
    }
    if (
      files.some(
        (file) =>
          !file.size || file.size > PHOTO_SIZE_LIMIT || !/\.(jpe?g|png|webp)$/i.test(file.name),
      )
    ) {
      setPhotoError("Выберите JPEG, PNG или WebP до 6 МБ каждое.");
      return;
    }
    const added = files.map((file) => {
      const src = URL.createObjectURL(file);
      objectUrls.current.add(src);
      return { src, file };
    });
    setPhotos([...photos, ...added]);
  }

  function movePhoto(from: number, to: number) {
    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);
    setPhotos(next);
  }

  function removePhoto(index: number) {
    const { src, file } = photos[index];
    if (file) {
      URL.revokeObjectURL(src);
      objectUrls.current.delete(src);
    }
    setPhotos(photos.filter((_, position) => position !== index));
    setPhotoError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    let index = 0;
    form.set(
      "photos",
      JSON.stringify(
        photos.map((photo) => {
          if (!photo.file) return { kind: "saved", src: photo.src };
          if (!cloud) form.append("uploads", photo.file);
          return { kind: "file", index: index++ };
        }),
      ),
    );
    form.set(
      "inventory",
      JSON.stringify({
        colors: colors.map(({ name, hex }) => ({ name, hex })),
        sizes,
        stock: colors.flatMap((color) =>
          sizes.map((size) => stock[JSON.stringify([color.key, size])] ?? "0"),
        ),
      }),
    );
    setError("");
    startTransition(async () => {
      const files = cloud ? photos.flatMap(({ file }) => (file ? [file] : [])) : [];
      if (files.length) {
        try {
          const stage = await stageProductPhotosAction(files.length);
          if (!stage.uploads) throw new Error(stage.error);
          const { createClient } = await import("@supabase/supabase-js");
          const client = createClient(stage.url, stage.key, {
            auth: { persistSession: false, autoRefreshToken: false },
          });
          const bucket = client.storage.from("edit-uploads");
          for (const [index, file] of files.entries()) {
            const upload = stage.uploads[index];
            const result = await bucket.uploadToSignedUrl(upload.path, upload.token, file, {
              cacheControl: "0",
            });
            if (result.error)
              throw new Error("Не удалось загрузить фото. Проверьте формат и размер файла.");
          }
          form.set("staged", JSON.stringify(stage.uploads.map(({ id }) => id)));
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : "Не удалось загрузить фотографии.");
          return;
        }
      }
      const result = await saveProductAction(product?.id ?? null, form);
      if (result.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} className="admin-editor">
      <input type="hidden" name="version" value={item?.version ?? 0} />
      <div className="admin-editor-columns">
        <div className="admin-fields">
          <section className="admin-surface admin-fields" aria-labelledby="admin-details-title">
            <h2 id="admin-details-title">Карточка товара</h2>
            <label className="admin-field">
              Название
              <input name="name" required maxLength={100} defaultValue={product?.name} />
            </label>
            <label className="admin-field">
              Категория
              <select name="category" defaultValue={product?.category ?? categories[0].slug}>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="admin-two">
              <label className="admin-field">
                Цена, сом
                <input
                  name="price"
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10_000_000}
                  step={1}
                  defaultValue={product?.price}
                />
              </label>
              <label className="admin-field">
                Старая цена, сом
                <input
                  name="compareAtPrice"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={10_000_000}
                  step={1}
                  defaultValue={product?.compareAtPrice}
                />
              </label>
            </div>
            <label className="admin-field">
              Описание
              <textarea
                name="description"
                rows={5}
                maxLength={4000}
                defaultValue={product?.description}
              />
            </label>
            <label className="admin-field">
              Состав
              <input name="material" maxLength={400} defaultValue={product?.material} />
            </label>
            <label className="admin-field">
              Уход
              <textarea name="care" rows={2} maxLength={500} defaultValue={product?.care} />
            </label>
          </section>
          <section className="admin-surface admin-fields" aria-labelledby="admin-variants-title">
            <h2 id="admin-variants-title">Цвета и размеры</h2>
            {colors.map((color, index) => (
              <div key={color.key} className="admin-color-row">
                <input
                  aria-label={`Оттенок ${index + 1}`}
                  type="color"
                  value={color.hex}
                  onChange={(event) =>
                    setColors(
                      colors.map((entry) =>
                        entry.key === color.key ? { ...entry, hex: event.target.value } : entry,
                      ),
                    )
                  }
                />
                <input
                  aria-label={`Название цвета ${index + 1}`}
                  placeholder="Например, молочный"
                  required
                  maxLength={32}
                  value={color.name}
                  onChange={(event) =>
                    setColors(
                      colors.map((entry) =>
                        entry.key === color.key ? { ...entry, name: event.target.value } : entry,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className="admin-control admin-icon"
                  disabled={colors.length === 1}
                  aria-label={`Удалить цвет ${index + 1}`}
                  onClick={() => setColors(colors.filter((entry) => entry.key !== color.key))}
                >
                  <X size={17} aria-hidden />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="admin-control admin-add-color"
              disabled={colors.length >= 8}
              onClick={() =>
                setColors([
                  ...colors,
                  { key: String(nextColor.current++), name: "", hex: "#b6a699" },
                ])
              }
            >
              <Plus size={17} aria-hidden /> Добавить цвет
            </button>
            <label className="admin-field">
              Размеры через запятую
              <input
                value={sizeText}
                onChange={(event) => setSizeText(event.target.value)}
                required
                maxLength={200}
                placeholder="XS, S, M, L"
              />
            </label>
            <details className="admin-stock" open>
              <summary>Остатки по цветам и размерам</summary>
              <div className="admin-stock-grid">
                {colors.flatMap((color, index) =>
                  sizes.map((size) => {
                    const key = JSON.stringify([color.key, size]);
                    return (
                      <label className="admin-field" key={key}>
                        {color.name || `Цвет ${index + 1}`} · {size}
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={99999}
                          step={1}
                          value={stock[key] ?? "0"}
                          onChange={(event) => setStock({ ...stock, [key]: event.target.value })}
                        />
                      </label>
                    );
                  }),
                )}
              </div>
            </details>
          </section>
        </div>
        <div className="admin-fields">
          <section className="admin-surface admin-fields" aria-labelledby="admin-photos-title">
            <div>
              <h2 id="admin-photos-title">Фотографии</h2>
              <p className="admin-note">
                До 6 фото, первое станет обложкой. JPEG, PNG или WebP до 6 МБ.
              </p>
            </div>
            <label className="admin-photo-picker">
              <Camera size={20} aria-hidden /> <span>Добавить фото</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                aria-label="Добавить фото"
                disabled={photos.length >= PHOTO_LIMIT}
                onChange={(event) => {
                  addPhotos(Array.from(event.target.files ?? []));
                  event.target.value = "";
                }}
              />
            </label>
            {photoError && (
              <p className="admin-error" role="alert">
                {photoError}
              </p>
            )}
            {photos.length > 0 && (
              <ol className="admin-photo-list">
                {photos.map((photo, index) => (
                  <li key={photo.src}>
                    <div className="admin-photo-preview">
                      <Image
                        src={photo.src}
                        alt={`Фото ${index + 1}`}
                        fill
                        sizes="220px"
                        unoptimized={!!photo.file || photo.src.startsWith(MEDIA_PREFIX)}
                      />
                      {index === 0 && <span>Обложка</span>}
                    </div>
                    <div className="admin-photo-tools">
                      <button
                        type="button"
                        aria-label={`Сделать фото ${index + 1} обложкой`}
                        disabled={index === 0}
                        onClick={() => movePhoto(index, 0)}
                      >
                        <Star size={16} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Поднять фото ${index + 1}`}
                        disabled={index === 0}
                        onClick={() => movePhoto(index, index - 1)}
                      >
                        <ChevronUp size={17} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Опустить фото ${index + 1}`}
                        disabled={index === photos.length - 1}
                        onClick={() => movePhoto(index, index + 1)}
                      >
                        <ChevronDown size={17} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Убрать фото ${index + 1}`}
                        onClick={() => removePhoto(index)}
                      >
                        <X size={17} aria-hidden />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section className="admin-surface admin-fields" aria-labelledby="admin-publishing-title">
            <h2 id="admin-publishing-title">Публикация</h2>
            <label className="admin-field">
              Статус
              <select
                name="status"
                value={status}
                onChange={(event) => setStatus(event.target.value as ProductStatus)}
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="admin-checks">
              <legend>Коллекции</legend>
              {collections.map(({ slug, title }) => (
                <label key={slug}>
                  <input
                    type="checkbox"
                    name="collections"
                    value={slug}
                    defaultChecked={product?.collections.includes(slug)}
                  />{" "}
                  {title}
                </label>
              ))}
            </fieldset>
            <div className="admin-checks">
              <label>
                <input type="checkbox" name="isNew" defaultChecked={product?.isNew ?? true} />{" "}
                Показать в новинках
              </label>
              <label>
                <input type="checkbox" name="featured" defaultChecked={product?.featured} />{" "}
                Показать в выборе редакции
              </label>
            </div>
          </section>
        </div>
      </div>
      <div className="admin-save-bar">
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <span className="admin-save-status">Статус после сохранения · {statusLabels[status]}</span>
        <button type="submit" className="admin-primary" disabled={pending}>
          {pending ? "Сохраняем…" : "Сохранить карточку"}
        </button>
      </div>
    </form>
  );
}
