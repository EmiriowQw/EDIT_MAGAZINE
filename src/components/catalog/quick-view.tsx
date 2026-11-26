"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ScanEye } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

type QuickViewProduct = Pick<
  Product,
  | "slug"
  | "name"
  | "price"
  | "image"
  | "imageAlt"
  | "imagePosition"
  | "colors"
  | "variants"
  | "isDemo"
>;

export function QuickView({ product }: { product: QuickViewProduct }) {
  const sizes = [
    ...new Set(
      product.variants.filter((variant) => variant.stock > 0).map((variant) => variant.size),
    ),
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="quick-view-trigger"
          aria-label={`Быстрый просмотр: ${product.name}`}
        >
          <ScanEye size={17} strokeWidth={1.5} />
          <span>Быстрый просмотр</span>
        </button>
      </DialogTrigger>
      <DialogContent title={product.name} className="quick-view-dialog">
        <div className="quick-view-content">
          <div className="quick-view-image">
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              sizes="(max-width: 599px) 75vw, 300px"
              style={{ objectPosition: product.imagePosition }}
              unoptimized={product.image.startsWith("/catalog-media/")}
            />
          </div>
          <div className="quick-view-info">
            <p className="quick-view-price">{formatPrice(product.price)}</p>
            <p>Цвета: {product.colors.map((color) => color.name).join(", ")}</p>
            <p>
              {sizes.length > 0
                ? `${product.isDemo ? "Размеры в демо" : "Доступные размеры"}: ${sizes.join(", ")}`
                : product.isDemo
                  ? "Нет в наличии в демо"
                  : "Нет в наличии"}
            </p>
            <DialogClose asChild>
              <Link
                className="button button-primary quick-view-link"
                href={`/product/${product.slug}`}
              >
                Открыть карточку <ArrowRight size={16} />
              </Link>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
