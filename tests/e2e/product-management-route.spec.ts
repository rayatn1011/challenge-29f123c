import { expect, test } from "@playwright/test";

test("overview project list exposes both responsive pointer and keyboard destinations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page).toHaveTitle("總覽 | Challenge 29f123c");
  await expect(page.getByRole("heading", { level: 1, name: "總覽" })).toHaveCount(1);

  const main = page.getByRole("main");
  const challengeIndex = main.getByRole("navigation", { name: "Challenge 索引" });
  const entries = challengeIndex.getByRole("listitem");
  const productManagement = main.getByRole("link", { name: /商品管理/ });
  const cartDiscount = main.getByRole("link", { name: /購物車折扣/ });

  await expect(entries).toHaveCount(2);
  await expect(productManagement.getByRole("button")).toHaveCount(0);
  await expect(cartDiscount.getByRole("button")).toHaveCount(0);

  const destinations = [
    {
      link: productManagement,
      title: "商品管理",
      summary: "建立可搜尋、篩選、排序與分頁的商品列表，並支援批次操作、編輯與刪除。",
    },
    {
      link: cartDiscount,
      title: "購物車折扣",
      summary: "依滿額與商品分類套用不可疊加的最優惠折扣，計算最終金額並產出折扣明細。",
    },
  ] as const;

  for (const { link, title, summary } of destinations) {
    await expect(link.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await expect(link.getByText(summary, { exact: true })).toBeVisible();
    await expect(link.getByRole("img", { name: `${title}視覺預覽` })).toBeVisible();
  }

  const mobileBoxes = await entries.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().toJSON()),
  );
  expect(mobileBoxes[1]?.y).toBeGreaterThan(mobileBoxes[0]?.y ?? 0);
  expect(mobileBoxes[1]?.x).toBe(mobileBoxes[0]?.x);

  await productManagement.click();
  await expect(page).toHaveURL(/\/challenges\/product-management$/);

  await page.goBack();
  await page.setViewportSize({ width: 1024, height: 768 });

  const productTitleBox = await productManagement
    .getByRole("heading", { level: 2, name: "商品管理" })
    .boundingBox();
  const productSummaryBox = await productManagement
    .getByText(destinations[0].summary, { exact: true })
    .boundingBox();
  const productPreviewBox = await productManagement
    .getByRole("img", { name: "商品管理視覺預覽" })
    .boundingBox();

  expect(productTitleBox).not.toBeNull();
  expect(productSummaryBox).not.toBeNull();
  expect(productPreviewBox).not.toBeNull();
  expect(productSummaryBox?.x ?? 0).toBeGreaterThan(productTitleBox?.x ?? 0);
  expect(productPreviewBox?.x ?? 0).toBeGreaterThan(productSummaryBox?.x ?? 0);

  await cartDiscount.focus();
  await expect(cartDiscount).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
});

test("production preview serves both canonical Challenge routes with one page title", async ({
  page,
}) => {
  const destinations = [
    {
      route: "/challenges/product-management",
      title: "商品管理",
      content: "product-table",
    },
    {
      route: "/challenges/cart-discount",
      title: "購物車折扣",
      content: "scenario-selector",
    },
  ] as const;

  for (const destination of destinations) {
    await page.goto(destination.route);

    await expect(page).toHaveTitle(`${destination.title} | Challenge 29f123c`);
    await expect(page.getByRole("heading", { level: 1, name: destination.title })).toHaveCount(1);
    if (destination.content === "product-table") {
      await expect(page.getByRole("table", { name: "商品列表" })).toBeVisible();
    } else {
      await expect(page.getByRole("group", { name: "計算案例" })).toBeVisible();
    }
    await expect(
      page.getByText(/Product Management Challenge|Cart Discount Challenge/),
    ).toHaveCount(0);
  }
});

test("unknown Challenge slugs and unknown routes show a real not-found state", async ({ page }) => {
  const invalidPaths = [
    "/challenges/product-management/products",
    "/challenges/cart-discount/overview",
    "/challenges/unknown",
    "/challenges/product-management/unknown",
  ];

  for (const path of invalidPaths) {
    await page.goto(path);

    await expect.poll(() => new URL(page.url()).pathname).toBe(path);
    await expect(page).toHaveTitle("找不到頁面 | Challenge 29f123c");
    await expect(page.getByRole("heading", { level: 1, name: "找不到頁面" })).toHaveCount(1);
    await expect(page.getByRole("link", { name: "返回首頁" })).toBeVisible();
  }
});

test("reload and browser history preserve the Challenge represented by the URL", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");
  await page.goto("/challenges/cart-discount");

  await page.reload();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(page.getByRole("heading", { name: "購物車折扣" })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/challenges\/product-management$/);
  await expect(page.getByRole("heading", { name: "商品管理" })).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(page.getByRole("heading", { name: "購物車折扣" })).toBeVisible();
});
