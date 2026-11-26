"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { lineKey, type SavedProduct } from "@/features/shopping/selection";
import { useShopping } from "@/features/shopping/store";
import { formatPrice } from "@/lib/utils";

function useSavedProducts(slugs: string[]) {
  const query = new URLSearchParams(
    [...new Set(slugs)].sort().map((slug) => ["item", slug]),
  ).toString();
  const [result, setResult] = useState<{ query: string; products?: SavedProduct[] }>();
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!query) return;
    const request = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/saved-products?${query}`, { signal: request.signal });
        if (!response.ok) throw new Error();
        const products: SavedProduct[] = await response.json();
        if (!request.signal.aborted) setResult({ query, products });
      } catch {
        if (!request.signal.aborted) setResult({ query });
      }
    }
    void load();
    return () => request.abort();
  }, [query, retry]);

  return {
    products: result?.query === query ? result.products : undefined,
    failed: result?.query === query && !result.products,
    reload() {
      setResult(undefined);
      setRetry((value) => value + 1);
    },
  };
}

export function ShoppingList({
  mode,
  compact = false,
  onNavigate,
}: {
  mode: "cart" | "wishlist";
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const ready = useShopping((state) => state.ready);
  const cart = useShopping((state) => state.cart);
  const wishlist = useShopping((state) => state.wishlist);
  const setQuantity = useShopping((state) => state.setQuantity);
  const toggleFavorite = useShopping((state) => state.toggleFavorite);
  const isCart = mode === "cart";
  const entries = isCart ? cart : wishlist.map((slug) => ({ slug, quantity: 1, variantId: "" }));
  const { products, failed, reload } = useSavedProducts(entries.map(({ slug }) => slug));

  if (!ready || (entries.length > 0 && !products && !failed)) {
    return (
      <p className="shopping-note" role="status">
        Загружаем сохранённые товары…
      </p>
    );
  }
  if (failed && entries.length) {
    return (
      <div className="shopping-note">
        <p role="status">Не удалось загрузить товары.</p>
        <button type="button" className="text-link" onClick={reload}>
          Повторить
        </button>
      </div>
    );
  }
  if (!entries.length) {
    const Icon = isCart ? ShoppingBag : Heart;
    return (
      <div className="shopping-empty">
        <Icon size={36} strokeWidth={1} aria-hidden="true" />
        <h2>{isCart ? "Корзина пока пуста" : "В избранном пока пусто"}</h2>
        <Link
          className={buttonVariants({ variant: "outline" })}
          href="/catalog"
          onClick={onNavigate}
        >
          Открыть каталог
        </Link>
      </div>
    );
  }

  const bySlug = new Map(products?.map((product) => [product.slug, product]));
  const rows = entries.map((line) => {
    const product = bySlug.get(line.slug);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    const stock = variant?.stock ?? 0;
    const quantity = Math.min(line.quantity, stock);
    return { line, product, variant, stock, quantity };
  });
  const subtotal = rows.reduce(
    (total, { product, quantity }) => total + (product?.price ?? 0) * quantity,
    0,
  );

  return (
    <div className="shopping-list">
      <ul className="shopping-items">
        {rows.map(({ line, product, variant, stock, quantity }) => (
          <li className="shopping-item" key={lineKey(line)}>
            {product && (
              <Link
                className="shopping-image"
                href={`/product/${product.slug}`}
                onClick={onNavigate}
                aria-label={`Подробнее: ${product.name}`}
              >
                <Image
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  sizes="80px"
                  style={{ objectPosition: product.imagePosition }}
                  unoptimized={product.image.startsWith("/catalog-media/")}
                />
              </Link>
            )}
            <div className="shopping-item-copy">
              {product ? (
                <>
                  <Link
                    className="shopping-name"
                    href={`/product/${product.slug}`}
                    onClick={onNavigate}
                  >
                    {product.name}
                  </Link>
                  {variant && (
                    <p>
                      {variant.color} · {variant.size}
                    </p>
                  )}
                  <p>
                    {formatPrice(product.price)}{" "}
                    {product.isDemo && <span className="product-demo-label">Демо</span>}
                  </p>
                </>
              ) : (
                <strong>Товар снят с витрины</strong>
              )}
              {isCart && (!stock || quantity < line.quantity) && (
                <p className="shopping-stock">
                  {stock ? `Осталось ${stock} шт.` : "Вариант недоступен"}
                </p>
              )}
              {isCart && stock > 0 && (
                <div className="shopping-quantity">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Уменьшить количество: ${product?.name}`}
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(line, quantity - 1, stock)}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <span aria-label="Количество">{quantity}</span>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Увеличить количество: ${product?.name}`}
                    disabled={quantity >= stock}
                    onClick={() => setQuantity(line, quantity + 1, stock)}
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              className="icon-button shopping-remove"
              aria-label={`Убрать: ${product?.name ?? "недоступный товар"}`}
              onClick={() => (isCart ? setQuantity(line, 0, 0) : toggleFavorite(line.slug))}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {isCart && (
        <div className="shopping-total">
          <p>
            <span>Сумма корзины</span>
            <strong>{formatPrice(subtotal)}</strong>
          </p>
          <small>Корзина сохраняется в этом браузере. Товары не резервируются.</small>
          {compact && (
            <Link className={buttonVariants()} href="/cart" onClick={onNavigate}>
              Открыть корзину
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
