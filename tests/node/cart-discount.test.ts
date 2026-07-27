import { expect, test } from "vitest";

import { calculateCartDiscounts, calculationScenarios } from "@/pages/cart-discount";

const scenarioOne = calculationScenarios[0];
const products = scenarioOne.products;

test("calculates Scenario 1 with one Best Discount per Cart Item in input order", () => {
  expect(calculateCartDiscounts(products, scenarioOne.cart)).toEqual({
    status: "success",
    result: {
      originalTotal: 42_200,
      finalTotal: 35_830,
      totalSaved: 6_370,
      appliedDiscount: "mixed",
      discounts: [
        {
          productId: 1,
          productName: "iPhone",
          quantity: 1,
          originalPrice: 30_000,
          originalSubtotal: 30_000,
          discountType: "category",
          discountRate: 0.85,
          finalPrice: 25_500,
          finalSubtotal: 25_500,
          saved: 4_500,
        },
        {
          productId: 2,
          productName: "AirPods",
          quantity: 2,
          originalPrice: 5_000,
          originalSubtotal: 10_000,
          discountType: "category",
          discountRate: 0.85,
          finalPrice: 4_250,
          finalSubtotal: 8_500,
          saved: 1_500,
        },
        {
          productId: 3,
          productName: "T-shirt",
          quantity: 3,
          originalPrice: 500,
          originalSubtotal: 1_500,
          discountType: "category",
          discountRate: 0.8,
          finalPrice: 400,
          finalSubtotal: 1_200,
          saved: 300,
        },
        {
          productId: 5,
          productName: "Book",
          quantity: 2,
          originalPrice: 350,
          originalSubtotal: 700,
          discountType: "full_amount",
          discountRate: 0.9,
          finalPrice: 315,
          finalSubtotal: 630,
          saved: 70,
        },
      ],
    },
  });
});

test("calculates all five official Calculation Scenario golden summaries", () => {
  expect(
    calculationScenarios.map(({ products: scenarioProducts, cart }) => {
      const outcome = calculateCartDiscounts(scenarioProducts, cart);

      if (outcome.status !== "success") {
        return outcome;
      }

      const { originalTotal, finalTotal, totalSaved, appliedDiscount } = outcome.result;
      return { originalTotal, finalTotal, totalSaved, appliedDiscount };
    }),
  ).toEqual([
    {
      originalTotal: 42_200,
      finalTotal: 35_830,
      totalSaved: 6_370,
      appliedDiscount: "mixed",
    },
    {
      originalTotal: 36_500,
      finalTotal: 30_950,
      totalSaved: 5_550,
      appliedDiscount: "category",
    },
    {
      originalTotal: 30_000,
      finalTotal: 27_000,
      totalSaved: 3_000,
      appliedDiscount: "full_amount",
    },
    {
      originalTotal: 10_700,
      finalTotal: 9_130,
      totalSaved: 1_570,
      appliedDiscount: "mixed",
    },
    {
      originalTotal: 18_750,
      finalTotal: 15_575,
      totalSaved: 3_175,
      appliedDiscount: "category",
    },
  ]);
});

test("rejects duplicate Discount Product catalog identifiers without a partial result", () => {
  expect(
    calculateCartDiscounts(
      [products[0], { ...products[0], name: "Duplicate iPhone" }],
      [{ productId: 1, quantity: 1 }],
    ),
  ).toEqual({
    status: "failure",
    error: "duplicate_catalog_identifier",
  });
});

test.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
  "rejects invalid Discount Product price %s",
  (price) => {
    expect(calculateCartDiscounts([{ ...products[0], price }], [])).toEqual({
      status: "failure",
      error: "invalid_product_price",
    });
  },
);

test("rejects duplicate Cart Items instead of merging quantities", () => {
  expect(
    calculateCartDiscounts(products, [
      { productId: 2, quantity: 1 },
      { productId: 2, quantity: 2 },
    ]),
  ).toEqual({
    status: "failure",
    error: "duplicate_cart_item",
  });
});

test("rejects an unknown Discount Product reference without skipping the Cart Item", () => {
  expect(calculateCartDiscounts(products, [{ productId: 404, quantity: 1 }])).toEqual({
    status: "failure",
    error: "unknown_product",
  });
});

test.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
  "rejects invalid Cart Item quantity %s",
  (quantity) => {
    expect(calculateCartDiscounts(products, [{ productId: 1, quantity }])).toEqual({
      status: "failure",
      error: "invalid_quantity",
    });
  },
);

test("rejects exact Money that cannot be converted to a safe public number", () => {
  expect(
    calculateCartDiscounts(
      [{ ...products[0], price: Number.MAX_SAFE_INTEGER }],
      [{ productId: 1, quantity: 2 }],
    ),
  ).toEqual({
    status: "failure",
    error: "amount_out_of_range",
  });
});

test("returns a complete zero Calculation Outcome for an Empty Cart", () => {
  expect(calculateCartDiscounts(products, [])).toEqual({
    status: "success",
    result: {
      originalTotal: 0,
      finalTotal: 0,
      totalSaved: 0,
      appliedDiscount: "none",
      discounts: [],
    },
  });
});

test("rounds a fractional discounted unit Money half up before multiplying quantity", () => {
  expect(
    calculateCartDiscounts(
      [{ id: 6, name: "Pocket Book", price: 5, category: "books" }],
      [{ productId: 6, quantity: 5 }],
    ),
  ).toMatchObject({
    status: "success",
    result: {
      originalTotal: 25,
      finalTotal: 20,
      totalSaved: 5,
      discounts: [
        {
          discountType: "category",
          discountRate: 0.7,
          finalPrice: 4,
          finalSubtotal: 20,
        },
      ],
    },
  });
});

test("uses declared priority only to break an equal-benefit tie", () => {
  const outcome = calculateCartDiscounts(
    [
      { id: 6, name: "Free Headphones", price: 0, category: "electronics" },
      { id: 7, name: "Reference Book", price: 10_000, category: "books" },
    ],
    [
      { productId: 6, quantity: 2 },
      { productId: 7, quantity: 1 },
    ],
  );

  expect(outcome.status).toBe("success");
  if (outcome.status === "success") {
    expect(outcome.result.discounts[0]).toMatchObject({
      productId: 6,
      discountType: "full_amount",
      finalPrice: 0,
      finalSubtotal: 0,
    });
  }
});

test("ignores undiscounted Cart Items when summarizing Applied Discount", () => {
  expect(
    calculateCartDiscounts(
      [
        { id: 6, name: "Cable", price: 1_000, category: "electronics" },
        { id: 7, name: "Booklet", price: 100, category: "books" },
      ],
      [
        { productId: 6, quantity: 2 },
        { productId: 7, quantity: 1 },
      ],
    ),
  ).toMatchObject({
    status: "success",
    result: {
      appliedDiscount: "category",
      discounts: [{ discountType: "category" }, { discountType: "none" }],
    },
  });
});

test("maintains public Money invariants for every official Calculation Scenario", () => {
  for (const { products: scenarioProducts, cart } of calculationScenarios) {
    const outcome = calculateCartDiscounts(scenarioProducts, cart);
    expect(outcome.status).toBe("success");

    if (outcome.status !== "success") {
      continue;
    }

    expect(outcome.result.totalSaved).toBe(
      outcome.result.originalTotal - outcome.result.finalTotal,
    );
    for (const detail of outcome.result.discounts) {
      expect(detail.finalSubtotal).toBe(detail.finalPrice * detail.quantity);
      expect(detail.saved).toBe(detail.originalSubtotal - detail.finalSubtotal);
    }
  }
});
