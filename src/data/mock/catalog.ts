import type { Category, Collection, Product, ProductColor } from "@/types/catalog";
import { editorial } from "@/data/mock/editorial";

export const categories: Category[] = [
  {
    slug: "dresses",
    name: "Платья",
    description: "Лёгкость линий. Особенное настроение. Платья для ваших собственных историй.",
    image: "/images/dress.jpg",
  },
  {
    slug: "suits",
    name: "Костюмы",
    description: "Выверенные пропорции и свободные силуэты для нового взгляда на повседневность.",
    image: "/images/shirt.jpg",
  },
  {
    slug: "outerwear",
    name: "Верхняя одежда",
    description: "Первое впечатление, которое остаётся. Выразительные формы для прохладных дней.",
    image: "/images/campaign.jpg",
  },
  {
    slug: "knitwear",
    name: "Трикотаж",
    description: "Мягкие фактуры и спокойные оттенки. Маленький ритуал заботы о себе.",
    image: "/images/knit.jpg",
  },
  {
    slug: "accessories",
    name: "Аксессуары",
    description: "Те самые детали, которые делают образ вашим.",
    image: "/images/bag.jpg",
  },
];

export const collections: Collection[] = [
  {
    slug: "quiet-season",
    title: "Тихий сезон",
    subtitle: "THE QUIET SEASON",
    description:
      "Замедлиться. Почувствовать момент. Найти красоту в простом. Коллекция о внутренней свободе и комфорте быть собой.",
    image: editorial.winter.image,
    imageAlt: editorial.winter.alt,
    imagePosition: editorial.winter.position,
    season: "ОСЕНЬ — ЗИМА 2026",
  },
  {
    slug: "everyday-poetry",
    title: "Поэзия будней",
    subtitle: "EVERYDAY POETRY",
    description:
      "Чистые линии, любимые фактуры и новые сочетания. Вещи, с которыми каждый день становится немного особенным.",
    image: editorial.city.image,
    imageAlt: editorial.city.alt,
    imagePosition: editorial.city.position,
    season: "ВНЕ ВРЕМЕНИ",
  },
  {
    slug: "after-hours",
    title: "После заката",
    subtitle: "AFTER HOURS",
    description:
      "Движение ткани, выразительный цвет и чуть больше смелости. Для вечеров, которые хочется запомнить.",
    image: editorial.evening.image,
    imageAlt: editorial.evening.alt,
    imagePosition: editorial.evening.position,
    season: "ОСОБЕННЫЕ МОМЕНТЫ",
  },
];

const palette = {
  blue: { name: "Голубой", hex: "#a5bcca" },
  cream: { name: "Молочный", hex: "#e6dfd0" },
  black: { name: "Чёрный", hex: "#292725" },
  rose: { name: "Пудровый", hex: "#c8a69a" },
  camel: { name: "Карамельный", hex: "#a16e50" },
  red: { name: "Красный", hex: "#b62132" },
} satisfies Record<string, ProductColor>;

function variants(id: string, colors: ProductColor[], sizes = ["XS", "S", "M", "L"]) {
  return colors.flatMap((color, colorIndex) =>
    sizes.map((size, index) => ({
      id: `${id}-${colorIndex}-${size}`,
      size,
      color: color.name,
      stock: index === 0 && colorIndex === 0 ? 0 : 2 + index,
    })),
  );
}

type Fixture = Omit<Product, "variants" | "isDemo" | "care" | "description" | "material"> & {
  material?: string;
  description?: string;
  sizes?: string[];
};

const fixtures: Fixture[] = [
  {
    id: "p01",
    slug: "palto-nebo",
    editorialPhoto: editorial.winter,
    name: "Пальто свободного кроя",
    price: 18500,
    category: "outerwear",
    image: "/images/campaign.jpg",
    imageAlt: "Длинное голубое пальто с поясом на модели",
    colors: [palette.blue, palette.cream],
    collections: ["quiet-season"],
    isNew: true,
    featured: true,
    createdAt: "2026-11-18",
    material: "Демонстрационный состав: шерсть 70%, полиэстер 30%.",
    description:
      "Объёмный силуэт, мягкая линия плеча и пояс, который позволяет менять настроение образа. Сочетайте с любимым трикотажем и прямыми брюками.",
  },
  {
    id: "p02",
    slug: "poncho-milk",
    name: "Фактурное пончо с бахромой",
    price: 6900,
    category: "knitwear",
    image: "/images/knit.jpg",
    imageAlt: "Молочное вязаное пончо с фактурным узором и бахромой",
    colors: [palette.cream],
    collections: ["quiet-season", "everyday-poetry"],
    isNew: true,
    featured: true,
    createdAt: "2026-11-17",
    sizes: ["ONE SIZE"],
    material: "Демонстрационный состав: хлопок 60%, акрил 40%.",
  },
  {
    id: "p03",
    slug: "bryuki-powder",
    name: "Брюки с мягкими складками",
    price: 7200,
    category: "suits",
    image: "/images/blazer.jpg",
    imageAlt: "Пудровые брюки с высокой посадкой и накладными карманами",
    colors: [palette.rose, palette.cream],
    collections: ["everyday-poetry", "quiet-season"],
    isNew: true,
    featured: false,
    createdAt: "2026-11-16",
    material: "Демонстрационный состав: вискоза 65%, полиэстер 35%.",
  },
  {
    id: "p04",
    slug: "top-sculpture",
    name: "Топ с акцентной линией плеч",
    price: 3900,
    category: "knitwear",
    image: "/images/shirt.jpg",
    imageAlt: "Белый топ без рукавов с выразительной линией плеч на модели",
    colors: [palette.cream, palette.black],
    collections: ["everyday-poetry"],
    isNew: true,
    featured: true,
    createdAt: "2026-11-15",
    material: "Демонстрационный состав: хлопок 95%, эластан 5%.",
  },
  {
    id: "p05",
    slug: "dress-sky",
    name: "Платье с открытой спиной",
    price: 9800,
    category: "dresses",
    image: "/images/dress.jpg",
    imageAlt: "Голубое платье в мелкий горошек с разрезом на модели",
    colors: [palette.blue],
    collections: ["after-hours"],
    isNew: false,
    featured: true,
    createdAt: "2026-11-12",
    material: "Демонстрационный состав: вискоза 100%.",
  },
  {
    id: "p06",
    slug: "dress-red",
    editorialPhoto: editorial.evening,
    name: "Платье с объёмной юбкой",
    price: 14900,
    compareAtPrice: 17500,
    category: "dresses",
    image: "/images/dress-black.jpg",
    imageAlt: "Красное вечернее платье с открытыми плечами и пышной юбкой",
    colors: [palette.red],
    collections: ["after-hours"],
    isNew: false,
    featured: true,
    createdAt: "2026-11-10",
    description:
      "Выразительный силуэт с акцентом на талии. Объёмная юбка красиво раскрывается в движении — для вашего особенного вечера.",
    material: "Демонстрационный состав: полиэстер 100%.",
  },
  {
    id: "p07",
    slug: "bomber-caramel",
    editorialPhoto: editorial.city,
    name: "Бомбер в карамельном оттенке",
    price: 8500,
    category: "outerwear",
    image: "/images/jacket.jpg",
    imageAlt: "Карамельный бомбер на молнии с трикотажными манжетами",
    colors: [palette.camel],
    collections: ["quiet-season", "everyday-poetry"],
    isNew: false,
    featured: false,
    createdAt: "2026-11-08",
    material: "Демонстрационный состав: полиэстер 100%.",
  },
  {
    id: "p08",
    slug: "sumka-chain",
    name: "Сумка на цепочке",
    price: 5900,
    category: "accessories",
    image: "/images/bag.jpg",
    imageAlt: "Чёрная стёганая сумка с цепочкой — фотоиллюстрация аксессуаров",
    colors: [palette.black],
    collections: ["after-hours", "everyday-poetry"],
    isNew: false,
    featured: false,
    createdAt: "2026-11-06",
    sizes: ["ONE SIZE"],
    material: "Демонстрационный состав: экокожа, металлическая фурнитура.",
  },
  {
    id: "p09",
    slug: "kosuha-noir",
    name: "Куртка с отложным воротником",
    price: 12500,
    category: "outerwear",
    image: "/images/detail.jpg",
    imageAlt: "Чёрная куртка-косуха с металлическими молниями",
    colors: [palette.black],
    collections: ["everyday-poetry"],
    isNew: false,
    featured: false,
    createdAt: "2026-11-03",
    material: "Демонстрационный состав: экокожа, подкладка — полиэстер.",
  },
  {
    id: "p10",
    slug: "denim-straight",
    name: "Джинсы прямого кроя",
    price: 6400,
    category: "suits",
    image: "/images/shirt.jpg",
    imageAlt: "Прямые голубые джинсы с высокой посадкой на модели",
    imagePosition: "50% 80%",
    colors: [palette.blue],
    collections: ["everyday-poetry"],
    isNew: false,
    featured: false,
    createdAt: "2026-11-01",
    material: "Демонстрационный состав: хлопок 100%.",
  },
];

export const products: Product[] = fixtures.map(({ sizes, ...fixture }) => ({
  ...fixture,
  variants: variants(fixture.id, fixture.colors, sizes),
  material: fixture.material || "Точный состав появится после подключения реального каталога.",
  description:
    fixture.description ||
    "Чистые линии, продуманные пропорции и внимание к деталям. Вещь, которая легко находит место в вашем гардеробе и оставляет пространство для собственной интерпретации.",
  care: "Демонстрационные рекомендации. Перед уходом ориентируйтесь на маркировку производителя; точные инструкции появятся в реальном каталоге.",
  isDemo: true,
}));
