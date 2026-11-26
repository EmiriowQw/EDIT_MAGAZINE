import Image from "next/image";
import Link from "next/link";
import { QuickView } from "@/components/catalog/quick-view";
import { FavoriteButton } from "@/components/shopping/favorite-button";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link
          href={`/product/${product.slug}`}
          className="product-image-link"
          aria-label={`Подробнее: ${product.name}`}
        >
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 639px) 46vw, (max-width: 1023px) 44vw, 23vw"
            style={{ objectPosition: product.imagePosition }}
            loading={priority ? "eager" : "lazy"}
            unoptimized={product.image.startsWith("/catalog-media/")}
          />
          {product.editorialPhoto && (
            <Image
              className="product-editorial-photo"
              src={product.editorialPhoto.image}
              alt=""
              fill
              sizes="(max-width: 1023px) 44vw, 23vw"
              style={{ objectPosition: product.editorialPhoto.position }}
            />
          )}
        </Link>
        <QuickView
          product={{
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.image,
            imageAlt: product.imageAlt,
            imagePosition: product.imagePosition,
            colors: product.colors,
            variants: product.variants,
            isDemo: product.isDemo,
          }}
        />
        {product.isNew && <span className="product-badge">НОВИНКА</span>}
        <FavoriteButton slug={product.slug} name={product.name} className="product-favorite" />
      </div>
      <div className="product-caption">
        <h3>
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-price">
          <span>{formatPrice(product.price)}</span>
          {product.isDemo && <span className="product-demo-label">Демо</span>}
          {product.compareAtPrice && (
            <span className="old-price">{formatPrice(product.compareAtPrice)}</span>
          )}
        </p>
        <div
          className="swatches"
          aria-label={`Цвета: ${product.colors.map((color) => color.name).join(", ")}`}
        >
          {product.colors.map((color) => (
            <span
              key={color.name}
              className="swatch"
              style={{ background: color.hex }}
              title={color.name}
            />
          ))}
          <span className="swatch-label">
            {product.colors.length > 1 ? `${product.colors.length} цвета` : product.colors[0].name}
          </span>
        </div>
      </div>
    </article>
  );
}
