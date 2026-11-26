"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { navigation } from "@/lib/config/store";
import { BrandMark } from "@/components/layout/brand-mark";
import { ShoppingList } from "@/components/shopping/shopping-list";
import { useShopping } from "@/features/shopping/store";

export function Header({
  categories,
  brand,
}: {
  categories: { slug: string; name: string }[];
  brand: { name: string; logo: string };
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const count = useShopping((state) =>
    state.cart.reduce((total, item) => total + item.quantity, 0),
  );

  return (
    <>
      <div className="announcement">
        <span>Новая глава вашего гардероба</span>
        <span className="announcement-dot" aria-hidden="true">
          ·
        </span>
        <span>Осень — Зима 2026</span>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <div className="mobile-tools">
            <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
              <DialogTrigger asChild>
                <button className="icon-button" aria-label="Открыть меню">
                  <Menu size={23} strokeWidth={1.4} />
                </button>
              </DialogTrigger>
              <DialogContent
                title={brand.name}
                side="left"
                className="menu-panel"
                onSwipeClose={() => setMenuOpen(false)}
              >
                <nav aria-label="Мобильная навигация" className="mobile-nav">
                  <Link onClick={() => setMenuOpen(false)} href="/catalog?sort=newest">
                    Новинки <span className="small-caps">NEW SEASON</span>
                  </Link>
                  <details open>
                    <summary>
                      Одежда <ChevronDown size={18} />
                    </summary>
                    <div className="mobile-subnav">
                      <Link onClick={() => setMenuOpen(false)} href="/catalog">
                        Смотреть всё
                      </Link>
                      {categories.map(({ name, slug }) => (
                        <Link
                          key={slug}
                          href={`/catalog/${slug}`}
                          onClick={() => setMenuOpen(false)}
                        >
                          {name}
                        </Link>
                      ))}
                    </div>
                  </details>
                  <Link onClick={() => setMenuOpen(false)} href="/collections">
                    Коллекции
                  </Link>
                  <Link onClick={() => setMenuOpen(false)} href="/about">
                    О бренде
                  </Link>
                  <Link onClick={() => setMenuOpen(false)} href="/contact">
                    Контакты
                  </Link>
                </nav>
                <div className="menu-bottom">
                  <Link href="/wishlist" onClick={() => setMenuOpen(false)}>
                    Избранное
                  </Link>
                  <Link href="/delivery" onClick={() => setMenuOpen(false)}>
                    Доставка и примерка
                  </Link>
                  <p className="muted">Демонстрационная витрина</p>
                </div>
              </DialogContent>
            </Dialog>
            <button
              className="icon-button mobile-search"
              aria-label="Поиск"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={20} strokeWidth={1.4} />
            </button>
          </div>
          <Link href="/" className="wordmark" aria-label={`${brand.name} — главная`}>
            <BrandMark {...brand} />
          </Link>
          <nav className="desktop-nav" aria-label="Основная навигация">
            {navigation.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={
                  item.key !== "new" && pathname.startsWith(item.href.split("?")[0]) ? "active" : ""
                }
              >
                {item.label}
                {item.key === "new" && <span className="new-dot" aria-hidden="true" />}
              </Link>
            ))}
          </nav>
          <div className="header-tools">
            <button
              className="icon-button desktop-search"
              aria-label="Поиск"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={21} strokeWidth={1.4} />
            </button>
            <Link href="/wishlist" className="icon-button wishlist-tool" aria-label="Избранное">
              <Heart size={21} strokeWidth={1.4} />
            </Link>
            <Dialog open={cartOpen} onOpenChange={setCartOpen}>
              <DialogTrigger asChild>
                <button
                  className="icon-button bag-button"
                  aria-label="Открыть корзину"
                  aria-describedby="bag-quantity"
                >
                  <ShoppingBag size={21} strokeWidth={1.4} />
                  <span className="bag-count" aria-hidden="true">
                    {count > 99 ? "99+" : count}
                  </span>
                  <span className="sr-only" id="bag-quantity">
                    Количество товаров: {count}
                  </span>
                </button>
              </DialogTrigger>
              <DialogContent
                title="Ваша корзина"
                side="right"
                description="Приём заказов пока закрыт."
              >
                <ShoppingList mode="cart" compact onNavigate={() => setCartOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent title="Найдите свою вещь" description="Поиск по демонстрационному каталогу.">
          <form action="/catalog" onSubmit={() => setSearchOpen(false)} className="search-form">
            <label className="sr-only" htmlFor="site-search">
              Название товара
            </label>
            <div className="search-field">
              <Search size={20} strokeWidth={1.4} />
              <input
                id="site-search"
                name="q"
                type="search"
                placeholder="Платье, пальто, трикотаж…"
                maxLength={100}
                autoComplete="off"
                required
              />
              <button className="button button-primary button-small" type="submit">
                Найти
              </button>
            </div>
          </form>
          <p className="search-hint">Вдохновение для поиска</p>
          <div className="search-suggestions">
            {["Платья", "Пальто", "Трикотаж"].map((q) => (
              <Link
                key={q}
                href={`/catalog?q=${encodeURIComponent(q)}`}
                onClick={() => setSearchOpen(false)}
              >
                {q}
              </Link>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
