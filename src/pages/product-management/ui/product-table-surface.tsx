import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib";
import { Table, TableBody, TableHeader } from "@/shared/ui";

import { ProductTableColumnGroup } from "./product-table-column-group";
import { ProductTableScrollArea } from "./product-table-scroll-area";

interface ProductTableSurfaceProps {
  bodyRows: ReactNode;
  headerRows: ReactNode;
  scrollAreaRef?: ComponentProps<typeof ProductTableScrollArea>["ref"];
  tableClassName?: string;
}

export function ProductTableSurface({
  bodyRows,
  headerRows,
  scrollAreaRef,
  tableClassName,
}: ProductTableSurfaceProps) {
  return (
    <ProductTableScrollArea ref={scrollAreaRef}>
      <Table aria-label="商品列表" className={cn("min-w-240 table-fixed", tableClassName)}>
        <ProductTableColumnGroup />
        <TableHeader className="sticky top-0 z-10 bg-background">{headerRows}</TableHeader>
        <TableBody>{bodyRows}</TableBody>
      </Table>
    </ProductTableScrollArea>
  );
}
