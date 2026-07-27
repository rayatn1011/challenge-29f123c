import { BoxesIcon, SearchIcon, TagsIcon, WalletCardsIcon, XIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Skeleton,
  Spinner,
} from "@/shared/ui";

import type { Category, StockStatus } from "../model/product";
import {
  clearProductListConditions,
  hasProductListConditions,
  type ProductQuery,
} from "../model/product-query";
import type { ProductQueryChange } from "./product-list-query";

export const productStockStatusCopy = {
  "out-of-stock": "缺貨",
  "low-stock": "低庫存",
  "in-stock": "庫存充足",
} satisfies Record<StockStatus, string>;

const productListToolbarClassName =
  "flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center";
const productListFiltersClassName =
  "flex w-full flex-wrap gap-2 [&>button]:flex-1 sm:w-auto sm:[&>button]:flex-none";

export function ProductListToolbarLoading() {
  return (
    <div
      data-slot="product-list-toolbar"
      aria-hidden="true"
      className={productListToolbarClassName}
    >
      <Skeleton className="h-8 w-full sm:max-w-xs" />
      <div data-slot="product-list-filters" className={productListFiltersClassName}>
        <Skeleton className="h-8 min-w-20 flex-1 sm:w-20 sm:min-w-0 sm:flex-none" />
        <Skeleton className="h-8 min-w-26 flex-1 sm:w-26 sm:min-w-0 sm:flex-none" />
        <Skeleton className="h-8 min-w-24 flex-1 sm:w-24 sm:min-w-0 sm:flex-none" />
        <Skeleton className="h-8 min-w-24 flex-1 sm:w-24 sm:min-w-0 sm:flex-none" />
      </div>
    </div>
  );
}

function parseDraftPrice(value: string): number | undefined {
  if (value === "" || !/^(0|[1-9]\d*)$/.test(value)) {
    return undefined;
  }

  const price = Number(value);
  return Number.isSafeInteger(price) ? price : undefined;
}

interface PriceRangeFilterProps {
  disabled: boolean;
  query: ProductQuery;
  onQueryChange: ProductQueryChange;
}

function PriceRangeFilter({ disabled, query, onQueryChange }: PriceRangeFilterProps) {
  const [open, setOpen] = useState(false);
  const [minimumPrice, setMinimumPrice] = useState(
    query.minPrice === undefined ? "" : String(query.minPrice),
  );
  const [maximumPrice, setMaximumPrice] = useState(
    query.maxPrice === undefined ? "" : String(query.maxPrice),
  );
  const parsedMinimumPrice = parseDraftPrice(minimumPrice);
  const parsedMaximumPrice = parseDraftPrice(maximumPrice);
  const hasInvalidMinimum = minimumPrice !== "" && parsedMinimumPrice === undefined;
  const hasInvalidMaximum = maximumPrice !== "" && parsedMaximumPrice === undefined;
  const hasInvalidRange =
    parsedMinimumPrice !== undefined &&
    parsedMaximumPrice !== undefined &&
    parsedMinimumPrice > parsedMaximumPrice;

  function resetDraft() {
    setMinimumPrice(query.minPrice === undefined ? "" : String(query.minPrice));
    setMaximumPrice(query.maxPrice === undefined ? "" : String(query.maxPrice));
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      resetDraft();
    }
    setOpen(nextOpen);
  }

  function applyPriceRange() {
    const nextQuery = { ...query, page: 1 };

    if (parsedMinimumPrice === undefined) {
      delete nextQuery.minPrice;
    } else {
      nextQuery.minPrice = parsedMinimumPrice;
    }
    if (parsedMaximumPrice === undefined) {
      delete nextQuery.maxPrice;
    } else {
      nextQuery.maxPrice = parsedMaximumPrice;
    }

    onQueryChange(nextQuery);
    setOpen(false);
  }

  function clearPriceRange() {
    const nextQuery = { ...query, page: 1 };
    delete nextQuery.minPrice;
    delete nextQuery.maxPrice;
    onQueryChange(nextQuery);
    setMinimumPrice("");
    setMaximumPrice("");
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={<Button variant="outline" aria-label="設定價格範圍" disabled={disabled} />}
      >
        <WalletCardsIcon data-icon="inline-start" aria-hidden="true" />
        價格範圍
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <PopoverHeader>
          <PopoverTitle>價格範圍</PopoverTitle>
        </PopoverHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            applyPriceRange();
          }}
        >
          <FieldGroup>
            <Field data-invalid={hasInvalidMinimum || hasInvalidRange || undefined}>
              <FieldLabel htmlFor="minimum-product-price">最低價格</FieldLabel>
              <Input
                id="minimum-product-price"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={minimumPrice}
                aria-invalid={hasInvalidMinimum || hasInvalidRange || undefined}
                onChange={(event) => setMinimumPrice(event.currentTarget.value)}
              />
            </Field>
            <Field data-invalid={hasInvalidMaximum || hasInvalidRange || undefined}>
              <FieldLabel htmlFor="maximum-product-price">最高價格</FieldLabel>
              <Input
                id="maximum-product-price"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={maximumPrice}
                aria-invalid={hasInvalidMaximum || hasInvalidRange || undefined}
                onChange={(event) => setMaximumPrice(event.currentTarget.value)}
              />
            </Field>
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              aria-label="清除價格範圍"
              onClick={clearPriceRange}
            >
              清除
            </Button>
            <Button
              type="submit"
              aria-label="套用價格範圍"
              disabled={hasInvalidMinimum || hasInvalidMaximum || hasInvalidRange}
            >
              套用
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

interface FacetOption {
  label: string;
  value: string;
}

interface FacetFilterProps {
  buttonLabel: string;
  disabled: boolean;
  icon: ReactNode;
  options: FacetOption[];
  selectedValues: string[];
  onSelectedValuesChange: (values: string[]) => void;
}

function FacetFilter({
  buttonLabel,
  disabled,
  icon,
  options,
  selectedValues,
  onSelectedValuesChange,
}: FacetFilterProps) {
  function handleCheckedChange(value: string, checked: boolean) {
    onSelectedValuesChange(
      checked
        ? [...selectedValues, value]
        : selectedValues.filter((selectedValue) => selectedValue !== value),
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            aria-label={buttonLabel}
            disabled={disabled || options.length === 0}
          />
        }
      >
        {icon}
        {buttonLabel.replace("篩選", "")}
        {selectedValues.length > 0 ? ` (${selectedValues.length})` : null}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64">
        <PopoverHeader>
          <PopoverTitle>{buttonLabel}</PopoverTitle>
        </PopoverHeader>
        <FieldSet>
          <FieldLegend className="sr-only">{buttonLabel}</FieldLegend>
          <FieldGroup className="gap-2">
            {options.map((option) => {
              const checkboxId = `${buttonLabel}-${option.value}`;

              return (
                <Field key={option.value} orientation="horizontal">
                  <Checkbox
                    id={checkboxId}
                    aria-label={option.label}
                    checked={selectedValues.includes(option.value)}
                    onCheckedChange={(checked) => handleCheckedChange(option.value, checked)}
                  />
                  <FieldLabel htmlFor={checkboxId} className="font-normal">
                    {option.label}
                  </FieldLabel>
                </Field>
              );
            })}
          </FieldGroup>
        </FieldSet>
      </PopoverContent>
    </Popover>
  );
}

interface ProductListToolbarProps {
  categories: Category[];
  isTransitioning: boolean;
  query: ProductQuery;
  onQueryChange: ProductQueryChange;
}

export function ProductListToolbar({
  categories,
  isTransitioning,
  query,
  onQueryChange,
}: ProductListToolbarProps) {
  const [searchValue, setSearchValue] = useState(query.q ?? "");
  const categoryOptions = categories.map((category) => ({
    label: category.name,
    value: String(category.id),
  }));
  const stockStatusOptions = Object.entries(productStockStatusCopy).map(([value, label]) => ({
    label,
    value,
  }));
  const hasConditions = hasProductListConditions(query);

  useEffect(() => {
    setSearchValue(query.q ?? "");
  }, [query.q]);

  useEffect(() => {
    const normalizedSearch = searchValue.trim();

    if (normalizedSearch === (query.q ?? "")) {
      return;
    }

    const timeout = window.setTimeout(() => {
      const nextQuery = { ...query, page: 1 };

      if (normalizedSearch) {
        nextQuery.q = normalizedSearch;
      } else {
        delete nextQuery.q;
      }

      onQueryChange(nextQuery, { replace: true });
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [onQueryChange, query, searchValue]);

  return (
    <div
      data-slot="product-list-toolbar"
      role="toolbar"
      aria-label="商品列表工具列"
      className={productListToolbarClassName}
    >
      <InputGroup className="w-full sm:max-w-xs">
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="搜尋商品名稱"
          placeholder="搜尋商品名稱"
          value={searchValue}
          disabled={isTransitioning}
          onChange={(event) => setSearchValue(event.currentTarget.value)}
        />
      </InputGroup>
      <div data-slot="product-list-filters" className={productListFiltersClassName}>
        <FacetFilter
          buttonLabel="篩選分類"
          disabled={isTransitioning}
          icon={<TagsIcon data-icon="inline-start" aria-hidden="true" />}
          options={categoryOptions}
          selectedValues={query.categories.map(String)}
          onSelectedValuesChange={(values) =>
            onQueryChange({
              ...query,
              categories: values.map(Number),
              page: 1,
            })
          }
        />
        <FacetFilter
          buttonLabel="篩選庫存狀態"
          disabled={isTransitioning}
          icon={<BoxesIcon data-icon="inline-start" aria-hidden="true" />}
          options={stockStatusOptions}
          selectedValues={query.stockStatuses}
          onSelectedValuesChange={(values) =>
            onQueryChange({
              ...query,
              stockStatuses: values as StockStatus[],
              page: 1,
            })
          }
        />
        <PriceRangeFilter disabled={isTransitioning} query={query} onQueryChange={onQueryChange} />
        <Button
          variant="ghost"
          disabled={isTransitioning || !hasConditions}
          aria-label="清除全部條件"
          onClick={() => onQueryChange(clearProductListConditions(query))}
        >
          <XIcon data-icon="inline-start" aria-hidden="true" />
          清除全部
        </Button>
      </div>
      {isTransitioning ? <Spinner aria-label="更新商品列表" /> : null}
    </div>
  );
}
