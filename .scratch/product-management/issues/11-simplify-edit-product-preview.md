# 11 — 簡化 Edit Product preview

**What to build:** 移除 Edit Product Sheet內切換 Product的能力，並以 es-toolkit debounce穩定 Primary image URL preview，避免輸入期間持續重建預覽。

**Blocked by:** 06 — 實作 Edit Product Sheet.

**Status:** ready-for-agent
**State:** done

- [x] 完整移除 Edit Product Sheet內的 Product switcher、專屬 state／focus邏輯及相關測試。
- [x] Primary image URL的 form value與validation維持即時更新。
- [x] 初始 preview立即顯示；後續輸入期間保留上一個 preview，停止輸入500ms後一次更新。
- [x] blur時立即套用 pending preview，表單卸載時取消 pending callback。
- [x] es-toolkit是明確宣告的runtime dependency，使用主套件 debounce API而非 compat API。
- [x] Production-preview Playwright覆蓋公開互動；Browser Mode維持表單contract smoke。
- [x] Fresh `pnpm check`、`pnpm test:coverage`、`pnpm build`與`pnpm test:e2e`全數通過。
- [x] `/code-review` Standards與Spec review沒有未解 findings；完成後更新本 ticket的State／Comments並 commit目前 branch。

## Comments

- 2026-07-27 implementation started：依已確認的 Product Management spec開始 red→green；production-preview E2E是主要 application seam，Browser Mode只保留表單 validation smoke。
- 2026-07-27 completion：production-preview Playwright先以「切換商品」combobox仍存在、preview `src`立即更新，以及blur後250ms內仍保留舊 preview三個公開失敗分別取得RED；逐片移除 Product switcher與專屬 state／focus分支，並以直接runtime dependency `es-toolkit` 1.50.0主套件API完成500ms trailing debounce、blur flush及unmount cancel。完整 Edit Sheet focused suite 9／9、Browser form smoke 1／1通過。`/code-review` Standards初審有2個 judgement calls，移除middle-man handlers並抽出deterministic image-preview setup後，Standards與Spec複查皆為0 findings。Fresh `pnpm check`通過（Node 68 tests、Browser Mode 4 tests），`pnpm test:coverage`通過（statements 37.74%、branches 28.8%、functions 21.81%、lines 38.12%），`pnpm build`成功轉換2,788 modules，exact `pnpm test:e2e` 59／59通過。
