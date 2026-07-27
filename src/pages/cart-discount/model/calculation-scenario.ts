import type { CartItem, DiscountProduct } from "./cart-discount";

export const calculationScenarioIds = ["1", "2", "3", "4", "5"] as const;
export type CalculationScenarioId = (typeof calculationScenarioIds)[number];

export interface CalculationScenario {
  id: CalculationScenarioId;
  products: readonly DiscountProduct[];
  cart: readonly CartItem[];
}

const products = [
  { id: 1, name: "iPhone", price: 30_000, category: "electronics" },
  { id: 2, name: "AirPods", price: 5_000, category: "electronics" },
  { id: 3, name: "T-shirt", price: 500, category: "clothing" },
  { id: 4, name: "Jeans", price: 1_500, category: "clothing" },
  { id: 5, name: "Book", price: 350, category: "books" },
] as const satisfies readonly DiscountProduct[];

export const calculationScenarios = [
  {
    id: "1",
    products,
    cart: [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 2 },
      { productId: 3, quantity: 3 },
      { productId: 5, quantity: 2 },
    ],
  },
  {
    id: "2",
    products,
    cart: [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
      { productId: 3, quantity: 3 },
    ],
  },
  {
    id: "3",
    products,
    cart: [{ productId: 1, quantity: 1 }],
  },
  {
    id: "4",
    products,
    cart: [
      { productId: 2, quantity: 2 },
      { productId: 5, quantity: 2 },
    ],
  },
  {
    id: "5",
    products,
    cart: [
      { productId: 2, quantity: 3 },
      { productId: 3, quantity: 4 },
      { productId: 5, quantity: 5 },
    ],
  },
] as const satisfies readonly CalculationScenario[];
