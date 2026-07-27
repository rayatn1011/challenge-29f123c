import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { RowSelectionState } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Alert, AlertAction, AlertDescription, AlertTitle, Button, Spinner } from "@/shared/ui";

import { productApi } from "../api/product-api";
import {
  normalizeProductQuery,
  toProductSearchParams,
  type ProductQuery,
  type ProductSearchParams,
} from "../model/product-query";
import { ProductEditSheet } from "./product-edit-sheet";
import { ProductTable } from "./product-table";
import { ProductTableLoading } from "./product-table-loading";

interface ProductManagementPageProps {
  search: ProductSearchParams;
  onSearchChange: (search: ProductSearchParams, options?: { replace?: boolean }) => void;
}

export function ProductManagementPage({ search, onSearchChange }: ProductManagementPageProps) {
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const query = useMemo(() => normalizeProductQuery(search), [search]);
  const handleQueryChange = useCallback(
    (nextQuery: ProductQuery, options?: { replace?: boolean }) => {
      onSearchChange(toProductSearchParams(nextQuery), options);
    },
    [onSearchChange],
  );
  const products = useQuery({
    queryKey: ["product-management", "products", query],
    queryFn: () => productApi.list(query),
    placeholderData: keepPreviousData,
    retry: false,
  });
  const categories = useQuery({
    queryKey: ["product-management", "categories"],
    queryFn: () => productApi.listCategories(),
    retry: false,
  });
  const hasListError =
    (products.isError && products.data === undefined) ||
    (categories.isError && categories.data === undefined);
  const isRetryingList = products.isFetching || categories.isFetching;

  useEffect(() => {
    setRowSelection({});
  }, [query]);

  useEffect(() => {
    function clearSelection(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setRowSelection({});
      }
    }

    document.addEventListener("keydown", clearSelection);
    return () => document.removeEventListener("keydown", clearSelection);
  }, []);

  useEffect(() => {
    if (
      products.data !== undefined &&
      !products.isPlaceholderData &&
      products.data.page !== query.page
    ) {
      onSearchChange(
        toProductSearchParams({
          ...query,
          page: products.data.page,
        }),
        { replace: true },
      );
    }
  }, [onSearchChange, products.data, products.isPlaceholderData, query]);

  return (
    <section
      aria-labelledby="page-title"
      className="flex min-h-[calc(100svh-6rem)] min-w-0 flex-1 flex-col gap-4 p-4"
    >
      {hasListError ? (
        <Alert variant="destructive">
          <AlertTitle>無法載入商品列表</AlertTitle>
          <AlertDescription>商品資料目前無法取得，請確認連線後重試。</AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              aria-label="重試載入商品列表"
              disabled={isRetryingList}
              onClick={() => {
                void Promise.all([products.refetch(), categories.refetch()]);
              }}
            >
              {isRetryingList ? (
                <Spinner data-icon="inline-start" aria-label="重新載入商品列表" />
              ) : null}
              重試
            </Button>
          </AlertAction>
        </Alert>
      ) : products.data === undefined ? (
        <ProductTableLoading />
      ) : (
        <ProductTable
          products={products.data.items}
          total={products.data.total}
          page={products.data.page}
          pageSize={products.data.pageSize}
          query={query}
          onQueryChange={handleQueryChange}
          categories={categories.data ?? []}
          isTransitioning={products.isFetching && products.data !== undefined}
          onEdit={setEditingProductId}
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
        />
      )}
      <ProductEditSheet
        categories={categories.data ?? []}
        products={products.data?.items ?? []}
        productId={editingProductId}
        onProductIdChange={setEditingProductId}
      />
    </section>
  );
}
