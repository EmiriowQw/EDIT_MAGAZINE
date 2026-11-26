import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { ShoppingList } from "@/components/shopping/shopping-list";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { getInformationPage, informationPages } from "@/data/pages";
import { store } from "@/lib/config/store";
import { getCatalogContent } from "@/features/admin/content";

type Props = { params: Promise<{ page: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(informationPages).map((page) => ({ page }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page: slug } = await params;
  const page = getInformationPage(slug);
  return page
    ? {
        title: page.title,
        description: page.intro,
        alternates: { canonical: `/${slug}` },
        robots: { index: false, follow: true },
      }
    : { title: "Страница не найдена" };
}

export default async function InformationPage({ params }: Props) {
  const { page: slug } = await params;
  const page = getInformationPage(slug);
  if (!page) notFound();
  const { settings } = await getCatalogContent();
  const hasContact = !!(settings.address || settings.email || settings.instagram || store.whatsapp);
  return (
    <div className="container">
      <Breadcrumbs items={[{ label: page.title }]} />
      <div className="article-layout">
        <header className="page-intro">
          <span className="eyebrow">{page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>
            {slug === "contact" && hasContact
              ? "Контакты бутика в Бишкеке."
              : slug === "delivery" && settings.delivery
                ? "Информация от бутика."
                : page.intro}
          </p>
        </header>
        {slug === "contact" ? (
          <>
            <div className="contact-grid">
              <div className="contact-item">
                <h2>БУТИК</h2>
                <p>{settings.address || "Бишкек, Кыргызстан. Точный адрес уточняется."}</p>
              </div>
              <div className="contact-item">
                <h2>WHATSAPP</h2>
                {store.whatsapp ? (
                  <a
                    href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Написать в WhatsApp
                  </a>
                ) : (
                  <p>Номер ещё не указан</p>
                )}
              </div>
              <div className="contact-item">
                <h2>INSTAGRAM</h2>
                {settings.instagram ? (
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer">
                    Перейти в Instagram
                  </a>
                ) : (
                  <p>Аккаунт ещё не указан</p>
                )}
              </div>
              <div className="contact-item">
                <h2>ЭЛЕКТРОННАЯ ПОЧТА</h2>
                {settings.email ? (
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                ) : (
                  <p>Адрес ещё не указан</p>
                )}
              </div>
            </div>
            {!hasContact && (
              <p>
                Контакты не заменяются вымышленными номерами. До запуска бутика можно познакомиться
                с демонстрационным каталогом.
              </p>
            )}
            <Link className={buttonVariants({ variant: "outline" })} href="/catalog">
              Посмотреть коллекцию
            </Link>
          </>
        ) : slug === "cart" || slug === "wishlist" ? (
          <ShoppingList mode={slug} />
        ) : slug === "checkout" ? (
          <div className="empty-state">
            <MessageCircle size={40} strokeWidth={1} style={{ margin: "0 auto 26px" }} />
            <h2>Приём заказов пока закрыт</h2>
            <p>Вы можете сохранить понравившиеся вещи в корзине или избранном.</p>
            <Link className={buttonVariants()} href="/catalog">
              Открыть каталог
            </Link>
          </div>
        ) : slug === "delivery" && settings.delivery ? (
          <p className="delivery-text">{settings.delivery}</p>
        ) : slug === "size-guide" ? (
          <>
            <div className="draft-notice">
              Пример размерной сетки для демонстрации. Это не замеры реальных товаров. Перед
              покупкой используйте таблицу конкретной модели.
            </div>
            <div className="size-table-wrap">
              <table className="size-table">
                <caption className="sr-only">Демонстрационные обхваты в сантиметрах</caption>
                <thead>
                  <tr>
                    <th scope="col">Размер</th>
                    <th scope="col">Грудь, см</th>
                    <th scope="col">Талия, см</th>
                    <th scope="col">Бёдра, см</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["XS", "80–84", "60–64", "86–90"],
                    ["S", "84–88", "64–68", "90–94"],
                    ["M", "88–92", "68–72", "94–98"],
                    ["L", "92–96", "72–76", "98–102"],
                  ].map(([size, ...values]) => (
                    <tr key={size}>
                      <th scope="row">{size}</th>
                      {values.map((value) => (
                        <td key={value}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2>Как снять мерки</h2>
            <p>
              Измеряйте обхват груди и бёдер по наиболее выступающим точкам, талию — по самой узкой
              части. Держите сантиметровую ленту горизонтально, не затягивая её.
            </p>
            <h2>Если вы между размерами</h2>
            <p>
              Посадка зависит от кроя и материала. В реальном каталоге будут доступны замеры модели
              и помощь бутика.
            </p>
          </>
        ) : (
          <>
            <div className="draft-notice">
              Редактируемый черновик. Содержание требует заполнения и утверждения владельцем до
              начала работы магазина.
            </div>
            {slug === "delivery" ? (
              <>
                <h2>Способы получения</h2>
                <p>
                  Укажите доступные способы: самовывоз, курьерская доставка по Бишкеку и отправка в
                  другие города. Возможность доставки пока не подтверждена.
                </p>
                <h2>Стоимость и сроки</h2>
                <p>
                  Добавьте подтверждённые тарифы, сроки, районы обслуживания и условия примерки. На
                  этом этапе конкретные условия не установлены.
                </p>
                <h2>Уточнить детали</h2>
                <p>
                  Контакты бутика будут опубликованы на <Link href="/contact">странице связи</Link>.
                </p>
              </>
            ) : slug === "returns" ? (
              <>
                <h2>Условия обмена и возврата</h2>
                <p>
                  Здесь необходимо опубликовать утверждённый порядок обращения, применимые сроки,
                  требования к товару и исключения согласно применимому законодательству.
                </p>
                <h2>Как обратиться</h2>
                <p>
                  До запуска укажите адрес обращения, контакты, необходимые сведения о заказе и
                  порядок рассмотрения заявки. Этот черновик не устанавливает правил возврата.
                </p>
              </>
            ) : slug === "privacy" ? (
              <>
                <h2>Оператор и цели обработки</h2>
                <p>
                  Укажите реквизиты оператора, цели, правовые основания, категории собираемых данных
                  и способы связи по вопросам конфиденциальности.
                </p>
                <h2>Хранение и передача данных</h2>
                <p>
                  Опишите используемые сервисы, сроки хранения, обработчиков, трансграничную
                  передачу и меры защиты. При подключении Supabase и WhatsApp этот раздел необходимо
                  дополнить.
                </p>
                <h2>Права и обращения</h2>
                <p>
                  Добавьте подтверждённый порядок обращения и реализации прав пользователей.
                  Страница является шаблоном для последующей проверки.
                </p>
              </>
            ) : (
              <>
                <h2>Статус витрины</h2>
                <p>
                  Товары, цены, варианты, наличие и редакционные материалы используются для
                  демонстрации интерфейса. Заказы, оплаты и публичная оферта на этом этапе
                  отсутствуют.
                </p>
                <h2>Перед запуском продаж</h2>
                <p>
                  Добавьте сведения о продавце, условия заключения договора, доставки, оплаты и
                  возврата, а также актуальные реквизиты и контакты. Текст требует утверждения
                  владельцем.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
