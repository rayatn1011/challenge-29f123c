import { expect, test } from "vitest";

import {
  categoryFixtures,
  getStockStatus,
  productFixtures,
  productFormSchema,
  toProductDto,
} from "@/pages/product-management";

test("assignment fixtures expose persistence records and nested-category API DTOs", () => {
  expect(categoryFixtures).toEqual([
    { id: 1, name: "3C電子" },
    { id: 2, name: "服飾配件" },
    { id: 3, name: "居家生活" },
    { id: 4, name: "美妝保養" },
    { id: 5, name: "運動戶外" },
    { id: 6, name: "書籍文具" },
  ]);
  expect(productFixtures).toHaveLength(30);
  expect(productFixtures[0]).toEqual({
    id: 1,
    name: "iPhone 15 Pro",
    description: "Apple 最新旗艦手機，搭載 A17 Pro 晶片",
    price: 35_900,
    originalPrice: 39_900,
    categoryId: 1,
    images: ["https://picsum.photos/seed/iphone15/400/400"],
    stock: 15,
    lowStockThreshold: 10,
    sales: 230,
    status: "active",
    createdAt: "2024-10-01T10:00:00Z",
    updatedAt: "2024-11-10T15:30:00Z",
  });
  expect(toProductDto(productFixtures[0]!, categoryFixtures)).toEqual({
    id: 1,
    name: "iPhone 15 Pro",
    description: "Apple 最新旗艦手機，搭載 A17 Pro 晶片",
    price: 35_900,
    originalPrice: 39_900,
    category: { id: 1, name: "3C電子" },
    images: ["https://picsum.photos/seed/iphone15/400/400"],
    stock: 15,
    lowStockThreshold: 10,
    sales: 230,
    status: "active",
    createdAt: "2024-10-01T10:00:00Z",
    updatedAt: "2024-11-10T15:30:00Z",
  });
});

test.each([
  { stock: 0, lowStockThreshold: 10, expected: "out-of-stock" },
  { stock: 5, lowStockThreshold: 5, expected: "low-stock" },
  { stock: 6, lowStockThreshold: 5, expected: "in-stock" },
] as const)(
  "classifies stock=$stock at threshold=$lowStockThreshold as $expected",
  ({ stock, lowStockThreshold, expected }) => {
    expect(getStockStatus(stock, lowStockThreshold)).toBe(expected);
  },
);

test("product form schema normalizes an editable Product payload", () => {
  expect(
    productFormSchema.parse({
      name: "  iPhone 15 Pro  ",
      description: "  Apple 最新旗艦手機  ",
      categoryId: 1,
      price: 35_900,
      originalPrice: 39_900,
      primaryImageUrl: "  https://picsum.photos/seed/iphone15/400/400  ",
      stock: 15,
      lowStockThreshold: 10,
      status: "active",
    }),
  ).toEqual({
    name: "iPhone 15 Pro",
    description: "Apple 最新旗艦手機",
    categoryId: 1,
    price: 35_900,
    originalPrice: 39_900,
    primaryImageUrl: "https://picsum.photos/seed/iphone15/400/400",
    stock: 15,
    lowStockThreshold: 10,
    status: "active",
  });
});

const validProductFormInput = {
  name: "iPhone 15 Pro",
  description: "Apple 最新旗艦手機",
  categoryId: 1,
  price: 35_900,
  originalPrice: 39_900,
  primaryImageUrl: "https://picsum.photos/seed/iphone15/400/400",
  stock: 15,
  lowStockThreshold: 10,
  status: "active",
} as const;

test.each([
  ["blank Product name", { name: "   " }],
  ["Product name over 100 characters", { name: "商".repeat(101) }],
  ["blank description", { description: "   " }],
  ["description over 500 characters", { description: "說".repeat(501) }],
  ["missing Category", { categoryId: 7 }],
  ["negative price", { price: -1 }],
  ["fractional price", { price: 35_900.5 }],
  ["Original Price equal to price", { originalPrice: 35_900 }],
  ["fractional Original Price", { originalPrice: 39_900.5 }],
  ["non-HTTP image URL", { primaryImageUrl: "ftp://example.com/image.png" }],
  ["negative stock", { stock: -1 }],
  ["fractional stock", { stock: 1.5 }],
  ["negative low-stock threshold", { lowStockThreshold: -1 }],
  ["fractional low-stock threshold", { lowStockThreshold: 1.5 }],
  ["unknown Product Status", { status: "archived" }],
])("product form schema rejects %s", (_scenario, override) => {
  expect(
    productFormSchema.safeParse({
      ...validProductFormInput,
      ...override,
    }).success,
  ).toBe(false);
});
