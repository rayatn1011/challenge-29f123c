import { expect, test } from "vitest";

import {
  normalizeProductQuery,
  productFixtures,
  productSearchSchema,
  queryProducts,
} from "@/pages/product-management";

test("normalizes a complete URL or API Product query", () => {
  expect(
    normalizeProductQuery({
      q: "  Air  ",
      categories: "1,5,1",
      stockStatuses: "out-of-stock,in-stock,out-of-stock",
      minPrice: "100",
      maxPrice: "20000",
      sort: "price",
      direction: "desc",
      page: "2",
      pageSize: "20",
    }),
  ).toEqual({
    q: "Air",
    categories: [1, 5],
    stockStatuses: ["out-of-stock", "in-stock"],
    minPrice: 100,
    maxPrice: 20_000,
    sort: "price",
    direction: "desc",
    page: 2,
    pageSize: 20,
  });
});

test("normalizes missing, invalid, and stale query values to safe defaults", () => {
  expect(normalizeProductQuery({})).toEqual({
    categories: [],
    stockStatuses: [],
    page: 1,
    pageSize: 10,
  });

  expect(
    normalizeProductQuery({
      q: "   ",
      categories: "2,stale,7,-1,2",
      stockStatuses: "low-stock,stale",
      minPrice: "500",
      maxPrice: "100",
      sort: "name",
      direction: "desc",
      page: "0",
      pageSize: "30",
    }),
  ).toEqual({
    categories: [2],
    stockStatuses: ["low-stock"],
    page: 1,
    pageSize: 10,
  });

  expect(
    normalizeProductQuery({
      minPrice: "-1",
      maxPrice: "5.5",
      sort: "stock",
      direction: "sideways",
    }),
  ).toEqual({
    categories: [],
    stockStatuses: [],
    sort: "stock",
    direction: "asc",
    page: 1,
    pageSize: 10,
  });
});

test("normalizes Route search params to canonical URL values", () => {
  expect(
    productSearchSchema.parse({
      q: "  Air  ",
      categories: "1,5,1,stale",
      stockStatuses: "in-stock,out-of-stock,in-stock",
      minPrice: "100",
      maxPrice: "20000",
      sort: "price",
      direction: "desc",
      page: "2",
      pageSize: "20",
      stale: "ignored",
    }),
  ).toEqual({
    q: "Air",
    categories: "1,5",
    stockStatuses: "in-stock,out-of-stock",
    minPrice: 100,
    maxPrice: 20_000,
    sort: "price",
    direction: "desc",
    page: 2,
    pageSize: 20,
  });

  expect(
    productSearchSchema.parse({
      q: "   ",
      categories: "stale",
      stockStatuses: "stale",
      minPrice: "-1",
      direction: "desc",
      page: "0",
      pageSize: "30",
    }),
  ).toEqual({});

  expect(productSearchSchema.parse({ q: 123 })).toEqual({ q: "123" });
});

test("searches Product names with a case-insensitive substring", () => {
  const result = queryProducts(
    productFixtures,
    normalizeProductQuery({
      q: "  AIR  ",
    }),
  );

  expect(result.items.map(({ id }) => id)).toEqual([2, 4, 11]);
  expect(result.total).toBe(3);
});

test("combines facet OR rules with cross-facet and inclusive price filtering", () => {
  const result = queryProducts(
    productFixtures,
    normalizeProductQuery({
      categories: "4,5",
      stockStatuses: "out-of-stock,in-stock",
      minPrice: "4200",
      maxPrice: "14000",
    }),
  );

  expect(result.items.map(({ id }) => id)).toEqual([4, 7, 14, 25, 28]);
  expect(result.total).toBe(5);
});

test.each([
  {
    sort: "price",
    direction: "desc",
    categories: "3",
    expectedIds: [30, 8, 20, 13, 23, 19],
  },
  {
    sort: "stock",
    direction: "asc",
    categories: "1",
    expectedIds: [3, 26, 21, 15, 1, 11, 6, 2],
  },
  {
    sort: "sales",
    direction: "desc",
    categories: "6",
    expectedIds: [17, 27, 9],
  },
] as const)(
  "sorts assignment Products by $sort $direction with id-ascending ties",
  ({ sort, direction, categories, expectedIds }) => {
    const result = queryProducts(
      productFixtures,
      normalizeProductQuery({ sort, direction, categories }),
    );

    expect(result.items.map(({ id }) => id)).toEqual(expectedIds);
  },
);

test("uses id ascending when Product sorting is unset", () => {
  const result = queryProducts(
    [...productFixtures].reverse(),
    normalizeProductQuery({ pageSize: "50" }),
  );

  expect(result.items.map(({ id }) => id)).toEqual(
    Array.from({ length: 30 }, (_, index) => index + 1),
  );
});

test("paginates filtered and sorted Products with a legal 1-based page", () => {
  expect(
    queryProducts(
      productFixtures,
      normalizeProductQuery({
        page: "2",
        pageSize: "10",
      }),
    ),
  ).toEqual({
    items: productFixtures.slice(10, 20),
    total: 30,
    page: 2,
    pageSize: 10,
    totalPages: 3,
  });

  const lastPage = queryProducts(
    productFixtures,
    normalizeProductQuery({
      page: "99",
      pageSize: "10",
    }),
  );
  expect(lastPage.items.map(({ id }) => id)).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
  expect(lastPage.page).toBe(3);

  expect(queryProducts([], normalizeProductQuery({ page: "99" }))).toEqual({
    items: [],
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  });
});
