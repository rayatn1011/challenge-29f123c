import { z } from "zod";

import { getStockStatus, stockStatuses, type ProductRecord, type StockStatus } from "./product";
import { isCategoryId } from "./product-fixtures";

export const productSorts = ["price", "stock", "sales"] as const;
export type ProductSort = (typeof productSorts)[number];

export const sortDirections = ["asc", "desc"] as const;
export type SortDirection = (typeof sortDirections)[number];

export const productPageSizes = [10, 20, 50] as const;
export type ProductPageSize = (typeof productPageSizes)[number];

export interface ProductQuery {
  q?: string;
  categories: number[];
  stockStatuses: StockStatus[];
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  direction?: SortDirection;
  page: number;
  pageSize: ProductPageSize;
}

export interface ProductSearchParams {
  q?: string;
  categories?: string;
  stockStatuses?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  direction?: SortDirection;
  page?: number;
  pageSize?: ProductPageSize;
}

export interface ProductQueryResult {
  items: ProductRecord[];
  total: number;
  page: number;
  pageSize: ProductPageSize;
  totalPages: number;
}

export function hasProductFilters(query: ProductQuery): boolean {
  return (
    query.q !== undefined ||
    query.categories.length > 0 ||
    query.stockStatuses.length > 0 ||
    query.minPrice !== undefined ||
    query.maxPrice !== undefined
  );
}

export function hasProductListConditions(query: ProductQuery): boolean {
  return hasProductFilters(query) || query.sort !== undefined || query.page > 1;
}

export function clearProductListConditions(query: ProductQuery): ProductQuery {
  return {
    categories: [],
    stockStatuses: [],
    page: 1,
    pageSize: query.pageSize,
  };
}

const productQueryInputSchema = z.record(z.string(), z.unknown()).catch({});
const stockStatusSet = new Set<string>(stockStatuses);

function parseNonnegativeInteger(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
  }

  if (typeof value !== "string" || !/^(0|[1-9]\d*)$/.test(value)) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function parseCategoryFacet(value: unknown): number[] {
  if (typeof value !== "string" && typeof value !== "number") {
    return [];
  }

  return [
    ...new Set(
      String(value)
        .split(",")
        .map((entry) => parseNonnegativeInteger(entry.trim()))
        .filter((categoryId): categoryId is number => {
          return categoryId !== undefined && isCategoryId(categoryId);
        }),
    ),
  ];
}

function parseStockStatusFacet(value: unknown): StockStatus[] {
  if (typeof value !== "string") {
    return [];
  }

  return [
    ...new Set(
      value
        .split(",")
        .map((entry) => entry.trim())
        .filter((stockStatus): stockStatus is StockStatus => stockStatusSet.has(stockStatus)),
    ),
  ];
}

function parseSort(value: unknown): ProductSort | undefined {
  return value === "price" || value === "stock" || value === "sales" ? value : undefined;
}

function parsePageSize(value: unknown): ProductPageSize {
  const pageSize = parseNonnegativeInteger(value);
  return pageSize === 10 || pageSize === 20 || pageSize === 50 ? pageSize : 10;
}

export function normalizeProductQuery(input: unknown): ProductQuery {
  const rawQuery = productQueryInputSchema.parse(input);
  const q = typeof rawQuery.q === "string" ? rawQuery.q.trim() : "";
  const minPrice = parseNonnegativeInteger(rawQuery.minPrice);
  const maxPrice = parseNonnegativeInteger(rawQuery.maxPrice);
  const hasInvalidPriceRange =
    minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice;
  const sort = parseSort(rawQuery.sort);
  const parsedPage = parseNonnegativeInteger(rawQuery.page);
  const query: ProductQuery = {
    categories: parseCategoryFacet(rawQuery.categories),
    stockStatuses: parseStockStatusFacet(rawQuery.stockStatuses),
    page: parsedPage !== undefined && parsedPage > 0 ? parsedPage : 1,
    pageSize: parsePageSize(rawQuery.pageSize),
  };

  if (q) {
    query.q = q;
  }

  if (!hasInvalidPriceRange) {
    if (minPrice !== undefined) {
      query.minPrice = minPrice;
    }
    if (maxPrice !== undefined) {
      query.maxPrice = maxPrice;
    }
  }

  if (sort) {
    query.sort = sort;
    query.direction = rawQuery.direction === "desc" ? "desc" : "asc";
  }

  return query;
}

export function toProductSearchParams(query: ProductQuery): ProductSearchParams {
  const search: ProductSearchParams = {};

  if (query.q !== undefined) {
    search.q = query.q;
  }
  if (query.categories.length > 0) {
    search.categories = query.categories.join(",");
  }
  if (query.stockStatuses.length > 0) {
    search.stockStatuses = query.stockStatuses.join(",");
  }
  if (query.minPrice !== undefined) {
    search.minPrice = query.minPrice;
  }
  if (query.maxPrice !== undefined) {
    search.maxPrice = query.maxPrice;
  }
  if (query.sort !== undefined) {
    search.sort = query.sort;
    search.direction = query.direction ?? "asc";
  }
  if (query.page > 1) {
    search.page = query.page;
  }
  if (query.pageSize !== 10) {
    search.pageSize = query.pageSize;
  }

  return search;
}

export const productSearchSchema = z.unknown().transform((input): ProductSearchParams => {
  const routeInput = productQueryInputSchema.parse(input);
  const q =
    routeInput.q === null || typeof routeInput.q === "number" || typeof routeInput.q === "boolean"
      ? String(routeInput.q)
      : routeInput.q;

  return toProductSearchParams(
    normalizeProductQuery({
      ...routeInput,
      q,
    }),
  );
});

export function queryProducts(
  products: readonly ProductRecord[],
  query: ProductQuery,
): ProductQueryResult {
  const searchTerm = query.q?.toLocaleLowerCase("zh-TW");
  const items = products.filter((product) => {
    const matchesSearch =
      searchTerm === undefined || product.name.toLocaleLowerCase("zh-TW").includes(searchTerm);
    const matchesCategory =
      query.categories.length === 0 || query.categories.includes(product.categoryId);
    const matchesStockStatus =
      query.stockStatuses.length === 0 ||
      query.stockStatuses.includes(getStockStatus(product.stock, product.lowStockThreshold));
    const matchesMinimumPrice = query.minPrice === undefined || product.price >= query.minPrice;
    const matchesMaximumPrice = query.maxPrice === undefined || product.price <= query.maxPrice;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStockStatus &&
      matchesMinimumPrice &&
      matchesMaximumPrice
    );
  });
  const sortDirection = query.direction === "desc" ? -1 : 1;

  items.sort((left, right) => {
    if (!query.sort) {
      return left.id - right.id;
    }

    const fieldDifference = left[query.sort] - right[query.sort];
    return fieldDifference === 0 ? left.id - right.id : fieldDifference * sortDirection;
  });
  const total = items.length;
  const totalPages = Math.ceil(total / query.pageSize);
  const page = totalPages === 0 ? 1 : Math.min(query.page, totalPages);
  const pageStart = (page - 1) * query.pageSize;

  return {
    items: items.slice(pageStart, pageStart + query.pageSize),
    total,
    page,
    pageSize: query.pageSize,
    totalPages,
  };
}
