export const editorial = {
  winter: {
    image: "/images/winter-blue.webp",
    alt: "Модель в голубом пальто в движении на фоне песчаной архитектуры",
    position: "77% 0%",
  },
  city: {
    image: "/images/city-layers.webp",
    alt: "Карамельный бомбер, молочный топ и прямые джинсы на модели",
    position: "65% 0%",
  },
  evening: {
    image: "/images/red-evening.webp",
    alt: "Модель в бордовом платье с летящей юбкой в галерее",
    position: "58% 0%",
  },
} as const;

export type EditorialPhoto = { image: string; alt: string; position: string };
