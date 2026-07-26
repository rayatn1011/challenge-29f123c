import { expect, test, type Page } from "@playwright/test";

async function resetProductCatalog(page: Page) {
  await expect(page.getByRole("table", { name: "商品列表" })).toBeVisible();
  await expect(
    page.evaluate(
      async () => (await fetch("/api/product-management/reset", { method: "POST" })).status,
    ),
  ).resolves.toBe(204);
  await page.reload();
  await expect(page.getByRole("table", { name: "商品列表" })).toBeVisible();
}

async function openIphoneEditSheet(page: Page) {
  const iphoneRow = page.getByRole("row", { name: /iPhone 15 Pro/ });
  await iphoneRow.getByRole("button", { name: "iPhone 15 Pro 操作" }).click();
  await page.getByRole("menuitem", { name: "編輯" }).click();
  return page.getByRole("dialog", { name: "編輯商品" });
}

async function renameProductThroughApi(page: Page, productId: number, name: string) {
  await expect(
    page.evaluate(
      async ({ nextName, targetProductId }) => {
        const detail = (await (await fetch(`/api/products/${targetProductId}`)).json()) as {
          category: { id: number };
          description: string;
          images: string[];
          lowStockThreshold: number;
          originalPrice?: number;
          price: number;
          status: "active" | "inactive";
          stock: number;
        };

        return (
          await fetch(`/api/products/${targetProductId}`, {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              name: nextName,
              description: detail.description,
              categoryId: detail.category.id,
              price: detail.price,
              originalPrice: detail.originalPrice,
              primaryImageUrl: detail.images[0],
              stock: detail.stock,
              lowStockThreshold: detail.lowStockThreshold,
              status: detail.status,
            }),
          })
        ).status;
      },
      { nextName: name, targetProductId: productId },
    ),
  ).resolves.toBe(200);
}

test("Edit row action reloads the latest Product and renders the complete edit Sheet", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const sheet = await openIphoneEditSheet(page);

  await expect(page.getByLabel("載入商品詳情")).toBeVisible();

  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).toHaveValue("iPhone 15 Pro");
  await expect(sheet.getByRole("textbox", { name: "商品描述" })).toHaveValue(
    "Apple 最新旗艦手機，搭載 A17 Pro 晶片",
  );
  await expect(sheet.getByRole("combobox", { name: "分類" })).toContainText("3C電子");
  await expect(sheet.getByRole("spinbutton", { name: "售價" })).toHaveValue("35900");
  await expect(sheet.getByRole("spinbutton", { name: "原價" })).toHaveValue("39900");
  await expect(sheet.getByRole("textbox", { name: "商品圖片網址" })).toHaveValue(
    "https://picsum.photos/seed/iphone15/400/400",
  );
  await expect(sheet.getByRole("spinbutton", { name: "庫存", exact: true })).toHaveValue("15");
  await expect(sheet.getByRole("spinbutton", { name: "低庫存警示值" })).toHaveValue("10");
  await expect(sheet.getByRole("group", { name: "商品狀態" })).toContainText("上架下架");
  await expect(sheet.getByText("商品 ID")).toBeVisible();
  await expect(sheet.getByText("1", { exact: true })).toBeVisible();
  await expect(sheet.getByText("銷量")).toBeVisible();
  await expect(sheet.getByText("230", { exact: true })).toBeVisible();
  await expect(sheet.getByText("建立時間")).toBeVisible();
  await expect(sheet.getByText("更新時間")).toBeVisible();
});

test("saving is non-optimistic, prevents duplicates, refreshes the list, and persists", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");
  await resetProductCatalog(page);

  const table = page.getByRole("table", { name: "商品列表" });
  const iphoneRow = table.getByRole("row", { name: /iPhone 15 Pro/ });
  await expect(iphoneRow).not.toContainText("（已更新）");
  const sheet = await openIphoneEditSheet(page);

  await sheet.getByRole("textbox", { name: "商品名稱" }).fill("iPhone 15 Pro（已更新）");
  await sheet.getByRole("button", { name: "下架" }).click();
  const save = sheet.getByRole("button", { name: "儲存變更" });
  await save.click();

  await expect(page.getByLabel("儲存商品")).toBeVisible();
  await expect(save).toBeDisabled();

  await expect(sheet).toBeHidden();
  await expect(page.getByText("商品已更新")).toBeVisible();
  await expect(table.getByRole("row", { name: /iPhone 15 Pro（已更新）/ })).toContainText("下架");

  await page.reload();
  await expect(
    page.getByRole("table", { name: "商品列表" }).getByRole("row", {
      name: /iPhone 15 Pro（已更新）/,
    }),
  ).toContainText("下架");
});

test("Image URL validation drives a live preview with a fixed fallback", async ({ page }) => {
  await page.route("https://images.test/**", (route) =>
    route.fulfill({
      body: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nGQAAAAASUVORK5CYII=",
        "base64",
      ),
      contentType: "image/png",
      status: 200,
    }),
  );
  await page.goto("/challenges/product-management");

  const sheet = await openIphoneEditSheet(page);
  const imageUrl = sheet.getByRole("textbox", { name: "商品圖片網址" });
  await imageUrl.fill("https://images.test/product.png");

  const preview = sheet.getByRole("img", { name: "商品圖片預覽" });
  await expect(preview).toBeVisible();
  expect(await preview.boundingBox()).toMatchObject({ width: 128, height: 128 });

  await imageUrl.fill("ftp://example.com/product.png");
  await expect(sheet.getByText("請輸入有效的 HTTP 或 HTTPS 圖片網址。")).toBeVisible();
  const fallback = sheet.getByRole("img", { name: "商品圖片預覽無法顯示" });
  await expect(fallback).toBeVisible();
  expect(await fallback.boundingBox()).toMatchObject({ width: 128, height: 128 });
});

test("detail failure keeps the Sheet actionable and retries the latest Product", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");
  await resetProductCatalog(page);

  const iphoneRow = page.getByRole("row", { name: /iPhone 15 Pro/ });
  await expect(iphoneRow).toBeVisible();
  await expect(page.evaluate(async () => (await fetch("/api/products/1")).status)).resolves.toBe(
    200,
  );
  await expect(
    page.evaluate(async () => (await fetch("/api/products/1", { method: "DELETE" })).status),
  ).resolves.toBe(204);
  const sheet = await openIphoneEditSheet(page);

  await expect(sheet.getByText("無法載入商品")).toBeVisible();
  const retry = sheet.getByRole("button", { name: "重試載入" });
  await expect(retry).toBeVisible();

  await expect(
    page.evaluate(
      async () => (await fetch("/api/product-management/reset", { method: "POST" })).status,
    ),
  ).resolves.toBe(204);
  await retry.click();
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).toHaveValue("iPhone 15 Pro");
});

test("save failure preserves entered values and retries without reopening the Sheet", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");
  await resetProductCatalog(page);

  const iphoneRow = page.getByRole("row", { name: /iPhone 15 Pro/ });
  await expect(iphoneRow).toBeVisible();

  const sheet = await openIphoneEditSheet(page);
  const name = sheet.getByRole("textbox", { name: "商品名稱" });
  await name.fill("保留未送出的商品名稱");
  await expect(
    page.evaluate(async () => (await fetch("/api/products/1", { method: "DELETE" })).status),
  ).resolves.toBe(204);
  await sheet.getByRole("button", { name: "儲存變更" }).click();

  await expect(sheet.getByText("無法儲存商品")).toBeVisible();
  await expect(name).toHaveValue("保留未送出的商品名稱");
  const retry = sheet.getByRole("button", { name: "重試儲存" });
  await expect(retry).toBeVisible();

  await expect(
    page.evaluate(
      async () => (await fetch("/api/product-management/reset", { method: "POST" })).status,
    ),
  ).resolves.toBe(204);
  await retry.click();

  await expect(sheet).toBeHidden();
  await expect(page.getByText("商品已更新")).toBeVisible();
  await expect(page.getByRole("row", { name: /保留未送出的商品名稱/ })).toBeVisible();
});

test("dirty changes guard the close button, Escape, and overlay dismissal", async ({ page }) => {
  await page.goto("/challenges/product-management");

  const sheet = await openIphoneEditSheet(page);
  const name = sheet.getByRole("textbox", { name: "商品名稱" });
  const closeSheet = sheet.getByRole("button", { name: "關閉編輯商品" });
  await name.fill("尚未儲存的名稱");

  await closeSheet.click();
  const confirmation = page.getByRole("alertdialog", { name: "捨棄未儲存的變更？" });
  const continueEditing = confirmation.getByRole("button", { name: "繼續編輯" });
  await expect(confirmation).toBeVisible();
  await expect(continueEditing).toBeFocused();
  await continueEditing.click();
  await expect(sheet).toBeVisible();
  await expect(name).toHaveValue("尚未儲存的名稱");
  await expect(closeSheet).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(confirmation).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeHidden();
  await expect(sheet).toBeVisible();
  await expect(closeSheet).toBeFocused();

  await page.locator('[data-slot="sheet-overlay"]').click({
    force: true,
    position: { x: 1, y: 1 },
  });
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole("button", { name: "捨棄變更" }).click();
  await expect(sheet).toBeHidden();
});

test("Sheet switches to fresh Product detail and guards dirty Product changes", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");
  await resetProductCatalog(page);
  await renameProductThroughApi(page, 2, "API 中最新的 AirPods Pro");

  const sheet = await openIphoneEditSheet(page);
  const productSwitcher = sheet.getByRole("combobox", { name: "切換商品" });
  const productName = sheet.getByRole("textbox", { name: "商品名稱" });

  await expect(productName).toHaveValue("iPhone 15 Pro");
  await productSwitcher.click();
  await page.getByRole("option", { name: "AirPods Pro", exact: true }).click();
  await expect(page.getByLabel("載入商品詳情")).toBeVisible();
  await expect(productName).toHaveValue("API 中最新的 AirPods Pro");

  await productName.fill("尚未儲存的 AirPods 名稱");
  await productSwitcher.click();
  await page.getByRole("option", { name: "iPhone 15 Pro", exact: true }).click();

  const confirmation = page.getByRole("alertdialog", { name: "捨棄未儲存的變更？" });
  const continueEditing = confirmation.getByRole("button", { name: "繼續編輯" });
  await expect(confirmation).toBeVisible();
  await expect(continueEditing).toBeFocused();
  await continueEditing.click();
  await expect(productName).toHaveValue("尚未儲存的 AirPods 名稱");
  await expect(productSwitcher).toContainText("AirPods Pro");
  await expect(productSwitcher).toBeFocused();

  await productSwitcher.click();
  await page.getByRole("option", { name: "iPhone 15 Pro", exact: true }).click();
  await expect(confirmation).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeHidden();
  await expect(productName).toHaveValue("尚未儲存的 AirPods 名稱");
  await expect(productSwitcher).toContainText("AirPods Pro");
  await expect(productSwitcher).toBeFocused();

  await productSwitcher.click();
  await page.getByRole("option", { name: "iPhone 15 Pro", exact: true }).click();
  await confirmation.getByRole("button", { name: "捨棄變更" }).click();
  await expect(page.getByLabel("載入商品詳情")).toBeVisible();
  await expect(productName).toHaveValue("iPhone 15 Pro");
});

test("reopening the same Product reads fresh detail instead of reusing the list row", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const sheet = await openIphoneEditSheet(page);
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).toHaveValue("iPhone 15 Pro");
  await sheet.getByRole("button", { name: "關閉編輯商品" }).click();
  await expect(sheet).toBeHidden();

  await renameProductThroughApi(page, 1, "API 中的最新商品名稱");

  await openIphoneEditSheet(page);
  await expect(page.getByLabel("載入商品詳情")).toBeVisible();
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).not.toBeVisible();
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).toHaveValue(
    "API 中的最新商品名稱",
  );
});

test("mobile Edit Sheet remains near-full-width and operable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");

  const sheet = await openIphoneEditSheet(page);
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).toBeVisible();
  const bounds = await sheet.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.width).toBeGreaterThanOrEqual(370);
  expect(bounds!.width).toBeLessThanOrEqual(390);
});
