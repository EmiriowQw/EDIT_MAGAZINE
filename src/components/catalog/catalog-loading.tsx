export default function CatalogLoading() {
  return (
    <div className="container" role="status" aria-label="Загружаем каталог">
      <div className="catalog-heading">
        <span className="eyebrow">ОДИН МОМЕНТ</span>
        <h1>Подбираем вдохновение</h1>
      </div>
      <div className="loading-grid">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="skeleton" />
        ))}
      </div>
      <span className="sr-only">Загрузка товаров…</span>
    </div>
  );
}
