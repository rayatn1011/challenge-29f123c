import { expect, test, type Page } from "@playwright/test";

const goldenScenarios = [
  {
    id: "1",
    itemCount: 4,
    originalTotal: "NT$42,200",
    appliedDiscount: "混合折扣",
    totalSaved: "NT$6,370",
    finalTotal: "NT$35,830",
  },
  {
    id: "2",
    itemCount: 3,
    originalTotal: "NT$36,500",
    appliedDiscount: "分類折扣",
    totalSaved: "NT$5,550",
    finalTotal: "NT$30,950",
  },
  {
    id: "3",
    itemCount: 1,
    originalTotal: "NT$30,000",
    appliedDiscount: "滿額折扣",
    totalSaved: "NT$3,000",
    finalTotal: "NT$27,000",
  },
  {
    id: "4",
    itemCount: 2,
    originalTotal: "NT$10,700",
    appliedDiscount: "混合折扣",
    totalSaved: "NT$1,570",
    finalTotal: "NT$9,130",
  },
  {
    id: "5",
    itemCount: 3,
    originalTotal: "NT$18,750",
    appliedDiscount: "分類折扣",
    totalSaved: "NT$3,175",
    finalTotal: "NT$15,575",
  },
] as const;

async function expectScenarioSummary(page: Page, scenario: (typeof goldenScenarios)[number]) {
  const discountDetails = page.getByRole("list", { name: "折扣明細" }).getByRole("listitem");
  const calculationSummary = page.getByRole("region", { name: "計算摘要" });

  await expect(discountDetails).toHaveCount(scenario.itemCount);
  await expect(calculationSummary.getByText(scenario.originalTotal, { exact: true })).toBeVisible();
  await expect(
    calculationSummary.getByText(scenario.appliedDiscount, { exact: true }),
  ).toBeVisible();
  await expect(calculationSummary.getByText(scenario.totalSaved, { exact: true })).toBeVisible();
  await expect(calculationSummary.getByText(scenario.finalTotal, { exact: true })).toBeVisible();
}

async function expectSingleColumnComposition(page: Page) {
  const discountDetailsBox = await page.getByRole("list", { name: "折扣明細" }).boundingBox();
  const calculationSummaryBox = await page.getByRole("region", { name: "計算摘要" }).boundingBox();

  expect(discountDetailsBox).not.toBeNull();
  expect(calculationSummaryBox).not.toBeNull();

  if (discountDetailsBox === null || calculationSummaryBox === null) {
    return;
  }

  expect(calculationSummaryBox.y).toBeGreaterThanOrEqual(
    discountDetailsBox.y + discountDetailsBox.height,
  );
  expect(calculationSummaryBox.x).toBeCloseTo(discountDetailsBox.x, 0);
  expect(calculationSummaryBox.width).toBeCloseTo(discountDetailsBox.width, 0);
}

test("Cart Discount defaults to Scenario 1 with localized Discount Details", async ({ page }) => {
  await page.goto("/challenges/cart-discount");

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(page.getByRole("heading", { level: 1, name: "購物車折扣" })).toHaveCount(1);

  const scenarioSelector = page.getByRole("group", { name: "計算案例" });
  await expect(
    scenarioSelector.getByRole("button", { name: "案例 1", pressed: true }),
  ).toBeVisible();

  const productNames = ["iPhone", "AirPods", "T-shirt", "Book"] as const;
  const discountItems = page.getByRole("list", { name: "折扣明細" }).getByRole("listitem");
  await expect(discountItems).toHaveCount(productNames.length);

  for (const [index, productName] of productNames.entries()) {
    const discountDetail = discountItems.nth(index).getByRole("article", {
      name: `${productName} 折扣明細`,
    });

    await expect(discountDetail).toBeVisible();
    await expect(discountDetail.getByRole("heading", { name: productName })).toBeVisible();
    await expect(
      discountDetail.getByRole("img", { name: `${productName} 圖片預留位置` }),
    ).toBeVisible();
  }

  await expect(page.getByText("電子產品", { exact: true })).toHaveCount(2);
  await expect(page.getByText("服飾", { exact: true })).toBeVisible();
  await expect(page.getByText("書籍", { exact: true })).toBeVisible();
  await expect(page.getByText("分類折扣 · 85%", { exact: true })).toHaveCount(2);
  await expect(page.getByText("分類折扣 · 80%", { exact: true })).toBeVisible();
  await expect(page.getByText("滿額折扣 · 90%", { exact: true })).toBeVisible();

  const calculationSummary = page.getByRole("region", { name: "計算摘要" });
  await expect(calculationSummary.getByText("原始總額", { exact: true })).toBeVisible();
  await expect(calculationSummary.getByText("套用折扣", { exact: true })).toBeVisible();
  await expect(calculationSummary.getByText("總共省下", { exact: true })).toBeVisible();
  await expect(calculationSummary.getByText("最終總額", { exact: true })).toBeVisible();
  await expectScenarioSummary(page, goldenScenarios[0]);

  for (const forbiddenCopy of [
    "優惠碼",
    "運費",
    "稅金",
    "數量增加",
    "數量減少",
    "移除",
    "結帳",
    "Checkout",
  ]) {
    await expect(page.getByText(forbiddenCopy, { exact: true })).toHaveCount(0);
  }
});

test("Cart Discount switches all five scenarios and renders their golden summaries", async ({
  page,
}) => {
  await page.goto("/challenges/cart-discount");

  const scenarioSelector = page.getByRole("group", { name: "計算案例" });
  const switchOrder = [...goldenScenarios.slice(1), goldenScenarios[0]];

  for (const scenario of switchOrder) {
    await scenarioSelector.getByRole("button", { name: `案例 ${scenario.id}` }).click();

    await expect(page).toHaveURL(new RegExp(`/challenges/cart-discount\\?case=${scenario.id}$`));
    await expect(
      scenarioSelector.getByRole("button", {
        name: `案例 ${scenario.id}`,
        pressed: true,
      }),
    ).toBeVisible();
    await expectScenarioSummary(page, scenario);
  }
});

test("Cart Discount reloads a bookmarked scenario", async ({ page }) => {
  await page.goto("/challenges/cart-discount?case=5");
  await expectScenarioSummary(page, goldenScenarios[4]);

  await page.reload();

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=5$/);
  await expect(
    page
      .getByRole("group", { name: "計算案例" })
      .getByRole("button", { name: "案例 5", pressed: true }),
  ).toBeVisible();
  await expectScenarioSummary(page, goldenScenarios[4]);
});

test("Cart Discount normalizes an invalid scenario to Scenario 1", async ({ page }) => {
  await page.goto("/challenges/cart-discount?case=1.0");

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(
    page
      .getByRole("group", { name: "計算案例" })
      .getByRole("button", { name: "案例 1", pressed: true }),
  ).toBeVisible();
  await expectScenarioSummary(page, goldenScenarios[0]);
});

test("Cart Discount follows browser back and forward history", async ({ page }) => {
  await page.goto("/challenges/cart-discount");

  const scenarioSelector = page.getByRole("group", { name: "計算案例" });
  await scenarioSelector.getByRole("button", { name: "案例 2" }).click();
  await scenarioSelector.getByRole("button", { name: "案例 3" }).click();

  await page.goBack();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=2$/);
  await expectScenarioSummary(page, goldenScenarios[1]);

  await page.goForward();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=3$/);
  await expectScenarioSummary(page, goldenScenarios[2]);
});

test("Cart Discount keeps Discount Details and summary in one column on desktop and mobile", async ({
  page,
}) => {
  await page.goto("/challenges/cart-discount");

  await expectSingleColumnComposition(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();

  await expect(page.getByRole("article", { name: "iPhone 折扣明細" })).toBeVisible();
  await expect(page.getByRole("region", { name: "計算摘要" })).toBeVisible();
  await expectSingleColumnComposition(page);
});
