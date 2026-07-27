# Cart Discount Challenge

Status: ready-for-agent

## Problem Statement

Reviewer 需要驗證 Cart Discount Challenge 是否能正確計算不可疊加的購物車折扣、說明每個 Cart Item 為何取得某種折扣，並看出設計如何容納未來的新規則。Assignment 原始預期數字與提供的購物車資料不一致，而且同時使用「優先順序」與「選擇最優惠」兩種語意；若不先建立明確的 Money、資格、Best Discount、validation 與彙總契約，計算結果、UI 與測試會各自產生不同解讀。

雖然 Assignment 只要求邏輯，submission 仍需要一個克制的 review surface，讓 reviewer 切換五組 Calculation Scenarios、直接看到逐 Cart Item 的 Discount Detail 與訂單摘要。這個 surface 不是購物、促銷碼或 checkout workflow，也不允許編輯 Cart。

## Solution

在 Cart Discount page slice 建立一個同步、純 client-side 的深計算 Module。它接收獨立於 Product Management Challenge 的 Discount Product catalog 與 Cart，回傳完整的 Calculation Outcome；內部以 BigNumber.js 進行精確十進位運算、選出每個 Cart Item 的 Best Discount，並只在確認所有公開 Money 都是安全整數後回傳 Assignment 要求的 Calculation Result。

同一 page slice 提供五組固定 Calculation Scenarios。Reviewer 透過 URL-addressable 的 Toggle Group 切換案例，看到以 shadcnblocks `shopping-cart3` HTML 為視覺參考的單欄品項清單、中文 Category／Discount Badges、逐品項原始與最終金額，以及只包含折扣資訊的總額摘要。UI 使用現有 shadcn primitives 與 page-local fallback image，不增加遠端資料、persistence 或購物流程。

## User Stories

1. As a reviewer, I want scenario one selected when I first enter the Cart Discount Challenge, so that I immediately see the richest mixed-discount example.
2. As a reviewer, I want to switch among all five assignment scenarios, so that I can inspect every provided example without modifying source data.
3. As a reviewer, I want the selected Calculation Scenario represented in the URL, so that I can reload, bookmark, share, and navigate browser history without losing it.
4. As a reviewer, I want missing or invalid scenario parameters to resolve safely to scenario one, so that malformed URLs never produce an ambiguous page.
5. As a reviewer, I want each Cart Item shown in input order, so that I can directly compare the input Cart with its Discount Details.
6. As a reviewer, I want each Discount Product shown with a deterministic fallback image, so that the reference layout remains visually legible without inventing image data or relying on the network.
7. As a reviewer, I want each Discount Category translated into Traditional Chinese, so that category meaning is clear in the localized UI.
8. As a reviewer, I want each selected discount translated into Traditional Chinese, so that internal identifiers do not leak into the review surface.
9. As a reviewer, I want the final subtotal to be visually prominent for each Cart Item, so that the effective charge is easy to scan.
10. As a reviewer, I want the original subtotal visibly distinguished from the final subtotal, so that the discount effect is immediately apparent.
11. As a reviewer, I want to see how much each Cart Item saved, so that I can verify the selected Best Discount.
12. As a reviewer, I want to see the discount rate selected for each Cart Item, so that category and full-amount calculations can be checked independently.
13. As a reviewer, I want the order summary to show Original Total, Applied Discount, total saved, and final total, so that the calculation invariants are visible.
14. As a reviewer, I want Shipping, Taxes, promo codes, quantity controls, removal, and Checkout omitted, so that the page stays focused on the assignment’s calculation behavior.
15. As a reviewer, I want category thresholds evaluated from the total quantity in that Discount Category, so that all eligible Cart Items in the category are treated consistently.
16. As a reviewer, I want full-amount eligibility evaluated from Original Total, so that one discount cannot retroactively remove another discount’s eligibility.
17. As a reviewer, I want each Cart Item to receive the eligible discount that produces the lowest final subtotal, so that discounts never stack and the customer receives the Best Discount.
18. As a reviewer, I want declared priority to resolve only equal-benefit ties, so that “priority” and “most favorable” have a consistent meaning.
19. As a reviewer, I want `none` ignored when summarizing Applied Discount, so that a category discount plus undiscounted items is not mislabeled as mixed.
20. As a reviewer, I want Money published only as whole New Taiwan dollars, so that UI and tests share one currency scale.
21. As a reviewer, I want fractional discounted unit prices rounded half up before multiplying by quantity, so that `finalSubtotal = finalPrice × quantity` always holds.
22. As a reviewer, I want all five official scenarios to have deterministic golden results derived from the confirmed rules, so that the inconsistent Assignment example is not treated as authoritative.
23. As a developer, I want an Empty Cart to return a valid zero Calculation Outcome, so that absence of items is not an exceptional state.
24. As a developer, I want an unknown Discount Product reference to fail the whole calculation, so that totals never silently omit Cart Items.
25. As a developer, I want Cart Item quantities restricted to positive integers, so that deletion and fractional-quantity semantics do not leak into the calculator.
26. As a developer, I want duplicate Discount Product references in a Cart rejected, so that `quantity` remains the sole representation of same-product multiplicity.
27. As a developer, I want duplicate identifiers and invalid prices in the Discount Product catalog rejected, so that Cart Item resolution is deterministic.
28. As a developer, I want expected validation failures returned as typed outcomes, so that tests and callers do not parse exception messages.
29. As a developer, I want the client UI to map all validation failures to one generic state, so that implementation details are not exposed to reviewers.
30. As a developer, I want BigNumber.js confined to the calculation Module, so that arbitrary-precision values do not leak into page or UI interfaces.
31. As a developer, I want unsafe public amounts rejected, so that converting an exact internal value to JavaScript `number` never silently loses precision.
32. As a developer, I want discount rules to produce Unit Price Allocations, so that a future second-item-half-price rule can represent multiple unit prices without inventing a blended rate.
33. As a developer, I want the future second-item-half-price rule demonstrated only through the internal rule seam, so that extensibility is proven without shipping unrequested business behavior.
34. As a developer, I want Cart Discount logic and UI to remain inside one page slice, so that a single-use domain does not create premature entities or features.
35. As a developer, I want the calculator to remain synchronous and free of I/O, so that tests can exercise its complete behavior through one high-level interface.

## Implementation Decisions

- Cart Discount uses independent canonical terms and contracts: Discount Product, Discount Category, Cart Item, Best Discount, Discount Detail, Unit Price Allocation, Calculation Scenario, Calculation Outcome, Original Total, Applied Discount, and Money.
- Discount Product is distinct from the Product managed by Product Management Challenge. The Assignment’s sample `Product` name does not create a shared entity.
- Discount Category is exactly `electronics | clothing | books`. UI maps these to `電子產品 | 服飾 | 書籍`.
- A Cart contains at most one Cart Item per Discount Product. Quantity must be a positive integer.
- An Empty Cart is valid and returns zero totals, `appliedDiscount: "none"`, and an empty Discount Detail list.
- A Cart is invalid when it contains duplicate Discount Product references, an unknown Discount Product reference, or a non-positive/non-integer quantity. Invalid items are never merged or skipped.
- A Discount Product catalog is invalid when identifiers are duplicated or a price is not nonnegative whole-dollar Money. A zero-price Discount Product is valid.
- Expected failures are returned as a discriminated Calculation Outcome with stable error codes. The codes cover duplicate catalog identifiers, invalid Product price, duplicate Cart Items, unknown Discount Products, invalid quantity, and an amount outside the safe public range.
- Error outcomes contain no localized copy or per-item diagnostic payload. The client maps all failures to one generic error state.
- Original Total is the sum of original Cart Item subtotals and is the sole threshold for full-amount eligibility.
- Category Quantity is the sum of quantities for every Cart Item in one Discount Category. Reaching the threshold makes all Cart Items in that category eligible.
- The full-amount rule makes every Cart Item eligible for 90% pricing when Original Total is at least NT$10,000.
- The category rules are: electronics at least 2 units receives 85% pricing; clothing at least 3 units receives 80% pricing; books at least 5 units receives 70% pricing.
- Rules never stack. Every eligible rule produces a candidate outcome, and the Best Discount is the candidate with the lowest final subtotal. Assignment priority—full amount before category—only breaks equal-benefit ties.
- Discounted unit Money is rounded to the nearest whole New Taiwan dollar with halves rounded upward before multiplication by quantity. Totals are sums of rounded Cart Item outcomes.
- Every successful result maintains `finalSubtotal = finalPrice × quantity`, `totalSaved = originalTotal − finalTotal`, and `saved = originalSubtotal − finalSubtotal`.
- Discount Details preserve Cart Item input order.
- Applied Discount ignores undiscounted items: no selected rule is `none`; only category is `category`; only full amount is `full_amount`; both selected types is `mixed`.
- The five confirmed golden summaries are:
  - Scenario 1: `42,200 → 35,830`, saved `6,370`, `mixed`.
  - Scenario 2: `36,500 → 30,950`, saved `5,550`, `category`.
  - Scenario 3: `30,000 → 27,000`, saved `3,000`, `full_amount`.
  - Scenario 4: `10,700 → 9,130`, saved `1,570`, `mixed`.
  - Scenario 5: `18,750 → 15,575`, saved `3,175`, `category`.
- The Assignment’s `43,200 → 38,880` example is inconsistent with its Cart data and is not an acceptance oracle.
- BigNumber.js is a runtime dependency used only inside the calculation Module. The Module creates an independent cloned constructor configured for half-up rounding, constructs monetary inputs from strings, and never mutates global BigNumber configuration.
- Public Calculation Result fields remain JavaScript `number` to match the Assignment. Exact values are converted only after whole-dollar and safe-integer checks; otherwise the outcome is `amount_out_of_range`.
- The deep external Module interface calculates one complete Calculation Outcome. Discount rules are an internal seam and produce Unit Price Allocations rather than assuming every rule has one uniform rate.
- A test adapter demonstrates that the internal rule seam can represent a future second-item-half-price outcome with multiple Unit Price Allocations. The production rule itself and any public schema extension are deferred until actually requested.
- All domain logic, Calculation Scenarios, URL state, and UI composition remain in the Cart Discount page slice. No entities, features, shared business logic, HTTP, MSW, TanStack Query, repository, or persistence are introduced.
- The selected Calculation Scenario is URL state using `case=1..5`. Scenario one is the default; missing or invalid values normalize to scenario one.
- The selector uses the existing Toggle Group. The review surface uses existing Badge, Separator, and Alert primitives; no new shadcn primitive is required.
- The supplied `shopping-cart3` HTML is a layout reference only. Source-specific `cn-sc-*` classes and `--sc-*` variables are translated into the existing shadcn preset and semantic Tailwind tokens.
- The layout remains a centered, single `max-w-2xl` column. It does not become a desktop two-column checkout.
- Cart Item rows use a page-local Fallback Image copied from the established Product Image behavior and renamed for the Cart Discount page. It receives no image URL and therefore renders the default ImageOff fallback. It is not extracted to Shared and does not import across page slices.
- Each row displays the fallback image, Discount Product name, localized Discount Category Badge, quantity, prominent final subtotal, struck original subtotal, localized Discount Badge/rate, and saved Money.
- Discount UI copy maps category discounts, full-amount discounts, and no discount into Traditional Chinese. Internal identifiers remain in the domain result only.
- The summary contains only Original Total, localized Applied Discount, total saved, and final total. Shipping, Taxes, promo code, quantity controls, removal actions, and Checkout are removed.
- Final total is the strongest visual amount. The page has no loading transition because calculation is synchronous.

## Testing Decisions

- Tests assert observable behavior through Module interfaces and the production-preview route. They do not assert BigNumber internals, rule iteration order, private helpers, CSS implementation details, or source-block class names.
- Node Vitest is the authoritative calculation seam. It covers all five golden scenarios, each rule independently, Best Discount competition, equal-benefit priority, Category Quantity aggregation, Original Total eligibility, half-up unit rounding, input-order preservation, Applied Discount aggregation, Empty Cart, every validation code, zero-price Product, safe-integer conversion, and Money invariants.
- A focused internal rule-Module interface test uses a test adapter with multiple Unit Price Allocations to prove second-item-half-price compatibility without adding the production rule.
- Production-preview Playwright is the authoritative application seam. It covers default scenario one, switching all scenarios, URL reload/bookmark behavior, invalid-case normalization, back/forward navigation, visible localized Badges, Cart Item Discount Details, golden totals, generic error composition where observable, and responsive single-column behavior.
- Browser Mode retains only the repository’s existing minimal application smoke responsibility and does not duplicate full scenario flows.
- Existing Product Management route, shell, theme, and navigation tests remain regression coverage. Cart Discount work must not alter their contracts.
- Fresh verification requires formatting/lint/FSD/type checks, Node and Browser Mode tests, coverage execution, production build, and the complete production-preview Playwright suite.

## Out of Scope

- Editable Cart Items, adding Products, removing Products, changing quantities, or merging duplicate Cart Items.
- Promo codes, Shipping, Taxes, payment, Checkout, order confirmation, receipt, tracking, inventory, or fulfillment behavior.
- Implementing the future same-item second-unit-half-price production rule.
- Extending the public Discount Detail schema for multiple Unit Price Allocations before such a production rule exists.
- Product images or an image field in the Discount Product domain contract.
- Remote APIs, MSW handlers, TanStack Query, repositories, Dexie, localStorage, or other persistence.
- Sharing Product Management Product, Category, repository, fixtures, Product Image, or business logic.
- New features, entities, widgets, generic calculators, generic rule engines, or shared business modules.
- Installing Button Group, Card, Aspect Ratio, or any other unused shadcn primitive.
- Reproducing shadcnblocks source tokens, promo behavior, quantity behavior, or checkout behavior.
- Dedicated new accessibility acceptance gates; existing semantic and keyboard behavior is preserved.

## Further Notes

- The design reference is shadcnblocks ID `shopping-cart3`; the user supplied rendered HTML for analysis.
- Existing shadcn Base UI preset `b0` remains the source of truth. The block is adapted rather than installed.
- Domain vocabulary is recorded in the repository glossary. No decision met all three criteria for a new ADR: hard to reverse, surprising without context, and selected through a consequential trade-off.
- Implementation should proceed in dependency order through the local Markdown tickets for this feature.
