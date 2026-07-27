import {
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/shared/lib";
import {
  Button,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/ui";

import type { ProductQuery } from "../model/product-query";
import type { ProductQueryChange } from "./product-list-query";

const pageSizeOptions = [
  { label: "10", value: 10 },
  { label: "20", value: 20 },
  { label: "50", value: 50 },
];

const productListPaginationClassName = "flex min-h-9 flex-wrap items-center justify-between gap-3";

export function ProductListPaginationLoading() {
  return (
    <div
      data-slot="product-list-pagination"
      aria-hidden="true"
      className={productListPaginationClassName}
    >
      <Skeleton className="h-5 w-28" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-18" />
        <Skeleton className="hidden size-8 lg:block" />
        <Skeleton className="size-8" />
        <Skeleton className="size-8" />
        <Skeleton className="hidden size-8 lg:block" />
      </div>
    </div>
  );
}

interface PaginationIconButtonProps {
  className?: string;
  disabled: boolean;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

function PaginationIconButton({
  className,
  disabled,
  icon: Icon,
  label,
  onClick,
}: PaginationIconButtonProps) {
  if (disabled) {
    return (
      <Tooltip>
        <TooltipTrigger render={<span className={cn("inline-flex", className)} />}>
          <Button variant="outline" size="icon-sm" aria-label={label} disabled>
            <Icon data-icon="inline-start" aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={label}
            className={className}
            onClick={onClick}
          />
        }
      >
        <Icon data-icon="inline-start" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

interface ProductListPaginationProps {
  page: number;
  pageSize: number;
  query: ProductQuery;
  total: number;
  onQueryChange: ProductQueryChange;
}

export function ProductListPagination({
  page,
  pageSize,
  query,
  total,
  onQueryChange,
}: ProductListPaginationProps) {
  const totalPages = Math.ceil(total / pageSize);
  const hasResults = total > 0;

  return (
    <TooltipProvider>
      <nav
        data-slot="product-list-pagination"
        aria-label="商品列表分頁"
        className={productListPaginationClassName}
      >
        <p className="text-sm text-muted-foreground">
          {hasResults ? `第 ${page} 頁，共 ${totalPages} 頁` : "0 筆結果"}
        </p>
        <div className="flex items-center gap-2">
          <Select
            items={pageSizeOptions}
            value={pageSize}
            onValueChange={(nextPageSize) => {
              if (nextPageSize === 10 || nextPageSize === 20 || nextPageSize === 50) {
                onQueryChange({
                  ...query,
                  page: 1,
                  pageSize: nextPageSize,
                });
              }
            }}
          >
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
          <PaginationIconButton
            label="第一頁"
            icon={ChevronsLeftIcon}
            className="hidden lg:inline-flex"
            disabled={!hasResults || page <= 1}
            onClick={() => onQueryChange({ ...query, page: 1 })}
          />
          <PaginationIconButton
            label="上一頁"
            icon={ChevronLeftIcon}
            disabled={!hasResults || page <= 1}
            onClick={() => onQueryChange({ ...query, page: Math.max(1, page - 1) })}
          />
          <PaginationIconButton
            label="下一頁"
            icon={ChevronRightIcon}
            disabled={!hasResults || page >= totalPages}
            onClick={() =>
              onQueryChange({
                ...query,
                page: Math.min(totalPages, page + 1),
              })
            }
          />
          <PaginationIconButton
            label="最後一頁"
            icon={ChevronsRightIcon}
            className="hidden lg:inline-flex"
            disabled={!hasResults || page >= totalPages}
            onClick={() => onQueryChange({ ...query, page: totalPages })}
          />
        </div>
      </nav>
    </TooltipProvider>
  );
}
