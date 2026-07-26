import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import { Toaster, useToastManager } from "@/shared/ui";

function ToastTrigger() {
  const toastManager = useToastManager();

  return (
    <button type="button" onClick={() => toastManager.add({ title: "商品已更新", timeout: 0 })}>
      顯示通知
    </button>
  );
}

test("Toast close control uses Traditional Chinese accessible copy", async () => {
  const screen = await render(
    <Toaster>
      <ToastTrigger />
    </Toaster>,
  );

  await screen.getByRole("button", { name: "顯示通知" }).click();

  await expect.element(screen.getByLabelText("關閉通知")).toBeInTheDocument();
});
