import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config";

const projectResolve = {
  alias: {
    "@": new URL("./src", import.meta.url).pathname,
  },
};

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      coverage: {
        provider: "v8",
        reporter: ["text", "html"],
      },
      projects: [
        {
          extends: true,
          resolve: projectResolve,
          test: {
            name: "node",
            environment: "node",
            include: ["tests/node/**/*.test.ts"],
            setupFiles: ["fake-indexeddb/auto", "./tests/node/setup-msw.ts"],
          },
        },
        {
          extends: true,
          resolve: projectResolve,
          test: {
            name: "browser",
            include: ["tests/browser/**/*.browser.test.tsx"],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright(),
              instances: [{ browser: "chromium" }],
            },
          },
        },
      ],
    },
  }),
);
