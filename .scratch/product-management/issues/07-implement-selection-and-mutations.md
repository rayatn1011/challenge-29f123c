# 07 — 實作 current-page selection 與 mutations

**What to build:** 完成 row／page selection、bottom toolbar、single delete、batch status與 batch delete，包含 transaction、selection lifecycle、page correction與 feedback。

**Blocked by:** 03 — 暴露 realistic Product API; 04 — 安裝 primitives 並 render Product Table; 05 — 由 URL 驅動 Product list state.

**Status:** ready-for-agent
**State:** done

- [x] Header checkbox只選 current loaded rows；query condition change與 Escape清除 selection。
- [x] Fixed bottom-center toolbar顯示 selected count、clear、activate、deactivate與 delete。
- [x] Single delete AlertDialog顯示 Product name；batch delete顯示 selected count。
- [x] Batch status不需 confirmation且 already-matching Products idempotent success。
- [x] Batch mutations all-or-nothing；delete permanent無 Undo。
- [x] Success clear selection、refresh、Toast並修正超出範圍 page。
- [x] Failure保留 data／selection並顯示 retryable error Toast。

## Comments

- 2026-07-27 completion：完成 controlled current-page row／header selection、query（包含 browser Back／Forward）與 Escape lifecycle、fixed bottom toolbar、idempotent batch status、named single delete、counted batch delete、permanent／transaction-backed mutations、success refresh／Toast／page correction，以及 failure data／selection preservation與 retry。TDD production-preview targeted suite共 6 tests通過；`/code-review` 初審的 browser-history selection P2與兩個 Standards judgement calls均已修正，Standards／Spec複查皆為 0 findings。Fresh verification：`pnpm check`（Node 68 tests、Browser Mode 3 tests）、`pnpm test:coverage`（68 tests）、`pnpm build`、`pnpm test:e2e`（46 tests）全數通過。
