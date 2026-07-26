# 08 — 完成 states、accessibility 與 responsive behavior

**What to build:** 收斂 initial／transition／error／empty states、keyboard與 mobile behavior，使 Product Management在 shell內保持 semantic、accessible與 responsive。

**Blocked by:** 04 — 安裝 primitives 並 render Product Table; 05 — 由 URL 驅動 Product list state; 06 — 實作 Edit Product Sheet; 07 — 實作 current-page selection 與 mutations.

**Status:** ready-for-agent
**State:** done

- [x] Initial load顯示保留 Table structure的 10 Skeleton rows。
- [x] API failure顯示 Alert＋Retry並與 empty state分離。
- [x] Query無結果與 persisted catalog empty使用不同 copy／actions。
- [x] Mobile toolbar vertical/full-width、filters wrap、table可水平捲動。
- [x] Mobile pagination只顯示 previous／next，large viewport才顯示 first／last。
- [x] Mobile Sheet near-full-width且 bottom toolbar可操作。
- [x] Icon-only controls有 accessible names與 Tooltips；keyboard／Escape behavior通過。

## Comments

- 2026-07-27 completion：完成保留 semantic Table structure的 10-row initial Skeleton、Products／Categories API failure Alert＋Retry、no-match／persisted-empty差異化 Empty state、mobile vertical/full-width toolbar與 wrapping filters、responsive pagination、可操作的 near-full-width Sheet／bottom selection toolbar，以及 icon-only controls的 accessible names、Tooltips與 keyboard／Escape behavior。TDD以 8 個 production-preview tests逐一完成 vertical slices；`/code-review` 初審的 Category failure Spec gap、Base UI trigger composition與 page-local duplication／FSD placement findings均已修正，Standards／Spec複查皆為 0 findings。Fresh verification：`pnpm check`（Node 68 tests、Browser Mode 3 tests）、`pnpm test:coverage`（68 tests）、`pnpm build`、`pnpm test:e2e`（54 tests）全數通過。
