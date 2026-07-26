# 06 — 實作 Edit Product Sheet

**What to build:** 從 row action載入最新 Product，在 responsive Sheet內以 React Hook Form與共用 Zod contract完成 edit、validation、dirty confirmation、retry與 save persistence。

**Blocked by:** 03 — 暴露 realistic Product API; 04 — 安裝 primitives 並 render Product Table.

**Status:** ready-for-agent
**State:** open

- [ ] 每次開啟以 detail endpoint讀取最新 Product；loading Skeleton與 retry error可操作。
- [ ] 所有 editable與 read-only fields符合 spec。
- [ ] Product Status使用 required single Base UI ToggleGroup。
- [ ] Image URL live preview有 validation與 fixed fallback。
- [ ] Pending防 duplicate submission並顯示 Spinner；不 optimistic update。
- [ ] Success close、refresh、Toast且不觸發 dirty warning；failure保留 values與 retry。
- [ ] Close、Escape、overlay與切換 Product在 dirty時先確認。
- [ ] Browser Mode涵蓋 form validation與少量真實 Base UI smoke。

## Comments

