import type { ReactNode } from "react";

import { cn } from "@/shared/lib";

type ProductListFrameState = "loading" | "ready" | "transitioning";

interface ProductListFrameProps {
  children: ReactNode;
  pagination: ReactNode;
  state: ProductListFrameState;
  toolbar: ReactNode;
}

export function ProductListFrame({ children, pagination, state, toolbar }: ProductListFrameProps) {
  const isTransitioning = state === "transitioning";

  return (
    <div
      data-slot="product-table"
      aria-busy={state !== "ready"}
      className="flex min-h-0 min-w-0 flex-1 flex-col gap-4"
    >
      {toolbar}
      <div
        inert={isTransitioning}
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col gap-4 transition-opacity",
          isTransitioning && "pointer-events-none opacity-60",
        )}
      >
        <p
          data-slot="product-list-scroll-hint"
          className="shrink-0 text-sm text-muted-foreground md:sr-only"
        >
          可左右滑動查看完整商品欄位
        </p>
        {children}
        {pagination}
      </div>
    </div>
  );
}
