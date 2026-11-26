import { test, expect } from "@playwright/test";

test("all public pages and all generated product links resolve", async ({ request }) => {
  const routes = [
    "/",
    "/catalog",
    "/catalog/dresses",
    "/catalog/suits",
    "/catalog/outerwear",
    "/catalog/knitwear",
    "/catalog/accessories",
    "/collections",
    "/collections/quiet-season",
    "/collections/everyday-poetry",
    "/collections/after-hours",
    "/product/palto-nebo",
    "/product/poncho-milk",
    "/product/bryuki-powder",
    "/product/top-sculpture",
    "/product/dress-sky",
    "/product/dress-red",
    "/product/bomber-caramel",
    "/product/sumka-chain",
    "/product/kosuha-noir",
    "/product/denim-straight",
    "/about",
    "/contact",
    "/delivery",
    "/returns",
    "/size-guide",
    "/privacy",
    "/terms",
    "/wishlist",
    "/cart",
    "/checkout",
    "/sitemap.xml",
    "/robots.txt",
  ];
  for (const route of routes) expect((await request.get(route)).status(), route).toBe(200);
  expect((await request.get("/product/does-not-exist")).status()).toBe(404);
  expect((await request.get("/catalog/does-not-exist")).status()).toBe(404);
  const admin = await request.get("/admin", { maxRedirects: 0 });
  expect(admin.status()).toBe(307);
  expect(admin.headers().location).toBe("/admin/login");
});

test("mobile and desktop templates never overflow at required widths", async ({ page }) => {
  test.setTimeout(180_000);
  for (const width of [320, 360, 375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/catalog",
      "/product/palto-nebo",
      "/collections",
      "/size-guide",
      "/privacy",
    ]) {
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `${route} at ${width}px`).toBe(false);
    }
  }
});

test("mobile menu traps focus, closes with Escape and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Открыть меню" });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let index = 0; index < 18; index++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page
    .getByRole("navigation", { name: "Мобильная навигация" })
    .getByRole("link", { name: "Платья", exact: true })
    .click();
  await expect(page).toHaveURL(/\/catalog\/dresses$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Платья");
});

test("search, filtering, reset and sort use navigable URLs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Поиск", exact: true }).filter({ visible: true }).click();
  await page.getByRole("searchbox", { name: "Название товара" }).fill("платье");
  await page.getByRole("button", { name: "Найти", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await expect(page).toHaveURL(/q=/);
  await page.goto("/catalog");
  await page.getByRole("button", { name: "Фильтры", exact: true }).click();
  await page.getByLabel("Категория", { exact: true }).selectOption("outerwear");
  await page.getByLabel("Цена до, сом").fill("10000");
  await page.getByRole("button", { name: "Показать товары" }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-card h3")).toHaveText("Бомбер в карамельном оттенке");
  await page.getByRole("link", { name: "Сбросить всё", exact: true }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  await expect(page.locator(".product-card")).toHaveCount(8);
  await page.getByLabel("Сортировка").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  await expect(page.locator(".product-card h3").first()).toHaveText("Топ с акцентной линией плеч");
  await page.getByRole("link", { name: "Страница 2" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page).toHaveURL(/sort=price-asc/);
});

test("product variants, keyboard gallery and zoom are accessible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/product/palto-nebo");
  await expect(page.getByRole("button", { name: "XS — недоступен в демо" })).toBeDisabled();
  await page.getByRole("button", { name: "S", exact: true }).click();
  await expect(page.locator(".variant-status")).toContainText("Выбран S · Голубой");
  await page.getByRole("button", { name: "Молочный", exact: true }).click();
  await expect(page.locator(".variant-status")).toContainText("Выберите размер");
  await page.getByRole("button", { name: "XS", exact: true }).click();
  await expect(page.getByRole("button", { name: "Добавить в корзину" })).toBeEnabled();
  const gallery = page.getByRole("region", {
    name: "Фотографии товара. Используйте стрелки для просмотра",
  });
  await gallery.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".gallery-count")).toContainText("Увеличенный фрагмент");
  const zoomTrigger = page.getByRole("button", { name: "Увеличить фотографию" });
  await zoomTrigger.click();
  const zoom = page.getByRole("dialog", { name: "Рассмотреть ближе" });
  const frame = zoom.getByRole("status");
  await expect(frame).toHaveText("Увеличенный фрагмент · 2 / 3");
  await zoom.getByRole("button", { name: "Следующая фотография" }).click();
  await expect(frame).toHaveText("Кадр из кампании · 3 / 3");
  await page.keyboard.press("ArrowRight");
  await expect(frame).toHaveText("Общий вид · 1 / 3");
  await page.keyboard.press("Escape");
  await expect(zoom).toBeHidden();
  await expect(zoomTrigger).toBeFocused();
  await expect(page.locator(".gallery-count")).toHaveText("Общий вид · 1 / 3");
  await page.getByText("Состав и уход", { exact: true }).click();
  await expect(page.locator("details[open]")).toContainText("Демонстрационный состав");
  await page.goto("/product/poncho-milk");
  await expect(page.getByRole("button", { name: "ONE SIZE — недоступен в демо" })).toBeDisabled();
  await expect(page.locator(".variant-status")).toContainText("нет доступных размеров");
  await expect(page.getByRole("button", { name: "Нет в наличии", exact: true })).toBeDisabled();
});

test("empty state, empty cart and closed checkout remain clear", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/catalog?q=ничего-не-найдется");
  await expect(page.getByRole("heading", { name: "Пока ничего не нашлось" })).toBeVisible();
  await page.getByRole("button", { name: "Открыть корзину" }).click();
  await expect(page.getByRole("dialog", { name: "Ваша корзина" })).toContainText(
    "Корзина пока пуста",
  );
  await page.keyboard.press("Escape");
  await page.goto("/checkout");
  await expect(page.locator("main")).toContainText("Приём заказов ещё не открыт");
  await expect(page.locator("form")).toHaveCount(0);
});

test("cart and favorites survive reload with current product data", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("/product/palto-nebo");
  const name = (await page.getByRole("heading", { level: 1 }).innerText()).trim();
  await page.getByRole("button", { name: `Избранное: ${name}` }).click();
  await page.getByRole("button", { name: "S", exact: true }).click();
  await page.getByRole("button", { name: "Добавить в корзину" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Добавлено в корзину" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: `Избранное: ${name}` })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Открыть корзину" }).click();
  const drawer = page.getByRole("dialog", { name: "Ваша корзина" });
  await expect(drawer).toContainText("Голубой · S");
  await drawer.getByRole("button", { name: `Увеличить количество: ${name}` }).click();
  await expect(drawer.getByLabel("Количество", { exact: true })).toHaveText("2");
  await drawer.getByRole("link", { name: "Открыть корзину", exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(drawer).toBeHidden();
  const main = page.getByRole("main");
  await expect(main.getByLabel("Количество", { exact: true })).toHaveText("2");
  await main.getByRole("button", { name: `Убрать: ${name}` }).click();
  await expect(page.getByRole("heading", { name: "Корзина пока пуста" })).toBeVisible();
  await page.goto("/wishlist");
  await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  await page.getByRole("button", { name: `Убрать: ${name}` }).click();
  await expect(page.getByRole("heading", { name: "В избранном пока пусто" })).toBeVisible();
});

test("local images, Cyrillic fonts and browser rendering have no runtime errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".hero-image img")).toBeVisible();
  await expect
    .poll(() =>
      page.locator(".hero-image img").evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    images.forEach((image) => {
      image.loading = "eager";
    });
    await Promise.all(images.map((image) => image.decode()));
  });
  await page.screenshot({ path: "test-results/home-desktop.png", fullPage: true });
  await page.screenshot({ path: "test-results/home-preview.png", fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/home-mobile.png", fullPage: true });
  await page.goto("/product/palto-nebo");
  await page.screenshot({ path: "test-results/product-mobile.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("campaign controls and lookbook lead to the selected collection and item", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const campaigns = page.getByRole("group", { name: "Выбрать кампанию" });
  await campaigns.getByRole("button", { name: "Поэзия будней" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Поэзия\s*будней\./);
  await expect(page.getByRole("link", { name: "Смотреть коллекцию", exact: true })).toHaveAttribute(
    "href",
    "/collections/everyday-poetry",
  );
  await page.keyboard.press("ArrowRight");
  await expect(campaigns.getByRole("button", { name: "После заката" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page
      .locator(".edition-words")
      .evaluate((element) => getComputedStyle(element).animationName),
  ).toBe("none");

  await page.getByRole("link", { name: "Лукбук", exact: true }).click();
  const lookbook = page.getByRole("region", { name: "Вещи из образа" });
  await lookbook.getByRole("button", { name: "Городские слои", exact: true }).click();
  const denim = lookbook.getByRole("button", { name: "Показать вещь: Джинсы прямого кроя" });
  await denim.click();
  await expect(denim).toHaveAttribute("aria-pressed", "true");
  await expect(
    lookbook.getByRole("link", { name: "К товару: Джинсы прямого кроя" }),
  ).toHaveAttribute("href", "/product/denim-straight");
  await lookbook.getByRole("button", { name: "На вечер", exact: true }).click();
  await lookbook.getByRole("link", { name: /К товару: Платье/ }).click();
  await expect(page).toHaveURL(/\/product\/dress-red$/);
  await page.getByRole("button", { name: "Кадр из кампании" }).click();
  await expect(page.locator(".gallery-count")).toContainText("Кадр из кампании");
});

test("campaign copy and centered controls stay aligned across all slides", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const hero = page.getByRole("region", { name: "Кампании ÉDIT" });
  const choices = hero.getByRole("group", { name: "Выбрать кампанию" });
  await expect(hero.getByRole("button")).toHaveCount(3);

  for (const width of [320, 768, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const centerOffset = await choices.evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();
      return Math.abs((left + right - document.documentElement.clientWidth) / 2);
    });
    expect(centerOffset).toBeLessThanOrEqual(1);

    const layouts = [];
    for (const name of ["Тихий сезон", "Поэзия будней", "После заката"]) {
      const button = choices.getByRole("button", { name });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");

      const layout = await hero.locator(".edition-stage").evaluate((stage) => {
        const stageTop = stage.getBoundingClientRect().top;
        const heading = stage.querySelector("h1")!.getBoundingClientRect();
        const description = stage.querySelector(".edition-words p")!.getBoundingClientRect();
        const actions = stage.querySelector(".edition-actions")!.getBoundingClientRect();
        return {
          headingTop: heading.top - stageTop,
          actionsTop: actions.top - stageTop,
          gap: description.top - heading.bottom,
        };
      });
      expect(layout.gap).toBeGreaterThanOrEqual(28);
      layouts.push(layout);
    }
    expect(layouts).toEqual([layouts[0], layouts[0], layouts[0]]);
  }
});

test("quick view supports touch-sized controls, focus restoration and the full product link", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.goto("/catalog");
    const trigger = page.getByRole("button", { name: "Быстрый просмотр: Пальто свободного кроя" });
    await trigger.tap();
    const dialog = page.getByRole("dialog", { name: "Пальто свободного кроя" });
    await expect(dialog).toContainText(/18\s500 сом/);
    await expect(dialog).toContainText("Размеры в демо");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.tap();
    await dialog.getByRole("link", { name: "Открыть карточку" }).tap();
    await expect(page).toHaveURL(/\/product\/palto-nebo$/);
  } finally {
    await context.close();
  }
});
