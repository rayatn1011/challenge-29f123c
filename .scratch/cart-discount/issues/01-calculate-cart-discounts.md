# 01 — 計算可驗證的 Cart Discount 結果

**What to build:** 讓開發者可透過單一同步 Calculation Outcome 計算任意合法 Cart，並以五組官方 Calculation Scenarios 得到已確認的 golden results；無效 Cart／Discount Product catalog 會明確失敗，未來第二件半價可透過 Unit Price Allocations 接入而不改寫現有規則。

**Blocked by:** None — can start immediately

**Status:** ready-for-agent
**State:** done

- [x] BigNumber.js 只在計算 Module 內進行字串輸入、精確運算、half-up unit rounding 與 safe-integer conversion。
- [x] Discount Product、Discount Category、Cart Item、Calculation Outcome 與 Assignment-compatible Calculation Result contracts 使用 confirmed domain language。
- [x] Original Total、Category Quantity、滿額／分類資格、Best Discount、tie priority、Applied Discount 與 input-order invariants 完整實作。
- [x] Empty Cart、duplicate catalog identifier、invalid Product price、duplicate Cart Item、unknown Discount Product、invalid quantity 與 amount-out-of-range outcomes 可觀察且不產生 partial result。
- [x] 五組 Calculation Scenarios 精確得到 spec 記錄的 golden summaries；Assignment 中不一致的預期數字不作為 oracle。
- [x] Internal discount-rule Module interface 使用 Unit Price Allocations，並以 test adapter 證明可表達第二件半價，但不加入該 production rule。
- [x] Focused Node tests 通過，且 Cart Discount domain 不引入 HTTP、MSW、Query、repository、persistence、entities、features 或 shared business logic。

## Comments

- 2026-07-27：完成 Ticket 01。Focused Node tests、完整 `pnpm check`、coverage、production build 與 production-preview Playwright fresh verification 全數通過；Standards 與 Spec code review 均無 findings。
