import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package, Plus, Search } from "lucide-react";
import { AdminHeader } from "@/components/admin/admin-header";
import { listAdminProducts } from "@/features/admin/products";
import { MEDIA_PREFIX, statusLabels, type ProductStatus } from "@/features/admin/product-types";
import { requireAdmin } from "@/lib/admin/auth";
import { formatPrice } from "@/lib/utils";
import { getCatalogContent } from "@/features/admin/content";

const filters: { name: string; value: ProductStatus | "all" }[] = [
  { name: "Все", value: "all" },
  { name: "На витрине", value: "published" },
  { name: "Черновики", value: "draft" },
  { name: "Архив", value: "archived" },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; low?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const active = filters.find(({ value }) => value === params.status)?.value ?? "all";
  const [products, { categories }] = await Promise.all([listAdminProducts(), getCatalogContent()]);
  const lowStock = products.filter(
    ({ product, status }) =>
      status === "published" && product.variants.some((variant) => variant.stock <= 2),
  );
  const low = params.low === "1";
  const visible = products.filter(
    ({ product, status }) =>
      (active === "all" || active === status) &&
      (!low || lowStock.some((item) => item.product.id === product.id)) &&
      product.name.toLocaleLowerCase("ru").includes(q.toLocaleLowerCase("ru")),
  );
  const filterHref = (value: string) =>
    "/admin?" +
    new URLSearchParams({ status: value, ...(q ? { q } : {}), ...(low ? { low: "1" } : {}) });

  return (
    <>
      <AdminHeader />
      <div className="admin-width admin-main">
        <div className="admin-page-heading">
          <div>
            <h1>Товары</h1>
            <p>
              {products.filter((item) => item.status === "published").length} на витрине ·{" "}
              {products.length} всего
            </p>
          </div>
          <Link href="/admin/products/new" className="admin-primary">
            <Plus size={18} aria-hidden /> Добавить товар
          </Link>
        </div>
        <nav className="admin-filters" aria-label="Управление витриной">
          <Link href="/admin/content">Категории, коллекции и настройки</Link>
          <Link href={low ? "/admin" : "/admin?low=1"} aria-current={low ? "page" : undefined}>
            Малый остаток · {lowStock.length}
          </Link>
        </nav>
        <div className="admin-list-tools">
          <form className="admin-search" action="/admin">
            <input type="hidden" name="status" value={active} />
            {low && <input type="hidden" name="low" value="1" />}
            <input
              name="q"
              type="search"
              defaultValue={q}
              maxLength={100}
              placeholder="Поиск по названию"
              aria-label="Поиск по названию"
            />
            <button className="admin-control admin-icon" aria-label="Найти">
              <Search size={18} aria-hidden />
            </button>
          </form>
          <nav className="admin-filters" aria-label="Статус товаров">
            {filters.map(({ name, value }) => (
              <Link
                key={value}
                href={filterHref(value)}
                aria-current={active === value ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
          </nav>
        </div>
        {visible.length === 0 && (
          <p className="admin-surface admin-empty">Нет товаров для выбранного фильтра.</p>
        )}
        <ul className="admin-product-list">
          {visible.map(({ product, status }) => (
            <li key={product.id}>
              <Link className="admin-product-row" href={`/admin/products/${product.id}`}>
                <div className="admin-product-thumb">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      sizes="76px"
                      unoptimized={product.image.startsWith(MEDIA_PREFIX)}
                    />
                  ) : (
                    <Package size={21} aria-hidden />
                  )}
                </div>
                <div className="admin-product-name">
                  <strong>{product.name}</strong>
                  <span>
                    {categories.find((category) => category.slug === product.category)?.name}
                    {product.isDemo ? " · Демо" : ""}
                  </span>
                </div>
                <div className="admin-product-meta">
                  <strong>{formatPrice(product.price)}</strong>
                  <span className="admin-badge" data-status={status}>
                    {statusLabels[status]}
                  </span>
                </div>
                <ArrowUpRight className="admin-row-arrow" size={16} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
