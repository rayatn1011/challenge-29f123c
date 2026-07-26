import { useQuery } from "@tanstack/react-query";

import { Spinner } from "@/shared/ui";

import { productApi } from "../api/product-api";
import { normalizeProductQuery } from "../model/product-query";
import { ProductTable } from "./product-table";

export function ProductManagementPage() {
  const query = normalizeProductQuery({});
  const products = useQuery({
    queryKey: ["product-management", "products", query],
    queryFn: () => productApi.list(query),
  });

  return (
    <section aria-labelledby="page-title" className="flex min-w-0 flex-1 flex-col gap-4 p-4">
      {products.data === undefined ? (
        <div className="flex flex-1 items-center justify-center">
          <Spinner aria-label="載入商品" />
        </div>
      ) : (
        <ProductTable
          products={products.data.items}
          total={products.data.total}
          page={products.data.page}
          pageSize={products.data.pageSize}
        />
      )}
    </section>
  );
}
