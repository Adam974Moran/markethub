import { test, expect } from "@playwright/test";

const API = "http://localhost:8080";

/** Mirror of frontend/src/lib/format.ts (ru-RU localized price). */
function formatPrice(cents: number, currency: string): string {
  const amount = (cents / 100).toLocaleString("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount} ${currency === "RUB" ? "₽" : "Br"}`;
}

/** Escape regex specials, then allow any whitespace (NBSP vs space) between digits. */
function pricePattern(price: string): RegExp {
  const escaped = price.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped.replace(/[\s\u00A0]/g, "[\\s\\u00A0]"));
}

/**
 * Product detail page: seeded product data + add-to-cart flow.
 */
test.describe("Product", () => {
  test("detail page renders seeded product data", async ({ page, request }) => {
    const product = await (
      await request.get(`${API}/api/products/1`)
    ).json();

    await page.goto("/product/1");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      product.name,
      { timeout: 15_000 },
    );
    await expect(page.getByText(`артикул ${product.sku}`)).toBeVisible();
    await expect(
      page.getByText(pricePattern(formatPrice(product.priceCents, product.currency))),
    ).toBeVisible();
    await expect(page.getByText(`Категория: ${product.category}`)).toBeVisible();
  });

  test("add to cart updates button and header badge", async ({ page, request }) => {
    const product = await (
      await request.get(`${API}/api/products/1`)
    ).json();
    expect(product.stock).toBeGreaterThan(0); // seeded product is in stock

    await page.goto("/product/1");
    const add = page.getByRole("button", { name: "В корзину" });
    await expect(add).toBeVisible({ timeout: 15_000 });
    await add.click();

    // Button flips to confirmation state for 2s.
    await expect(
      page.getByRole("button", { name: "Добавлено ✓" }),
    ).toBeVisible();

    // Cart persists to localStorage; header badge shows the item count.
    const badge = page.locator("header").getByText("1", { exact: true });
    await expect(badge).toBeVisible();
    const stored = await page.evaluate(() =>
      window.localStorage.getItem("markethub.cart"),
    );
    expect(stored).toContain(`"productId":${product.id}`);
  });
});