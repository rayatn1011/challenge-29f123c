import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Spinner,
  Textarea,
  toast,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from "@/shared/ui";

import { productApi } from "../api/product-api";
import type { Category, ProductDto } from "../model/product";
import {
  productFormSchema,
  productImageUrlSchema,
  type ProductFormValues,
} from "../model/product-form";
import { ProductImage } from "./product-image";

const dateTimeFormatter = new Intl.DateTimeFormat("zh-TW", {
  dateStyle: "medium",
  timeStyle: "short",
  hour12: false,
});

function toProductFormValues(product: ProductDto): ProductFormValues {
  return {
    name: product.name,
    description: product.description,
    categoryId: product.category.id,
    price: product.price,
    originalPrice: product.originalPrice,
    primaryImageUrl: product.images[0] ?? "",
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold,
    status: product.status,
  };
}

function ProductEditLoading() {
  return (
    <div aria-label="載入商品詳情" className="flex flex-col gap-5 p-4">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

function ProductEditLoadError({
  isRetrying,
  onRetry,
}: {
  isRetrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="p-4">
      <Alert variant="destructive">
        <AlertTitle>無法載入商品</AlertTitle>
        <AlertDescription>商品資料目前無法取得，請重試。</AlertDescription>
        <Button type="button" variant="outline" disabled={isRetrying} onClick={onRetry}>
          {isRetrying ? <Spinner data-icon="inline-start" aria-label="重新載入商品" /> : null}
          重試載入
        </Button>
      </Alert>
    </div>
  );
}

function ProductMetadata({ product }: { product: ProductDto }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg bg-muted/50 p-3 text-sm">
      <dt className="text-muted-foreground">商品 ID</dt>
      <dd>{product.id}</dd>
      <dt className="text-muted-foreground">銷量</dt>
      <dd>{product.sales}</dd>
      <dt className="text-muted-foreground">建立時間</dt>
      <dd>{dateTimeFormatter.format(new Date(product.createdAt))}</dd>
      <dt className="text-muted-foreground">更新時間</dt>
      <dd>{dateTimeFormatter.format(new Date(product.updatedAt))}</dd>
    </dl>
  );
}

function ProductImagePreview({ imageUrl }: { imageUrl: string }) {
  const isValidUrl = productImageUrlSchema.safeParse(imageUrl).success;

  return (
    <div>
      <ProductImage
        alt="商品圖片預覽"
        canLoad={isValidUrl}
        className="size-32 rounded-lg object-cover"
        fallbackClassName="flex size-32 items-center justify-center rounded-lg bg-muted text-muted-foreground"
        fallbackLabel="商品圖片預覽無法顯示"
        src={imageUrl}
      />
    </div>
  );
}

function ProductSwitcher({
  activeProductId,
  disabled,
  onProductChange,
  products,
  triggerRef,
}: {
  activeProductId: number;
  disabled: boolean;
  onProductChange: (productId: number) => void;
  products: readonly ProductDto[];
  triggerRef: RefObject<HTMLButtonElement | null>;
}) {
  const items = products.map(({ id, name }) => ({
    label: name,
    value: String(id),
  }));

  return (
    <FieldGroup className="px-4">
      <Field data-disabled={disabled}>
        <FieldLabel htmlFor="product-switcher">切換商品</FieldLabel>
        <Select
          items={items}
          value={String(activeProductId)}
          disabled={disabled}
          onValueChange={(value) => {
            if (value !== null && value !== String(activeProductId)) {
              onProductChange(Number(value));
            }
          }}
        >
          <SelectTrigger
            ref={triggerRef}
            id="product-switcher"
            aria-label="切換商品"
            className="w-full"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </FieldGroup>
  );
}

export function ProductEditForm({
  categories,
  isPending = false,
  onDirtyChange,
  onSuccess,
  onSubmit,
  product,
  submitError = false,
}: {
  categories: readonly Category[];
  isPending?: boolean;
  onDirtyChange?: (isDirty: boolean) => void;
  onSuccess?: () => void;
  onSubmit: (values: ProductFormValues) => Promise<void> | void;
  product: ProductDto;
  submitError?: boolean;
}) {
  const {
    control,
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm<ProductFormValues>({
    defaultValues: toProductFormValues(product),
    mode: "onChange",
    resolver: zodResolver(productFormSchema),
  });
  const imageUrl = watch("primaryImageUrl");

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <form
      noValidate
      className="flex flex-col gap-5 px-4 pb-4"
      onSubmit={handleSubmit(async (values) => {
        if (isPending) {
          return;
        }

        try {
          await onSubmit(values);
          reset(values);
          onSuccess?.();
        } catch {
          // The owning Sheet renders the mutation error while React Hook Form retains the values.
        }
      })}
    >
      <ProductMetadata product={product} />
      <FieldGroup>
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="product-name">商品名稱</FieldLabel>
          <Input id="product-name" aria-invalid={Boolean(errors.name)} {...register("name")} />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="product-description">商品描述</FieldLabel>
          <Textarea
            id="product-description"
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
          <FieldError errors={[errors.description]} />
        </Field>
        <Field data-invalid={Boolean(errors.categoryId)}>
          <FieldLabel htmlFor="product-category">分類</FieldLabel>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select
                items={categories.map((category) => ({
                  label: category.name,
                  value: category.id,
                }))}
                value={field.value}
                onValueChange={(value) => {
                  if (value !== null) {
                    field.onChange(value);
                  }
                }}
              >
                <SelectTrigger
                  id="product-category"
                  aria-label="分類"
                  aria-invalid={Boolean(errors.categoryId)}
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.categoryId]} />
        </Field>
        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.price)}>
            <FieldLabel htmlFor="product-price">售價</FieldLabel>
            <Input
              id="product-price"
              type="number"
              min="0"
              step="1"
              aria-invalid={Boolean(errors.price)}
              {...register("price", { valueAsNumber: true })}
            />
            <FieldError errors={[errors.price]} />
          </Field>
          <Field data-invalid={Boolean(errors.originalPrice)}>
            <FieldLabel htmlFor="product-original-price">原價</FieldLabel>
            <Input
              id="product-original-price"
              type="number"
              min="0"
              step="1"
              aria-invalid={Boolean(errors.originalPrice)}
              {...register("originalPrice", {
                setValueAs: (value: string) => (value === "" ? undefined : Number(value)),
              })}
            />
            <FieldError errors={[errors.originalPrice]} />
          </Field>
        </FieldGroup>
        <Field data-invalid={Boolean(errors.primaryImageUrl)}>
          <FieldLabel htmlFor="product-image-url">商品圖片網址</FieldLabel>
          <Input
            id="product-image-url"
            type="url"
            aria-invalid={Boolean(errors.primaryImageUrl)}
            {...register("primaryImageUrl")}
          />
          <FieldError errors={[errors.primaryImageUrl]} />
          <ProductImagePreview key={imageUrl} imageUrl={imageUrl} />
        </Field>
        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.stock)}>
            <FieldLabel htmlFor="product-stock">庫存</FieldLabel>
            <Input
              id="product-stock"
              type="number"
              min="0"
              step="1"
              aria-invalid={Boolean(errors.stock)}
              {...register("stock", { valueAsNumber: true })}
            />
            <FieldError errors={[errors.stock]} />
          </Field>
          <Field data-invalid={Boolean(errors.lowStockThreshold)}>
            <FieldLabel htmlFor="product-low-stock-threshold">低庫存警示值</FieldLabel>
            <Input
              id="product-low-stock-threshold"
              type="number"
              min="0"
              step="1"
              aria-invalid={Boolean(errors.lowStockThreshold)}
              {...register("lowStockThreshold", { valueAsNumber: true })}
            />
            <FieldError errors={[errors.lowStockThreshold]} />
          </Field>
        </FieldGroup>
        <Field data-invalid={Boolean(errors.status)}>
          <FieldLabel>商品狀態</FieldLabel>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <ToggleGroup
                aria-label="商品狀態"
                aria-invalid={Boolean(errors.status)}
                value={[field.value]}
                variant="outline"
                spacing={0}
                className="w-full"
                onValueChange={(value) => {
                  if (value[0] !== undefined) {
                    field.onChange(value[0]);
                  }
                }}
              >
                <ToggleGroupItem value="active" className="flex-1">
                  上架
                </ToggleGroupItem>
                <ToggleGroupItem value="inactive" className="flex-1">
                  下架
                </ToggleGroupItem>
              </ToggleGroup>
            )}
          />
          <FieldError errors={[errors.status]} />
        </Field>
      </FieldGroup>
      {submitError ? (
        <Alert variant="destructive">
          <AlertTitle>無法儲存商品</AlertTitle>
          <AlertDescription>變更尚未儲存，請確認連線後重試。</AlertDescription>
          <Button type="submit" variant="outline" disabled={isPending}>
            重試儲存
          </Button>
        </Alert>
      ) : null}
      <Button type="submit" aria-label="儲存變更" disabled={isPending}>
        {isPending ? <Spinner data-icon="inline-start" aria-label="儲存商品" /> : null}
        {isPending ? "儲存中" : "儲存變更"}
      </Button>
    </form>
  );
}

interface ProductEditSheetProps {
  categories: readonly Category[];
  products: readonly ProductDto[];
  productId: number | null;
  onProductIdChange: (productId: number | null) => void;
}

export function ProductEditSheet({
  categories,
  products,
  productId,
  onProductIdChange,
}: ProductEditSheetProps) {
  const queryClient = useQueryClient();
  const [activeProductId, setActiveProductId] = useState<number | null>(productId);
  const [isDirty, setIsDirty] = useState(false);
  const [discardConfirmationOpen, setDiscardConfirmationOpen] = useState(false);
  const [pendingProductId, setPendingProductId] = useState<number | null>(null);
  const productSwitcherTriggerRef = useRef<HTMLButtonElement>(null);
  const confirmationReturnFocusRef = useRef<HTMLElement | null>(null);
  const product = useQuery({
    queryKey: ["product-management", "products", "detail", activeProductId],
    queryFn: () => productApi.get(activeProductId!),
    enabled: activeProductId !== null,
    refetchOnMount: "always",
    retry: false,
  });
  const {
    isError: isUpdateError,
    isPending: isUpdatePending,
    mutateAsync: updateProduct,
    reset: resetUpdateProduct,
  } = useMutation({
    mutationFn: (values: ProductFormValues) => productApi.update(activeProductId!, values),
  });

  useEffect(() => {
    if (productId === null || productId === activeProductId) {
      return;
    }

    if (activeProductId !== null && isDirty) {
      setPendingProductId(productId);
      setDiscardConfirmationOpen(true);
      return;
    }

    setIsDirty(false);
    resetUpdateProduct();
    setActiveProductId(productId);
  }, [activeProductId, isDirty, productId, resetUpdateProduct]);

  function closeWithoutConfirmation() {
    setDiscardConfirmationOpen(false);
    setPendingProductId(null);
    setIsDirty(false);
    resetUpdateProduct();
    setActiveProductId(null);
    onProductIdChange(null);
  }

  function handleOpenChange(open: boolean) {
    if (open || isUpdatePending) {
      return;
    }

    if (isDirty) {
      confirmationReturnFocusRef.current = null;
      setPendingProductId(null);
      setDiscardConfirmationOpen(true);
      return;
    }

    closeWithoutConfirmation();
  }

  function handleDiscardConfirmationChange(open: boolean) {
    setDiscardConfirmationOpen(open);

    if (!open && pendingProductId !== null) {
      onProductIdChange(activeProductId);
      setPendingProductId(null);
    }
  }

  function discardChanges() {
    if (pendingProductId === null) {
      closeWithoutConfirmation();
      return;
    }

    setDiscardConfirmationOpen(false);
    setIsDirty(false);
    resetUpdateProduct();
    setActiveProductId(pendingProductId);
    setPendingProductId(null);
  }

  return (
    <Sheet open={activeProductId !== null} onOpenChange={handleOpenChange}>
      <SheetContent
        showCloseButton={false}
        className="overflow-y-auto data-[side=right]:w-[calc(100%-1rem)] sm:max-w-xl"
      >
        <SheetHeader className="relative pr-12">
          <SheetTitle>編輯商品</SheetTitle>
          <SheetDescription>修改商品資料並儲存。</SheetDescription>
          <Tooltip>
            <TooltipTrigger render={<span className="absolute top-3 right-3 inline-flex" />}>
              <SheetClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="關閉編輯商品"
                    disabled={isUpdatePending}
                  />
                }
              >
                <XIcon data-icon="inline-start" aria-hidden="true" />
              </SheetClose>
            </TooltipTrigger>
            <TooltipContent>關閉編輯商品</TooltipContent>
          </Tooltip>
        </SheetHeader>
        {activeProductId === null ? null : (
          <ProductSwitcher
            activeProductId={activeProductId}
            disabled={isUpdatePending}
            onProductChange={(nextProductId) => {
              confirmationReturnFocusRef.current = productSwitcherTriggerRef.current;
              onProductIdChange(nextProductId);
            }}
            products={products}
            triggerRef={productSwitcherTriggerRef}
          />
        )}
        {product.isFetching ? (
          <ProductEditLoading />
        ) : product.isError ? (
          <ProductEditLoadError
            isRetrying={product.isFetching}
            onRetry={() => {
              void product.refetch();
            }}
          />
        ) : product.data !== undefined ? (
          <ProductEditForm
            key={`${product.data.id}:${product.data.updatedAt}`}
            categories={categories}
            isPending={isUpdatePending}
            onDirtyChange={setIsDirty}
            onSubmit={async (values) => {
              await updateProduct(values);
            }}
            onSuccess={() => {
              closeWithoutConfirmation();
              void queryClient.invalidateQueries({
                queryKey: ["product-management", "products"],
              });
              toast.add({
                title: "商品已更新",
                description: `${product.data.name} 的變更已儲存。`,
                type: "success",
              });
            }}
            product={product.data}
            submitError={isUpdateError}
          />
        ) : null}
      </SheetContent>
      <AlertDialog open={discardConfirmationOpen} onOpenChange={handleDiscardConfirmationChange}>
        <AlertDialogContent finalFocus={() => confirmationReturnFocusRef.current}>
          <AlertDialogHeader>
            <AlertDialogTitle>捨棄未儲存的變更？</AlertDialogTitle>
            <AlertDialogDescription>目前的變更尚未儲存。離開後將無法復原。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>繼續編輯</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={discardChanges}>
              捨棄變更
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Sheet>
  );
}
