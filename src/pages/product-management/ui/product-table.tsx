import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
} from "@tanstack/react-table";
import {
  BoxesIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ImageOffIcon,
  MoreHorizontalIcon,
  SearchIcon,
  TagsIcon,
  WalletCardsIcon,
  XIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui";

import { getStockStatus, type ProductDto, type StockStatus } from "../model/product";

const currencyFormatter = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount).replace("$", "NT$");
}

const stockStatusCopy = {
  "out-of-stock": "缺貨",
  "low-stock": "低庫存",
  "in-stock": "庫存充足",
} satisfies Record<StockStatus, string>;

const pageSizeOptions = [
  { label: "10", value: 10 },
  { label: "20", value: 20 },
  { label: "50", value: 50 },
];

function ProductTableToolbar() {
  return (
    <div role="toolbar" aria-label="商品列表工具列" className="flex flex-wrap items-center gap-2">
      <InputGroup className="w-full sm:max-w-xs">
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="搜尋商品名稱"
          placeholder="搜尋商品名稱"
          disabled
        />
      </InputGroup>
      <Button variant="outline" disabled aria-label="篩選分類">
        <TagsIcon data-icon="inline-start" aria-hidden="true" />
        分類
      </Button>
      <Button variant="outline" disabled aria-label="篩選庫存狀態">
        <BoxesIcon data-icon="inline-start" aria-hidden="true" />
        庫存狀態
      </Button>
      <Button variant="outline" disabled aria-label="設定價格範圍">
        <WalletCardsIcon data-icon="inline-start" aria-hidden="true" />
        價格範圍
      </Button>
      <Button variant="ghost" disabled aria-label="清除全部條件">
        <XIcon data-icon="inline-start" aria-hidden="true" />
        清除全部
      </Button>
    </div>
  );
}

function ProductThumbnail({ product }: { product: ProductDto }) {
  const [failed, setFailed] = useState(false);

  return failed ? (
    <span
      role="img"
      aria-label={product.name}
      className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
    >
      <ImageOffIcon aria-hidden="true" />
    </span>
  ) : (
    <img
      src={product.images[0]}
      alt={product.name}
      className="size-10 shrink-0 rounded-md object-cover"
      onError={() => setFailed(true)}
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
        {stockStatusCopy[stockStatus]}
      </Badge>
    </div>
  );
}

function ProductActions({ product }: { product: ProductDto }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`${product.name} 操作`} />}
      >
        <MoreHorizontalIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuItem disabled>編輯</DropdownMenuItem>
          <DropdownMenuItem disabled variant="destructive">
            刪除
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function createProductColumns(): ColumnDef<ProductDto>[] {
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
      header: "價格",
      cell: ({ row }) => <PriceCell product={row.original} />,
    },
    {
      accessorKey: "stock",
      header: "庫存",
      cell: ({ row }) => <StockCell product={row.original} />,
    },
    {
      accessorKey: "sales",
      header: "銷量",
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
      cell: ({ row }) => <ProductActions product={row.original} />,
    },
  ];
}

interface ProductTableProps {
  products: ProductDto[];
  total: number;
  page: number;
  pageSize: number;
}

export function ProductTable({ products, total, page, pageSize }: ProductTableProps) {
  const columns = useMemo(createProductColumns, []);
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
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ProductTableToolbar />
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
      <nav aria-label="商品列表分頁" className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          第 {page} 頁，共 {totalPages} 頁
        </p>
        <div className="flex items-center gap-2">
          <Select items={pageSizeOptions} value={pageSize} disabled>
            <SelectTrigger aria-label="每頁顯示筆數">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {pageSizeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon-sm" aria-label="第一頁" disabled>
            <ChevronsLeftIcon aria-hidden="true" />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="上一頁" disabled>
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="下一頁" disabled>
            <ChevronRightIcon aria-hidden="true" />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="最後一頁" disabled>
            <ChevronsRightIcon aria-hidden="true" />
          </Button>
        </div>
      </nav>
    </div>
  );
}
