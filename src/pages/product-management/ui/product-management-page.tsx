import { challengeUiCopy } from "@/shared/config";
import { Empty, EmptyDescription, EmptyHeader } from "@/shared/ui";

export function ProductManagementPage() {
  return (
    <section aria-labelledby="page-title" className="flex flex-1">
      <Empty>
        <EmptyHeader>
          <EmptyDescription>{challengeUiCopy.challengeName}</EmptyDescription>
          <EmptyDescription>
            這是商品管理 Challenge 的正式入口。商品管理功能將在後續 Ticket 實作。
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </section>
  );
}
