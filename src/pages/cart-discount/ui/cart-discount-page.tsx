import { Alert, AlertDescription, AlertTitle, Badge, Separator } from "@/shared/ui";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui";

import { calculationScenarios, type CalculationScenarioId } from "../model/calculation-scenario";
import {
  calculateCartDiscounts,
  type AppliedDiscount,
  type DiscountProduct,
} from "../model/cart-discount";
import { CartDiscountFallbackImage } from "./cart-discount-fallback-image";

interface CartDiscountPageProps {
  scenarioId: CalculationScenarioId;
  onScenarioChange: (scenarioId: CalculationScenarioId) => void;
}

const categoryCopy = {
  electronics: "電子產品",
  clothing: "服飾",
  books: "書籍",
} as const;

const discountCopy = {
  category: "分類折扣",
  full_amount: "滿額折扣",
  mixed: "混合折扣",
  none: "無折扣",
} as const satisfies Record<AppliedDiscount, string>;

function formatMoney(value: number) {
  return `NT$${value.toLocaleString("zh-TW")}`;
}

export function CartDiscountPage({ scenarioId, onScenarioChange }: CartDiscountPageProps) {
  const scenario =
    calculationScenarios.find((candidate) => candidate.id === scenarioId) ??
    calculationScenarios[0];
  const productsById = new Map<number, DiscountProduct>(
    scenario.products.map((product) => [product.id, product]),
  );
  const outcome = calculateCartDiscounts(scenario.products, scenario.cart);

  return (
    <section
      aria-labelledby="page-title"
      className="flex min-h-[calc(100svh-6rem)] flex-1 px-0 py-2 sm:px-4"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">計算案例</p>
          <div className="overflow-x-auto pb-1">
            <ToggleGroup
              aria-label="計算案例"
              value={[scenarioId]}
              variant="outline"
              onValueChange={(value) => {
                const nextScenarioId = value[0];
                if (
                  nextScenarioId !== undefined &&
                  calculationScenarios.some((candidate) => candidate.id === nextScenarioId)
                ) {
                  onScenarioChange(nextScenarioId as CalculationScenarioId);
                }
              }}
            >
              {calculationScenarios.map(({ id }) => (
                <ToggleGroupItem key={id} value={id} aria-label={`案例 ${id}`}>
                  案例 {id}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <Alert>
            <AlertTitle className="mb-2">折扣規則</AlertTitle>
            <AlertDescription className="text-pretty">
              <ol className="flex list-decimal flex-col gap-2 pl-5 marker:text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">滿額折扣</span>
                  ：消費滿 10,000 元，整筆訂單打 9 折
                </li>
                <li>
                  <span className="font-medium text-foreground">分類折扣</span>
                  ：根據商品類別套用不同折扣
                  <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-5 marker:text-muted-foreground">
                    <li>{categoryCopy.electronics}：買 2 件以上，該類別商品打 85 折</li>
                    <li>{categoryCopy.clothing}：買 3 件以上，該類別商品打 8 折</li>
                    <li>{categoryCopy.books}：買 5 件以上，該類別商品打 7 折</li>
                  </ul>
                </li>
                <li>
                  <span className="font-medium text-foreground">折扣不可疊加</span>
                  ：每個商品只能套用一種折扣（選擇最優惠的）
                </li>
                <li>
                  <span className="font-medium text-foreground">優先順序由高到低</span>
                </li>
              </ol>
            </AlertDescription>
          </Alert>
        </div>

        {outcome.status === "failure" ? (
          <Alert variant="destructive">
            <AlertTitle>無法計算折扣</AlertTitle>
            <AlertDescription>這個計算案例目前無法顯示，請稍後再試。</AlertDescription>
          </Alert>
        ) : (
          <>
            <ol aria-label="折扣明細" className="flex flex-col">
              {outcome.result.discounts.map((detail, index) => {
                const product = productsById.get(detail.productId);

                return (
                  <li key={detail.productId}>
                    {index > 0 ? <Separator /> : null}
                    <article
                      aria-label={`${detail.productName} 折扣明細`}
                      className="grid grid-cols-[auto_1fr] gap-4 py-5 sm:grid-cols-[auto_1fr_auto]"
                    >
                      <CartDiscountFallbackImage alt={detail.productName} />
                      <div className="flex min-w-0 flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-medium">{detail.productName}</h2>
                          {product ? (
                            <Badge variant="outline">{categoryCopy[product.category]}</Badge>
                          ) : null}
                        </div>
                        <p className="text-sm text-muted-foreground">數量 {detail.quantity}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">
                            {discountCopy[detail.discountType]} ·{" "}
                            {Math.round(detail.discountRate * 100)}%
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            省下 {formatMoney(detail.saved)}
                          </span>
                        </div>
                      </div>
                      <div className="col-span-2 flex flex-col items-end gap-1 sm:col-span-1">
                        <span className="text-sm text-muted-foreground">折後小計</span>
                        <strong className="text-lg">{formatMoney(detail.finalSubtotal)}</strong>
                        <span className="text-sm text-muted-foreground">
                          原始小計 <s>{formatMoney(detail.originalSubtotal)}</s>
                        </span>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>

            <section
              aria-labelledby="calculation-summary-title"
              className="flex flex-col gap-4 rounded-xl border bg-card p-5"
            >
              <h2 id="calculation-summary-title" className="font-semibold">
                計算摘要
              </h2>
              <dl className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">原始總額</dt>
                  <dd>{formatMoney(outcome.result.originalTotal)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">套用折扣</dt>
                  <dd>{discountCopy[outcome.result.appliedDiscount]}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">總共省下</dt>
                  <dd>{formatMoney(outcome.result.totalSaved)}</dd>
                </div>
                <Separator />
                <div className="flex items-end justify-between gap-4">
                  <dt className="font-medium">最終總額</dt>
                  <dd className="text-2xl font-semibold">
                    {formatMoney(outcome.result.finalTotal)}
                  </dd>
                </div>
              </dl>
            </section>
          </>
        )}
      </div>
    </section>
  );
}
