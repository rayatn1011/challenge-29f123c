import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

function BrowserModeSmoke() {
  return (
    <section aria-label="Browser Mode smoke test">
      <h1>Vitest Browser Mode 已就緒</h1>
    </section>
  );
}

test("renders React content in a real browser", async () => {
  const screen = await render(<BrowserModeSmoke />);

  await expect
    .element(screen.getByRole("heading", { name: "Vitest Browser Mode 已就緒" }))
    .toBeVisible();
});
