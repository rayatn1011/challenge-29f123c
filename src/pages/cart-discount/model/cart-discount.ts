import BigNumber from "bignumber.js";

export const discountCategories = ["electronics", "clothing", "books"] as const;
export type DiscountCategory = (typeof discountCategories)[number];

export interface DiscountProduct {
  id: number;
  name: string;
  price: number;
  category: DiscountCategory;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

export type DiscountType = "full_amount" | "category" | "none";
export type AppliedDiscount = Exclude<DiscountType, "none"> | "mixed" | "none";

export interface DiscountDetail {
  productId: number;
  productName: string;
  quantity: number;
  originalPrice: number;
  originalSubtotal: number;
  discountType: DiscountType;
  discountRate: number;
  finalPrice: number;
  finalSubtotal: number;
  saved: number;
}

export interface CalculationResult {
  originalTotal: number;
  finalTotal: number;
  totalSaved: number;
  appliedDiscount: AppliedDiscount;
  discounts: DiscountDetail[];
}

export interface CalculationSuccess {
  status: "success";
  result: CalculationResult;
}

export type CalculationErrorCode =
  | "duplicate_catalog_identifier"
  | "invalid_product_price"
  | "duplicate_cart_item"
  | "unknown_product"
  | "invalid_quantity"
  | "amount_out_of_range";

export interface CalculationFailure {
  status: "failure";
  error: CalculationErrorCode;
}

export type CalculationOutcome = CalculationSuccess | CalculationFailure;

// Keep intermediate money exact and round discounted unit prices to whole NT dollars.
const MoneyBigNumber = BigNumber.clone({
  ROUNDING_MODE: BigNumber.ROUND_HALF_UP,
});

interface UnitPriceAllocation {
  quantity: BigNumber;
  finalPrice: BigNumber;
}

interface DiscountCandidate {
  discountType: DiscountType;
  discountRate: BigNumber;
  priority: number;
  allocations: UnitPriceAllocation[];
}

interface DiscountRuleContext {
  originalPrice: BigNumber;
  quantity: BigNumber;
  originalTotal: BigNumber;
  category: DiscountCategory;
  categoryQuantity: BigNumber;
}

interface DiscountRule {
  apply(context: DiscountRuleContext): DiscountCandidate | undefined;
}

interface ExactDiscountDetail {
  productId: number;
  productName: string;
  quantity: number;
  originalPrice: BigNumber;
  originalSubtotal: BigNumber;
  discountType: DiscountType;
  discountRate: BigNumber;
  finalPrice: BigNumber;
  finalSubtotal: BigNumber;
  saved: BigNumber;
}

const fullAmountRule = {
  threshold: new MoneyBigNumber("10000"),
  rate: new MoneyBigNumber("0.9"),
} as const;

// Lower values win only when two candidates produce the same final subtotal.
const discountPriorities = {
  full_amount: 0,
  category: 1,
  none: 2,
} as const satisfies Record<DiscountType, number>;

const categoryRules = {
  electronics: {
    threshold: new MoneyBigNumber("2"),
    rate: new MoneyBigNumber("0.85"),
  },
  clothing: {
    threshold: new MoneyBigNumber("3"),
    rate: new MoneyBigNumber("0.8"),
  },
  books: {
    threshold: new MoneyBigNumber("5"),
    rate: new MoneyBigNumber("0.7"),
  },
} satisfies Record<DiscountCategory, { threshold: BigNumber; rate: BigNumber }>;

function createUniformCandidate(
  discountType: DiscountType,
  rate: BigNumber,
  priority: number,
  originalPrice: BigNumber,
  quantity: BigNumber,
): DiscountCandidate {
  return {
    discountType,
    discountRate: rate,
    priority,
    allocations: [
      {
        quantity,
        finalPrice: originalPrice.multipliedBy(rate).integerValue(),
      },
    ],
  };
}

const discountRules: readonly DiscountRule[] = [
  {
    apply({ originalTotal, originalPrice, quantity }) {
      // The full-amount threshold is based on the original total of the entire cart.
      if (originalTotal.isLessThan(fullAmountRule.threshold)) {
        return undefined;
      }

      return createUniformCandidate(
        "full_amount",
        fullAmountRule.rate,
        discountPriorities.full_amount,
        originalPrice,
        quantity,
      );
    },
  },
  {
    apply({ category, categoryQuantity, originalPrice, quantity }) {
      const categoryRule = categoryRules[category];
      // Category eligibility aggregates quantities across all products in that category.
      if (categoryQuantity.isLessThan(categoryRule.threshold)) {
        return undefined;
      }

      return createUniformCandidate(
        "category",
        categoryRule.rate,
        discountPriorities.category,
        originalPrice,
        quantity,
      );
    },
  },
];

function getCandidateSubtotal(candidate: DiscountCandidate) {
  return candidate.allocations.reduce(
    (subtotal, allocation) =>
      subtotal.plus(allocation.finalPrice.multipliedBy(allocation.quantity)),
    new MoneyBigNumber("0"),
  );
}

// Compare actual line totals rather than rates so rules may allocate units at different prices.
function selectBestDiscount(candidates: readonly DiscountCandidate[]) {
  return candidates.reduce((best, candidate) => {
    const candidateSubtotal = getCandidateSubtotal(candidate);
    const bestSubtotal = getCandidateSubtotal(best);

    if (
      candidateSubtotal.isLessThan(bestSubtotal) ||
      (candidateSubtotal.isEqualTo(bestSubtotal) && candidate.priority < best.priority)
    ) {
      return candidate;
    }

    return best;
  });
}

function summarizeAppliedDiscount(discounts: readonly DiscountDetail[]): AppliedDiscount {
  const selectedTypes = new Set(
    discounts
      .map(({ discountType }) => discountType)
      .filter((discountType) => discountType !== "none"),
  );

  if (selectedTypes.size === 0) {
    return "none";
  }

  if (selectedTypes.size === 2) {
    return "mixed";
  }

  return selectedTypes.has("category") ? "category" : "full_amount";
}

function toPublicMoney(value: BigNumber) {
  return Number(value.toFixed());
}

function isSafePublicMoney(value: BigNumber) {
  return (
    value.isFinite() &&
    value.isInteger() &&
    !value.isNegative() &&
    value.isLessThanOrEqualTo(String(Number.MAX_SAFE_INTEGER))
  );
}

/**
 * Calculates the best discount for each cart line after validating the catalog and cart.
 *
 * Monetary calculations stay exact internally and are exposed as numbers only when every
 * resulting amount is a non-negative safe integer. Invalid input is returned as a failure
 * outcome instead of throwing.
 */
export function calculateCartDiscounts(
  products: readonly DiscountProduct[],
  cart: readonly CartItem[],
): CalculationOutcome {
  if (new Set(products.map(({ id }) => id)).size !== products.length) {
    return {
      status: "failure",
      error: "duplicate_catalog_identifier",
    };
  }

  if (
    products.some(({ price }) => {
      const exactPrice = new MoneyBigNumber(String(price));
      return !exactPrice.isFinite() || !exactPrice.isInteger() || exactPrice.isNegative();
    })
  ) {
    return {
      status: "failure",
      error: "invalid_product_price",
    };
  }

  if (new Set(cart.map(({ productId }) => productId)).size !== cart.length) {
    return {
      status: "failure",
      error: "duplicate_cart_item",
    };
  }

  const productsById = new Map(products.map((product) => [product.id, product]));
  if (cart.some(({ productId }) => !productsById.has(productId))) {
    return {
      status: "failure",
      error: "unknown_product",
    };
  }

  if (cart.some(({ quantity }) => !Number.isSafeInteger(quantity) || quantity <= 0)) {
    return {
      status: "failure",
      error: "invalid_quantity",
    };
  }

  // Collect category quantities before evaluating lines because eligibility spans products.
  const categoryQuantities = new Map<DiscountCategory, BigNumber>();

  const resolvedItems = cart.map((item) => {
    const product = productsById.get(item.productId)!;
    const quantity = new MoneyBigNumber(String(item.quantity));
    const originalPrice = new MoneyBigNumber(String(product.price));

    categoryQuantities.set(
      product.category,
      (categoryQuantities.get(product.category) ?? new MoneyBigNumber("0")).plus(quantity),
    );

    return {
      item,
      product,
      quantity,
      originalPrice,
      originalSubtotal: originalPrice.multipliedBy(quantity),
    };
  });

  const originalTotal = resolvedItems.reduce(
    (total, { originalSubtotal }) => total.plus(originalSubtotal),
    new MoneyBigNumber("0"),
  );

  const exactDiscounts = resolvedItems.map(
    ({ item, product, quantity, originalPrice, originalSubtotal }): ExactDiscountDetail => {
      const candidates: DiscountCandidate[] = [
        createUniformCandidate(
          "none",
          new MoneyBigNumber("1"),
          discountPriorities.none,
          originalPrice,
          quantity,
        ),
      ];

      const ruleContext: DiscountRuleContext = {
        originalPrice,
        quantity,
        originalTotal,
        category: product.category,
        categoryQuantity: categoryQuantities.get(product.category) ?? new MoneyBigNumber("0"),
      };
      for (const rule of discountRules) {
        const candidate = rule.apply(ruleContext);
        if (candidate) {
          candidates.push(candidate);
        }
      }

      // Every line includes the no-discount candidate, so selection always has a safe fallback.
      const bestDiscount = selectBestDiscount(candidates);
      const finalPrice = bestDiscount.allocations[0]!.finalPrice;
      const finalSubtotal = getCandidateSubtotal(bestDiscount);

      return {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        originalPrice,
        originalSubtotal,
        discountType: bestDiscount.discountType,
        discountRate: bestDiscount.discountRate,
        finalPrice,
        finalSubtotal,
        saved: originalSubtotal.minus(finalSubtotal),
      };
    },
  );

  const finalTotal = exactDiscounts.reduce(
    (total, { finalSubtotal }) => total.plus(finalSubtotal),
    new MoneyBigNumber("0"),
  );
  const totalSaved = originalTotal.minus(finalTotal);
  const exactAmounts = [
    originalTotal,
    finalTotal,
    totalSaved,
    ...exactDiscounts.flatMap(
      ({ originalPrice, originalSubtotal, finalPrice, finalSubtotal, saved }) => [
        originalPrice,
        originalSubtotal,
        finalPrice,
        finalSubtotal,
        saved,
      ],
    ),
  ];

  // Guard the number-based public API before converting away from exact BigNumber values.
  if (exactAmounts.some((amount) => !isSafePublicMoney(amount))) {
    return {
      status: "failure",
      error: "amount_out_of_range",
    };
  }

  const discounts = exactDiscounts.map(
    ({
      productId,
      productName,
      quantity,
      originalPrice,
      originalSubtotal,
      discountType,
      discountRate,
      finalPrice,
      finalSubtotal,
      saved,
    }): DiscountDetail => ({
      productId,
      productName,
      quantity,
      originalPrice: toPublicMoney(originalPrice),
      originalSubtotal: toPublicMoney(originalSubtotal),
      discountType,
      discountRate: discountRate.toNumber(),
      finalPrice: toPublicMoney(finalPrice),
      finalSubtotal: toPublicMoney(finalSubtotal),
      saved: toPublicMoney(saved),
    }),
  );

  return {
    status: "success",
    result: {
      originalTotal: toPublicMoney(originalTotal),
      finalTotal: toPublicMoney(finalTotal),
      totalSaved: toPublicMoney(totalSaved),
      appliedDiscount: summarizeAppliedDiscount(discounts),
      discounts,
    },
  };
}

export interface DiscountRuleTestInput {
  originalPrice: string;
  quantity: string;
}

export interface UnitPriceAllocationTestInput {
  quantity: string;
  finalPrice: string;
}

export interface DiscountRuleTestAdapter {
  apply(
    input: DiscountRuleTestInput,
  ): { allocations: readonly UnitPriceAllocationTestInput[] } | undefined;
}

export interface DiscountRuleTestResult {
  allocations: Array<{ quantity: number; finalPrice: number }>;
  finalSubtotal: number;
}

/**
 * Adapts allocation-based test rules to the internal candidate model without exposing
 * BigNumber or production rule implementation details through the test seam.
 */
export function evaluateDiscountRuleForTesting(
  input: DiscountRuleTestInput,
  rule: DiscountRuleTestAdapter,
): DiscountRuleTestResult | undefined {
  const originalPrice = new MoneyBigNumber(input.originalPrice);
  const quantity = new MoneyBigNumber(input.quantity);
  const adaptedRule: DiscountRule = {
    apply() {
      const application = rule.apply(input);
      if (!application) {
        return undefined;
      }

      return {
        discountType: "none",
        discountRate: new MoneyBigNumber("1"),
        priority: 0,
        allocations: application.allocations.map((allocation) => ({
          quantity: new MoneyBigNumber(allocation.quantity),
          finalPrice: new MoneyBigNumber(allocation.finalPrice),
        })),
      };
    },
  };
  const candidate = adaptedRule.apply({
    originalPrice,
    quantity,
    originalTotal: originalPrice.multipliedBy(quantity),
    category: "electronics",
    categoryQuantity: quantity,
  });

  if (!candidate) {
    return undefined;
  }

  return {
    allocations: candidate.allocations.map(({ quantity: allocationQuantity, finalPrice }) => ({
      quantity: toPublicMoney(allocationQuantity),
      finalPrice: toPublicMoney(finalPrice),
    })),
    finalSubtotal: toPublicMoney(getCandidateSubtotal(candidate)),
  };
}
