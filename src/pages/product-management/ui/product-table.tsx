import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, MoreHorizontalIcon } from "lucide-react";
import { useMemo } from "react";

import { cn } from "@/shared/lib";
import {
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui";

import { getStockStatus, type Category, type ProductDto } from "../model/product";
import type { ProductQuery, ProductSort } from "../model/product-query";
import { ProductImage } from "./product-image";
import { ProductListPagination } from "./product-list-pagination";
import type { ProductQueryChange } from "./product-list-query";
import { ProductListToolbar, productStockStatusCopy } from "./product-list-toolbar";

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount).replace("$", "NT$");
}

function ProductThumbnail({ product }: { product: ProductDto }) {
  return (
    <ProductImage
      key={product.images[0]}
      alt={product.name}
      className="size-10 shrink-0 rounded-md object-cover"
      fallbackClassName="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
      fallbackLabel={product.name}
      src={product.images[0]}
    />
  );
}

function ProductNameCell({ product }: { product: ProductDto }) {
  return (
    <div className="flex min-w-52 items-center gap-3">
      <ProductThumbnail product={product} />
      <span className="max-w-52 truncate font-medium">{product.name}</span>
    </div>
  );
}

function PriceCell({ product }: { product: ProductDto }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span>{formatCurrency(product.price)}</span>
      {product.originalPrice === undefined ? null : (
        <s className="text-xs text-muted-foreground">{formatCurrency(product.originalPrice)}</s>
      )}
    </div>
  );
}

function StockCell({ product }: { product: ProductDto }) {
  const stockStatus = getStockStatus(product.stock, product.lowStockThreshold);

  return (
    <div className="flex flex-col items-start gap-1">
      <span>{product.stock}</span>
      <Badge variant={stockStatus === "out-of-stock" ? "destructive" : "secondary"}>
        {productStockStatusCopy[stockStatus]}
      </Badge>
    </div>
  );
}

function ProductActions({
  product,
  onEdit,
}: {
  product: ProductDto;
  onEdit: (productId: number) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`${product.name} 操作`} />}
      >
        <MoreHorizontalIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onEdit(product.id)}>編輯</DropdownMenuItem>
          <DropdownMenuItem disabled variant="destructive">
            刪除
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ProductSortHeaderProps {
  label: string;
  query: ProductQuery;
  sort: ProductSort;
  onQueryChange: ProductQueryChange;
}

function ProductSortHeader({ label, query, sort, onQueryChange }: ProductSortHeaderProps) {
  const direction = query.sort === sort ? query.direction : undefined;
  const stateCopy = direction === "asc" ? "升冪" : direction === "desc" ? "降冪" : "未排序";
  const SortIcon =
    direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ArrowUpDownIcon;

  function cycleSort() {
    const nextQuery = { ...query, page: 1 };

    if (direction === undefined) {
      nextQuery.sort = sort;
      nextQuery.direction = "asc";
    } else if (direction === "asc") {
      nextQuery.direction = "desc";
    } else {
      delete nextQuery.sort;
      delete nextQuery.direction;
    }

    onQueryChange(nextQuery);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={`依${label}排序，目前${stateCopy}`}
      onClick={cycleSort}
    >
      {label}
      <SortIcon data-icon="inline-end" aria-hidden="true" />
    </Button>
  );
}

function createProductColumns(
  query: ProductQuery,
  onQueryChange: ProductQueryChange,
  onEdit: (productId: number) => void,
): ColumnDef<ProductDto>[] {
  return [
    {
      id: "selection",
      header: () => (
        <div className="flex items-center gap-2">
          <Checkbox disabled aria-label="選取本頁全部商品" />
          <span className="sr-only">選取</span>
        </div>
      ),
      cell: ({ row }) => <Checkbox disabled aria-label={`選取 ${row.original.name}`} />,
    },
    {
      accessorKey: "name",
      header: "商品",
      cell: ({ row }) => <ProductNameCell product={row.original} />,
    },
    {
      accessorKey: "category",
      header: "分類",
      cell: ({ row }) => row.original.category.name,
    },
    {
      accessorKey: "price",
      header: () => (
        <ProductSortHeader label="價格" sort="price" query={query} onQueryChange={onQueryChange} />
      ),
      cell: ({ row }) => <PriceCell product={row.original} />,
    },
    {
      accessorKey: "stock",
      header: () => (
        <ProductSortHeader label="庫存" sort="stock" query={query} onQueryChange={onQueryChange} />
      ),
      cell: ({ row }) => <StockCell product={row.original} />,
    },
    {
      accessorKey: "sales",
      header: () => (
        <ProductSortHeader label="銷量" sort="sales" query={query} onQueryChange={onQueryChange} />
      ),
    },
    {
      accessorKey: "status",
      header: "商品狀態",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "active" ? "default" : "outline"}>
          {row.original.status === "active" ? "上架" : "下架"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "操作",
      cell: ({ row }) => <ProductActions product={row.original} onEdit={onEdit} />,
    },
  ];
}

interface ProductTableProps {
  categories: Category[];
  isTransitioning: boolean;
  products: ProductDto[];
  total: number;
  page: number;
  pageSize: number;
  query: ProductQuery;
  onQueryChange: ProductQueryChange;
  onEdit: (productId: number) => void;
}

export function ProductTable({
  categories,
  isTransitioning,
  products,
  total,
  page,
  pageSize,
  query,
  onQueryChange,
  onEdit,
}: ProductTableProps) {
  const columns = useMemo(
    () => createProductColumns(query, onQueryChange, onEdit),
    [onEdit, onQueryChange, query],
  );
  const pagination: PaginationState = {
    pageIndex: page - 1,
    pageSize,
  };
  const rowSelection: RowSelectionState = {};
  const table = useReactTable({
    columns,
    data: products,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (product) => String(product.id),
    manualPagination: true,
    manualSorting: true,
    rowCount: total,
    state: {
      pagination,
      rowSelection,
    },
  });
  return (
    <div
      data-slot="product-table"
      aria-busy={isTransitioning}
      className="flex min-w-0 flex-col gap-4"
    >
      <ProductListToolbar
        categories={categories}
        isTransitioning={isTransitioning}
        query={query}
        onQueryChange={onQueryChange}
      />
      <div
        inert={isTransitioning}
        className={cn(
          "flex min-w-0 flex-col gap-4 transition-opacity",
          isTransitioning && "pointer-events-none opacity-60",
        )}
      >
        <p className="text-sm text-muted-foreground md:sr-only">可左右滑動查看完整商品欄位</p>
        <Table aria-label="商品列表" className="min-w-240">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <ProductListPagination
          page={page}
          pageSize={pageSize}
          query={query}
          total={total}
          onQueryChange={onQueryChange}
        />
      </div>
    </div>
  );
}
