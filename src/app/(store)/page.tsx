import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Reveal } from "@/components/ui/reveal";
import { ProductGrid } from "@/components/catalog/product-grid";
import { SectionHeading } from "@/components/home/section-heading";
import { CampaignSlider, type CampaignSlide } from "@/components/home/campaign-slider";
import { Lookbook, type Look } from "@/components/home/lookbook";
import { editorial } from "@/data/mock/editorial";
import { getFeaturedProducts, getNewProducts, getProduct } from "@/features/products/repository";
import { store } from "@/lib/config/store";
import { getPublishedProducts } from "@/features/admin/products";
import { getCatalogContent } from "@/features/admin/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export const dynamic = "force-dynamic";

const secondarySlides: CampaignSlide[] = [
  {
    ...editorial.city,
    title: "Поэзия",
    emphasis: "будней.",
    name: "Поэзия будней",
    description: "Бомбер, прямой деним и любимый топ в одном образе.",
    href: "/collections/everyday-poetry",
  },
  {
    ...editorial.evening,
    title: "После",
    emphasis: "заката.",
    name: "После заката",
    description: "Глубокий красный и ткань, которая оживает в движении.",
    href: "/collections/after-hours",
  },
];

const lookDefinitions = [
  {
    ...editorial.city,
    title: "Городские слои",
    points: [
      ["bomber-caramel", 55, 49],
      ["top-sculpture", 64, 29],
      ["denim-straight", 63, 68],
    ],
  },
  { ...editorial.winter, title: "Голубой акцент", points: [["palto-nebo", 71, 44]] },
  { ...editorial.evening, title: "На вечер", points: [["dress-red", 58, 59]] },
] as const;

export default async function HomePage() {
  const [products, { categories, collections, settings }] = await Promise.all([
    getPublishedProducts(),
    getCatalogContent(),
  ]);
  const campaign = collections.find((item) => item.slug === settings.campaignCollection);
  const campaignHref = `/collections/${campaign?.slug ?? store.campaign.collection}`;
  const slides: CampaignSlide[] = [
    {
      image: campaign?.image ?? editorial.winter.image,
      alt: campaign?.imageAlt ?? editorial.winter.alt,
      position: campaign?.imagePosition ?? "center",
      name: campaign?.title ?? "Тихий сезон",
      title: settings.campaignTitle,
      emphasis: settings.campaignEmphasis,
      description: settings.campaignDescription,
      href: campaignHref,
    },
    ...secondarySlides
      .filter((slide) => slide.href !== campaignHref)
      .map((slide) => {
        const featured = collections.find((item) => `/collections/${item.slug}` === slide.href);
        return featured
          ? {
              ...slide,
              image: featured.image,
              alt: featured.imageAlt,
              position: featured.imagePosition ?? "center",
              name: featured.title,
            }
          : slide;
      }),
  ];
  const looks: Look[] = lookDefinitions
    .map(({ points, ...look }) => ({
      ...look,
      products: points.flatMap(([slug, x, y]) => {
        const product = getProduct(slug, products);
        return product
          ? [{ slug, name: product.name, image: product.image, price: product.price, x, y }]
          : [];
      }),
    }))
    .filter((look) => look.products.length > 0);
  return (
    <>
      <CampaignSlider slides={slides} hasLookbook={looks.length > 0} brandName={settings.name} />
      <Reveal className="container section">
        <SectionHeading title="Новинки сезона" href="/catalog?sort=newest" linkText="Все новинки" />
        <ProductGrid products={getNewProducts(products)} />
      </Reveal>
      {looks.length > 0 && <Lookbook looks={looks} />}
      <Reveal className="container section">
        <SectionHeading title="По категориям" href="/catalog" linkText="Весь каталог" />
        <div className="category-grid">
          {categories.map((category) => (
            <Link className="category-tile" href={`/catalog/${category.slug}`} key={category.slug}>
              <Image
                src={category.image}
                alt=""
                fill
                sizes="(max-width: 639px) 50vw, (max-width: 1023px) 30vw, 18vw"
                unoptimized={category.image.startsWith("/catalog-media/")}
              />
              <span className="category-title">{category.name}</span>
            </Link>
          ))}
        </div>
      </Reveal>
      <Reveal className="container section">
        <SectionHeading title="Выбор редакции" href="/catalog" linkText="Смотреть всё" />
        <ProductGrid products={getFeaturedProducts(products)} />
      </Reveal>
      <Reveal className="container section editorial-section">
        <div className="story-layout">
          <div className="story-photo">
            <Image
              src="/images/knit.jpg"
              alt="Крупный план фактурного трикотажа молочного оттенка"
              fill
              sizes="(max-width: 639px) 100vw, 45vw"
            />
          </div>
          <div className="story-copy">
            <span className="eyebrow">ФИЛОСОФИЯ {settings.name}</span>
            <h2>
              Не просто вещи.
              <br />
              <em>Ваше ощущение себя.</em>
            </h2>
            <p>
              Мы верим в гардероб, который не требует повода. В красоту простых сочетаний. В свободу
              выбирать то, что созвучно именно вам.
            </p>
            <p>
              Эта витрина — начало истории бутика. Место для осознанного выбора и вашего
              собственного стиля.
            </p>
            <Link href="/about" className="text-link">
              Ближе к бренду
            </Link>
          </div>
        </div>
      </Reveal>
      <Reveal className="container section">
        <section aria-labelledby="inspiration-title">
          <div className="inspiration-intro">
            <span className="eyebrow">THE EVERYDAY EDIT</span>
            <h2 id="inspiration-title">Моменты, которые вдохновляют</h2>
            <p>Фактуры, детали и настроение нашей редакции.</p>
            {settings.instagram && (
              <a
                href={settings.instagram}
                className="text-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Наш Instagram
              </a>
            )}
          </div>
          <div className="inspiration-grid">
            {[
              {
                ...editorial.city,
                href: "/collections/everyday-poetry",
              },
              {
                ...editorial.evening,
                href: "/collections/after-hours",
              },
              {
                ...editorial.winter,
                href: "/collections/quiet-season",
              },
              {
                image: "/images/detail.jpg",
                position: "center",
                alt: "Детали чёрной куртки и металлическая фурнитура",
                href: "/catalog/outerwear",
              },
            ].map((item) => (
              <Link key={item.image} className="inspiration-image" href={item.href}>
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 639px) 46vw, 23vw"
                  style={{ objectPosition: item.position }}
                />
              </Link>
            ))}
          </div>
        </section>
      </Reveal>
      <div className="demo-note">
        В подборках используются демонстрационные образы. Заказы через витрину пока не принимаются.
      </div>
    </>
  );
}
