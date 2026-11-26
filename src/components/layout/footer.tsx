import Link from "next/link";
import { store } from "@/lib/config/store";
import { BrandMark } from "@/components/layout/brand-mark";
import { getCatalogContent } from "@/features/admin/content";

const groups = [
  {
    title: "КОЛЛЕКЦИИ",
    links: [
      ["Новинки", "/catalog?sort=newest"],
      ["Вся одежда", "/catalog"],
      ["Платья", "/catalog/dresses"],
      ["Аксессуары", "/catalog/accessories"],
    ],
  },
  {
    title: "ДЛЯ ВАС",
    links: [
      ["Доставка", "/delivery"],
      ["Обмен и возврат", "/returns"],
      ["Размерная сетка", "/size-guide"],
      ["Избранное", "/wishlist"],
    ],
  },
  {
    title: "МИР БРЕНДА",
    links: [
      ["О нас", "/about"],
      ["Наши коллекции", "/collections"],
      ["Контакты", "/contact"],
      ["Условия использования", "/terms"],
    ],
  },
];

export async function Footer() {
  const { settings, categories } = await getCatalogContent();
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/" className="wordmark">
            <BrandMark name={settings.name} logo={settings.logo} />
          </Link>
          <p>
            Меньше случайного.
            <br />
            Больше настоящего.
          </p>
          <span className="small-caps">YOUR EVERYDAY, REDEFINED.</span>
        </div>
        {groups.map((group) => (
          <div className="footer-column" key={group.title}>
            <h2>{group.title}</h2>
            {group.links.map(([label, href]) => (
              <Link href={href} key={href}>
                {categories.find(({ slug }) => href === `/catalog/${slug}`)?.name ?? label}
              </Link>
            ))}
          </div>
        ))}
        <div className="footer-column">
          <h2>БУДЕМ НА СВЯЗИ</h2>
          <Link href="/contact">Связаться с бутиком</Link>
          {settings.instagram && (
            <a href={settings.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
          )}
          {store.whatsapp && (
            <a
              href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          )}
          <p className="footer-location">
            Бишкек, Кыргызстан
            <br />
            <span>
              {settings.address ||
                (settings.email || settings.instagram || store.whatsapp
                  ? "Контакты бутика"
                  : "Контакты уточняются")}
            </span>
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} {settings.name}. Демонстрационная витрина.
        </span>
        <Link href="/privacy">Конфиденциальность</Link>
        <span>Цены в кыргызских сомах · KGS</span>
      </div>
    </footer>
  );
}
