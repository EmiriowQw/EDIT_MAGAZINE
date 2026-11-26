import { describe, expect, it } from "vitest";
import {
  catalogHref,
  getAllProducts,
  getCatalog,
  getRelatedProducts,
  PAGE_SIZE,
  parseCatalogQuery,
} from "@/features/products/repository";
import { formatPrice } from "@/lib/utils";

describe("demo catalog server repository", () => {
  it("paginates the catalog instead of returning every product", () => {
    const first = getCatalog(parseCatalogQuery({}));
    const second = getCatalog(parseCatalogQuery({ page: "2" }));
    expect(first.items).toHaveLength(PAGE_SIZE);
    expect(first.total).toBe(getAllProducts().length);
    expect(first.items.map((p) => p.id).some((id) => second.items.some((p) => p.id === id))).toBe(
      false,
    );
  });
  it("clamps an out-of-range page to the final page", () => {
    const result = getCatalog(parseCatalogQuery({ page: "9999" }));
    expect(result.page).toBe(result.pages);
    expect(result.items.length).toBeGreaterThan(0);
  });
  it("sorts integer KGS amounts in both directions", () => {
    const ascending = getCatalog(parseCatalogQuery({ sort: "price-asc" })).items.map(
      (p) => p.price,
    );
    const descending = getCatalog(parseCatalogQuery({ sort: "price-desc" })).items.map(
      (p) => p.price,
    );
    expect(ascending).toEqual([...ascending].sort((a, b) => a - b));
    expect(descending).toEqual([...descending].sort((a, b) => b - a));
    expect(getAllProducts().every((p) => Number.isSafeInteger(p.price) && p.price > 0)).toBe(true);
  });
  it("combines category, price and collection constraints", () => {
    const result = getCatalog(
      parseCatalogQuery({ category: "outerwear", collection: "quiet-season", max: "10000" }),
    );
    expect(result.items.map((p) => p.slug)).toEqual(["bomber-caramel"]);
  });
  it("checks availability on the selected size and color together", () => {
    const unavailable = getCatalog(
      parseCatalogQuery({ category: "outerwear", color: "Голубой", size: "XS", available: "1" }),
    );
    const available = getCatalog(
      parseCatalogQuery({ category: "outerwear", color: "Молочный", size: "XS", available: "1" }),
    );
    expect(unavailable.total).toBe(0);
    expect(available.items.map((p) => p.slug)).toEqual(["palto-nebo"]);
  });
  it("supports Cyrillic case-insensitive search and meaningful empty results", () => {
    expect(getCatalog(parseCatalogQuery({ q: "ПЛАТЬЕ" })).total).toBe(2);
    expect(getCatalog(parseCatalogQuery({ q: "абракадабра" })).total).toBe(0);
  });
  it("rejects malformed, negative, fractional and unsafe prices and pages", () => {
    expect(
      parseCatalogQuery({ min: "-1", max: "Infinity", page: "0", sort: "unknown" }),
    ).toMatchObject({ min: undefined, max: undefined, page: 1, sort: "newest" });
    expect(
      parseCatalogQuery({ min: "1.5", max: "9999999999999999999999", page: "-20" }),
    ).toMatchObject({ min: undefined, max: undefined, page: 1 });
    expect(parseCatalogQuery({ min: "0", max: "0" })).toMatchObject({ min: 0, max: 0 });
  });
  it("handles repeated query keys predictably and limits search length", () => {
    expect(parseCatalogQuery({ q: ["  платье  ", "ignored"], sort: ["price-asc"] })).toMatchObject({
      q: "платье",
      sort: "price-asc",
    });
    expect(parseCatalogQuery({ q: "а".repeat(200) }).q).toHaveLength(100);
  });
  it("preserves filters in pagination URLs and resets individual constraints", () => {
    const query = parseCatalogQuery({
      color: "Молочный",
      min: "0",
      sort: "price-asc",
      available: "1",
    });
    const url = new URL(catalogHref("/catalog", query, { page: 2 }), "https://example.com");
    expect(url.searchParams.get("color")).toBe("Молочный");
    expect(url.searchParams.get("min")).toBe("0");
    expect(url.searchParams.get("available")).toBe("1");
    expect(url.searchParams.get("page")).toBe("2");
    expect(catalogHref("/catalog", parseCatalogQuery({ min: "5" }), { min: undefined })).toBe(
      "/catalog",
    );
    expect(catalogHref("/catalog/dresses", parseCatalogQuery({ category: "dresses" }))).toBe(
      "/catalog/dresses",
    );
  });
  it("does not duplicate the current item in recommendations", () => {
    const related = getRelatedProducts("dress-sky");
    expect(related[0].slug).toBe("dress-red");
    expect(related.some((p) => p.slug === "dress-sky")).toBe(false);
    expect(getRelatedProducts("missing")).toEqual([]);
  });
  it("does not mutate the original catalog during sorting", () => {
    const original = getAllProducts().map((p) => p.id);
    getCatalog(parseCatalogQuery({ sort: "price-asc" }));
    expect(getAllProducts().map((p) => p.id)).toEqual(original);
  });
  it("formats exact integer prices in Kyrgyz som", () => {
    expect(formatPrice(18500).replace(/\s/g, " ")).toBe("18 500 сом");
  });
});
