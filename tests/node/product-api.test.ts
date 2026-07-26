import { expect, test } from "vitest";

import {
  createProductApi,
  normalizeProductQuery,
  productRepository,
  type ProductRepository,
} from "@/pages/product-management";
import { createProductHandlers } from "@/pages/product-management/index.mock";
import { http } from "@/shared/api";

import { server } from "./setup-msw";

const apiOrigin = "https://challenge.test";

test("typed page-local API functions consume the shared HTTP boundary", async () => {
  const productApi = createProductApi(
    http.extend({
      baseUrl: apiOrigin,
      retry: 0,
    }),
  );

  const result = await productApi.list(
    normalizeProductQuery({
      q: "Air",
      pageSize: "10",
    }),
  );

  expect(result.items.map(({ id }) => id)).toEqual([2, 4, 11]);
  await expect(productApi.get(2)).resolves.toMatchObject({
    id: 2,
    name: "AirPods Pro",
  });
});

test("lists normalized Product DTOs through the HTTP boundary", async () => {
  const response = await fetch(
    `${apiOrigin}/api/products?categories=1&sort=sales&direction=desc&pageSize=10`,
  );

  expect(response.status).toBe(200);
  const payload = (await response.json()) as { items: unknown[] };
  expect(payload).toMatchObject({
    total: 8,
    page: 1,
    pageSize: 10,
    totalPages: 1,
  });
  expect(payload.items).toHaveLength(8);
  expect(payload.items[0]).toMatchObject({
    id: 2,
    name: "AirPods Pro",
    category: { id: 1, name: "3C電子" },
  });
});

test("returns 400 for a malformed Product query with repeated contract keys", async () => {
  const response = await fetch(`${apiOrigin}/api/products?page=1&page=2`);

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toEqual({
    error: {
      code: "invalid_request",
      message: "Invalid request.",
    },
  });
});

test("gets the latest Product detail through the HTTP boundary", async () => {
  const response = await fetch(`${apiOrigin}/api/products/4`);

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toMatchObject({
    id: 4,
    name: "Nike Air Max 270",
    category: { id: 5, name: "運動戶外" },
  });
});

test("lists the read-only Categories through the HTTP boundary", async () => {
  const response = await fetch(`${apiOrigin}/api/categories`);

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toEqual([
    { id: 1, name: "3C電子" },
    { id: 2, name: "服飾配件" },
    { id: 3, name: "居家生活" },
    { id: 4, name: "美妝保養" },
    { id: 5, name: "運動戶外" },
    { id: 6, name: "書籍文具" },
  ]);
});

test("provides a deterministic Product reset endpoint in tests", async () => {
  const response = await fetch(`${apiOrigin}/api/product-management/reset`, {
    method: "POST",
  });

  expect(response.status).toBe(204);
  expect(await response.text()).toBe("");
});

test("updates and persists editable Product fields through the HTTP boundary", async () => {
  const updateResponse = await fetch(`${apiOrigin}/api/products/2`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "  AirPods Pro 2  ",
      description: "  更新後描述  ",
      categoryId: 2,
      price: 8_000,
      originalPrice: 9_000,
      primaryImageUrl: "https://example.com/airpods-pro-2.png",
      stock: 12,
      lowStockThreshold: 4,
      status: "inactive",
    }),
  });

  expect(updateResponse.status).toBe(200);
  await expect(updateResponse.json()).resolves.toMatchObject({
    id: 2,
    name: "AirPods Pro 2",
    description: "更新後描述",
    category: { id: 2, name: "服飾配件" },
    status: "inactive",
  });

  const persistedResponse = await fetch(`${apiOrigin}/api/products/2`);
  await expect(persistedResponse.json()).resolves.toMatchObject({
    name: "AirPods Pro 2",
    status: "inactive",
  });

  await fetch(`${apiOrigin}/api/product-management/reset`, { method: "POST" });
});

test("updates Product Status for an all-or-nothing batch through the HTTP boundary", async () => {
  const response = await fetch(`${apiOrigin}/api/products/batch-status`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productIds: [1, 2], status: "inactive" }),
  });

  expect(response.status).toBe(204);

  for (const productId of [1, 2]) {
    const detailResponse = await fetch(`${apiOrigin}/api/products/${productId}`);
    await expect(detailResponse.json()).resolves.toMatchObject({
      id: productId,
      status: "inactive",
    });
  }

  await fetch(`${apiOrigin}/api/product-management/reset`, { method: "POST" });
});

test("permanently deletes one Product and reports the missing Product consistently", async () => {
  const deleteResponse = await fetch(`${apiOrigin}/api/products/3`, {
    method: "DELETE",
  });

  expect(deleteResponse.status).toBe(204);

  const missingResponse = await fetch(`${apiOrigin}/api/products/3`);
  expect(missingResponse.status).toBe(404);
  await expect(missingResponse.json()).resolves.toEqual({
    error: {
      code: "not_found",
      message: "Product 3 does not exist.",
    },
  });

  await fetch(`${apiOrigin}/api/product-management/reset`, { method: "POST" });
});

test("permanently deletes a Product batch through the HTTP boundary", async () => {
  const response = await fetch(`${apiOrigin}/api/products/batch-delete`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productIds: [5, 6] }),
  });

  expect(response.status).toBe(204);

  for (const productId of [5, 6]) {
    const detailResponse = await fetch(`${apiOrigin}/api/products/${productId}`);
    expect(detailResponse.status).toBe(404);
  }

  await fetch(`${apiOrigin}/api/product-management/reset`, { method: "POST" });
});

test("returns a consistent 400 response for an invalid Product payload", async () => {
  const response = await fetch(`${apiOrigin}/api/products/2`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "AirPods Pro",
      description: "Invalid negative price.",
      categoryId: 1,
      price: -1,
      primaryImageUrl: "https://example.com/airpods.png",
      stock: 45,
      lowStockThreshold: 20,
      status: "active",
    }),
  });

  expect(response.status).toBe(400);
  await expect(response.json()).resolves.toEqual({
    error: {
      code: "invalid_request",
      message: "Invalid request.",
    },
  });
});

test("returns a consistent 404 response when updating a missing Product", async () => {
  const response = await fetch(`${apiOrigin}/api/products/404`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Missing Product",
      description: "The Product does not exist.",
      categoryId: 1,
      price: 1_000,
      primaryImageUrl: "https://example.com/missing.png",
      stock: 1,
      lowStockThreshold: 1,
      status: "active",
    }),
  });

  expect(response.status).toBe(404);
  await expect(response.json()).resolves.toEqual({
    error: {
      code: "not_found",
      message: "Product 404 does not exist.",
    },
  });
});

test("returns 404 and preserves an all-or-nothing batch when one Product is missing", async () => {
  const response = await fetch(`${apiOrigin}/api/products/batch-status`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productIds: [4, 404], status: "active" }),
  });

  expect(response.status).toBe(404);
  await expect(response.json()).resolves.toEqual({
    error: {
      code: "not_found",
      message: "Product 404 does not exist.",
    },
  });

  const unchangedResponse = await fetch(`${apiOrigin}/api/products/4`);
  await expect(unchangedResponse.json()).resolves.toMatchObject({
    id: 4,
    status: "inactive",
  });
});

test("returns a consistent 500 response for an unexpected persistence failure", async () => {
  const failingRepository: ProductRepository = {
    ...productRepository,
    list() {
      throw new Error("IndexedDB unavailable");
    },
  };
  server.use(
    ...createProductHandlers({
      repository: failingRepository,
      readLatency: 0,
      mutationLatency: 0,
      enableReset: false,
    }),
  );

  const response = await fetch(`${apiOrigin}/api/products`);

  expect(response.status).toBe(500);
  await expect(response.json()).resolves.toEqual({
    error: {
      code: "internal_error",
      message: "Unexpected persistence failure.",
    },
  });
});
