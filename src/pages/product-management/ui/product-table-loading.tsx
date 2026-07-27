import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui";

import { productTableColumnLabelsInOrder } from "./product-table-columns";
import { ProductTableScrollArea } from "./product-table-scroll-area";

export function ProductTableLoading() {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4" aria-busy="true">
      <ProductTableScrollArea layout="loading">
        <Table aria-label="商品列表" className="min-w-240">
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow className="h-10">
              {productTableColumnLabelsInOrder.map((header) => (
                <TableHead key={header} className="last:pr-4">
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 10 }, (_, rowIndex) => (
              <TableRow key={rowIndex} aria-label="載入商品" className="h-16">
                {productTableColumnLabelsInOrder.map((header) => (
                  <TableCell key={header} className="last:pr-4">
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ProductTableScrollArea>
    </div>
  );
}
