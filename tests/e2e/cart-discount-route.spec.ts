import { expect, test } from "@playwright/test";

test("Cart Discount defaults to Scenario 1 and switches visible results through the URL", async ({
  page,
}) => {
  await page.goto("/challenges/cart-discount");

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(page.getByRole("heading", { level: 1, name: "購物車折扣" })).toHaveCount(1);

  const scenarioSelector = page.getByRole("group", { name: "計算案例" });
  await expect(
    scenarioSelector.getByRole("button", { name: "案例 1", pressed: true }),
  ).toBeVisible();
  const discountDetails = page.getByRole("list", { name: "折扣明細" }).getByRole("listitem");
  await expect(discountDetails).toHaveCount(4);

  for (const [index, productName] of ["iPhone", "AirPods", "T-shirt", "Book"].entries()) {
    await expect(
      discountDetails.nth(index).getByRole("heading", { name: productName }),
    ).toBeVisible();
    await expect(
      discountDetails.nth(index).getByRole("img", { name: `${productName} 圖片預留位置` }),
    ).toBeVisible();
  }

  await expect(page.getByText("電子產品", { exact: true })).toHaveCount(2);
  await expect(page.getByText("服飾", { exact: true })).toBeVisible();
  await expect(page.getByText("書籍", { exact: true })).toBeVisible();
  await expect(page.getByText("分類折扣 · 85%", { exact: true })).toHaveCount(2);
  await expect(page.getByText("分類折扣 · 80%", { exact: true })).toBeVisible();
  await expect(page.getByText("滿額折扣 · 90%", { exact: true })).toBeVisible();

  const calculationSummary = page.getByRole("region", { name: "計算摘要" });
  await expect(calculationSummary).toContainText("原始總額NT$42,200");
  await expect(calculationSummary).toContainText("套用折扣混合折扣");
  await expect(calculationSummary).toContainText("總共省下NT$6,370");
  await expect(calculationSummary).toContainText("最終總額NT$35,830");

  for (const forbiddenCopy of ["優惠碼", "運費", "稅金", "移除", "結帳", "Checkout"]) {
    await expect(page.getByText(forbiddenCopy, { exact: true })).toHaveCount(0);
  }

  const scenarios = [
    { id: "2", itemCount: 3, finalTotal: "NT$30,950" },
    { id: "3", itemCount: 1, finalTotal: "NT$27,000" },
    { id: "4", itemCount: 2, finalTotal: "NT$9,130" },
    { id: "5", itemCount: 3, finalTotal: "NT$15,575" },
  ] as const;

  for (const scenario of scenarios) {
    await scenarioSelector.getByRole("button", { name: `案例 ${scenario.id}` }).click();

    await expect(page).toHaveURL(new RegExp(`/challenges/cart-discount\\?case=${scenario.id}$`));
    await expect(
      scenarioSelector.getByRole("button", {
        name: `案例 ${scenario.id}`,
        pressed: true,
      }),
    ).toBeVisible();
    await expect(discountDetails).toHaveCount(scenario.itemCount);
    await expect(calculationSummary.getByText(scenario.finalTotal, { exact: true })).toBeVisible();
  }
});

test("Cart Discount canonicalizes invalid cases and preserves bookmarked history", async ({
  page,
}) => {
  await page.goto("/challenges/cart-discount?case=1.0");

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);

  const scenarioSelector = page.getByRole("group", { name: "計算案例" });
  await scenarioSelector.getByRole("button", { name: "案例 2" }).click();
  await scenarioSelector.getByRole("button", { name: "案例 3" }).click();

  await page.goBack();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=2$/);
  await expect(page.getByText("NT$30,950", { exact: true })).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=3$/);
  await expect(
    page.getByRole("region", { name: "計算摘要" }).getByText("NT$27,000", { exact: true }),
  ).toBeVisible();

  await page.goto("/challenges/cart-discount?case=5");
  await page.reload();
  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=5$/);
  await expect(
    scenarioSelector.getByRole("button", { name: "案例 5", pressed: true }),
  ).toBeVisible();
  await expect(page.getByText("NT$15,575", { exact: true })).toBeVisible();
});
