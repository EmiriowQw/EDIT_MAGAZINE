"use client";

import { SlidersHorizontal, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { CatalogQuery } from "@/types/catalog";

export function CatalogToolbar({
  query,
  count,
  basePath,
  colors,
  sizes,
  categories,
}: {
  query: CatalogQuery;
  count: number;
  basePath: string;
  colors: string[];
  sizes: string[];
  categories: { name: string; slug: string }[];
}) {
  const preserved = Object.entries(query).filter(
    ([key, value]) =>
      !["sort", "page"].includes(key) &&
      value !== undefined &&
      value !== "" &&
      value !== false &&
      !(key === "category" && basePath !== "/catalog"),
  );
  return (
    <div className="catalog-toolbar">
      <Dialog>
        <DialogTrigger asChild>
          <button className="filter-trigger">
            <SlidersHorizontal size={17} strokeWidth={1.4} /> Фильтры
          </button>
        </DialogTrigger>
        <DialogContent
          title="Ваш идеальный выбор"
          side="left"
          description="Параметры каталога сохраняются в адресе страницы."
        >
          <form action={basePath} className="filter-form">
            {query.q && <input name="q" type="hidden" value={query.q} />}
            {query.collection && <input name="collection" type="hidden" value={query.collection} />}
            <input name="sort" type="hidden" value={query.sort} />
            {basePath === "/catalog" && (
              <div className="filter-field">
                <label htmlFor="filter-category">Категория</label>
                <select id="filter-category" name="category" defaultValue={query.category}>
                  <option value="">Все категории</option>
                  {categories.map(({ name, slug }) => (
                    <option key={slug} value={slug}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="filter-field">
              <label htmlFor="filter-size">Размер</label>
              <select name="size" id="filter-size" defaultValue={query.size}>
                <option value="">Любой размер</option>
                {sizes.map((size) => (
                  <option key={size}>{size}</option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <label htmlFor="filter-color">Цвет</label>
              <select name="color" id="filter-color" defaultValue={query.color}>
                <option value="">Все цвета</option>
                {colors.map((color) => (
                  <option key={color}>{color}</option>
                ))}
              </select>
            </div>
            <div className="price-fields">
              <div className="filter-field">
                <label htmlFor="filter-min">Цена от, сом</label>
                <input
                  name="min"
                  id="filter-min"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100000000"
                  defaultValue={query.min}
                  placeholder="0"
                />
              </div>
              <div className="filter-field">
                <label htmlFor="filter-max">Цена до, сом</label>
                <input
                  name="max"
                  id="filter-max"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100000000"
                  defaultValue={query.max}
                  placeholder="Любая"
                />
              </div>
            </div>
            <div className="filter-field">
              <label className="check-label">
                <input
                  type="checkbox"
                  name="available"
                  value="1"
                  defaultChecked={query.available}
                />{" "}
                Только в наличии
              </label>
            </div>
            <div className="filter-actions">
              <button type="submit" className="button button-primary">
                Показать товары
              </button>
              <a href={basePath}>Сбросить фильтры</a>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <span className="catalog-count">Найдено: {count}</span>
      <form action={basePath} className="sort-form">
        {preserved.map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value === true ? "1" : String(value)} />
        ))}
        <label htmlFor="catalog-sort" className="sr-only">
          Сортировка
        </label>
        <div className="select-wrap">
          <select
            id="catalog-sort"
            name="sort"
            className="sort-select"
            defaultValue={query.sort}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          >
            <option value="newest">Сначала новинки</option>
            <option value="price-asc">Цена по возрастанию</option>
            <option value="price-desc">Цена по убыванию</option>
          </select>
          <ChevronDown size={13} strokeWidth={1.4} />
        </div>
        <noscript>
          <button type="submit" className="sort-submit">
            Применить
          </button>
        </noscript>
      </form>
    </div>
  );
}
