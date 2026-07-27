import { expect, test } from "@playwright/test";

import { getPreviewOrigin, previewScenarios } from "./preview-scenarios";

const recoveredProduct = {
  id: 1,
  name: "已恢復的商品",
  description: "Retry 成功後顯示的商品。",
  price: 100,
  category: { id: 1, name: "3C電子" },
  images: ["https://example.com/product.png"],
  stock: 1,
  lowStockThreshold: 0,
  sales: 1,
  status: "active",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

interface LayoutBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

function expectStableBox(actual: LayoutBox, expected: LayoutBox) {
  expect(Math.abs(actual.x - expected.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(actual.y - expected.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(actual.width - expected.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(actual.height - expected.height)).toBeLessThanOrEqual(1);
}

const initialProductLoadingViewports = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 390, height: 844 },
] as const;

for (const viewport of initialProductLoadingViewports) {
  test(`initial Product load renders a complete Skeleton without shifting the ${viewport.name} list`, async ({
    page,
  }) => {
    let releaseProducts!: () => void;
    const productsCanLoad = new Promise<void>((resolve) => {
      releaseProducts = resolve;
    });

    await page.route("**/api/categories", (route) => route.fulfill({ json: [] }));
    await page.route("**/api/products?**", async (route) => {
      await productsCanLoad;
      await route.fulfill({
        json: {
          items: [
            {
              ...recoveredProduct,
              category: {
                ...recoveredProduct.category,
                name: "超長分類名稱用來驗證實際資料不會撐開固定欄寬",
              },
            },
          ],
          total: 1,
          page: 1,
          pageSize: 10,
          totalPages: 1,
        },
      });
    });

    await page.setViewportSize(viewport);
    await page.goto(`${getPreviewOrigin(previewScenarios.remote)}/challenges/product-management`);

    const table = page.getByRole("table", { name: "商品列表" });
    const tableFrame = page.getByRole("region", { name: "可捲動的商品列表" });
    const loadingToolbar = page.locator('[data-slot="product-list-toolbar"]');
    const loadingPagination = page.locator('[data-slot="product-list-pagination"]');
    const scrollHint = page.locator('[data-slot="product-list-scroll-hint"]');
    await expect(table).toBeVisible();
    await expect(loadingToolbar.locator('[data-slot="skeleton"]')).toHaveCount(5);
    await expect(loadingPagination.locator('[data-slot="skeleton"]')).toHaveCount(6);
    await expect(table.getByRole("columnheader")).toHaveCount(8);
    await expect(table.getByRole("row", { name: "載入商品" })).toHaveCount(10);
    await expect(table.locator('[data-slot="skeleton"]')).toHaveCount(80);
    const scrollHintBox = await scrollHint.boundingBox();
    expect(scrollHintBox).not.toBeNull();
    if (viewport.name === "mobile") {
      expect(scrollHintBox!.width).toBeGreaterThan(1);
      expect(scrollHintBox!.height).toBeGreaterThan(1);
    } else {
      expect(scrollHintBox!.width).toBeLessThanOrEqual(1);
      expect(scrollHintBox!.height).toBeLessThanOrEqual(1);
    }

    const loadingToolbarBox = await loadingToolbar.boundingBox();
    const loadingTableBox = await tableFrame.boundingBox();
    const loadingPaginationBox = await loadingPagination.boundingBox();
    const loadingHeaderWidths = await table
      .getByRole("columnheader")
      .evaluateAll((headers) => headers.map((header) => header.getBoundingClientRect().width));

    releaseProducts();
    await expect(table.getByRole("row", { name: /已恢復的商品/ })).toBeVisible();

    const readyRegions = {
      toolbar: await page.getByRole("toolbar", { name: "商品列表工具列" }).boundingBox(),
      table: await tableFrame.boundingBox(),
      pagination: await page.getByRole("navigation", { name: "商品列表分頁" }).boundingBox(),
    };
    expect(Object.values(readyRegions).every((box) => box !== null)).toBe(true);
    expect(loadingToolbarBox).not.toBeNull();
    expect(loadingTableBox).not.toBeNull();
    expect(loadingPaginationBox).not.toBeNull();

    expectStableBox(readyRegions.toolbar!, loadingToolbarBox!);
    expectStableBox(readyRegions.table!, loadingTableBox!);
    expectStableBox(readyRegions.pagination!, loadingPaginationBox!);

    const readyHeaderWidths = await table
      .getByRole("columnheader")
      .evaluateAll((headers) => headers.map((header) => header.getBoundingClientRect().width));
    expect(readyHeaderWidths).toHaveLength(loadingHeaderWidths.length);
    readyHeaderWidths.forEach((width, index) => {
      expect(Math.abs(width - loadingHeaderWidths[index]!)).toBeLessThanOrEqual(1);
    });
  });
}

test("Product API failure renders an Alert and Retry restores the list", async ({ page }) => {
  let shouldFail = true;

  await page.route("**/api/categories", (route) =>
    route.fulfill({ json: [recoveredProduct.category] }),
  );
  await page.route("**/api/products?**", (route) => {
    if (shouldFail) {
      return route.fulfill({
        status: 500,
        json: {
          error: {
            code: "internal_error",
            message: "Unexpected persistence failure.",
          },
        },
      });
    }

    return route.fulfill({
      json: {
        items: [recoveredProduct],
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      },
    });
  });

  await page.goto(`${getPreviewOrigin(previewScenarios.remote)}/challenges/product-management`);

  const alert = page.getByRole("alert");
  await expect(alert).toContainText("無法載入商品列表");
  await expect(page.getByRole("table", { name: "商品列表" })).toHaveCount(0);

  shouldFail = false;
  await alert.getByRole("button", { name: "重試載入商品列表" }).click();

  await expect(alert).toHaveCount(0);
  await expect(
    page.getByRole("table", { name: "商品列表" }).getByRole("row", {
      name: /已恢復的商品/,
    }),
  ).toBeVisible();
});

test("Category API failure renders the same retryable list Alert", async ({ page }) => {
  let shouldFail = true;

  await page.route("**/api/products?**", (route) =>
    route.fulfill({
      json: {
        items: [recoveredProduct],
        total: 1,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      },
    }),
  );
  await page.route("**/api/categories", (route) => {
    if (shouldFail) {
      return route.fulfill({
        status: 500,
        json: {
          error: {
            code: "internal_error",
            message: "Unexpected persistence failure.",
          },
        },
      });
    }

    return route.fulfill({ json: [recoveredProduct.category] });
  });

  await page.goto(`${getPreviewOrigin(previewScenarios.remote)}/challenges/product-management`);

  const alert = page.getByRole("alert");
  await expect(alert).toContainText("無法載入商品列表");

  shouldFail = false;
  await alert.getByRole("button", { name: "重試載入商品列表" }).click();

  await expect(alert).toHaveCount(0);
  await page.getByRole("button", { name: "篩選分類" }).click();
  await expect(page.getByRole("checkbox", { name: "3C電子" })).toBeVisible();
});

test("a Product query with no matches offers to clear all conditions", async ({ page }) => {
  await page.goto("/challenges/product-management?q=沒有這個商品");

  const empty = page.locator('[data-slot="empty"]');
  await expect(empty).toContainText("找不到符合條件的商品");
  await expect(empty).toContainText("請調整搜尋或篩選條件");

  await empty.getByRole("button", { name: "清除全部條件" }).click();

  await expect.poll(() => new URL(page.url()).search).toBe("");
  await expect(page.getByRole("table", { name: "商品列表" }).getByRole("row")).toHaveCount(11);
});

test("a persisted empty catalog has distinct copy and no create action", async ({ page }) => {
  await page.goto("/challenges/product-management");
  await expect(page.getByRole("table", { name: "商品列表" }).getByRole("row")).toHaveCount(11);

  await expect(
    page.evaluate(async () => {
      const response = await fetch("/api/products/batch-delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productIds: Array.from({ length: 30 }, (_, index) => index + 1),
        }),
      });
      return response.status;
    }),
  ).resolves.toBe(204);
  await page.reload();

  const empty = page.locator('[data-slot="empty"]');
  await expect(empty).toContainText("目前沒有商品");
  await expect(empty).toContainText("商品目錄目前是空的");
  await expect(empty).not.toContainText("找不到符合條件的商品");
  await expect(empty.getByRole("button")).toHaveCount(0);
});

test("the Product list adapts its toolbar, Table, and pagination across viewports", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");

  const toolbar = page.getByRole("toolbar", { name: "商品列表工具列" });
  await expect(toolbar).toHaveCSS("flex-direction", "column");
  const toolbarBox = await toolbar.boundingBox();
  const searchBox = await toolbar.locator('[data-slot="input-group"]').boundingBox();
  expect(toolbarBox).not.toBeNull();
  expect(searchBox).not.toBeNull();
  expect(searchBox!.width).toBeGreaterThanOrEqual(toolbarBox!.width - 2);
  await expect(toolbar.locator('[data-slot="product-list-filters"]')).toHaveCSS(
    "flex-wrap",
    "wrap",
  );

  const tableContainer = page.locator('[data-slot="table-container"]');
  expect(
    await tableContainer.evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(true);

  const pagination = page.getByRole("navigation", { name: "商品列表分頁" });
  await expect(pagination.getByRole("button", { name: "第一頁" })).toBeHidden();
  await expect(pagination.getByRole("button", { name: "上一頁" })).toBeVisible();
  await expect(pagination.getByRole("button", { name: "下一頁" })).toBeVisible();
  await expect(pagination.getByRole("button", { name: "最後一頁" })).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(toolbar).toHaveCSS("flex-direction", "row");
  await expect(pagination.getByRole("button", { name: "第一頁" })).toBeVisible();
  await expect(pagination.getByRole("button", { name: "最後一頁" })).toBeVisible();
});

test("mobile Edit Sheet and bottom selection toolbar remain operable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");

  const table = page.getByRole("table", { name: "商品列表" });
  await table.getByRole("checkbox", { name: "選取 iPhone 15 Pro" }).click();

  const selectionToolbar = page.getByRole("toolbar", { name: "已選商品操作" });
  await expect(selectionToolbar).toBeInViewport();
  const toolbarBox = await selectionToolbar.boundingBox();
  expect(toolbarBox).not.toBeNull();
  expect(toolbarBox!.x).toBeGreaterThanOrEqual(15);
  expect(toolbarBox!.x + toolbarBox!.width).toBeLessThanOrEqual(375);
  expect(toolbarBox!.y + toolbarBox!.height).toBeLessThanOrEqual(828);
  for (const button of await selectionToolbar.getByRole("button").all()) {
    await expect(button).toBeInViewport();
  }
  await selectionToolbar.getByRole("button", { name: "清除選取" }).click();

  const productActions = table.getByRole("button", { name: "iPhone 15 Pro 操作" });
  await productActions.click();
  await page.getByRole("menuitem", { name: "編輯" }).click();

  const sheet = page.getByRole("dialog", { name: "編輯商品" });
  await expect(sheet.getByRole("textbox", { name: "商品名稱" })).toBeVisible();
  const sheetBox = await sheet.boundingBox();
  expect(sheetBox).not.toBeNull();
  expect(sheetBox!.width).toBeGreaterThanOrEqual(370);
  expect(sheetBox!.width).toBeLessThanOrEqual(390);

  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(productActions).toBeFocused();
});

test("icon-only Product controls expose names, Tooltips, and keyboard Escape behavior", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const productActions = page.getByRole("button", { name: "iPhone 15 Pro 操作" });
  await expect(productActions).toHaveAccessibleName("iPhone 15 Pro 操作");
  await productActions.hover();
  await expect(page.getByText("iPhone 15 Pro 操作", { exact: true })).toBeVisible();

  await productActions.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "編輯" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "編輯" })).toBeHidden();
  await expect(productActions).toBeFocused();

  const nextPage = page.getByRole("button", { name: "下一頁" });
  await nextPage.hover();
  await expect(page.getByText("下一頁", { exact: true })).toBeVisible();

  await productActions.click();
  await page.getByRole("menuitem", { name: "編輯" }).click();
  const sheet = page.getByRole("dialog", { name: "編輯商品" });
  const closeSheet = sheet.getByRole("button", { name: "關閉編輯商品" });
  await expect(closeSheet).toHaveAccessibleName("關閉編輯商品");
  await closeSheet.hover();
  await expect(page.getByText("關閉編輯商品", { exact: true })).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(page.getByText("關閉編輯商品", { exact: true })).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});
