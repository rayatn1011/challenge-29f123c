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

export function ProductTableLoading() {
  return (
    <div className="flex min-w-0 flex-col gap-4" aria-busy="true">
      <Table aria-label="商品列表" className="min-w-240">
        <TableHeader>
          <TableRow>
            {productTableColumnLabelsInOrder.map((header) => (
              <TableHead key={header}>{header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 10 }, (_, rowIndex) => (
            <TableRow key={rowIndex} aria-label="載入商品">
              {productTableColumnLabelsInOrder.map((header) => (
                <TableCell key={header}>
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
