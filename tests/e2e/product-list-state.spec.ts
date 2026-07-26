import { expect, test } from "@playwright/test";

test("a bookmarked composite query drives the Product API and repairs an out-of-range page", async ({
  page,
}) => {
  await page.goto(
    "/challenges/product-management?categories=1&stockStatuses=in-stock&minPrice=10000&maxPrice=40000&sort=sales&direction=desc&pageSize=20&page=99",
  );

  const rows = page.getByRole("table", { name: "商品列表" }).getByRole("row");
  await expect(rows).toHaveCount(7);
  await expect(rows.nth(1)).toContainText("iPhone 15 Pro");
  await expect(rows.nth(2)).toContainText("Switch OLED");
  await expect(rows.nth(6)).toContainText("Wacom 繪圖板");

  await expect(page.getByRole("navigation", { name: "商品列表分頁" })).toContainText(
    "第 1 頁，共 1 頁",
  );
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBeNull();
});

test("Product name search debounces, trims, replaces history, and returns to page 1", async ({
  page,
}) => {
  await page.goto("/challenges/product-management?page=2");
  const initialHistoryLength = await page.evaluate(() => window.history.length);
  const search = page.getByRole("searchbox", { name: "搜尋商品名稱" });

  await search.fill("  AIR  ");
  await page.waitForTimeout(250);
  expect(new URL(page.url()).searchParams.get("q")).toBeNull();

  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("AIR");
  expect(new URL(page.url()).searchParams.get("page")).toBeNull();
  expect(await page.evaluate(() => window.history.length)).toBe(initialHistoryLength);

  const rows = page.getByRole("table", { name: "商品列表" }).getByRole("row");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toContainText("AirPods Pro");
  await expect(rows.nth(2)).toContainText("Nike Air Max 270");
  await expect(rows.nth(3)).toContainText("iPad Air");
});

test("Category and Stock Status facets use OR within a facet and AND across facets", async ({
  page,
}) => {
  await page.goto("/challenges/product-management?page=2&pageSize=20");

  await page.getByRole("button", { name: "篩選分類" }).click();
  await page.getByRole("checkbox", { name: "3C電子" }).click();
  await page.getByRole("checkbox", { name: "運動戶外" }).click();

  await page.getByRole("button", { name: "篩選庫存狀態" }).click();
  await page.getByRole("checkbox", { name: "庫存充足" }).click();

  await expect.poll(() => new URL(page.url()).searchParams.get("categories")).toBe("1,5");
  expect(new URL(page.url()).searchParams.get("stockStatuses")).toBe("in-stock");
  expect(new URL(page.url()).searchParams.get("page")).toBeNull();

  const table = page.getByRole("table", { name: "商品列表" });
  await expect(table.getByRole("row", { name: /iPhone 15 Pro/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /瑜珈墊/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /Nike Air Max 270/ })).toHaveCount(0);
});

test("price range changes the URL only on Apply and Clear removes both inclusive bounds", async ({
  page,
}) => {
  await page.goto("/challenges/product-management?page=2");
  await page.getByRole("button", { name: "設定價格範圍" }).click();

  await page.getByRole("spinbutton", { name: "最低價格" }).fill("4200");
  await page.getByRole("spinbutton", { name: "最高價格" }).fill("4290");
  expect(new URL(page.url()).searchParams.get("minPrice")).toBeNull();
  expect(new URL(page.url()).searchParams.get("maxPrice")).toBeNull();

  await page.getByRole("button", { name: "套用價格範圍" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("minPrice")).toBe("4200");
  expect(new URL(page.url()).searchParams.get("maxPrice")).toBe("4290");
  expect(new URL(page.url()).searchParams.get("page")).toBeNull();

  const table = page.getByRole("table", { name: "商品列表" });
  await expect(table.getByRole("row", { name: /Nike Air Max 270/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /Kindle Paperwhite/ })).toBeVisible();
  await expect(table.getByRole("row")).toHaveCount(3);

  await page.getByRole("button", { name: "設定價格範圍" }).click();
  await page.getByRole("button", { name: "清除價格範圍" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("minPrice")).toBeNull();
  expect(new URL(page.url()).searchParams.get("maxPrice")).toBeNull();
});

test("sortable headers cycle ascending, descending, and unset", async ({ page }) => {
  await page.goto("/challenges/product-management?page=2&pageSize=50");
  const table = page.getByRole("table", { name: "商品列表" });
  const priceSort = table.getByRole("button", { name: "依價格排序，目前未排序" });

  await priceSort.click();
  await expect.poll(() => new URL(page.url()).searchParams.get("direction")).toBe("asc");
  expect(new URL(page.url()).searchParams.get("sort")).toBe("price");
  expect(new URL(page.url()).searchParams.get("page")).toBeNull();
  await expect(table.getByRole("row").nth(1)).toContainText("Moleskine 筆記本");

  await table.getByRole("button", { name: "依價格排序，目前升冪" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("direction")).toBe("desc");
  await expect(table.getByRole("row").nth(1)).toContainText('MacBook Pro 14"');

  await table.getByRole("button", { name: "依價格排序，目前降冪" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("sort")).toBeNull();
  expect(new URL(page.url()).searchParams.get("direction")).toBeNull();
  await expect(table.getByRole("row").nth(1)).toContainText("iPhone 15 Pro");
});

test("pagination and page size are URL-driven and return to legal pages", async ({ page }) => {
  await page.goto("/challenges/product-management");
  const table = page.getByRole("table", { name: "商品列表" });
  const pagination = page.getByRole("navigation", { name: "商品列表分頁" });

  await pagination.getByRole("button", { name: "下一頁" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");
  await expect(table.getByRole("row").nth(1)).toContainText("iPad Air");

  await page.goBack();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBeNull();
  await expect(table.getByRole("row").nth(1)).toContainText("iPhone 15 Pro");
  await page.goForward();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");

  await pagination.getByRole("button", { name: "最後一頁" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("3");
  await expect(table.getByRole("row").nth(1)).toContainText("GoPro Hero 12");

  await pagination.getByRole("button", { name: "第一頁" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBeNull();

  await pagination.getByRole("combobox", { name: "每頁顯示筆數" }).click();
  await page.getByRole("option", { name: "20" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("pageSize")).toBe("20");
  expect(new URL(page.url()).searchParams.get("page")).toBeNull();
  await expect(table.getByRole("row")).toHaveCount(21);
});

test("query transitions keep previous rows, lower interaction, and show feedback", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");
  const table = page.getByRole("table", { name: "商品列表" });

  await table.getByRole("button", { name: "依價格排序，目前未排序" }).click();

  await expect(page.getByLabel("更新商品列表")).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "搜尋商品名稱" })).toBeDisabled();
  await expect(table.getByRole("row").nth(1)).toContainText("iPhone 15 Pro");

  await expect(page.getByLabel("更新商品列表")).toBeHidden();
  await expect(table.getByRole("row").nth(1)).toContainText("Moleskine 筆記本");

  await page.getByRole("button", { name: "篩選庫存狀態" }).click();
  await page.getByRole("checkbox", { name: "庫存充足" }).click();
  await page.getByRole("button", { name: "清除全部條件" }).click();
  await expect.poll(() => new URL(page.url()).search).toBe("");
});
