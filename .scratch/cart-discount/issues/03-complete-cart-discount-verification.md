# 03 — 完成 Cart Discount production-preview 驗收

**What to build:** 讓 Cart Discount Challenge 在 desktop、mobile、reload 與 browser history 下皆可被 reviewer 穩定驗收，並以完整 automated verification 證明 calculation、URL state、localization、responsive composition 與既有 application contracts 同時成立。

**Blocked by:** 02 — 呈現可分享的 Calculation Scenarios

**Status:** ready-for-agent
**State:** done

- [x] Production-preview Playwright 覆蓋 scenario one default、五組切換、golden totals、URL reload／bookmark、invalid normalization 與 back／forward。
- [x] Playwright 透過 role、accessible name 與 visible copy 驗證中文 Category／Discount Badges、Discount Details、summary 及 responsive single-column composition。
- [x] Node tests 保持 calculation Module 的完整 business／validation coverage；Browser Mode 只維持最低限度 smoke，不複製 E2E。
- [x] README 與相關說明移除 Cart Discount 尚未實作的過時敘述，並準確記錄純 client-side、無 persistence 的責任範圍。
- [x] `pnpm check`、`pnpm test:coverage`、`pnpm build` 與完整 `pnpm test:e2e` fresh verification 全數通過；任何 pre-existing failure 會被明確區分。
- [x] 完成後的 code review 同時通過 repository standards 與 Cart Discount spec，且未引入未要求的購物或 checkout behavior。

## Comments

- 2026-07-27：完成 Ticket 03。Focused Cart Discount Node tests 22/22、focused production-preview Playwright 6/6、完整 `pnpm check`（Node 90/90、Browser Mode smoke 4/4）、coverage、production build 與 production-preview Playwright 65/65 全數通過；Standards／Spec 雙軸 review 均為 0 findings。sandbox 內 Steiger 曾因 `EMFILE` 無法建立 watcher，未改 code 後在允許的環境原樣重跑即通過，確認不是 regression。
