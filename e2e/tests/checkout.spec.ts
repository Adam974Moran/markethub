import { test, expect } from "@playwright/test";

const API = "http://localhost:8080";

/**
 * Checkout happy path: catalog → product detail → add to cart →
 * cart page → place order → success screen with order number.
 */
test("cart to order shows success screen with order number", async ({
  page,
  request,
}) => {
  // Pick a product that is actually in stock (seed guarantees some).
  const products = await (
    await request.get(`${API}/api/products?page=0&size=200`)
  ).json();
  const inStock = products.items.find((p: { stock: number }) => p.stock > 0);
  expect(inStock).toBeDefined();

  await page.goto("/");
  const card = page.locator(`a[href="/product/${inStock.id}"]`);
  await expect(card).toBeVisible({ timeout: 15_000 });
  await card.click();
  await page.waitForURL(new RegExp(`/product/${inStock.id}$`));

  const add = page.getByRole("button", { name: "В корзину" });
  await expect(add).toBeVisible({ timeout: 15_000 });
  await add.click();
  await expect(
    page.getByRole("button", { name: "Добавлено ✓" }),
  ).toBeVisible();

  // Go to cart via the header link.
  await page.getByRole("link", { name: /Корзина/ }).click();
  await page.waitForURL("**/cart");
  await expect(
    page.getByRole("heading", { name: "Корзина" }),
  ).toBeVisible();
  await expect(page.getByText(inStock.name)).toBeVisible();

  await page.locator("#customerName").fill("E2E Покупатель");
  await page.getByRole("button", { name: "Оформить заказ" }).click();

  // Success screen with the generated order number (ORD-######).
  await expect(
    page.getByRole("heading", { name: "Заказ оформлен!" }),
  ).toBeVisible({ timeout: 10_000 });
  const numberEl = page.getByText(/ORD-\d{6}/).first();
  await expect(numberEl).toBeVisible();
  const orderNumber = (await numberEl.innerText()).match(/ORD-\d{6}/)![0];

  // The order is persisted and queryable via the API.
  const orders = await (
    await request.get(`${API}/api/orders?page=0&size=50`)
  ).json();
  const placed = orders.items.find(
    (o: { number: string }) => o.number === orderNumber,
  );
  expect(placed).toBeDefined();
  expect(placed.customerName).toBe("E2E Покупатель");
});