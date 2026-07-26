# 06 — 實作 Edit Product Sheet

**What to build:** 從 row action載入最新 Product，在 responsive Sheet內以 React Hook Form與共用 Zod contract完成 edit、validation、dirty confirmation、retry與 save persistence。

**Blocked by:** 03 — 暴露 realistic Product API; 04 — 安裝 primitives 並 render Product Table.

**Status:** ready-for-agent
**State:** done

- [x] 每次開啟以 detail endpoint讀取最新 Product；loading Skeleton與 retry error可操作。
- [x] 所有 editable與 read-only fields符合 spec。
- [x] Product Status使用 required single Base UI ToggleGroup。
- [x] Image URL live preview有 validation與 fixed fallback。
- [x] Pending防 duplicate submission並顯示 Spinner；不 optimistic update。
- [x] Success close、refresh、Toast且不觸發 dirty warning；failure保留 values與 retry。
- [x] Close、Escape、overlay與切換 Product在 dirty時先確認。
- [x] Browser Mode涵蓋 form validation與少量真實 Base UI smoke。

## Comments

- 2026-07-27 completion：以 row action開啟 responsive Product Edit Sheet；每次開啟均以 detail endpoint重新讀取並在 fresh detail抵達前固定顯示 Skeleton，完成完整 editable／read-only fields、React Hook Form＋共用 Zod validation、required single Base UI ToggleGroup、圖片 live preview／fallback、non-optimistic pending／retry／Toast／list refresh，以及 close／Escape／overlay／切換 Product的 dirty confirmation。TDD逐一完成 acceptance vertical slices；`/code-review` Standards與 Spec複查皆為0 findings。Fresh verification：`pnpm check`（Node 68 tests、Browser Mode 3 tests）、`pnpm test:coverage`（68 tests）、`pnpm build`、`pnpm test:e2e`（40 tests）全數通過。
- 2026-07-27 follow-up：Ticket 09 full-spec audit發現 Product切換的 dirty confirmation雖有內部 state branch，卻沒有 modal Sheet內可達的使用者入口。以 production-preview Playwright先得到 RED（`切換商品` combobox不存在），再以目前頁面既有 list DTO加入 page-local Product Select；切換時仍透過 detail endpoint讀取 fresh Product並顯示 Skeleton，不新增全 catalog request或其他業務功能。後續 RED再捕捉 confirmation關閉後焦點遺失，改為只對 Product切換提供 context-aware focus restoration；close／Escape／overlay維持既有回焦與 dirty guard。Public flow涵蓋 clean switch、dirty繼續編輯保留原 Product／values、Escape、確認捨棄後切換及 focus；完整 Edit Sheet suite 9 tests通過。`/code-review` Standards與 Spec最終複查皆為0 findings。Fresh verification：`pnpm check`（Node 68 tests、Browser Mode 4 tests）、`pnpm test:coverage`（68 tests）、`pnpm build`、`pnpm test:e2e`（55 tests）全數通過。
