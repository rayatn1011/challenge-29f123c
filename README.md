# Challenge 29f123c

兩項前端挑戰的完整實作：一個可操作的商品管理系統，以及一個可擴充、可驗證的購物車折扣計算模組。

本專案是 browser-only SPA，從同一個首頁進入兩項挑戰。完整需求可參考 [CHALLENGE.md](./CHALLENGE.md)。

## 挑戰成果

### 商品管理系統

目標是建立貼近真實後台工作流程的商品管理介面，並以模擬 API 保留日後替換資料來源的邊界。

已完成：

- 商品列表與每頁 10／20／50 筆的分頁
- 商品名稱即時搜尋
- 分類、價格區間與庫存狀態篩選
- 價格、庫存與銷量排序
- 商品編輯與單筆刪除
- 批次上架、下架與刪除
- 空資料、錯誤、載入與操作回饋狀態
- Responsive desktop sidebar 與 mobile drawer

實作上以 TanStack Router 的 search params 保存查詢狀態，讓搜尋、篩選、排序與分頁可以透過 URL 重現。預設資料模式由 MSW 模擬 HTTP API，repository 再透過 Dexie 將 fixtures 與操作結果保存至 IndexedDB。

驗證涵蓋 query model、repository、API contract、主要操作流程、responsive layout，以及 production preview 下的 reload、back／forward 與錯誤生命週期。

### 購物車折扣

目標是計算購物車原價、折扣後金額與逐項明細；折扣不可疊加，同時符合多項規則時必須選擇實際結帳金額最低的方案。

已完成：

- 滿額九折
- 電子商品、服飾與書籍的分類數量折扣
- 每項商品的原價、折扣類型、折扣率、折後單價與小計明細
- 重複識別碼、未知商品、非法價格、非法數量與安全整數邊界驗證
- 五組固定案例的檢視介面

核心計算是同步、無 I/O 的 client-side module。金額中間值使用 BigNumber，規則各自產生候選結果，再依實際小計選出最佳折扣；若小計相同才使用明確的優先順序。公開結果只在所有金額都是非負安全整數時回傳。

挑戰核心只要求折扣邏輯；專案額外提供檢視介面，方便逐項檢查五組案例，但 UI 不參與計算規則。

## 畫面預覽

商品管理系統提供搜尋、篩選、排序、分頁與批次操作：

![商品管理系統的工具列、商品表格與批次操作介面](./docs/images/readme/product-management.png)

購物車折扣頁面呈現案例、計算摘要與逐項折扣明細：

![購物車折扣案例的計算摘要與折扣明細](./docs/images/readme/cart-discount.png)

## 技術與架構

### UI

- React、Vite、TypeScript
- TanStack Router、TanStack Query、TanStack Table
- Tailwind CSS、shadcn、Base UI
- React Hook Form、Zod

### 資料與邊界

- MSW 模擬 browser HTTP API
- Ky 封裝 remote／mock 共用的 HTTP client
- Dexie 與 IndexedDB 保存商品資料
- BigNumber 維持折扣計算的金額精度
- Zod 驗證環境設定、URL search params 與資料邊界

### 品質

- Oxfmt、type-aware Oxlint、TypeScript
- Steiger 檢查 Feature-Sliced Design 邊界
- Vitest Node tests
- Vitest Browser Mode + Playwright
- Standalone Playwright production-preview E2E

專案依 Feature-Sliced Design 分配責任：

```text
src/
├── app/       # application bootstrap、providers、routing、global styles
├── pages/     # Overview 與兩項挑戰的 domain、data、UI composition
├── widgets/   # 跨頁共用的 Challenge shell
└── shared/    # UI primitives、configuration、HTTP 與 mock boundary

tests/
└── e2e/       # production-preview browser scenarios
```

TanStack Router 的 route files 維持為薄 adapter；挑戰專屬的模型、資料與 UI composition 留在對應的 `pages` slice。

## 關鍵工程決策

- **API contract 不綁定資料來源**：Product Management 的 UI 只依賴一致的 HTTP contract；`VITE_API_MODE=mock | remote` 決定由 MSW 回應，或交給相容的 remote backend。
- **URL 是查詢狀態的來源**：商品搜尋、篩選、排序與分頁都可 bookmark、reload，並跟隨 browser back／forward。
- **IndexedDB 模擬持續性操作**：mock repository 不只回傳靜態陣列，編輯、狀態切換與刪除會反映在後續查詢。
- **折扣比較實際金額**：規則先產生候選結果，再比較折後小計，不以折扣率大小推測最佳方案。
- **Production preview 是整合邊界**：E2E 會 build 並啟動多組 preview，驗證預設 mock、明確 mock、remote 與非法環境設定。

## 快速開始

需要 Node.js `24.18.0` 與 pnpm `11.17.0`。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

啟動後可從 `/` 選擇挑戰，也可直接開啟：

- `/challenges/product-management`
- `/challenges/cart-discount?case=1`

Product Management 預設使用 mock mode。若已有符合相同 contract 的後端，可以切換：

```sh
VITE_API_MODE=remote pnpm dev
```

## 常用指令

| 指令                 | 用途                                                       |
| -------------------- | ---------------------------------------------------------- |
| `pnpm check`         | 格式、lint、FSD、型別、Node tests 與 Browser Mode 綜合檢查 |
| `pnpm build`         | 執行 TypeScript typecheck 並建立 production build          |
| `pnpm test`          | 執行 Vitest Node tests                                     |
| `pnpm test:browser`  | 以 headless Chromium 執行 Vitest Browser Mode tests        |
| `pnpm test:coverage` | 產生 Node test coverage report                             |
| `pnpm test:e2e`      | 對 production previews 執行 standalone Playwright E2E      |
| `pnpm preview`       | 預覽既有 production build                                  |

其他開發指令：

| 指令                | 用途                           |
| ------------------- | ------------------------------ |
| `pnpm format`       | 寫入 Oxfmt 格式化結果          |
| `pnpm format:check` | 檢查 formatting                |
| `pnpm lint`         | 執行 type-aware Oxlint         |
| `pnpm fsd:check`    | 以 Steiger 檢查 FSD boundaries |
| `pnpm typecheck`    | 執行 TypeScript typecheck      |

Git hooks 會在提交前執行 staged formatting、靜態分析、型別與測試檢查，並在 push 前執行 production-preview E2E。

## 測試策略

- **Node tests**：驗證商品 query、repository、環境設定與折扣計算等不需要瀏覽器的行為。
- **Browser Mode**：在真實 Chromium 中驗證表單、圖片、toast、theme 與 route lifecycle 等元件整合。
- **Production-preview E2E**：以 build 後的應用程式驗證使用者流程、瀏覽器導覽、responsive 狀態，以及不同 API mode 的啟動結果。

`pnpm test:e2e` 會自行建立並啟動 production previews，不需要預先執行 `pnpm build` 或 `pnpm preview`。

## 限制與延伸方式

- Repository 不包含 remote backend；`remote` mode 需要相容的 Product Management API。
- Cart Discount 保持同步且無 I/O，不註冊 endpoint、repository 或 persistence；新增規則時只需實作新的候選規則，既有的最佳方案選擇流程不需改動。
- Cart 頁面是計算案例的檢視介面，不包含商品增減、promo code、shipping、tax、payment 或 checkout。
- 本專案是 browser-only SPA，不包含 SSR 或 server runtime。
