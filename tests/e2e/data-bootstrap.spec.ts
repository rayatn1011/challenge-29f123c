import { expect, test, type Page } from "@playwright/test";

import { getPreviewOrigin, previewScenarios } from "./preview-scenarios";

const productManagementPath = "/challenges/product-management";
const cartDiscountPath = "/challenges/cart-discount";
const releaseMockWorkerRegistrationEvent = "challenge:release-mock-worker-registration";

async function hasActiveMockWorker(page: Page) {
  return page.evaluate(async () => {
    const registrations = await navigator.serviceWorker.getRegistrations();

    return registrations.some((registration) => registration.active !== null);
  });
}

test("default mock mode waits for the browser worker before rendering and requesting Products", async ({
  page,
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.addInitScript((releaseEventName) => {
    const serviceWorker = navigator.serviceWorker;
    const register = serviceWorker.register.bind(serviceWorker);
    const registrationGate = new Promise<void>((resolve) => {
      window.addEventListener(releaseEventName, () => resolve(), { once: true });
    });

    serviceWorker.register = async (...args) => {
      const registration = await register(...args);
      await registrationGate;

      return registration;
    };
  }, releaseMockWorkerRegistrationEvent);

  await page.goto(`${getPreviewOrigin(previewScenarios.defaultMock)}${productManagementPath}`);

  await expect(page.locator("#root")).toBeEmpty();
  expect(apiRequests).toEqual([]);

  await page.evaluate((releaseEventName) => {
    window.dispatchEvent(new Event(releaseEventName));
  }, releaseMockWorkerRegistrationEvent);

  await expect(page.getByRole("table", { name: "商品列表" })).toBeVisible();
  await expect.poll(() => hasActiveMockWorker(page)).toBe(true);
  expect(apiRequests.map((requestUrl) => new URL(requestUrl).pathname).sort()).toEqual([
    "/api/categories",
    "/api/products",
  ]);
});

test("explicit mock mode starts the browser worker and renders the application", async ({
  page,
}) => {
  await page.goto(`${getPreviewOrigin(previewScenarios.explicitMock)}${productManagementPath}`);

  await expect(page.getByRole("heading", { name: "商品管理" })).toBeVisible();
  await expect.poll(() => hasActiveMockWorker(page)).toBe(true);
  const productResponse = await page.evaluate(async () => {
    const response = await fetch("/api/products?pageSize=10");
    const payload = (await response.json()) as {
      items: Array<{ id: number; category: { id: number; name: string } }>;
      total: number;
    };

    return {
      status: response.status,
      firstProduct:
        payload.items[0] === undefined
          ? undefined
          : {
              id: payload.items[0].id,
              category: payload.items[0].category,
            },
      total: payload.total,
    };
  });

  expect(productResponse).toEqual({
    status: 200,
    firstProduct: {
      id: 1,
      category: { id: 1, name: "3C電子" },
    },
    total: 30,
  });
  await expect(
    page.evaluate(async () => {
      return (await fetch("/api/product-management/reset", { method: "POST" })).status;
    }),
  ).resolves.toBe(204);
  await expect(page.evaluate(async () => (await fetch("/api/unhandled")).status)).resolves.toBe(
    500,
  );
});

test("remote mode skips the browser worker while both route shells remain available", async ({
  page,
}) => {
  const workerScriptRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/mockServiceWorker.js") {
      workerScriptRequests.push(request.url());
    }
  });

  await page.goto(`${getPreviewOrigin(previewScenarios.remote)}${productManagementPath}`);

  await expect(page.getByRole("heading", { name: "商品管理" })).toBeVisible();
  expect(await countServiceWorkerRegistrations(page)).toBe(0);
  expect(workerScriptRequests).toEqual([]);

  await page.goto(`${getPreviewOrigin(previewScenarios.remote)}${cartDiscountPath}`);
  await expect(page.getByRole("heading", { name: "購物車折扣" })).toBeVisible();
  expect(await countServiceWorkerRegistrations(page)).toBe(0);
  expect(workerScriptRequests).toEqual([]);
});

test("invalid API mode fails fast with a clear configuration error", async ({ page }) => {
  const startupErrors: string[] = [];
  page.on("pageerror", (error) => {
    startupErrors.push(error.message);
  });

  await page.goto(`${getPreviewOrigin(previewScenarios.invalid)}${productManagementPath}`);

  await expect(page.locator("#root")).toBeEmpty();
  await expect
    .poll(() => startupErrors.join("\n"))
    .toContain("Application configuration error: VITE_API_MODE must be either mock or remote.");
});

async function countServiceWorkerRegistrations(page: Page) {
  return page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
}
