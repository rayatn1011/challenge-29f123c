# 08 — 完成 states、accessibility 與 responsive behavior

**What to build:** 收斂 initial／transition／error／empty states、keyboard與 mobile behavior，使 Product Management在 shell內保持 semantic、accessible與 responsive。

**Blocked by:** 04 — 安裝 primitives 並 render Product Table; 05 — 由 URL 驅動 Product list state; 06 — 實作 Edit Product Sheet; 07 — 實作 current-page selection 與 mutations.

**Status:** ready-for-agent
**State:** open

- [ ] Initial load顯示保留 Table structure的 10 Skeleton rows。
- [ ] API failure顯示 Alert＋Retry並與 empty state分離。
- [ ] Query無結果與 persisted catalog empty使用不同 copy／actions。
- [ ] Mobile toolbar vertical/full-width、filters wrap、table可水平捲動。
- [ ] Mobile pagination只顯示 previous／next，large viewport才顯示 first／last。
- [ ] Mobile Sheet near-full-width且 bottom toolbar可操作。
- [ ] Icon-only controls有 accessible names與 Tooltips；keyboard／Escape behavior通過。

## Comments

