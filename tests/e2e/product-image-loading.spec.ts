import { expect, test } from "@playwright/test";

import { getPreviewOrigin, previewScenarios } from "./preview-scenarios";

test("a Product thumbnail shows a Skeleton until its image response completes", async ({
  page,
}) => {
  const remoteOrigin = getPreviewOrigin(previewScenarios.remote);
  const imageUrl = `${remoteOrigin}/__e2e__/delayed-product-image.svg`;
  const product = {
    id: 1,
    name: "延遲載入圖片的商品",
    description: "用來驗證 production preview 圖片載入狀態。",
    price: 100,
    category: { id: 1, name: "3C電子" },
    images: [imageUrl],
    stock: 1,
    lowStockThreshold: 0,
    sales: 1,
    status: "active",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
  };
  let releaseImage = () => {};
  let markImageRequested = () => {};
  const imageRelease = new Promise<void>((resolve) => {
    releaseImage = resolve;
  });
  const imageRequested = new Promise<void>((resolve) => {
    markImageRequested = resolve;
  });

  await page.route("**/api/categories", (route) => route.fulfill({ json: [product.category] }));
  await page.route("**/api/products?**", (route) =>
    route.fulfill({
      json: {
        items: [product],
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      },
    }),
  );
  await page.route(imageUrl, async (route) => {
    markImageRequested();
    await imageRelease;
    await route.fulfill({
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40"/></svg>',
      contentType: "image/svg+xml",
    });
  });

  await page.goto(`${remoteOrigin}/challenges/product-management`, {
    waitUntil: "domcontentloaded",
  });
  await imageRequested;

  const row = page.getByRole("row", { name: /延遲載入圖片的商品/ });
  const frame = row.locator('[data-slot="image"]');
  await expect(frame.locator('[data-slot="skeleton"]')).toBeVisible();
  await expect(frame.locator("img")).not.toBeVisible();

  releaseImage();

  await expect(row.getByRole("img", { name: "延遲載入圖片的商品" })).toBeVisible();
  await expect(frame.locator('[data-slot="skeleton"]')).toHaveCount(0);
});
