import Link from "next/link";
import { AdminHeader } from "@/components/admin/admin-header";
import { ContentForm } from "@/components/admin/content-form";
import { getCatalogContent } from "@/features/admin/content";
import { requireAdmin } from "@/lib/admin/auth";
import type { Category, Collection } from "@/types/catalog";

function TaxonomyFields({
  kind,
  item,
}: {
  kind: "category" | "collection";
  item?: (Category | Collection) & { sortOrder: number };
}) {
  const collection = item && "title" in item ? item : undefined;
  return (
    <>
      <input type="hidden" name="kind" value={kind} />
      {item && <input type="hidden" name="original" value={item.slug} />}
      <label className="admin-field">
        Название
        <input
          name="title"
          required
          maxLength={100}
          defaultValue={item && ("title" in item ? item.title : item.name)}
        />
      </label>
      <div className="admin-two">
        <label className="admin-field">
          Адрес раздела
          <input
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={64}
            readOnly={!!item}
            defaultValue={item?.slug}
            placeholder="new-collection"
          />
        </label>
        <label className="admin-field">
          Порядок
          <input
            name="sortOrder"
            type="number"
            min={0}
            max={99999}
            defaultValue={item?.sortOrder ?? 50}
            required
          />
        </label>
      </div>
      <label className="admin-field">
        Описание
        <textarea
          name="description"
          required
          maxLength={2000}
          rows={3}
          defaultValue={item?.description}
        />
      </label>
      {kind === "collection" && (
        <>
          <div className="admin-two">
            <label className="admin-field">
              Подзаголовок
              <input name="subtitle" maxLength={100} defaultValue={collection?.subtitle} />
            </label>
            <label className="admin-field">
              Сезон
              <input name="season" maxLength={80} defaultValue={collection?.season} />
            </label>
          </div>
          <label className="admin-field">
            Описание обложки для экранного диктора
            <input name="imageAlt" maxLength={220} defaultValue={collection?.imageAlt} />
          </label>
        </>
      )}
      <label className="admin-field">
        Фото обложки, до 3 МБ
        <input name="cover" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>
      <label className="admin-field">
        Или путь к файлу в public/images
        <input name="image" placeholder="/images/collection.webp" defaultValue={item?.image} />
      </label>
    </>
  );
}

export default async function AdminContentPage() {
  await requireAdmin();
  const { categories, collections, settings } = await getCatalogContent();
  return (
    <>
      <AdminHeader />
      <div className="admin-width admin-main admin-fields admin-content">
        <Link className="admin-back" href="/admin">
          К списку товаров
        </Link>
        <h1>Настройки витрины</h1>
        <section className="admin-fields" aria-labelledby="content-categories">
          <h2 id="content-categories">Категории</h2>
          <details className="admin-content-item">
            <summary>Добавить категорию</summary>
            <ContentForm>
              <TaxonomyFields kind="category" />
            </ContentForm>
          </details>
          {categories.map((item) => (
            <details className="admin-content-item" key={item.slug}>
              <summary>{item.name}</summary>
              <ContentForm>
                <TaxonomyFields kind="category" item={item} />
              </ContentForm>
            </details>
          ))}
        </section>
        <section className="admin-fields" aria-labelledby="content-collections">
          <h2 id="content-collections">Коллекции</h2>
          <details className="admin-content-item">
            <summary>Добавить коллекцию</summary>
            <ContentForm>
              <TaxonomyFields kind="collection" />
            </ContentForm>
          </details>
          {collections.map((item) => (
            <details className="admin-content-item" key={item.slug}>
              <summary>{item.title}</summary>
              <ContentForm>
                <TaxonomyFields kind="collection" item={item} />
              </ContentForm>
            </details>
          ))}
        </section>
        <section className="admin-fields" aria-labelledby="content-settings">
          <h2 id="content-settings">Бренд и главная страница</h2>
          <ContentForm>
            <input type="hidden" name="kind" value="settings" />
            <label className="admin-field">
              Название витрины
              <input name="name" required maxLength={45} defaultValue={settings.name} />
            </label>
            <label className="admin-field">
              Загрузить логотип, до 3 МБ
              <input name="logoFile" type="file" accept="image/jpeg,image/png,image/webp" />
            </label>
            <label className="admin-field">
              Путь к логотипу
              <input name="logo" placeholder="/images/logo.svg" defaultValue={settings.logo} />
            </label>
            <label className="admin-field">
              Электронная почта
              <input name="email" type="email" defaultValue={settings.email} />
            </label>
            <label className="admin-field">
              Instagram
              <input name="instagram" type="url" defaultValue={settings.instagram} />
            </label>
            <label className="admin-field">
              Адрес бутика
              <input name="address" maxLength={300} defaultValue={settings.address} />
            </label>
            <label className="admin-field">
              Подтверждённая информация о доставке
              <textarea
                name="delivery"
                rows={4}
                maxLength={4000}
                defaultValue={settings.delivery}
              />
            </label>
            <label className="admin-field">
              Заголовок первой кампании
              <input
                name="campaignTitle"
                required
                maxLength={45}
                defaultValue={settings.campaignTitle}
              />
            </label>
            <label className="admin-field">
              Вторая строка заголовка
              <input
                name="campaignEmphasis"
                required
                maxLength={45}
                defaultValue={settings.campaignEmphasis}
              />
            </label>
            <label className="admin-field">
              Описание кампании
              <input
                name="campaignDescription"
                required
                maxLength={160}
                defaultValue={settings.campaignDescription}
              />
            </label>
            <label className="admin-field">
              Коллекция первой кампании и её обложка
              <select name="campaignCollection" defaultValue={settings.campaignCollection}>
                {collections.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
          </ContentForm>
        </section>
      </div>
    </>
  );
}
