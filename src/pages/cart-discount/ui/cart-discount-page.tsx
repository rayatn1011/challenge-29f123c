import { challengeUiCopy } from "@/shared/config";
import { Empty, EmptyDescription, EmptyHeader } from "@/shared/ui";

export function CartDiscountPage() {
  return (
    <section aria-labelledby="page-title" className="flex flex-1">
      <Empty>
        <EmptyHeader>
          <EmptyDescription>{challengeUiCopy.challengeName}</EmptyDescription>
          <EmptyDescription>
            這是購物車折扣 Challenge 的正式入口。購物車折扣功能將在後續 Ticket 實作。
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </section>
  );
}
