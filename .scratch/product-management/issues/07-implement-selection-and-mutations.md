# 07 — 實作 current-page selection 與 mutations

**What to build:** 完成 row／page selection、bottom toolbar、single delete、batch status與 batch delete，包含 transaction、selection lifecycle、page correction與 feedback。

**Blocked by:** 03 — 暴露 realistic Product API; 04 — 安裝 primitives 並 render Product Table; 05 — 由 URL 驅動 Product list state.

**Status:** ready-for-agent
**State:** open

- [ ] Header checkbox只選 current loaded rows；query condition change與 Escape清除 selection。
- [ ] Fixed bottom-center toolbar顯示 selected count、clear、activate、deactivate與 delete。
- [ ] Single delete AlertDialog顯示 Product name；batch delete顯示 selected count。
- [ ] Batch status不需 confirmation且 already-matching Products idempotent success。
- [ ] Batch mutations all-or-nothing；delete permanent無 Undo。
- [ ] Success clear selection、refresh、Toast並修正超出範圍 page。
- [ ] Failure保留 data／selection並顯示 retryable error Toast。

## Comments

