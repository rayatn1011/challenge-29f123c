# 02 — 呈現可分享的 Calculation Scenarios

**What to build:** 讓 reviewer 在 Cart Discount route 透過 URL-addressable Toggle Group 切換五組固定 Calculation Scenarios，並在參考 `shopping-cart3` 的單欄 review surface 中看見逐 Cart Item 的本地化折扣明細與總額摘要。

**Blocked by:** 01 — 計算可驗證的 Cart Discount 結果

**Status:** ready-for-agent
**State:** done

- [x] Scenario one 是預設值；`case=1..5` 支援 reload、bookmark、back／forward，缺少或 invalid case 正規化為 scenario one。
- [x] UI 使用現有 Toggle Group、Badge、Separator 與 Alert，不下載新的 shadcn primitive，也不保留來源 block 的 `cn-sc-*`／`--sc-*` 樣式契約。
- [x] `max-w-2xl` 單欄版型呈現 Cart Item input order、page-local Fallback Image、Discount Product、中文 Discount Category、quantity、原始／最終小計、折扣率與 saved Money。
- [x] Summary 只顯示 Original Total、中文 Applied Discount、total saved 與 final total；promo code、quantity controls、remove、Shipping、Taxes 與 Checkout 不存在。
- [x] Domain error code 不顯示於 client；任何失敗只映射成一個通用錯誤狀態。
- [x] Cart Discount 的 model、Calculation Scenarios、URL state 與 UI 留在單一 page slice，且不跨 page import Product Management 的 Product Image。
- [x] Focused route tests 驗證預設與 scenario switching 的可見結果，並保留既有 shell、theme、navigation 與 Product Management contracts。

## Comments

- 2026-07-27：完成 Ticket 02。Focused route／shell tests、desktop／mobile production-preview 視覺檢查、完整 `pnpm check`、coverage、production build 與 61/61 production-preview Playwright fresh verification 全數通過。
- 2026-07-27：完成 Standards／Spec 雙軸 review；Spec 無 findings，Standards 的兩項重複來源 findings 已收斂為共用 scenario／discount mappings。
