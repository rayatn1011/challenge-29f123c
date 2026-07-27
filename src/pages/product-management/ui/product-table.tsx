import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
} from "@tanstack/react-table";
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  MoreHorizontalIcon,
  PackageOpenIcon,
  SearchXIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Spinner,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  toast,
} from "@/shared/ui";

import { productApi } from "../api/product-api";
import { getStockStatus, type Category, type ProductDto } from "../model/product";
import {
  clearProductListConditions,
  hasProductFilters,
  type ProductQuery,
  type ProductSort,
} from "../model/product-query";
import { ProductDeleteDialog, type ProductDeleteTarget } from "./product-delete-dialog";
import { ProductImage } from "./product-image";
import { ProductListPagination } from "./product-list-pagination";
import type { ProductQueryChange } from "./product-list-query";
import { ProductListToolbar, productStockStatusCopy } from "./product-list-toolbar";
import { productTableColumnLabels } from "./product-table-columns";
import { ProductTableScrollArea } from "./product-table-scroll-area";

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount).replace("$", "NT$");
}

function showMutationFailureToast() {
  toast.add({
    title: "操作失敗",
    description: "商品資料未變更，請稍後重試。",
    type: "error",
  });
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
    <Badge
      variant={
        stockStatus === "out-of-stock" || stockStatus === "low-stock" ? "destructive" : "secondary"
      }
    >
      {`${productStockStatusCopy[stockStatus]}: ${product.stock}`}
    </Badge>
  );
}

function ProductActions({
  product,
  onDelete,
  onEdit,
}: {
  product: ProductDto;
  onDelete: (product: ProductDto) => void;
  onEdit: (productId: number) => void;
}) {
  const actionLabel = `${product.name} 操作`;

  return (
    <TooltipProvider>
      <DropdownMenu>
        <Tooltip>
          <DropdownMenuTrigger
            render={
              <TooltipTrigger
                render={<Button variant="ghost" size="icon-sm" aria-label={actionLabel} />}
              />
            }
          >
            <MoreHorizontalIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <TooltipContent>{actionLabel}</TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => onEdit(product.id)}>編輯</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(product)}>
              刪除
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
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
      className="px-0"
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
  onDelete: (product: ProductDto) => void,
  onEdit: (productId: number) => void,
): ColumnDef<ProductDto>[] {
  return [
    {
      id: "selection",
      header: ({ table }) => (
        <div className="flex items-center gap-2">
          <Checkbox
            aria-label="選取本頁全部商品"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
          />
          <span className="sr-only">{productTableColumnLabels.selection}</span>
        </div>
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={`選取 ${row.original.name}`}
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(checked)}
        />
      ),
    },
    {
      accessorKey: "name",
      header: productTableColumnLabels.product,
      cell: ({ row }) => <ProductNameCell product={row.original} />,
    },
    {
      accessorKey: "category",
      header: productTableColumnLabels.category,
      cell: ({ row }) => row.original.category.name,
    },
    {
      accessorKey: "price",
      header: () => (
        <ProductSortHeader
          label={productTableColumnLabels.price}
          sort="price"
          query={query}
          onQueryChange={onQueryChange}
        />
      ),
      cell: ({ row }) => <PriceCell product={row.original} />,
    },
    {
      accessorKey: "stock",
      header: () => (
        <ProductSortHeader
          label={productTableColumnLabels.stock}
          sort="stock"
          query={query}
          onQueryChange={onQueryChange}
        />
      ),
      cell: ({ row }) => <StockCell product={row.original} />,
    },
    {
      accessorKey: "sales",
      header: () => (
        <ProductSortHeader
          label={productTableColumnLabels.sales}
          sort="sales"
          query={query}
          onQueryChange={onQueryChange}
        />
      ),
    },
    {
      accessorKey: "status",
      header: productTableColumnLabels.status,
      cell: ({ row }) => (
        <Badge variant={row.original.status === "active" ? "default" : "outline"}>
          {row.original.status === "active" ? "上架" : "下架"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: productTableColumnLabels.actions,
      cell: ({ row }) => (
        <ProductActions product={row.original} onDelete={onDelete} onEdit={onEdit} />
      ),
    },
  ];
}

function ProductNoMatches({ onClear }: { onClear: () => void }) {
  return (
    <Empty className="py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>找不到符合條件的商品</EmptyTitle>
        <EmptyDescription>請調整搜尋或篩選條件後再試一次。</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" variant="outline" onClick={onClear}>
          清除全部條件
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function ProductCatalogEmpty() {
  return (
    <Empty className="py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PackageOpenIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>目前沒有商品</EmptyTitle>
        <EmptyDescription>商品目錄目前是空的。</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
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
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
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
  rowSelection,
  onRowSelectionChange,
}: ProductTableProps) {
  const queryClient = useQueryClient();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDeleteTarget | null>(null);
  const columns = useMemo(
    () =>
      createProductColumns(
        query,
        onQueryChange,
        (product) => setDeleteTarget({ kind: "single", product }),
        onEdit,
      ),
    [onEdit, onQueryChange, query],
  );
  const pagination: PaginationState = {
    pageIndex: page - 1,
    pageSize,
  };
  const table = useReactTable({
    columns,
    data: products,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (product) => String(product.id),
    manualPagination: true,
    manualSorting: true,
    onRowSelectionChange,
    rowCount: total,
    state: {
      pagination,
      rowSelection,
    },
  });
  const statusMutation = useMutation({
    mutationFn: ({
      productIds,
      status,
    }: {
      productIds: readonly number[];
      status: ProductDto["status"];
    }) => productApi.updateStatus(productIds, status),
    onSuccess: async (_, { productIds, status }) => {
      onRowSelectionChange({});
      await queryClient.invalidateQueries({
        queryKey: ["product-management", "products"],
      });
      toast.add({
        title: "商品狀態已更新",
        description: `已將 ${productIds.length} 件商品${status === "active" ? "上架" : "下架"}。`,
        type: "success",
      });
    },
    onError: showMutationFailureToast,
  });
  const deleteMutation = useMutation({
    mutationFn: async (target: ProductDeleteTarget) => {
      if (target.kind === "single") {
        await productApi.delete(target.product.id);
        return;
      }

      await productApi.deleteMany(target.products.map(({ id }) => id));
    },
    onSuccess: async (_, target) => {
      onRowSelectionChange({});
      setDeleteTarget(null);
      await queryClient.invalidateQueries({
        queryKey: ["product-management", "products"],
      });
      toast.add({
        title: "商品已刪除",
        description:
          target.kind === "single"
            ? `${target.product.name} 已永久刪除。`
            : `已永久刪除 ${target.products.length} 件商品。`,
        type: "success",
      });
    },
    onError: showMutationFailureToast,
  });
  const selectedProducts = table.getSelectedRowModel().rows.map((row) => row.original);
  const hasProductConditions = hasProductFilters(query);

  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );
    viewport?.scrollTo({ top: 0 });
  }, [query]);

  function updateSelectedStatus(status: ProductDto["status"]) {
    statusMutation.mutate({
      productIds: selectedProducts.map(({ id }) => id),
      status,
    });
  }

  return (
    <div
      data-slot="product-table"
      aria-busy={isTransitioning}
      className="flex min-h-0 min-w-0 flex-1 flex-col gap-4"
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
          "flex min-h-0 min-w-0 flex-1 flex-col gap-4 transition-opacity",
          isTransitioning && "pointer-events-none opacity-60",
        )}
      >
        <p className="shrink-0 text-sm text-muted-foreground md:sr-only">
          可左右滑動查看完整商品欄位
        </p>
        <ProductTableScrollArea ref={scrollAreaRef} layout="list">
          <Table
            aria-label="商品列表"
            className={cn("min-w-240", products.length === 0 && "h-full")}
          >
            <TableHeader className="sticky top-0 z-10 bg-background">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="h-10">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="last:pr-4">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow className="h-full">
                  <TableCell colSpan={columns.length} className="last:pr-4">
                    {hasProductConditions ? (
                      <ProductNoMatches
                        onClear={() => onQueryChange(clearProductListConditions(query))}
                      />
                    ) : (
                      <ProductCatalogEmpty />
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="h-16">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="last:pr-4">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ProductTableScrollArea>
        <ProductListPagination
          page={page}
          pageSize={pageSize}
          query={query}
          total={total}
          onQueryChange={onQueryChange}
        />
      </div>
      {selectedProducts.length > 0 ? (
        <div
          role="toolbar"
          aria-label="已選商品操作"
          className="fixed right-4 bottom-4 left-4 z-40 flex flex-wrap items-center justify-center gap-2 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg sm:right-auto sm:left-1/2 sm:-translate-x-1/2 sm:flex-nowrap sm:gap-3"
        >
          <p className="whitespace-nowrap text-sm font-medium">
            已選 {selectedProducts.length} 件商品
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={statusMutation.isPending}
            onClick={() => onRowSelectionChange({})}
          >
            清除選取
          </Button>
          <Button
            size="sm"
            disabled={statusMutation.isPending}
            onClick={() => updateSelectedStatus("active")}
          >
            {statusMutation.isPending && statusMutation.variables.status === "active" ? (
              <Spinner data-icon="inline-start" aria-label="批次上架商品" />
            ) : null}
            上架
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={statusMutation.isPending}
            onClick={() => updateSelectedStatus("inactive")}
          >
            {statusMutation.isPending && statusMutation.variables.status === "inactive" ? (
              <Spinner data-icon="inline-start" aria-label="批次下架商品" />
            ) : null}
            下架
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={statusMutation.isPending || deleteMutation.isPending}
            onClick={() => {
              const [firstProduct, ...remainingProducts] = selectedProducts;

              if (firstProduct !== undefined) {
                setDeleteTarget({
                  kind: "batch",
                  products: [firstProduct, ...remainingProducts],
                });
              }
            }}
          >
            刪除
          </Button>
        </div>
      ) : null}
      <ProductDeleteDialog
        isPending={deleteMutation.isPending}
        target={deleteTarget}
        onConfirm={() => {
          if (deleteTarget !== null) {
            deleteMutation.mutate(deleteTarget);
          }
        }}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
