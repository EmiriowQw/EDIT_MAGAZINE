import type { Metadata, Viewport } from "next";
import { store } from "@/lib/config/store";
import { getCatalogContent } from "@/features/admin/content";
import "./globals.css";
import "./editorial.css";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, collections } = await getCatalogContent();
  const campaign = collections.find(({ slug }) => slug === settings.campaignCollection);
  return {
    metadataBase: new URL(store.url),
    title: {
      default: `${settings.name} — ${settings.campaignTitle} ${settings.campaignEmphasis}`,
      template: `%s | ${settings.name}`,
    },
    description:
      "Редакционная витрина женской одежды: выразительные силуэты, спокойные оттенки и вещи вне времени. Демонстрационный каталог бутика в Бишкеке.",
    openGraph: {
      type: "website",
      locale: store.locale,
      siteName: settings.name,
      images: [
        {
          url: campaign?.image || "/images/winter-blue.webp",
          alt: campaign?.imageAlt || "Редакционная кампания — Осень и зима",
        },
      ],
    },
    robots: { index: !store.isDemo, follow: true },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FAF9F6" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <a className="skip-link" href="#main-content">
          Перейти к содержимому
        </a>
        {children}
      </body>
    </html>
  );
}
