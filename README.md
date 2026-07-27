# Challenge 29f123c

這個 repository 是 Product Management Challenge 與 Cart Discount Challenge 共用的 browser-only SPA。它提供可重現的 runtime、Challenge Overview、routing、Feature-Sliced Design（FSD）邊界、responsive shell、theme、validated data bootstrap 與 local quality workflow。

Product Management 透過 MSW mock API 與獨立 IndexedDB repository 提供可持續的商品管理流程。Cart Discount 則提供完全 client-side 的計算與 review surface，其 calculation Module 同步且無 I/O；它不使用 API、MSW handler、repository、localStorage 或 IndexedDB，選取的 Calculation Scenario 只存在 URL，Cart 資料不做 persistence。

## Runtime and installation

- Node.js：`24.18.0`（見 `.node-version`；`package.json` 接受 `>=24.18.0 <25`）
- pnpm：`11.17.0`（由 `packageManager` 與 engines 固定）

請先用 Node version manager 啟用 `.node-version` 宣告的版本，確認 `node --version` 與 `pnpm --version`，再安裝 dependencies：

```sh
pnpm install --frozen-lockfile
```

安裝時的 `prepare` script 會設定 Husky Git hooks。若 dependencies 已存在但 hooks 尚未啟用，可執行：

```sh
pnpm prepare
```

## Commands

| Command              | Responsibility                                                        |
| -------------------- | --------------------------------------------------------------------- |
| `pnpm dev`           | 啟動 Vite development server                                          |
| `pnpm build`         | 執行 TypeScript typecheck 並建立 production build                     |
| `pnpm preview`       | 預覽既有 production build                                             |
| `pnpm format`        | 以 Oxfmt 寫入格式化結果                                               |
| `pnpm format:check`  | 以 Oxfmt 檢查 formatting                                              |
| `pnpm lint`          | 以 type-aware Oxlint 檢查 code                                        |
| `pnpm fsd:check`     | 以 Steiger 檢查 FSD boundaries                                        |
| `pnpm typecheck`     | 執行 authoritative TypeScript typecheck                               |
| `pnpm test`          | 執行 Vitest Node tests                                                |
| `pnpm test:browser`  | 以 headless Chromium 執行 Vitest Browser Mode smoke tests             |
| `pnpm test:coverage` | 產生 Node test coverage report；不設定 percentage threshold           |
| `pnpm test:e2e`      | 對 production preview 執行 standalone Playwright Chromium E2E         |
| `pnpm check`         | 執行 format、lint、FSD、typecheck、Vitest Node 與 Browser Mode checks |

`pnpm test:e2e` 會自行建立並啟動 production previews，不需要預先執行 `pnpm build` 或 `pnpm preview`。

## Routes and navigation

正式 routes：

- `/`：Challenge Overview
- `/challenges/product-management`：Product Management Challenge
- `/challenges/cart-discount`：Cart Discount Challenge

Overview 以 responsive project index 同時呈現兩個入口。Sidebar 固定顯示兩個 Challenge destinations，品牌連結返回 Overview；目前 destination 與 active state 完全由 URL 推導。

`challengeRegistry` 是 title、summary、route、order 與 icon 的唯一 typed source。未知 route 會顯示真正的 404，不 redirect 到其他內容。Reload、bookmark、browser back 與 forward 都保留 URL 所代表的 destination。

Cart Discount 的五組固定 Calculation Scenarios 以 `case=1..5` 表示；缺少或無效的 `case` 會正規化為 scenario one。URL 只代表目前選取的案例，不是持久化購物車。

## UI, theme, and accessibility

Application UI 採用官方 shadcn preset `b0` 與 Base UI primitives。Desktop sidebar 可收合為 icon rail；mobile 使用 overlay drawer，支援 keyboard operation、focus management 與 navigation dismissal。

Theme selector 提供 `light | dark | system`，由 `next-themes` 單獨管理並保存合法 preference。Resolved dark appearance 使用 document root `.dark` class；invalid stored preference 安全回復為 `system`。

Shared UI copy 使用繁體中文，document language 是 `zh-Hant`。Browser tests 以 role、accessible name、label 與 visible text 為主要 selectors。

## FSD responsibilities

- `src/app`：application bootstrap、providers、routing、theme startup 與 global styles。
- `src/widgets`：跨 route 的 Challenge shell composition。
- `src/pages`：Challenge Overview，以及各 Challenge 專用的 domain、data 與 page composition。
- `src/shared`：reusable UI primitives、configuration、HTTP client、QueryClient 與 MSW browser boundary。

TanStack Router route files 只負責 router integration 與 page adapters。Foundation 不建立沒有真實責任的 `features` 或 `entities`，也不把 Challenge-specific composition 放進 `shared`。

## API mode, MSW, and IndexedDB direction

`VITE_API_MODE` 接受：

- `mock`：預設值。Development、production build 與 production preview 都會啟動 MSW browser worker；application 等待 worker ready 後才 render。
- `remote`：不啟動 MSW worker，保留未來連接 remote API 的選項。

例如：

```sh
VITE_API_MODE=remote pnpm dev
```

Product Management 在 mock mode 使用 `MSW handler → repository → Dexie → IndexedDB`，並擁有自己的 database、schema 與 fixtures。logic-only 的 Cart Discount Challenge 不註冊 endpoint 或 handler，也不建立 database。

## Git hooks

- `pre-commit`：格式化 staged files，再執行完整 local checks。
- `commit-msg`：以 `@commitlint/config-conventional` 驗證 Conventional Commit。
- `pre-push`：執行 production-preview headless Chromium E2E。

Hooks 只委派 `package.json` 的穩定 scripts，不維護第二份 quality commands。

## Agent workflow

Repository-level instructions 在 `AGENTS.md`。Local Markdown spec 與 implementation tickets 依 Challenge 位於 `.scratch/`；tracker、triage 與 domain documentation conventions 位於 `docs/agents/`。

## Explicit non-goals

- 可編輯 Cart、商品增減、quantity editing、promo code、Shipping、Taxes、payment 或 Checkout。
- Cart Discount 的 API、server、MSW handler、repository 或任何 persistence。
- 在 Product Management 與 Cart Discount 之間共享 Product、Category、repository、fixture 或 business logic。
- SSR、server runtime、backend、CI、deployment configuration、legacy browser support、speculative polyfills 或 coverage percentage threshold。
