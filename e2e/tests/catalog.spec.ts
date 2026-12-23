import { test, expect } from "@playwright/test";

const API = "http://localhost:8080";

/**
 * Catalog page (storefront grid).
 * - Grid renders at least 20 products (walks pagination, counts unique product links).
 * - Search input filters the grid (debounced 300ms on the frontend).
 */
test.describe("Catalog", () => {
  test("grid renders at least 20 products across pagination", async ({ page }) => {
    await page.goto("/");

    const cards = page.locator('a[href^="/product/"]');
    await expect(cards.first()).toBeVisible({ timeout: 15_000 });
    // The catalog's debounced search effect commits an empty query ~300ms
    // after mount and resets the page; let it fire before paginating,
    // otherwise a click within that window gets reverted to page 1.
    await page.waitForLoadState("networkidle");

    const seen = new Set<string>();
    // Walk pages via "Вперёд →"; the pagination label ("Стр. N из M") only
    // renders together with the loaded grid, so it is a safe sync point.
    for (let pageNo = 1; pageNo <= 10; pageNo++) {
      if (pageNo > 1) {
        await expect(
          page.getByText(new RegExp(`Стр\\. ${pageNo} из`)),
        ).toBeVisible({ timeout: 15_000 });
      }
      await expect(cards.first()).toBeVisible({ timeout: 15_000 });

      const hrefs = await cards.evaluateAll((els) =>
        els.map((el) => el.getAttribute("href") ?? ""),
      );
      for (const href of hrefs) seen.add(href);

      const next = page.getByRole("button", { name: "Вперёд →" });
      if ((await next.count()) === 0) break; // single page, no pagination
      if (await next.isDisabled()) break; // last page
      await next.click();
    }

    expect(seen.size).toBeGreaterThanOrEqual(20);
  });

  test("search filters the grid", async ({ page, request }) => {
    await page.goto("/");
    const cards = page.locator('a[href^="/product/"]');
    await expect(cards.first()).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState("networkidle"); // let the mount-time search debounce settle

    // Unfiltered total for the "strictly fewer" assertion.
    const all = await (
      await request.get(`${API}/api/products?page=0&size=1`)
    ).json();

    const search = page.getByPlaceholder("Поиск: название, бренд, артикул…");
    await search.fill("Kelmex");
    // Frontend debounces 300ms before hitting the API.
    await page.waitForResponse(
      (r) => r.url().includes("/api/products") && r.url().includes("search=Kelmex"),
      { timeout: 10_000 },
    );
    await expect(cards.first()).toBeVisible({ timeout: 10_000 });

    // Every rendered card must be a Kelmex product (brand is the first
    // div.text-xs.text-neutral-500 inside each card link).
    const brands = await cards
      .locator("div.text-xs.text-neutral-500")
      .allTextContents();
    expect(brands.length).toBeGreaterThanOrEqual(1);
    for (const brand of brands) {
      expect(brand.toUpperCase()).toContain("KelmexX");
    }

    // API agrees: filtered results are a non-empty strict subset of the catalog.
    const filtered = await (
      await request.get(`${API}/api/products?search=Kelmex&page=0&size=200`)
    ).json();
    expect(filtered.total).toBeGreaterThanOrEqual(1);
    expect(filtered.total).toBeLessThan(all.total);
    for (const item of filtered.items) {
      expect(item.brand.toUpperCase()).toContain("KelmexX");
    }
  });
});