"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/shopping/favorite-button";
import { useShopping } from "@/features/shopping/store";
import type { ProductColor, ProductVariant } from "@/types/catalog";

export function VariantSelector({
  colors,
  variants,
  isDemo,
  slug,
  name,
}: {
  colors: ProductColor[];
  variants: ProductVariant[];
  isDemo: boolean;
  slug: string;
  name: string;
}) {
  const [color, setColor] = useState(colors[0].name);
  const [size, setSize] = useState("");
  const [feedback, setFeedback] = useState("");
  const ready = useShopping((state) => state.ready);
  const add = useShopping((state) => state.add);
  const sizes = [...new Set(variants.map((variant) => variant.size))];
  const selected = variants.find((variant) => variant.color === color && variant.size === size);
  const colorAvailable = variants.some((variant) => variant.color === color && variant.stock > 0);
  return (
    <div>
      <fieldset className="variant-group">
        <legend>
          Цвет: <strong>{color}</strong>
        </legend>
        <div className="variant-colors">
          {colors.map((item) => (
            <button
              key={item.name}
              type="button"
              className="color-option"
              aria-label={item.name}
              aria-pressed={color === item.name}
              onClick={() => {
                setColor(item.name);
                setSize("");
                setFeedback("");
              }}
            >
              <span style={{ background: item.hex }} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="size-heading">
        <span className="sr-only">Выберите размер</span>
        <Link href="/size-guide" className="size-guide-link">
          Размерная сетка
        </Link>
      </div>
      <fieldset className="variant-group">
        <legend>Размер{size ? `: ${size}` : ""}</legend>
        <div className="size-options">
          {sizes.map((item) => {
            const available = variants.some(
              (variant) => variant.size === item && variant.color === color && variant.stock > 0,
            );
            return (
              <button
                type="button"
                key={item}
                className="size-option"
                disabled={!available}
                aria-label={`${item}${available ? "" : isDemo ? " — недоступен в демо" : " — недоступен"}`}
                aria-pressed={size === item}
                onClick={() => {
                  setSize(item);
                  setFeedback("");
                }}
              >
                {item}
              </button>
            );
          })}
        </div>
      </fieldset>
      <p className="variant-status" role="status">
        {!colorAvailable
          ? `В этом цвете нет доступных размеров.${isDemo ? " Демонстрационное наличие." : ""}`
          : selected
            ? `Выбран ${selected.size} · ${selected.color}.${isDemo ? " Демонстрационный вариант." : ""}`
            : "Выберите размер, чтобы посмотреть вариант"}
      </p>
      <div className="purchase-actions">
        <Button
          type="button"
          disabled={!ready || !selected?.stock}
          onClick={() => {
            if (!selected) return;
            const result = add(slug, selected.id, selected.stock);
            setFeedback(
              result === "added"
                ? "Добавлено в корзину"
                : result === "stock"
                  ? "В корзине уже всё доступное количество"
                  : "В корзине уже 50 разных вариантов",
            );
          }}
        >
          <ShoppingBag size={17} strokeWidth={1.3} aria-hidden="true" />
          {!colorAvailable ? "Нет в наличии" : selected ? "Добавить в корзину" : "Выберите размер"}
        </Button>
        <FavoriteButton slug={slug} name={name} className="purchase-favorite" />
      </div>
      <p className="purchase-note" role="status">
        {feedback || "Приём заказов пока закрыт."}
        {feedback === "Добавлено в корзину" && (
          <>
            {" "}
            · <Link href="/cart">Открыть корзину</Link>
          </>
        )}
      </p>
    </div>
  );
}
