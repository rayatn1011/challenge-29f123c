import Dexie, { type EntityTable } from "dexie";

import {
  toProductDto,
  type Category,
  type ProductDto,
  type ProductRecord,
  type ProductStatus,
} from "../model/product";
import { categoryFixtures, productFixtures } from "../model/product-fixtures";
import type { ProductFormValues } from "../model/product-form";
import { queryProducts, type ProductQuery } from "../model/product-query";

const defaultDatabaseName = "challenge-29f123c-product-management";

class ProductManagementDatabase extends Dexie {
  products!: EntityTable<ProductRecord, "id">;
  categories!: EntityTable<Category, "id">;

  constructor(databaseName: string) {
    super(databaseName);

    this.version(1).stores({
      products: "id, name, categoryId, price, stock, sales, status",
      categories: "id",
    });

    this.on("populate", () => {
      return Promise.all([
        this.products.bulkAdd(productFixtures.map((product) => ({ ...product }))),
        this.categories.bulkAdd(categoryFixtures.map((category) => ({ ...category }))),
      ]);
    });
  }
}

export interface ProductListResult {
  items: ProductDto[];
  total: number;
  page: number;
  pageSize: ProductQuery["pageSize"];
  totalPages: number;
}

export interface ProductRepository {
  list(query: ProductQuery): Promise<ProductListResult>;
  get(productId: number): Promise<ProductDto | undefined>;
  update(productId: number, values: ProductFormValues): Promise<ProductDto | undefined>;
  updateStatus(productIds: readonly number[], status: ProductStatus): Promise<void>;
  listCategories(): Promise<Category[]>;
  delete(productId: number): Promise<boolean>;
  deleteMany(productIds: readonly number[]): Promise<void>;
  reset(): Promise<void>;
  close(): void;
}

export interface CreateProductRepositoryOptions {
  databaseName?: string;
  now?: () => Date;
}

export class ProductCategoryNotFoundError extends Error {
  constructor(categoryId: number) {
    super(`Category ${categoryId} does not exist.`);
    this.name = "ProductCategoryNotFoundError";
  }
}

export class ProductNotFoundError extends Error {
  constructor(productId: number) {
    super(`Product ${productId} does not exist.`);
    this.name = "ProductNotFoundError";
  }
}

export function createProductRepository(
  options: CreateProductRepositoryOptions = {},
): ProductRepository {
  const database = new ProductManagementDatabase(options.databaseName ?? defaultDatabaseName);
  const now = options.now ?? (() => new Date());

  async function getRequestedProducts(productIds: readonly number[]): Promise<{
    productIds: number[];
    products: ProductRecord[];
  }> {
    const uniqueProductIds = [...new Set(productIds)];
    const requestedProducts = await database.products.bulkGet(uniqueProductIds);
    const missingProductIndex = requestedProducts.findIndex((product) => product === undefined);

    if (missingProductIndex !== -1) {
      throw new ProductNotFoundError(uniqueProductIds[missingProductIndex]!);
    }

    return {
      productIds: uniqueProductIds,
      products: requestedProducts as ProductRecord[],
    };
  }

  return {
    async list(query) {
      const [products, categories] = await database.transaction(
        "r",
        [database.products, database.categories],
        () => Promise.all([database.products.toArray(), database.categories.toArray()]),
      );
      const result = queryProducts(products, query);

      return {
        ...result,
        items: result.items.map((product) => toProductDto(product, categories)),
      };
    },
    async get(productId) {
      const [product, categories] = await database.transaction(
        "r",
        [database.products, database.categories],
        () => Promise.all([database.products.get(productId), database.categories.toArray()]),
      );

      return product === undefined ? undefined : toProductDto(product, categories);
    },
    async update(productId, values) {
      return database.transaction(
        "rw",
        [database.products, database.categories],
        async (): Promise<ProductDto | undefined> => {
          const [product, category] = await Promise.all([
            database.products.get(productId),
            database.categories.get(values.categoryId),
          ]);

          if (product === undefined) {
            return undefined;
          }
          if (category === undefined) {
            throw new ProductCategoryNotFoundError(values.categoryId);
          }

          const updatedProduct: ProductRecord = {
            ...product,
            name: values.name,
            description: values.description,
            categoryId: values.categoryId,
            price: values.price,
            images: [values.primaryImageUrl],
            stock: values.stock,
            lowStockThreshold: values.lowStockThreshold,
            status: values.status,
            updatedAt: now().toISOString(),
          };

          if (values.originalPrice === undefined) {
            delete updatedProduct.originalPrice;
          } else {
            updatedProduct.originalPrice = values.originalPrice;
          }

          await database.products.put(updatedProduct);
          return toProductDto(updatedProduct, [category]);
        },
      );
    },
    async updateStatus(productIds, status) {
      await database.transaction("rw", database.products, async () => {
        const { products } = await getRequestedProducts(productIds);
        const updatedAt = now().toISOString();
        const changedProducts = products
          .filter((product) => product.status !== status)
          .map((product) => ({
            ...product,
            status,
            updatedAt,
          }));

        if (changedProducts.length > 0) {
          await database.products.bulkPut(changedProducts);
        }
      });
    },
    listCategories() {
      return database.categories.toArray();
    },
    delete(productId) {
      return database.transaction("rw", database.products, async () => {
        const product = await database.products.get(productId);

        if (product === undefined) {
          return false;
        }

        await database.products.delete(productId);
        return true;
      });
    },
    async deleteMany(productIds) {
      await database.transaction("rw", database.products, async () => {
        const requestedProducts = await getRequestedProducts(productIds);
        await database.products.bulkDelete(requestedProducts.productIds);
      });
    },
    async reset() {
      await database.transaction(
        "rw",
        [database.products, database.categories],
        async (): Promise<void> => {
          await Promise.all([database.products.clear(), database.categories.clear()]);
          await Promise.all([
            database.products.bulkAdd(productFixtures.map((product) => ({ ...product }))),
            database.categories.bulkAdd(categoryFixtures.map((category) => ({ ...category }))),
          ]);
        },
      );
    },
    close() {
      database.close();
    },
  };
}

export const productRepository = createProductRepository();
