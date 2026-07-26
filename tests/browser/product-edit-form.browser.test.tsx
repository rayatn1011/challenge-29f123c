import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";

import {
  ProductEditForm,
  categoryFixtures,
  productFixtures,
  toProductDto,
} from "@/pages/product-management";

test("Product edit form validates the shared contract and keeps one Product Status selected", async () => {
  const onSubmit = vi.fn();
  const screen = await render(
    <ProductEditForm
      categories={categoryFixtures}
      product={toProductDto(productFixtures[0]!, categoryFixtures)}
      onSubmit={onSubmit}
    />,
  );

  const inactiveStatus = screen.getByRole("button", { name: "下架" });
  await inactiveStatus.click();
  await expect.element(inactiveStatus).toHaveAttribute("aria-pressed", "true");
  await inactiveStatus.click();
  await expect.element(inactiveStatus).toHaveAttribute("aria-pressed", "true");

  await screen.getByRole("textbox", { name: "商品名稱" }).fill("   ");
  await screen.getByRole("spinbutton", { name: "原價" }).fill("30000");
  await screen.getByRole("textbox", { name: "商品圖片網址" }).fill("ftp://example.com/image.png");
  await screen.getByRole("button", { name: "儲存變更" }).click();

  await expect.element(screen.getByText("請輸入商品名稱。")).toBeVisible();
  await expect.element(screen.getByText("原價必須高於售價。")).toBeVisible();
  await expect.element(screen.getByText("請輸入有效的 HTTP 或 HTTPS 圖片網址。")).toBeVisible();
  expect(onSubmit).not.toHaveBeenCalled();
});
