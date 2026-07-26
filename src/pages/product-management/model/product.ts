export const productStatuses = ["active", "inactive"] as const;
export type ProductStatus = (typeof productStatuses)[number];

export const stockStatuses = ["out-of-stock", "low-stock", "in-stock"] as const;
export type StockStatus = (typeof stockStatuses)[number];

export interface Category {
  id: number;
  name: string;
}

export interface ProductRecord {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  images: string[];
  stock: number;
  lowStockThreshold: number;
  sales: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export type ProductDto = Omit<ProductRecord, "categoryId"> & {
  category: Category;
};

export function getStockStatus(stock: number, lowStockThreshold: number): StockStatus {
  if (stock === 0) {
    return "out-of-stock";
  }

  if (stock <= lowStockThreshold) {
    return "low-stock";
  }

  return "in-stock";
}

export function toProductDto(product: ProductRecord, categories: readonly Category[]): ProductDto {
  const { categoryId, ...productFields } = product;
  const category = categories.find(({ id }) => id === categoryId);

  if (!category) {
    throw new Error(`Product ${product.id} references missing Category ${categoryId}.`);
  }

  return {
    ...productFields,
    category,
  };
}
