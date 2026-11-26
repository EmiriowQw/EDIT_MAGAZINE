"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useShopping } from "@/features/shopping/store";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  slug,
  name,
  className,
}: {
  slug: string;
  name: string;
  className?: string;
}) {
  const ready = useShopping((state) => state.ready);
  const saved = useShopping((state) => state.wishlist.includes(slug));
  const toggle = useShopping((state) => state.toggleFavorite);
  const [limit, setLimit] = useState(false);

  return (
    <button
      type="button"
      className={cn("icon-button", className)}
      aria-label={`Избранное: ${name}`}
      aria-pressed={saved}
      disabled={!ready}
      title={
        limit
          ? "В избранном можно сохранить до 50 товаров"
          : saved
            ? "Убрать из избранного"
            : "Сохранить в избранное"
      }
      onClick={() => setLimit(!toggle(slug))}
    >
      <Heart
        size={19}
        strokeWidth={1.4}
        fill={saved ? "currentColor" : "none"}
        aria-hidden="true"
      />
      {limit && (
        <span className="sr-only" role="status">
          В избранном можно сохранить до 50 товаров
        </span>
      )}
    </button>
  );
}
