import { afterEach, expect, test } from "vitest";

import {
  createProductRepository,
  normalizeProductQuery,
  ProductCategoryNotFoundError,
  productFixtures,
  productFormSchema,
  ProductNotFoundError,
  type CreateProductRepositoryOptions,
  type ProductFormValues,
  type ProductRepository,
} from "@/pages/product-management";

const openRepositories: ProductRepository[] = [];

function openRepository(
  testName: string,
  options: CreateProductRepositoryOptions = {},
): ProductRepository {
  const repository = createProductRepository({
    ...options,
    databaseName: options.databaseName ?? `product-repository-${testName}-${crypto.randomUUID()}`,
  });
  openRepositories.push(repository);
  return repository;
}

afterEach(() => {
  for (const repository of openRepositories.splice(0)) {
    repository.close();
  }
});

test("gets a persisted Product detail through the repository contract", async () => {
  const repository = openRepository("detail");

  await expect(repository.get(4)).resolves.toMatchObject({
    id: 4,
    name: "Nike Air Max 270",
    category: { id: 5, name: "運動戶外" },
  });
  await expect(repository.get(404)).resolves.toBeUndefined();
});

test("queries and paginates persisted Products behind the repository boundary", async () => {
  const repository = openRepository("list");

  const result = await repository.list(
    normalizeProductQuery({
      page: "2",
      pageSize: "10",
    }),
  );

  expect(result.items.map(({ id }) => id)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  expect(result).toMatchObject({ total: 30, page: 2, pageSize: 10, totalPages: 3 });
  expect(result.items[0]).toMatchObject({
    category: { id: 1, name: "3C電子" },
  });

  const firstPage = await repository.list(
    normalizeProductQuery({
      categories: "1",
      sort: "sales",
      direction: "desc",
    }),
  );
  expect(firstPage.items.map(({ id }) => id)).toEqual([2, 1, 15, 11, 6, 3, 21, 26]);
  expect(firstPage.items[0]).toMatchObject({
    category: { id: 1, name: "3C電子" },
  });
});

test("updates editable Product fields and refreshes updatedAt", async () => {
  const repository = openRepository("update", {
    now: () => new Date("2026-07-27T03:00:00.000Z"),
  });
  const values = productFormSchema.parse({
    name: "  AirPods Pro 2  ",
    description: "  更新後描述  ",
    categoryId: 2,
    price: 8_000,
    originalPrice: 9_000,
    primaryImageUrl: "https://example.com/airpods-pro-2.png",
    stock: 12,
    lowStockThreshold: 4,
    status: "inactive",
  });

  await expect(repository.update(2, values)).resolves.toMatchObject({
    id: 2,
    name: "AirPods Pro 2",
    description: "更新後描述",
    category: { id: 2, name: "服飾配件" },
    price: 8_000,
    originalPrice: 9_000,
    images: ["https://example.com/airpods-pro-2.png"],
    stock: 12,
    lowStockThreshold: 4,
    sales: 450,
    status: "inactive",
    createdAt: "2024-09-15T10:00:00Z",
    updatedAt: "2026-07-27T03:00:00.000Z",
  });
  await expect(repository.get(2)).resolves.toMatchObject({
    name: "AirPods Pro 2",
    updatedAt: "2026-07-27T03:00:00.000Z",
  });
});

test("rejects an update that references a missing Category without changing the Product", async () => {
  const repository = openRepository("invalid-category");
  const values = {
    name: "Invalid Category Product",
    description: "This write must roll back.",
    categoryId: 404,
    price: 7_490,
    primaryImageUrl: "https://example.com/invalid-category.png",
    stock: 45,
    lowStockThreshold: 20,
    status: "active",
  } satisfies ProductFormValues;

  await expect(repository.update(2, values)).rejects.toBeInstanceOf(ProductCategoryNotFoundError);
  await expect(repository.get(2)).resolves.toMatchObject({
    name: "AirPods Pro",
    category: { id: 1, name: "3C電子" },
    updatedAt: "2024-11-09T12:00:00Z",
  });
});

test("sets Product Status in one batch and leaves already-matching Products unchanged", async () => {
  let currentTime = new Date("2026-07-27T03:10:00.000Z");
  const repository = openRepository("batch-status", {
    now: () => currentTime,
  });

  await repository.updateStatus([1, 2], "inactive");
  await expect(repository.get(1)).resolves.toMatchObject({
    status: "inactive",
    updatedAt: "2026-07-27T03:10:00.000Z",
  });
  await expect(repository.get(2)).resolves.toMatchObject({
    status: "inactive",
    updatedAt: "2026-07-27T03:10:00.000Z",
  });

  currentTime = new Date("2026-07-27T04:10:00.000Z");
  await repository.updateStatus([1, 2], "inactive");
  await expect(repository.get(1)).resolves.toMatchObject({
    status: "inactive",
    updatedAt: "2026-07-27T03:10:00.000Z",
  });
});

test("rolls back a batch status update when any requested Product is missing", async () => {
  const repository = openRepository("batch-status-rollback");

  await expect(repository.updateStatus([4, 404], "active")).rejects.toBeInstanceOf(
    ProductNotFoundError,
  );
  await expect(repository.get(4)).resolves.toMatchObject({
    status: "inactive",
    updatedAt: "2024-11-05T14:20:00Z",
  });
});

test("permanently deletes a single Product", async () => {
  const repository = openRepository("delete");

  await expect(repository.delete(3)).resolves.toBe(true);
  await expect(repository.get(3)).resolves.toBeUndefined();
  await expect(repository.delete(3)).resolves.toBe(false);
});

test("rolls back a batch delete when any requested Product is missing", async () => {
  const repository = openRepository("batch-delete-rollback");

  await expect(repository.deleteMany([1, 404])).rejects.toBeInstanceOf(ProductNotFoundError);
  await expect(repository.get(1)).resolves.toMatchObject({
    id: 1,
    name: "iPhone 15 Pro",
  });
});

test("deterministically resets Product persistence to the assignment fixtures", async () => {
  const repository = openRepository("reset");

  await repository.delete(1);
  await repository.updateStatus([4], "active");
  await repository.reset();

  await expect(repository.get(1)).resolves.toMatchObject({
    id: 1,
    name: "iPhone 15 Pro",
  });
  await expect(repository.get(4)).resolves.toMatchObject({
    status: "inactive",
    updatedAt: "2024-11-05T14:20:00Z",
  });
  await expect(repository.list(normalizeProductQuery({ pageSize: "50" }))).resolves.toMatchObject({
    total: 30,
  });
});

test("seeds fixtures only when the Product database is first created", async () => {
  const databaseName = `product-repository-seed-${crypto.randomUUID()}`;
  const repository = openRepository("seed", { databaseName });

  const initialList = await repository.list(normalizeProductQuery({ pageSize: "50" }));
  expect(initialList.items.map(({ id }) => id)).toEqual(productFixtures.map(({ id }) => id));
  expect(await repository.listCategories()).toEqual([
    { id: 1, name: "3C電子" },
    { id: 2, name: "服飾配件" },
    { id: 3, name: "居家生活" },
    { id: 4, name: "美妝保養" },
    { id: 5, name: "運動戶外" },
    { id: 6, name: "書籍文具" },
  ]);

  await repository.deleteMany(productFixtures.map(({ id }) => id));
  repository.close();

  const reopenedRepository = openRepository("seed-reopened", { databaseName });
  const reopenedList = await reopenedRepository.list(normalizeProductQuery({ pageSize: "50" }));

  expect(reopenedList.items).toEqual([]);
  expect(reopenedList.total).toBe(0);
});
