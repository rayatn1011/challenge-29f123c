# 05 — 由 URL 驅動 Product list state

**What to build:** 將 Route search params設為 list state唯一來源，串接 API-driven search、facets、price range、sorting、pagination與 transition feedback。

**Blocked by:** 03 — 暴露 realistic Product API; 04 — 安裝 primitives 並 render Product Table.

**Status:** ready-for-agent
**State:** done

- [x] Route以 Zod validate／normalize全部 search params。
- [x] Search 300ms debounce、trim、name-only、case-insensitive substring，使用 replace並回 page 1。
- [x] Category與 Stock Status multi-select符合 facet OR／cross-facet AND。
- [x] Price inclusive integer bounds按 Apply才生效；Clear移除兩者。
- [x] Price／stock／sales single sort循環 asc → desc → unset，ties用 id。
- [x] Page sizes 10／20／50；invalid page回最後合法頁。
- [x] Query transition保留 previous data、降低 interaction並顯示 Spinner。

## Comments

- 2026-07-27 completion：Route以 Zod normalize URL search params，URL與 HTTP API形成 Product list query的 authoritative boundary；完成300ms replace search、Category／Stock facets、price Apply／Clear、三態排序、10／20／50 pagination與超界修正、history，以及保留 previous data的 transition feedback。TDD逐一完成 acceptance vertical slices；`/code-review` Standards與Spec複查皆為0 findings。Fresh verification：`pnpm check`（Node 68 tests、Browser Mode 2 tests）、`pnpm test:coverage`（68 tests）、`pnpm build`、`pnpm test:e2e`（32 tests）全數通過。
