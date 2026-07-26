import { expect, test } from "@playwright/test";

test("row and header checkboxes select only the loaded page and Escape clears selection", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const table = page.getByRole("table", { name: "商品列表" });
  const iphoneSelection = table.getByRole("checkbox", { name: "選取 iPhone 15 Pro" });
  const pageSelection = table.getByRole("checkbox", { name: "選取本頁全部商品" });

  await iphoneSelection.click();
  await expect(iphoneSelection).toBeChecked();

  const selectedToolbar = page.getByRole("toolbar", { name: "已選商品操作" });
  await expect(selectedToolbar).toContainText("已選 1 件商品");
  await expect(pageSelection).toHaveAttribute("data-indeterminate");

  await pageSelection.click();
  await expect(selectedToolbar).toContainText("已選 10 件商品");
  const rowSelections = table.getByRole("checkbox", { name: /^選取 / });
  await expect(rowSelections).toHaveCount(10);
  await expect
    .poll(() =>
      rowSelections.evaluateAll((checkboxes) =>
        checkboxes.every((checkbox) => checkbox.getAttribute("aria-checked") === "true"),
      ),
    )
    .toBe(true);

  await page.getByRole("button", { name: "下一頁" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");
  await expect(selectedToolbar).toBeHidden();

  const ipadSelection = table.getByRole("checkbox", { name: "選取 iPad Air" });
  await ipadSelection.click();
  await selectedToolbar.getByRole("button", { name: "清除選取" }).click();
  await expect(selectedToolbar).toBeHidden();

  await ipadSelection.click();
  await page.keyboard.press("Escape");
  await expect(selectedToolbar).toBeHidden();
  await expect(pageSelection).not.toBeChecked();
});

test("browser history query changes cannot restore a stale page selection", async ({ page }) => {
  await page.goto("/challenges/product-management");

  await page.getByRole("button", { name: "下一頁" }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");

  const table = page.getByRole("table", { name: "商品列表" });
  await table.getByRole("checkbox", { name: "選取 iPad Air" }).click();
  const selectedToolbar = page.getByRole("toolbar", { name: "已選商品操作" });
  await expect(selectedToolbar).toContainText("已選 1 件商品");

  await page.goBack();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBeNull();
  await expect(selectedToolbar).toBeHidden();

  await page.goForward();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");
  await expect(table.getByRole("row", { name: /iPad Air/ })).toBeVisible();
  await expect(selectedToolbar).toBeHidden();
});

test("batch status updates selected Products and treats matching status as success", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const table = page.getByRole("table", { name: "商品列表" });
  await table.getByRole("checkbox", { name: "選取 iPhone 15 Pro" }).click();
  await table.getByRole("checkbox", { name: "選取 Nike Air Max 270" }).click();

  const selectedToolbar = page.getByRole("toolbar", { name: "已選商品操作" });
  await expect(selectedToolbar).toContainText("已選 2 件商品");
  await selectedToolbar.getByRole("button", { name: "上架" }).click();

  await expect(page.getByText("商品狀態已更新")).toBeVisible();
  await expect(selectedToolbar).toBeHidden();
  await expect(table.getByRole("row", { name: /iPhone 15 Pro/ })).toContainText("上架");
  await expect(table.getByRole("row", { name: /Nike Air Max 270/ })).toContainText("上架");

  await table.getByRole("checkbox", { name: "選取 iPhone 15 Pro" }).click();
  await table.getByRole("checkbox", { name: "選取 Nike Air Max 270" }).click();
  await selectedToolbar.getByRole("button", { name: "下架" }).click();

  await expect(selectedToolbar).toBeHidden();
  await expect(table.getByRole("row", { name: /iPhone 15 Pro/ })).toContainText("下架");
  await expect(table.getByRole("row", { name: /Nike Air Max 270/ })).toContainText("下架");
});

test("single delete names the Product, requires confirmation, and persists permanently", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const table = page.getByRole("table", { name: "商品列表" });
  const iphoneRow = table.getByRole("row", { name: /iPhone 15 Pro/ });
  await iphoneRow.getByRole("button", { name: "iPhone 15 Pro 操作" }).click();
  await page.getByRole("menuitem", { name: "刪除" }).click();

  const confirmation = page.getByRole("alertdialog", { name: "永久刪除商品？" });
  await expect(confirmation).toContainText("iPhone 15 Pro");
  await expect(confirmation).toContainText("刪除後無法復原");
  await confirmation.getByRole("button", { name: "永久刪除" }).click();

  await expect(page.getByText("商品已刪除")).toBeVisible();
  await expect(iphoneRow).toHaveCount(0);

  await page.reload();
  await expect(table.getByRole("row", { name: /iPhone 15 Pro/ })).toHaveCount(0);
});

test("batch delete shows the selected count and corrects a page beyond the new last page", async ({
  page,
}) => {
  await page.goto("/challenges/product-management?page=3");

  const table = page.getByRole("table", { name: "商品列表" });
  await table.getByRole("checkbox", { name: "選取本頁全部商品" }).click();

  const selectedToolbar = page.getByRole("toolbar", { name: "已選商品操作" });
  await expect(selectedToolbar).toContainText("已選 10 件商品");
  await selectedToolbar.getByRole("button", { name: "刪除" }).click();

  const confirmation = page.getByRole("alertdialog", { name: "永久刪除 10 件商品？" });
  await expect(confirmation).toContainText("已選取的 10 件商品");
  await confirmation.getByRole("button", { name: "永久刪除" }).click();

  await expect(page.getByText("商品已刪除")).toBeVisible();
  await expect(selectedToolbar).toBeHidden();
  await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");
  await expect(page.getByRole("navigation", { name: "商品列表分頁" })).toContainText(
    "第 2 頁，共 2 頁",
  );

  await page.reload();
  await expect(table.getByRole("row")).toHaveCount(11);
});

test("failed batch mutation preserves data and selection, reports an error, and can retry", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const table = page.getByRole("table", { name: "商品列表" });
  await table.getByRole("checkbox", { name: "選取 iPhone 15 Pro" }).click();
  await table.getByRole("checkbox", { name: "選取 AirPods Pro" }).click();
  const selectedToolbar = page.getByRole("toolbar", { name: "已選商品操作" });

  await expect(
    page.evaluate(async () => (await fetch("/api/products/1", { method: "DELETE" })).status),
  ).resolves.toBe(204);
  await selectedToolbar.getByRole("button", { name: "下架" }).click();

  await expect(page.getByText("操作失敗")).toBeVisible();
  await expect(selectedToolbar).toContainText("已選 2 件商品");
  await expect(table.getByRole("row", { name: /iPhone 15 Pro/ })).toContainText("上架");
  await expect(table.getByRole("row", { name: /AirPods Pro/ })).toContainText("上架");
  await expect(
    page.evaluate(async () => {
      const product = (await (await fetch("/api/products/2")).json()) as {
        status: string;
      };
      return product.status;
    }),
  ).resolves.toBe("active");

  await expect(
    page.evaluate(
      async () => (await fetch("/api/product-management/reset", { method: "POST" })).status,
    ),
  ).resolves.toBe(204);
  await selectedToolbar.getByRole("button", { name: "下架" }).click();

  await expect(selectedToolbar).toBeHidden();
  await expect(table.getByRole("row", { name: /iPhone 15 Pro/ })).toContainText("下架");
  await expect(table.getByRole("row", { name: /AirPods Pro/ })).toContainText("下架");
});
