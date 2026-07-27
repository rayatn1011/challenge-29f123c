import type { Page } from "@playwright/test";

interface ProductUpdate {
  categoryId: number;
  description: string;
  lowStockThreshold: number;
  name: string;
  originalPrice?: number;
  price: number;
  primaryImageUrl: string;
  status: "active" | "inactive";
  stock: number;
}

export function updateProductThroughApi(
  page: Page,
  productId: number,
  override: Partial<ProductUpdate>,
) {
  return page.evaluate(
    async ({ nextValues, targetProductId }) => {
      const detail = (await (await fetch(`/api/products/${targetProductId}`)).json()) as {
        category: { id: number };
        description: string;
        images: string[];
        lowStockThreshold: number;
        name: string;
        originalPrice?: number;
        price: number;
        status: "active" | "inactive";
        stock: number;
      };

      return (
        await fetch(`/api/products/${targetProductId}`, {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: detail.name,
            description: detail.description,
            categoryId: detail.category.id,
            price: detail.price,
            originalPrice: detail.originalPrice,
            primaryImageUrl: detail.images[0],
            stock: detail.stock,
            lowStockThreshold: detail.lowStockThreshold,
            status: detail.status,
            ...nextValues,
          }),
        })
      ).status;
    },
    { nextValues: override, targetProductId: productId },
  );
}
