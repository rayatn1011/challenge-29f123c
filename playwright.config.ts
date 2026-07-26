import { defineConfig, devices } from "@playwright/test";

import { getPreviewOrigin, previewScenarios } from "./tests/e2e/preview-scenarios";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: getPreviewOrigin(previewScenarios.defaultMock),
    headless: true,
    serviceWorkers: "allow",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: Object.values(previewScenarios).map(({ name, port, outDir, apiMode }) => ({
    command: ["node tests/e2e/serve-preview.mjs", outDir, String(port), apiMode ?? ""]
      .filter(Boolean)
      .join(" "),
    url: `${getPreviewOrigin({ port })}/challenges/product-management`,
    name,
    reuseExistingServer: false,
    timeout: 120_000,
  })),
});
