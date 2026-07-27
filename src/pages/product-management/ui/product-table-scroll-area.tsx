import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";
import { ScrollArea, ScrollBar } from "@/shared/ui";

const productTableHeightClassNames = {
  // Shell chrome and page padding consume 128px while the initial Table is loading.
  loading: "h-[max(362px,calc(100svh-128px))]",
  // The loaded list also reserves its toolbar, layout gaps, and pagination (100px).
  list: "h-[max(362px,calc(100svh-228px))]",
} as const;

interface ProductTableScrollAreaProps extends ComponentProps<typeof ScrollArea> {
  layout: keyof typeof productTableHeightClassNames;
}

export function ProductTableScrollArea({
  children,
  className,
  layout,
  ...props
}: ProductTableScrollAreaProps) {
  return (
    <ScrollArea
      {...props}
      role="region"
      aria-label="可捲動的商品列表"
      className={cn(
        // 362px keeps the 1px frame around a 40px header and five 64px Product rows.
        "flex-none overflow-hidden rounded-md border [&_[data-slot=table-container]]:h-full [&_[data-slot=table-container]]:overflow-visible",
        productTableHeightClassNames[layout],
        className,
      )}
    >
      {children}
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
