import { expect, test } from "@playwright/test";

import { getPreviewOrigin, previewScenarios } from "./preview-scenarios";
import { updateProductThroughApi } from "./product-api-helpers";

test("default Product query renders the assigned catalog in one semantic Table", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const table = page.getByRole("table", { name: "商品列表" });
  const headers = table.getByRole("columnheader");

  await expect(table).toBeVisible();
  await expect(headers).toHaveText([
    "選取",
    "商品",
    "分類",
    "價格",
    "庫存",
    "銷量",
    "商品狀態",
    "操作",
  ]);

  const rows = table.getByRole("row");
  await expect(rows).toHaveCount(11);

  const iphone = table.getByRole("row", { name: /iPhone 15 Pro/ });
  await expect(iphone.getByRole("img", { name: "iPhone 15 Pro" })).toBeVisible();
  await expect(iphone).toContainText("3C電子");
  await expect(iphone).toContainText("NT$35,900");
  await expect(iphone).toContainText("NT$39,900");
  await expect(iphone).toContainText("15");
  await expect(iphone).toContainText("庫存充足");
  await expect(iphone).toContainText("230");
  await expect(iphone).toContainText("上架");
  await iphone.getByRole("button", { name: "iPhone 15 Pro 操作" }).click();
  await expect(page.getByRole("menuitem")).toHaveText(["編輯", "刪除"]);

  const outOfStock = table.getByRole("row", { name: /Nike Air Max 270/ });
  await expect(outOfStock).toContainText("缺貨");
  await expect(outOfStock).toContainText("下架");
});

test("Product list exposes the confirmed toolbar and pagination structure", async ({ page }) => {
  await page.goto("/challenges/product-management");

  const toolbar = page.getByRole("toolbar", { name: "商品列表工具列" });
  await expect(toolbar.getByRole("searchbox", { name: "搜尋商品名稱" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "篩選分類" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "篩選庫存狀態" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "設定價格範圍" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "清除全部條件" })).toBeVisible();

  const pagination = page.getByRole("navigation", { name: "商品列表分頁" });
  await expect(pagination.getByText("第 1 頁，共 3 頁")).toBeVisible();
  await expect(pagination.getByRole("combobox", { name: "每頁顯示筆數" })).toContainText("10");
  await expect(pagination.getByRole("button", { name: "第一頁" })).toBeVisible();
  await expect(pagination.getByRole("button", { name: "上一頁" })).toBeVisible();
  const nextPage = pagination.getByRole("button", { name: "下一頁" });
  await expect(nextPage).toBeVisible();
  await expect(pagination.getByRole("button", { name: "最後一頁" })).toBeVisible();

  await nextPage.hover();
  await expect(page.getByText("下一頁", { exact: true })).toBeVisible();
});

test("mobile keeps the semantic Table with a visible horizontal-scroll affordance", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");
  await expect(page.getByRole("table", { name: "商品列表" })).toBeVisible();
  await expect(
    updateProductThroughApi(page, 1, {
      primaryImageUrl: `${getPreviewOrigin(previewScenarios.explicitMock)}/__e2e__/missing-image`,
    }),
  ).resolves.toBe(200);
  await page.reload();

  await expect(page.getByText("可左右滑動查看完整商品欄位")).toBeVisible();
  await expect(page.getByRole("table", { name: "商品列表" })).toHaveCount(1);

  const tableContainer = page.locator('[data-slot="table-container"]');
  const canScrollHorizontally = await tableContainer.evaluate(
    (element) => element.scrollWidth > element.clientWidth,
  );
  expect(canScrollHorizontally).toBe(true);

  const fallback = page.getByRole("img", { name: "iPhone 15 Pro" });
  await expect(fallback).toBeVisible();
  expect(await fallback.evaluate((element) => element.tagName)).toBe("SPAN");
  expect(await fallback.boundingBox()).toMatchObject({ width: 40, height: 40 });
});
