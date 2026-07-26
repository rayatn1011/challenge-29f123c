import { expect, test, type Page } from "@playwright/test";

async function expectResolvedTheme(page: Page, theme: "light" | "dark") {
  if (theme === "dark") {
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    return;
  }

  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
}

function captureFirstFrameTheme() {
  requestAnimationFrame(() => {
    document.documentElement.dataset.firstFrameTheme = document.documentElement.classList.contains(
      "dark",
    )
      ? "dark"
      : "light";
  });
}

test("theme selector exposes every preference and applies the resolved document theme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/challenges/product-management");

  const selector = page.getByRole("group", { name: "外觀主題" });
  const lightOption = selector.getByRole("button", { name: "淺色主題" });
  const darkOption = selector.getByRole("button", { name: "深色主題" });
  const systemOption = selector.getByRole("button", { name: "跟隨系統主題" });

  await expect(lightOption).toHaveAttribute("aria-pressed", "false");
  await expect(darkOption).toHaveAttribute("aria-pressed", "false");
  await expect(systemOption).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "dark");

  await lightOption.click();
  await expect(lightOption).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "light");

  await darkOption.click();
  await expect(darkOption).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "dark");

  await systemOption.click();
  await expect(systemOption).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "dark");
});

test("legal preferences persist across reloads", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/challenges/product-management");
  const selector = page.getByRole("group", { name: "外觀主題" });
  const preferences = [
    { accessibleName: "淺色主題", preference: "light", resolvedTheme: "light" },
    { accessibleName: "深色主題", preference: "dark", resolvedTheme: "dark" },
    {
      accessibleName: "跟隨系統主題",
      preference: "system",
      resolvedTheme: "dark",
    },
  ] as const;

  for (const preference of preferences) {
    const option = selector.getByRole("button", { name: preference.accessibleName });

    await option.click();
    await page.reload();

    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expectResolvedTheme(page, preference.resolvedTheme);
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("theme")))
      .toBe(preference.preference);
  }
});

test("persisted appearance is applied before the first browser frame", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
  });
  await page.addInitScript(captureFirstFrameTheme);
  await page.goto("/challenges/product-management");

  await expect(page.locator("html")).toHaveAttribute("data-first-frame-theme", "dark");
  await expectResolvedTheme(page, "dark");
});

test("unavailable browser storage falls back to system before the first frame", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Storage is unavailable.");
    };
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage is unavailable.");
    };
  });
  await page.addInitScript(captureFirstFrameTheme);
  await page.goto("/challenges/product-management");

  await expect(page.locator("html")).toHaveAttribute("data-first-frame-theme", "dark");
  await expectResolvedTheme(page, "dark");
  await expect(page.getByRole("heading", { name: "商品管理" })).toBeVisible();
});

test("an invalid readable preference falls back when browser storage is not writable", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => "{invalid";
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage is not writable.");
    };
  });
  await page.addInitScript(captureFirstFrameTheme);
  await page.goto("/challenges/product-management");

  const systemOption = page
    .getByRole("group", { name: "外觀主題" })
    .getByRole("button", { name: "跟隨系統主題" });

  await expect(page.locator("html")).toHaveAttribute("data-first-frame-theme", "dark");
  await expectResolvedTheme(page, "dark");
  await expect(systemOption).toHaveAttribute("aria-pressed", "true");
});

test("system preference resolves on startup and follows runtime color-scheme changes", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/challenges/product-management");

  const systemOption = page
    .getByRole("group", { name: "外觀主題" })
    .getByRole("button", { name: "跟隨系統主題" });

  await expect(systemOption).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "light");

  await page.emulateMedia({ colorScheme: "dark" });
  await expectResolvedTheme(page, "dark");
  await expect(systemOption).toHaveAttribute("aria-pressed", "true");
});

test("invalid stored preferences fall back to system without breaking startup", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    localStorage.setItem("theme", "{invalid");
  });
  await page.addInitScript(captureFirstFrameTheme);
  await page.goto("/challenges/product-management");

  const systemOption = page
    .getByRole("group", { name: "外觀主題" })
    .getByRole("button", { name: "跟隨系統主題" });

  await expect(systemOption).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-first-frame-theme", "dark");
  await expectResolvedTheme(page, "dark");
  await expect(page.getByRole("heading", { name: "商品管理" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("system");
});

test("mobile drawer exposes the theme footer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/challenges/product-management");
  await page.getByRole("button", { name: "開啟導覽選單" }).click();

  const drawer = page.getByRole("dialog", { name: "側邊欄" });
  const selector = drawer.getByRole("group", { name: "外觀主題" });

  await expect(drawer).toHaveCSS("opacity", "1");
  await expect(selector.getByRole("button", { name: "淺色主題" })).toBeVisible();
  await expect(selector.getByRole("button", { name: "深色主題" })).toBeVisible();
  await expect(selector.getByRole("button", { name: "跟隨系統主題" })).toBeVisible();
});
