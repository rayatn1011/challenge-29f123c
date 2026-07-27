import { expect, test } from "@playwright/test";

test("desktop shell exposes fixed branding and both URL-derived Challenge destinations", async ({
  page,
}) => {
  await page.goto("/challenges/product-management");

  const sidebar = page.getByRole("complementary", { name: "Challenge 側邊欄" });
  const brand = sidebar.getByRole("link", { name: "Challenge 29f123c" });
  const navigation = sidebar.getByRole("navigation", { name: "Challenge 導覽" });
  const productManagement = navigation.getByRole("link", { name: "商品管理" });
  const cartDiscount = navigation.getByRole("link", { name: "購物車折扣" });

  await expect(brand).toBeVisible();
  await expect(sidebar.getByRole("button", { name: /切換 Challenge/ })).toHaveCount(0);
  await expect(productManagement).toHaveAttribute("aria-current", "page");
  await expect(cartDiscount).not.toHaveAttribute("aria-current", "page");
  const productBackground = await productManagement.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  const cartBackground = await cartDiscount.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  expect(productBackground).not.toBe(cartBackground);
  const brandMark = brand.getByText("C", { exact: true });
  await expect
    .poll(() => brandMark.evaluate((element) => getComputedStyle(element).backgroundColor))
    .toBe("oklch(0 0 0)");

  await sidebar.getByRole("button", { name: "深色主題" }).click();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect
    .poll(() => brandMark.evaluate((element) => getComputedStyle(element).backgroundColor))
    .toBe("oklch(0 0 0)");
  await expect(page.getByRole("heading", { level: 1, name: "商品管理" })).toHaveCount(1);

  await cartDiscount.click();

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(cartDiscount).toHaveAttribute("aria-current", "page");
  await expect(productManagement).not.toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "購物車折扣" })).toHaveCount(1);

  await brand.click();

  await expect(page).toHaveURL(/\/$/);
  await expect(productManagement).not.toHaveAttribute("aria-current", "page");
  await expect(cartDiscount).not.toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "總覽" })).toHaveCount(1);
});

test("desktop header centers its vertical separator", async ({ page }) => {
  await page.goto("/challenges/cart-discount");

  const separator = page.locator("header").getByRole("separator");
  const centerOffset = await separator.evaluate((element) => {
    const header = element.closest("header");

    if (header === null) {
      throw new Error("Challenge header is missing.");
    }

    const headerRect = header.getBoundingClientRect();
    const headerStyle = getComputedStyle(header);
    const separatorRect = element.getBoundingClientRect();
    const headerBorderTop = Number.parseFloat(headerStyle.borderTopWidth);
    const headerBorderBottom = Number.parseFloat(headerStyle.borderBottomWidth);
    const headerContentCenter =
      headerRect.top +
      headerBorderTop +
      (headerRect.height - headerBorderTop - headerBorderBottom) / 2;

    return separatorRect.top + separatorRect.height / 2 - headerContentCenter;
  });

  expect(Math.abs(centerOffset)).toBeLessThan(0.5);
});

test("desktop sidebar theme selector and icon rail are keyboard operable", async ({ page }) => {
  await page.goto("/challenges/product-management");

  const sidebar = page.getByRole("complementary", { name: "Challenge 側邊欄" });
  const brand = sidebar.getByRole("link", { name: "Challenge 29f123c" });
  const productManagement = sidebar.getByRole("link", { name: "商品管理" });
  const cartDiscount = sidebar.getByRole("link", { name: "購物車折扣" });
  const collapseButton = page.getByRole("button", { name: "收合側邊欄" });

  await expect(brand).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(brand).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(productManagement).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/challenges\/product-management$/);
  await page.keyboard.press("Tab");
  await expect(cartDiscount).toBeFocused();

  const themeSelector = sidebar.getByRole("group", { name: "外觀主題" });
  const lightTheme = themeSelector.getByRole("button", { name: "淺色主題" });
  await page.keyboard.press("Tab");
  await expect(lightTheme).toBeFocused();

  const darkTheme = themeSelector.getByRole("button", { name: "深色主題" });
  await page.keyboard.press("ArrowRight");
  await expect(darkTheme).toBeFocused();
  await page.keyboard.press("Space");
  await expect(darkTheme).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);

  await page.keyboard.press("ArrowLeft");
  await expect(lightTheme).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(lightTheme).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);

  await page.keyboard.press("Tab");
  await expect(collapseButton).toBeFocused();
  await page.keyboard.press("Enter");

  const expandButton = page.getByRole("button", { name: "展開側邊欄" });
  await expect(expandButton).toHaveAttribute("aria-expanded", "false");
  await expect(sidebar).toHaveCSS("width", "48px");
  await expect(sidebar.getByRole("link", { name: "商品管理" })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "購物車折扣" })).toBeVisible();
  await expect(expandButton).toBeVisible();
});

test("mobile drawer omits a dedicated close control", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");

  await page.getByRole("button", { name: "開啟導覽選單" }).click();

  const drawer = page.getByRole("dialog", { name: "側邊欄" });
  await expect(drawer).toBeVisible();

  await expect(drawer.getByRole("button", { name: "關閉導覽選單" })).toHaveCount(0);
});

test("mobile drawer manages focus and supports keyboard Challenge navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");

  const drawerTrigger = page.getByRole("button", { name: "開啟導覽選單" });
  await expect(drawerTrigger).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(drawerTrigger).toBeFocused();
  await page.keyboard.press("Enter");

  const drawer = page.getByRole("dialog", { name: "側邊欄" });
  await expect(drawer).toBeVisible();
  const brand = drawer.getByRole("link", { name: "Challenge 29f123c" });
  await expect(brand).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  await expect(drawerTrigger).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(drawer).toBeVisible();
  await expect(brand).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("link", { name: "商品管理" })).toBeFocused();
  await page.keyboard.press("Tab");
  const cartDiscount = drawer.getByRole("link", { name: "購物車折扣" });
  await expect(cartDiscount).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/challenges\/cart-discount\?case=1$/);
  await expect(drawer).not.toBeVisible();
  await expect(drawerTrigger).toBeFocused();
});

test("shared shell declares the Traditional Chinese document language", async ({ page }) => {
  await page.goto("/challenges/product-management");

  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
});
