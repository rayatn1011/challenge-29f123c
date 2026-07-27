import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";
import { ScrollArea, ScrollBar } from "@/shared/ui";

const productTableHeightClassName = "h-[max(362px,calc(100svh-228px))]";

export function ProductTableScrollArea({
  children,
  className,
  ...props
}: ComponentProps<typeof ScrollArea>) {
  return (
    <ScrollArea
      {...props}
      role="region"
      aria-label="可捲動的商品列表"
      className={cn(
        // 362px keeps the 1px frame around a 40px header and five 64px Product rows.
        "flex-none overflow-hidden rounded-md border [&_[data-slot=table-container]]:h-full [&_[data-slot=table-container]]:overflow-visible",
        productTableHeightClassName,
        className,
      )}
    >
      {children}
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
