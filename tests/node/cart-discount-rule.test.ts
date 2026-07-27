import { expect, test } from "vitest";

import { evaluateDiscountRuleForTesting } from "@/pages/cart-discount/index.test";

test("the discount-rule seam represents a future second-item-half-price allocation", () => {
  expect(
    evaluateDiscountRuleForTesting(
      {
        originalPrice: "100",
        quantity: "2",
      },
      {
        apply: () => ({
          allocations: [
            { quantity: "1", finalPrice: "100" },
            { quantity: "1", finalPrice: "50" },
          ],
        }),
      },
    ),
  ).toEqual({
    allocations: [
      { quantity: 1, finalPrice: 100 },
      { quantity: 1, finalPrice: 50 },
    ],
    finalSubtotal: 150,
  });
});
