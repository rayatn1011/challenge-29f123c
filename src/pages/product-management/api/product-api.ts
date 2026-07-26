import type { KyInstance } from "ky";

import { http } from "@/shared/api";

import type { Category, ProductDto, ProductStatus } from "../model/product";
import type { ProductFormValues } from "../model/product-form";
import type { ProductQuery } from "../model/product-query";
import type { ProductListResult } from "./product-repository";

export interface ProductApi {
  list(query: ProductQuery): Promise<ProductListResult>;
  get(productId: number): Promise<ProductDto>;
  update(productId: number, values: ProductFormValues): Promise<ProductDto>;
  updateStatus(productIds: readonly number[], status: ProductStatus): Promise<void>;
  listCategories(): Promise<Category[]>;
  delete(productId: number): Promise<void>;
  deleteMany(productIds: readonly number[]): Promise<void>;
  reset(): Promise<void>;
}

function toSearchParams(query: ProductQuery): URLSearchParams {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
  });

  if (query.q !== undefined) {
    searchParams.set("q", query.q);
  }
  if (query.categories.length > 0) {
    searchParams.set("categories", query.categories.join(","));
  }
  if (query.stockStatuses.length > 0) {
    searchParams.set("stockStatuses", query.stockStatuses.join(","));
  }
  if (query.minPrice !== undefined) {
    searchParams.set("minPrice", String(query.minPrice));
  }
  if (query.maxPrice !== undefined) {
    searchParams.set("maxPrice", String(query.maxPrice));
  }
  if (query.sort !== undefined) {
    searchParams.set("sort", query.sort);
    searchParams.set("direction", query.direction ?? "asc");
  }

  return searchParams;
}

export function createProductApi(client: KyInstance = http): ProductApi {
  return {
    list(query) {
      return client.get("products", { searchParams: toSearchParams(query) }).json();
    },
    get(productId) {
      return client.get(`products/${productId}`).json();
    },
    update(productId, values) {
      return client.put(`products/${productId}`, { json: values }).json();
    },
    async updateStatus(productIds, status) {
      await client.post("products/batch-status", {
        json: { productIds, status },
      });
    },
    listCategories() {
      return client.get("categories").json();
    },
    async delete(productId) {
      await client.delete(`products/${productId}`);
    },
    async deleteMany(productIds) {
      await client.post("products/batch-delete", {
        json: { productIds },
      });
    },
    async reset() {
      await client.post("product-management/reset");
    },
  };
}

export const productApi = createProductApi();
