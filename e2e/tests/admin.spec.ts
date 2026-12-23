import { test, expect } from "@playwright/test";

const API = "http://localhost:8080";

/**
 * Admin panel: product CRUD (create + cleanup), order status change.
 */
test.describe("Admin", () => {
  test("created product appears in table and can be deleted", async ({
    page,
    request,
  }) => {
    const stamp = Date.now();
    const sku = `E2E-${stamp}`;
    const name = `E2E Товар ${stamp}`;

    await page.goto("/admin/products");
    await page.getByRole("button", { name: "+ Добавить товар" }).click();

    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible({ timeout: 10_000 });
    await page.locator("#p-sku").fill(sku);
    await page.locator("#p-brand").fill("E2E Brand");
    await page.locator("#p-name").fill(name);
    await page.locator("#p-category").fill("E2E Категория");
    await page.locator("#p-price").fill("12.34");
    await page.locator("#p-stock").fill("5");
    await modal.getByRole("button", { name: "Сохранить" }).click();
    await expect(modal).toBeHidden({ timeout: 10_000 });

    // New product is in the API with the form's values.
    const created = await (
      await request.get(`${API}/api/products?search=${sku}&page=0&size=10`)
    ).json();
    expect(created.total).toBe(1);
    expect(created.items[0].name).toBe(name);
    expect(created.items[0].priceCents).toBe(1234);
    expect(created.items[0].currency).toBe("BYN");
    expect(created.items[0].stock).toBe(5);

    // It appears in the admin table (search is debounced 300ms).
    const search = page.getByPlaceholder("Поиск: название, бренд, артикул…");
    await search.fill(sku);
    const row = page.locator("tbody tr", { hasText: sku });
    await expect(row).toBeVisible({ timeout: 10_000 });
    await expect(row).toContainText(name);

    // Cleanup: delete via confirm dialog, row disappears.
    page.once("dialog", (dialog) => dialog.accept());
    await row.getByRole("button", { name: "Удалить" }).click();
    await expect(row).toBeHidden({ timeout: 10_000 });
    const afterDelete = await request.get(
      `${API}/api/products?search=${sku}&page=0&size=10`,
    );
    expect((await afterDelete.json()).total).toBe(0);
  });

  test("order status can be changed from the table", async ({
    page,
    request,
  }) => {
    // Original status of the seeded order, so the test is re-runnable.
    const orders = await (
      await request.get(`${API}/api/orders?page=0&size=50`)
    ).json();
    const original = orders.items.find(
      (o: { number: string }) => o.number === "ORD-1001",
    );
    expect(original).toBeDefined();

    await page.goto("/admin/orders");
    const select = page.getByLabel("Статус заказа ORD-1001");
    await expect(select).toBeVisible({ timeout: 15_000 });

    const row = page.locator("tbody tr", { hasText: "ORD-1001" });
    // Status badge is the only <span> in the status cell (options live in <select>).
    const badge = row.locator("td").last().locator("span");
    await expect(badge).toHaveText(
      STATUS_LABEL[original.status as keyof typeof STATUS_LABEL],
    );

    // Change to a different status, assert, then revert.
    const mid = original.status === "SHIPPED" ? "DONE" : "SHIPPED";
    await select.selectOption(mid);
    await expect(badge).toHaveText(STATUS_LABEL[mid]);

    await select.selectOption(original.status);
    await expect(badge).toHaveText(
      STATUS_LABEL[original.status as keyof typeof STATUS_LABEL],
    );
  });

});

const STATUS_LABEL = {
  NEW: "Новый",
  PAID: "Оплачен",
  SHIPPED: "Отправлен",
  DONE: "Завершён",
  CANCELLED: "Отменён",
} as const;