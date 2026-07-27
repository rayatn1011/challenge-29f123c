import { expect, test, type Locator, type Page } from "@playwright/test";

const viewports = [
  { name: "desktop-1280x900", width: 1280, height: 900 },
  { name: "desktop-1440x1200", width: 1440, height: 1200 },
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "mobile-landscape-844x390", width: 844, height: 390 },
] as const;

const minimumProductTableFrameHeight = 362;

interface ProductListLayout {
  paginationTop: number;
  tableHeight: number;
  toolbarTop: number;
}

async function getDocumentTop(page: Page, locator: Locator): Promise<number> {
  const [box, scrollY] = await Promise.all([
    locator.boundingBox(),
    page.evaluate(() => window.scrollY),
  ]);

  expect(box).not.toBeNull();
  return box!.y + scrollY;
}

async function readProductListLayout(page: Page): Promise<ProductListLayout> {
  const tableFrame = page.getByRole("region", { name: "可捲動的商品列表" });
  const toolbar = page.getByRole("toolbar", { name: "商品列表工具列" });
  const pagination = page.getByRole("navigation", { name: "商品列表分頁" });
  const tableBox = await tableFrame.boundingBox();

  expect(tableBox).not.toBeNull();

  return {
    paginationTop: await getDocumentTop(page, pagination),
    tableHeight: tableBox!.height,
    toolbarTop: await getDocumentTop(page, toolbar),
  };
}

function expectStableLayout(actual: ProductListLayout, expected: ProductListLayout) {
  expect(Math.abs(actual.tableHeight - expected.tableHeight)).toBeLessThanOrEqual(1);
  expect(Math.abs(actual.toolbarTop - expected.toolbarTop)).toBeLessThanOrEqual(1);
  expect(Math.abs(actual.paginationTop - expected.paginationTop)).toBeLessThanOrEqual(1);
}

async function expectTransitionSettled(page: Page) {
  await expect(page.getByLabel("更新商品列表")).toBeHidden();
  await expect(page.locator('[data-slot="product-table"]')).toHaveAttribute("aria-busy", "false");
}

async function selectPageSize(page: Page, pageSize: "10" | "20" | "50") {
  await page.getByRole("combobox", { name: "每頁顯示筆數" }).click();
  await page.getByRole("option", { name: pageSize, exact: true }).click();
  await expect
    .poll(() => new URL(page.url()).searchParams.get("pageSize"))
    .toBe(pageSize === "10" ? null : pageSize);
  await expectTransitionSettled(page);
}

for (const viewport of viewports) {
  test(`${viewport.name} keeps Product Table layout stable across list transitions`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/challenges/product-management");
    await expectTransitionSettled(page);

    const table = page.getByRole("table", { name: "商品列表" });
    const tableFrame = page.getByRole("region", { name: "可捲動的商品列表" });
    const scrollViewport = tableFrame.locator('[data-slot="scroll-area-viewport"]');
    const pagination = page.getByRole("navigation", { name: "商品列表分頁" });
    const baseline = await readProductListLayout(page);
    const baselineViewportWidth = await scrollViewport.evaluate((element) => element.clientWidth);

    expect(baseline.tableHeight).toBeGreaterThanOrEqual(minimumProductTableFrameHeight);
    if (viewport.name === "mobile-landscape-844x390") {
      expect(baseline.tableHeight).toBe(minimumProductTableFrameHeight);
    }
    await expect(table.locator("xpath=..")).toHaveCSS("overflow-x", "visible");
    await expect(tableFrame.getByRole("navigation", { name: "商品列表分頁" })).toHaveCount(0);
    await expect(table.getByRole("row").first()).toHaveCSS("height", "40px");
    await expect(table.getByRole("row").nth(1)).toHaveCSS("height", "64px");

    await pagination.getByRole("button", { name: "下一頁" }).click();
    await expect.poll(() => new URL(page.url()).searchParams.get("page")).toBe("2");
    await expectTransitionSettled(page);
    expectStableLayout(await readProductListLayout(page), baseline);

    const search = page.getByRole("searchbox", { name: "搜尋商品名稱" });
    await search.fill("Air");
    await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("Air");
    await expectTransitionSettled(page);
    expectStableLayout(await readProductListLayout(page), baseline);

    await page.getByRole("button", { name: "清除全部條件" }).click();
    await expect.poll(() => new URL(page.url()).search).toBe("");
    await expectTransitionSettled(page);

    await page.getByRole("button", { name: "篩選分類" }).click();
    await page.getByRole("checkbox", { name: "3C電子" }).click();
    await page.getByRole("checkbox", { name: "服飾配件" }).click();
    await expect.poll(() => new URL(page.url()).searchParams.get("categories")).toBe("1,2");
    await expectTransitionSettled(page);
    expectStableLayout(await readProductListLayout(page), baseline);

    await page.getByRole("button", { name: "篩選分類" }).click();
    await page.getByRole("button", { name: "清除全部條件" }).click();
    await expect.poll(() => new URL(page.url()).search).toBe("");
    await expectTransitionSettled(page);

    await table.getByRole("button", { name: "依價格排序，目前未排序" }).click();
    await expect.poll(() => new URL(page.url()).searchParams.get("sort")).toBe("price");
    await expectTransitionSettled(page);
    expectStableLayout(await readProductListLayout(page), baseline);

    await selectPageSize(page, "20");
    expectStableLayout(await readProductListLayout(page), baseline);

    await selectPageSize(page, "50");
    expectStableLayout(await readProductListLayout(page), baseline);
    expect(
      await scrollViewport.evaluate((element) => element.scrollHeight > element.clientHeight),
    ).toBe(true);
    const scrolledViewportWidth = await scrollViewport.evaluate((element) => element.clientWidth);
    expect(scrolledViewportWidth).toBe(baselineViewportWidth);

    await scrollViewport.evaluate((element) => {
      element.scrollTo({ left: element.scrollWidth, top: 160 });
    });
    await expect.poll(() => scrollViewport.evaluate((element) => element.scrollTop)).toBe(160);
    const viewportBox = await scrollViewport.boundingBox();
    const headerBox = await table.getByRole("row").first().boundingBox();
    const verticalScrollbarBox = await tableFrame
      .locator('[data-slot="scroll-area-scrollbar"][data-orientation="vertical"]')
      .boundingBox();
    const visibleRowActionBox = await table
      .getByRole("row")
      .nth(4)
      .getByRole("button", { name: /操作/ })
      .boundingBox();

    expect(viewportBox).not.toBeNull();
    expect(headerBox).not.toBeNull();
    expect(verticalScrollbarBox).not.toBeNull();
    expect(visibleRowActionBox).not.toBeNull();
    expect(Math.abs(headerBox!.y - viewportBox!.y)).toBeLessThanOrEqual(1);
    expect(visibleRowActionBox!.x + visibleRowActionBox!.width).toBeLessThanOrEqual(
      verticalScrollbarBox!.x,
    );

    const horizontalScrollTarget = await scrollViewport.evaluate((element) =>
      Math.min(120, element.scrollWidth - element.clientWidth),
    );
    await scrollViewport.evaluate((element, left) => {
      element.scrollTo({ left, top: 160 });
    }, horizontalScrollTarget);
    await expect.poll(() => scrollViewport.evaluate((element) => element.scrollTop)).toBe(160);

    await selectPageSize(page, "20");
    expect(await scrollViewport.evaluate((element) => element.scrollTop)).toBe(0);
    expect(await scrollViewport.evaluate((element) => element.scrollLeft)).toBe(
      horizontalScrollTarget,
    );
    expectStableLayout(await readProductListLayout(page), baseline);

    await selectPageSize(page, "10");
    expectStableLayout(await readProductListLayout(page), baseline);

    await search.fill("不存在的商品名稱");
    await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("不存在的商品名稱");
    await expectTransitionSettled(page);
    await expect(page.getByText("找不到符合條件的商品")).toBeVisible();
    await expect(pagination).toContainText("0 筆結果");
    for (const button of await pagination.getByRole("button").all()) {
      await expect(button).toBeDisabled();
    }
    expectStableLayout(await readProductListLayout(page), baseline);
  });
}
