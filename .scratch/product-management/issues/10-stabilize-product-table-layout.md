# 10 — 穩定 Product Table layout

**What to build:** 依 Product Management spec的 List UI與 responsive契約，使翻頁、查詢、排序、篩選與切換 page size時，Product Table外框、toolbar與pagination不因資料列數改變而垂直位移。

**Blocked by:** 09 — 完成 Product Management verification.

**Status:** ready-for-agent
**State:** done

- [x] 透過官方 `pnpm dlx shadcn@latest` CLI安裝並review Base UI `scroll-area`；不得覆寫既有 shared primitives。
- [x] Product-specific composition留在 `src/pages/product-management`，不建立 generic DataGrid／DataTable。
- [x] Scroll Area統一管理 Table的水平與垂直捲動，不保留巢狀 scroll containers；overlay scrollbar不得壓縮欄寬或遮擋最右欄操作。
- [x] Product Table填滿 viewport剩餘高度，最少完整顯示 40px sticky header與 5個 64px Product rows；空間不足時改由整頁捲動。
- [x] Page size 20／50只捲動 Table內容；header sticky、pagination固定於捲動區外，desktop與mobile行為一致。
- [x] 翻頁、search、filter、sort與 page size change後垂直捲動回頂端，水平捲動位置保留。
- [x] Query transition沿用 previous data；no-match與empty catalog置中於固定資料區，pagination區保留高度，0-result顯示「0 筆結果」並停用翻頁控制。
- [x] 先以 focused production-preview Playwright建立 layout invariant；相同 viewport下，Product Table高度不變，toolbar與pagination垂直位置差異不超過 1 CSS px。
- [x] Focused E2E覆蓋 1280×900、1440×1200、390×844與 844×390，以及翻頁、search、filter、sort、10／20／50與 0-result transitions。
- [x] Fresh `pnpm check`、`pnpm test:coverage`、`pnpm build`與 `pnpm test:e2e`全數通過。
- [x] `/code-review` Standards與Spec review沒有未解 findings；完成後更新本 ticket的State／Comments並 commit目前 branch，不 push、不建立 PR。

## Comments

- 2026-07-27 follow-up completion：minimum frame調整為 362px（1px上下外框 + 40px sticky header + 5個 64px Product rows），viewport剩餘高度較大時的延展與不足時的整頁捲動契約不變。Production-preview Playwright red先在 844×390量得舊值 682px、預期 362px；實作後 focused 4／4通過。`/code-review` Standards為 0 findings；Spec最初有 1個歷史 evidence措辭不清 finding，標記為 Original 10-row evidence後重審為 0 findings。Fresh `pnpm check`通過（Node 10 files／68 tests、Browser Mode 4 files／4 tests），`pnpm test:coverage`通過，`pnpm build`通過。exact `pnpm test:e2e`初跑為 58／59，唯一失敗是未修改的 Edit Sheet image preview locator race，Ticket 10 layout tests仍為 4／4；未變更程式直接重跑後 final 59／59通過。
- 2026-07-27 follow-up adjustment started：使用者將 Product Table minimum由 40px sticky header加10個 64px Product rows，調整為相同 header加5個 rows；重新開啟 Ticket 10，沿用既有 production-preview Playwright seam進行 red→green、fresh verification與兩軸 review。
- 2026-07-27 implementation：以 HEAD `943f035`為 review fixed point，先用 production-preview Playwright建立紅燈 layout invariant；未實作時四個 viewport皆找不到「可捲動的商品列表」region。官方 `pnpm dlx shadcn@latest info --json`確認 Vite、Tailwind v4、preset `b0`、style `base-nova`與 Base UI；`docs scroll-area`、`view scroll-area`及 `add scroll-area --dry-run --diff`確認只會新增 `src/shared/ui/scroll-area.tsx`，再以不含 `--overwrite`的 `add scroll-area`安裝。官方 primitive只為本專案 strict TypeScript移除未使用的 `React` import，其餘 Product composition留在 page slice。
- Original 10-row layout evidence：`ProductTableScrollArea`統一解除既有 Table wrapper overflow、提供水平與垂直 Scroll Area、保留最右欄安全 padding，並以 40px sticky header、10個 64px Product rows與 1px上下外框建立 682px minimum；大 viewport依 `svh`剩餘空間延展，不足時由整頁捲動。Page size 20／50、sticky header、pagination位於 scroll region外、overlay viewport寬度不變、最右欄不與 scrollbar重疊、query後 vertical reset與 horizontal preserve皆由 focused E2E public browser assertions驗證。
- Focused／regression evidence：`tests/e2e/product-table-layout.spec.ts`在 1280×900、1440×1200、390×844及 844×390逐一通過翻頁、search、Category filter、sort、10／20／50與 0-result transitions，Table外框高度及 toolbar／pagination document位置差異均不超過 1 CSS px；final focused run 4／4通過。既有 `product-table`、`product-list-state`與 `product-states-and-responsive` focused regression共 18／18通過。
- Final verification：`pnpm check`通過 oxfmt、Oxlint、Steiger、TypeScript、Node 10 files／68 tests與 Browser Mode 4 files／4 tests；sandbox內獨立 Steiger預檢曾因環境 watcher限制出現 `EMFILE`，相同命令在允許環境重跑無 findings。`pnpm test:coverage`通過 10 files／68 tests（all files statements 36.48%、branches 27.79%、functions 21.6%、lines 36.73%，無 percentage gate）。`pnpm build`成功轉換 2,762 modules並產生 production assets，只有既有 chunk-size advisory。exact production-preview `pnpm test:e2e` final run 59／59通過。
- E2E fixture closure：新增四個並行 layout tests後，前兩次 full suite皆為 Ticket 10的 4／4通過，但未修改的 Edit Sheet 1×1 binary PNG fixture在 full parallel load下切換成 fallback，使總體為 58／59；同一 test focused為 1／1。將 test response等價改為 deterministic 1×1 SVG後，3 workers repeat為 3／3，final exact full suite為 59／59；Product behavior與 assertion未變。
- `/code-review`：Standards軸最初有一個 Duplicated Code／Mysterious Number judgement finding，已抽成 page-specific `ProductTableScrollArea`並以 `loading`／`list` modes記錄 viewport budget；第二輪 Standards為 0 findings。Spec軸確認 Scroll Area provenance、單一 scroll owner、固定 layout、responsive transitions、empty／pagination、scroll reset及 FSD scope皆完整，0 findings；deterministic E2E fixture只穩定既有 assertion，沒有 application scope creep。
