import { Skeleton, TableCell, TableHead, TableRow } from "@/shared/ui";

import { ProductListFrame } from "./product-list-frame";
import { ProductListPaginationLoading } from "./product-list-pagination";
import { ProductListToolbarLoading } from "./product-list-toolbar";
import { productTableColumnLabelsInOrder } from "./product-table-columns";
import { ProductTableSurface } from "./product-table-surface";

export function ProductTableLoading() {
  return (
    <ProductListFrame
      state="loading"
      toolbar={<ProductListToolbarLoading />}
      pagination={<ProductListPaginationLoading />}
    >
      <ProductTableSurface
        headerRows={
          <TableRow className="h-10">
            {productTableColumnLabelsInOrder.map((header) => (
              <TableHead key={header} className="last:pr-4">
                {header}
              </TableHead>
            ))}
          </TableRow>
        }
        bodyRows={Array.from({ length: 10 }, (_, rowIndex) => (
          <TableRow key={rowIndex} aria-label="載入商品" className="h-16">
            {productTableColumnLabelsInOrder.map((header) => (
              <TableCell key={header} className="last:pr-4">
                <Skeleton className="h-8 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      />
    </ProductListFrame>
  );
}
