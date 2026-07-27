# Product Management Challenge

Status: ready-for-agent

## Problem Statement

Product Management Challenge 需要讓 reviewer 透過真實 browser 操作商品目錄：以 URL 可分享、可回復的條件查詢商品，辨識庫存與上架狀態，編輯單一 Product，並對目前頁面的選取項目執行批次上架、下架或永久刪除。

Assignment 提供 30 筆 Product fixtures，但 browser 不應一次載入全部資料後自行查詢。Mock mode 必須保留真實 API boundary，以 Product Management 自有的 Dexie database 持久化 mutation；UI 只依 HTTP DTO 與 URL state 運作。

## Solution

在 `src/pages/product-management` 建立單一 page slice，擁有 Product、Category、Stock Status、查詢規則、repository、MSW handlers、API functions 與 UI composition。只把官方 shadcn Base UI primitives 放入 `src/shared/ui`；不建立 generic DataTable、`features` 或 `entities`。

### Data ownership and API

- Product persistence record 使用 `categoryId`；API DTO 回傳 nested Category。
- Product Management Dexie database 分開保存 `products` 與 read-only `categories`。
- 30 筆 assignment fixtures 只在 database 第一次建立時 seed；合法空表不會重新 seed。
- Development／test 提供 deterministic reset API，但 application 不顯示 reset control。
- Read latency 固定約 200ms；mutation latency 固定約 350ms，沒有 random failure。
- HTTP error 使用既有 normalized boundary，相同 JSON error shape；invalid request 為 400、missing Product 為 404、unexpected persistence failure 為 500。

Endpoints：

- `GET /api/products`
- `GET /api/products/:id`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `POST /api/products/batch-status`
- `POST /api/products/batch-delete`
- `GET /api/categories`
- `POST /api/product-management/reset`（development／test only）

### URL query contract

`/challenges/product-management` 的 search params 是 list query state 唯一來源：

- `q`：trimmed Product name substring search。
- `categories`：comma-separated Category IDs，facet 內 OR。
- `stockStatuses`：`out-of-stock | low-stock | in-stock`，facet 內 OR。
- `minPrice`／`maxPrice`：inclusive nonnegative integers。
- `sort`：`price | stock | sales`。
- `direction`：`asc | desc`，僅在 `sort` 存在時有效。
- `page`：1-based positive integer，default 1。
- `pageSize`：`10 | 20 | 50`，default 10。

Search、facets、price range 之間使用 AND。Invalid／stale values 由 Zod normalization 落到安全 defaults。Search debounce 300ms 並以 replace navigation 更新；filters、sort 與 pagination 保留有用 history。所有 query condition change 都回到 page 1 並清除 current-page selection。

### Product rules

- Stock Status：
  - `stock === 0`：Out of Stock。
  - `0 < stock <= lowStockThreshold`：Low Stock。
  - `stock > lowStockThreshold`：In Stock。
- Product Status `active | inactive` 與 Stock Status 獨立。
- Original Price optional；存在時必須為高於目前售價的 integer。
- Product name 與 description trimmed required，分別最多 100／500 characters。
- Product 必須指向 existing Category。
- Price、stock 與 low-stock threshold 是 nonnegative integers。
- Primary image 必須是 HTTP／HTTPS URL。

### List UI

- 使用單一 semantic、可水平捲動的 Table；mobile 不建立另一份 card rendering。
- 欄位順序：current-page selection、Product thumbnail/name、Category、Price/Original Price、stock/Stock Status、sales、Product Status、row actions。
- Toolbar 包含 debounced name search、Category multi-select、Stock Status multi-select、price range popover、clear all 與 transition spinner。
- Price range 只有按 Apply 才更新 URL；Clear 移除兩個 bounds。
- Price、stock、sales header 各自循環 asc → desc → unset；unset 為 `id` asc，ties 用 `id`。
- Page sizes 為 10／20／50；mobile 只顯示 previous／next，large viewport 才顯示 first／last。
- Product Table 使用官方 shadcn Base UI Scroll Area統一管理水平與垂直捲動；不建立 generic DataGrid／DataTable。
- ChallengeShell 主內容必須允許 flex item 收縮，從 320 CSS px起不得由 Product Table或其 loading／empty／error states撐出 page-level水平捲動；過寬 Table只由自己的 Scroll Area水平捲動。
- 窄 desktop保留使用者目前的 Sidebar展開／收合狀態，不自動收合；Table保留全部欄位、既有 horizontal-scroll affordance與 sticky header，不以隱藏欄位、額外提示 copy或 z-index調整取代正確的 overflow containment。
- Product Table填滿 viewport剩餘高度，但最少完整容納 40px sticky header與 5個 64px Product rows；viewport不足時 Table不再縮小，改由整頁垂直捲動，desktop與mobile採用相同契約。
- Page size為 20／50時，只有 Table內容垂直捲動；pagination固定在捲動區外。Overlay scrollbars不得改變欄寬，最右欄須保留不被 scrollbar遮擋的安全間距。
- 翻頁、search、filter、sort或變更 page size後，Table垂直捲動位置回到頂端，水平捲動位置保留。
- Selected toolbar 固定在 viewport bottom-center；包含 count、clear、activate、deactivate、delete，Escape clear selection。
- 使用 `Intl.NumberFormat("zh-TW", { style: "currency", currency: "TWD", maximumFractionDigits: 0 })`，視覺 copy 使用 `NT$`。

### Edit Product

- Row action 以 `GET /api/products/:id` 重新讀取最新 Product。
- Desktop 右側 Sheet；mobile near-full-width。
- Loading 顯示 Skeleton；detail failure 顯示 retry。
- Editable：name、description、Category、Price、Original Price、primary image URL、stock、low-stock threshold、Product Status。
- Read-only：ID、sales、created timestamp；updated timestamp 由成功 save 自動更新。
- Product Status 使用 required single ToggleGroup：「上架」／「下架」。
- 使用 React Hook Form + shared Zod schema；UI 與 mock API 共用 validation contract。
- Primary image URL validation 即時更新；初始圖片 preview 立即顯示。後續輸入期間保留上一個 preview，並在停止輸入 500ms 後一次更新為新圖片或 fixed fallback；離開欄位時立即套用 pending preview。
- Save 不 optimistic update；pending 時避免 duplicate submission並顯示 Spinner。
- Success：reset dirty baseline、close Sheet、refresh list、Toast success。
- Failure：保留 Sheet、entered values 與 retryable error。
- Dirty form 在 close、Escape 或 overlay interaction 前顯示 unsaved-change confirmation。

### Delete and batch behavior

- Row menu 只有 Edit 與 Delete。
- Single delete AlertDialog 顯示 Product name；batch delete 顯示 selected count。
- Delete permanent，沒有 Undo。
- Batch status 與 batch delete 使用 all-or-nothing Dexie transaction。
- Batch status idempotent，不需 confirmation。
- Success clear selection、refresh list、Toast；delete 後若 page 超出範圍，導航到最後合法頁。
- Failure 保留資料與 selection，顯示 retryable error Toast。

### Loading, error, empty, and responsive behavior

- Initial list load 保留 Table 結構與 10 rows Skeleton。
- Query transition 保留 previous data、降低互動並顯示 toolbar Spinner。
- API failure 顯示 Alert 與 Retry，與 empty state 分離。
- Query 無結果在固定高度資料區中央顯示「找不到符合條件的商品」與 Clear all conditions；pagination區保留相同高度、顯示「0 筆結果」並停用翻頁控制。
- Persisted catalog 真正為空時，在固定高度資料區中央顯示「目前沒有商品」，不顯示 Add button；pagination區同樣保留高度。
- Thumbnail／preview failure 使用 fixed-size fallback。
- Mobile toolbar vertical/full-width、filters wrap、table 提供可見 horizontal-scroll affordance、Sheet 與 bottom toolbar 可操作。
- Icon-only controls 皆有 accessible name 與 Tooltip。

## TDD and verification seams

- Node Vitest：Zod schemas、URL normalization、Stock Status、search／filter／sort／pagination rules、repository public contract。
- MSW integration：list query、detail、update、batch status、single／batch delete，以及 400／404／500。
- Browser Mode：form validation與少量真實 Base UI interaction smoke coverage。
- Production-preview Playwright：完整 search、composite filters、sorting、pagination、selection、batch actions、Sheet edit、delete、reload persistence、error／empty與 mobile responsive flows。
- Horizontal overflow regression：以 844×390重現展開 Sidebar的窄 desktop，並以 320 CSS px驗證最低支援寬度；loading與 loaded狀態皆不得產生 document水平捲動，Table Scroll Area仍可水平捲動，且捲動後 Sidebar navigation仍可操作。Sticky header的既有垂直捲動契約保持通過。
- Tests 透過 public interfaces 驗證；不 mock private collaborators、不直接查 database 取代 API assertion、不在 Browser Mode 重複完整 E2E。

## Acceptance Criteria

- [ ] URL 與 API 是所有 list query behavior 的 authoritative boundary。
- [ ] Dexie persistence、first-initialization seed、valid empty database 與 deterministic reset 符合約定。
- [ ] Product list、search、composite filters、sorting、pagination與 current-page selection 完整可操作。
- [ ] Edit Sheet validation、dirty confirmation、retry、save 與 persistence 完整可操作。
- [ ] Single／batch delete與 batch status transaction behavior 完整可操作。
- [ ] Loading、transition、error、no-match、empty catalog、image fallback 與 mobile behavior 完整可操作。
- [ ] 相同 viewport下，翻頁、search、filter、sort、page size與 0-result transition前後的 Product Table高度不變，toolbar與pagination垂直位置差異不超過 1 CSS px；以 1280×900、1440×1200、390×844與 844×390驗證。
- [ ] 從 320 CSS px起，document沒有水平 overflow；844×390展開 Sidebar時 Table只在自己的 Scroll Area水平捲動，sticky header不覆蓋 Sidebar且 navigation保持可操作。
- [ ] Shared UI 僅新增官方 shadcn primitives；Product composition 全部留在 page slice。
- [ ] `pnpm check`、`pnpm test:coverage`、`pnpm build` 與 production-preview `pnpm test:e2e` 全數通過。

## Out of Scope

- Create Product。
- Category create／edit／delete。
- Multiple images、upload、crop、sorting 或 image deletion workflow。
- Cross-page select-all。
- Column visibility。
- Product Status filter。
- Visible fixture reset control。
- Random failures 或 production failure simulator。
- Generic DataTable、generic repository、`features` 或 `entities` extraction。
