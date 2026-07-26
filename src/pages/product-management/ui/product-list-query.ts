import type { ProductQuery } from "../model/product-query";

export type ProductQueryChange = (query: ProductQuery, options?: { replace?: boolean }) => void;
