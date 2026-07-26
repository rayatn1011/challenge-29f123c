import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Spinner,
} from "@/shared/ui";

import type { ProductDto } from "../model/product";

export type ProductDeleteTarget =
  | {
      kind: "single";
      product: ProductDto;
    }
  | {
      kind: "batch";
      products: readonly [ProductDto, ...ProductDto[]];
    };

export function ProductDeleteDialog({
  isPending,
  onConfirm,
  onOpenChange,
  target,
}: {
  isPending: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  target: ProductDeleteTarget | null;
}) {
  if (target === null) {
    return null;
  }

  const isBatch = target.kind === "batch";
  const productCount = isBatch ? target.products.length : 1;

  return (
    <AlertDialog open onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isBatch ? `永久刪除 ${productCount} 件商品？` : "永久刪除商品？"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isBatch
              ? `確定要永久刪除已選取的 ${productCount} 件商品嗎？刪除後無法復原。`
              : `確定要永久刪除「${target.product.name}」嗎？刪除後無法復原。`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>取消</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={onConfirm}>
            {isPending ? <Spinner data-icon="inline-start" aria-label="刪除商品" /> : null}
            永久刪除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
