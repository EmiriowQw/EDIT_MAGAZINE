import { test, expect } from "@playwright/test";
import { testOwner } from "./admin-account";

test("owner can create, publish, edit and archive a product on mobile", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("/admin/products/new");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Почта").fill(testOwner.email);
  await page.getByLabel("Пароль").fill("wrong-password");
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByText("Проверьте почту и пароль.", { exact: true })).toBeVisible();
  await page.getByLabel("Почта").fill(testOwner.email);
  await page.getByLabel("Пароль").fill(testOwner.password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("link", { name: "Добавить товар" }).click();
  await page.getByLabel("Название", { exact: true }).fill("Жакет из тестового каталога");
  await page.getByLabel("Цена, сом", { exact: true }).fill("6500");
  await page.getByRole("combobox", { name: "Категория", exact: true }).selectOption("suits");
  await page.getByLabel("Описание", { exact: true }).fill("Прямой крой и гладкая подкладка.");
  await page.getByLabel("Название цвета 1").fill("Сливовый");
  await page.getByLabel("Размеры через запятую").fill("42, 44");
  await page.getByLabel("Сливовый · 42").fill("2");
  await page
    .getByLabel("Добавить фото")
    .setInputFiles(["public/images/knit.jpg", "public/images/jacket.jpg"]);
  await page.getByRole("button", { name: "Сделать фото 2 обложкой" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const save = page.getByRole("button", { name: "Сохранить карточку" });
  await save.click();
  await expect(page.getByRole("status")).toContainText("Карточка сохранена.");
  const adminUrl = page.url();
  const publicUrl = "/product/item-" + new URL(adminUrl).pathname.split("/").pop();
  const photo = await page.getByAltText("Фото 1", { exact: true }).getAttribute("src");
  expect(photo).toMatch(/^\/catalog-media\//);
  expect((await page.request.get(photo!)).status()).toBe(200);
  expect((await request.get(photo!)).status()).toBe(404);
  expect((await request.get(publicUrl)).status()).toBe(404);
  await page.screenshot({ path: "test-results/admin-mobile.png", fullPage: true });

  await page.getByRole("combobox", { name: "Статус", exact: true }).selectOption("published");
  await save.click();
  const open = page.getByRole("link", { name: "На витрине", exact: true });
  await expect(open).toHaveAttribute("href", publicUrl);
  expect((await request.get(photo!)).headers()["content-type"]).toBe("image/webp");
  await open.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Жакет из тестового каталога");
  await expect(page.getByRole("button", { name: "42", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Фото 2", exact: true }).click();
  await expect(page.locator(".gallery-count")).toContainText("Фото 2");

  await page.goto(adminUrl);
  await page.getByLabel("Цена, сом", { exact: true }).fill("7200");
  await save.click();
  await expect
    .poll(async () => (await (await request.get(publicUrl)).text()).includes("7\u00a0200 сом"))
    .toBe(true);
  const catalog = await request.get(
    "/catalog?q=" + encodeURIComponent("Жакет из тестового каталога"),
  );
  expect(await catalog.text()).toContain("Жакет из тестового каталога");
  await page.getByRole("combobox", { name: "Статус", exact: true }).selectOption("archived");
  await save.click();
  await expect(open).toHaveCount(0);
  expect((await request.get(publicUrl)).status()).toBe(404);
  expect((await request.get(photo!)).status()).toBe(404);
  await page.getByRole("button", { name: "Выйти", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto(adminUrl);
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("owner publishes a new category and collection from the content panel", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("/admin/content");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Почта").fill(testOwner.email);
  await page.getByLabel("Пароль").fill(testOwner.password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await page.getByRole("link", { name: "Категории, коллекции и настройки" }).click();
  const newCategory = page.locator("details", {
    has: page.getByText("Добавить категорию", { exact: true }),
  });
  await newCategory.locator("summary").click();
  await newCategory.getByLabel("Название", { exact: true }).fill("Пробная категория");
  await newCategory.getByLabel("Адрес раздела").fill("sample-category");
  await newCategory
    .getByLabel("Описание", { exact: true })
    .fill("Категория для автоматической проверки.");
  await newCategory.getByLabel("Фото обложки, до 3 МБ").setInputFiles("public/images/knit.jpg");
  await newCategory.getByRole("button", { name: "Сохранить" }).click();
  await expect(newCategory.getByRole("status")).toHaveText("Изменения сохранены.");

  const newCollection = page.locator("details", {
    has: page.getByText("Добавить коллекцию", { exact: true }),
  });
  await newCollection.locator("summary").click();
  await newCollection.getByLabel("Название", { exact: true }).fill("Пробная коллекция");
  await newCollection.getByLabel("Адрес раздела").fill("sample-collection");
  await newCollection
    .getByLabel("Описание", { exact: true })
    .fill("Коллекция для автоматической проверки.");
  await newCollection
    .getByLabel("Или путь к файлу в public/images")
    .fill("/images/winter-blue.webp");
  await newCollection.getByRole("button", { name: "Сохранить" }).click();
  await expect(newCollection.getByRole("status")).toHaveText("Изменения сохранены.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const category = await request.get("/catalog/sample-category");
  expect(category.status()).toBe(200);
  expect(await category.text()).toContain("Пробная категория");
  const collection = await request.get("/collections/sample-collection");
  expect(collection.status()).toBe(200);
  expect(await collection.text()).toContain("Пробная коллекция");
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/catalog/sample-category");

  const settings = page.getByRole("region", { name: "Бренд и главная страница" });
  await settings.getByLabel("Загрузить логотип, до 3 МБ").setInputFiles("public/images/knit.jpg");
  await settings.getByRole("button", { name: "Сохранить" }).click();
  await expect(settings.getByRole("status")).toHaveText("Изменения сохранены.");
  await page.goto("/");
  const logo = await page.locator(".site-header .brand-logo").getAttribute("src");
  expect(logo).toMatch(/^\/catalog-media\//);
  expect((await request.get(logo!)).status()).toBe(200);

  await page.goto("/admin/content");
  await settings.getByLabel("Путь к логотипу").fill("");
  await settings.getByRole("button", { name: "Сохранить" }).click();
  await expect(settings.getByRole("status")).toHaveText("Изменения сохранены.");
  expect((await request.get(logo!)).status()).toBe(404);
});
