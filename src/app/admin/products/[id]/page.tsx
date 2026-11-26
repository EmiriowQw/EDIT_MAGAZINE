import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AdminHeader } from "@/components/admin/admin-header";
import { ProductEditor } from "@/components/admin/product-editor";
import { getCatalogContent } from "@/features/admin/content";
import { getAdminProduct } from "@/features/admin/products";
import { requireAdmin } from "@/lib/admin/auth";
import { supabaseConfig } from "@/lib/supabase/config";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditorPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const [item, { categories, collections }] = await Promise.all([
    id === "new" ? undefined : getAdminProduct(id),
    getCatalogContent(),
  ]);
  if (id !== "new" && !item) notFound();
  const saved = (await searchParams).saved === "1";

  return (
    <>
      <AdminHeader />
      <div className="admin-width admin-main">
        <Link href="/admin" className="admin-back">
          <ArrowLeft size={16} aria-hidden /> Все товары
        </Link>
        <div className="admin-page-heading">
          <div>
            <h1>{item ? "Редактировать товар" : "Новый товар"}</h1>
            {item?.product.isDemo && <p>Демонстрационная карточка</p>}
          </div>
          {item?.status === "published" && (
            <Link className="admin-control" href={`/product/${item.product.slug}`}>
              На витрине <ArrowUpRight size={15} aria-hidden />
            </Link>
          )}
        </div>
        {saved && (
          <p className="admin-success" role="status">
            Карточка сохранена.
          </p>
        )}
        <ProductEditor
          key={`${id}-${item?.version ?? 0}`}
          item={item}
          cloud={supabaseConfig() !== null}
          categories={categories.map(({ slug, name }) => ({ slug, name }))}
          collections={collections.map(({ slug, title }) => ({ slug, title }))}
        />
      </div>
    </>
  );
}
