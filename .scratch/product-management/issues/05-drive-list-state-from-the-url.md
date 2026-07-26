# 05 — 由 URL 驅動 Product list state

**What to build:** 將 Route search params設為 list state唯一來源，串接 API-driven search、facets、price range、sorting、pagination與 transition feedback。

**Blocked by:** 03 — 暴露 realistic Product API; 04 — 安裝 primitives 並 render Product Table.

**Status:** ready-for-agent
**State:** open

- [ ] Route以 Zod validate／normalize全部 search params。
- [ ] Search 300ms debounce、trim、name-only、case-insensitive substring，使用 replace並回 page 1。
- [ ] Category與 Stock Status multi-select符合 facet OR／cross-facet AND。
- [ ] Price inclusive integer bounds按 Apply才生效；Clear移除兩者。
- [ ] Price／stock／sales single sort循環 asc → desc → unset，ties用 id。
- [ ] Page sizes 10／20／50；invalid page回最後合法頁。
- [ ] Query transition保留 previous data、降低 interaction並顯示 Spinner。

## Comments

