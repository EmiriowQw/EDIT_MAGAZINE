export const store = {
  name: process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "ÉDIT",
  logo: process.env.NEXT_PUBLIC_LOGO_PATH || "",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  address: process.env.NEXT_PUBLIC_BOUTIQUE_ADDRESS || "",
  locale: "ru_KG",
  currency: "KGS",
  isDemo: true,
  campaign: {
    label: "ОСЕНЬ — ЗИМА 2026",
    title: "В своём",
    emphasis: "ритме.",
    collection: "quiet-season",
    image: "/images/campaign.jpg",
    imageAlt: "Модель в голубом пальто — демонстрационная кампания осень-зима",
  },
} as const;

export const navigation = [
  { label: "Новинки", href: "/catalog?sort=newest", key: "new" },
  { label: "Одежда", href: "/catalog", key: "clothing" },
  { label: "Коллекции", href: "/collections", key: "collections" },
  { label: "О бренде", href: "/about", key: "about" },
] as const;
