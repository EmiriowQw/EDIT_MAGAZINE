import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ShoppingHydration } from "@/components/shopping/shopping-hydration";
import { getCatalogContent } from "@/features/admin/content";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const { settings, categories } = await getCatalogContent();
  return (
    <>
      <ShoppingHydration />
      <Header
        brand={{ name: settings.name, logo: settings.logo }}
        categories={categories.map(({ name, slug }) => ({ name, slug }))}
      />
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}
