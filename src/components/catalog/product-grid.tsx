import { ProductCard } from "@/components/catalog/product-card";
import type { Product } from "@/types/catalog";

export function ProductGrid({
  products,
  priority = false,
}: {
  products: Product[];
  priority?: boolean;
}) {
  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={priority && index < 2} />
      ))}
    </div>
  );
}
