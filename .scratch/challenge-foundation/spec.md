# Challenge Foundation

Status: ready-for-agent

## Problem Statement

Challenge 29f123c 包含 Product Management Challenge 與 Cart Discount Challenge。兩者在 business behavior 上彼此獨立，但需要共用一套能直接審閱、可持續擴充且具明確品質證據的 browser application foundation。

Foundation 必須先建立穩定的 runtime、routing、responsive shell、theme、validated data bootstrap、Feature-Sliced Design boundaries 與 local quality workflow，同時停在真正的 product CRUD、persistence 與 discount calculation 之前。這能避免兩個 Challenge 各自發明 navigation、state、validation、mocking 與 testing conventions，也避免為尚未出現的需求建立 speculative abstractions。

## Solution

建立 Vite React browser-only SPA，使用 TanStack Router 的 file-based routing 與 Feature-Sliced Design。`/` 是 Challenge Overview，以一列一筆的 responsive project index 呈現兩個 Challenge；Sidebar 同時提供兩個 canonical destinations，品牌連結回到 Overview。

Canonical routes：

- `/`
- `/challenges/product-management`
- `/challenges/cart-discount`

`challengeRegistry` 是 Challenge title、summary、route、order 與 icon 的唯一 typed source。Current destination 完全由 URL 推導；無效 route 顯示真正的 404，不 silent redirect。

Application shell 以官方 shadcn preset `b0`、Base UI primitives 與 `sidebar-07` composition 為來源。Desktop sidebar 可收合為 icon rail；mobile 使用 overlay drawer。Theme 由 `next-themes` 單獨管理 `light | dark | system`，以 document root `.dark` class 表示 resolved dark appearance。

Foundation 建立 TanStack Query、ky、MSW、Zod、React Hook Form 與 Dexie dependencies，但不建立 Challenge business models、fixtures、handlers、tables、repositories 或 discount rules。Mock mode 在 development、preview 與 production build 都可啟動，React render 必須等待 MSW ready。

主要 behavioral acceptance seam 是 standalone Playwright 對 production preview 執行完整 SPA flows。Vitest Node 負責 module contracts；Vitest Browser Mode 只保留真實 browser render 與 route lifecycle smoke coverage，不重複完整 E2E。

## Scope

### Challenge Overview and routing

- `/` render 唯一的 Challenge Overview，不 redirect。
- Overview 以 semantic navigation/list 呈現兩筆完整可點擊的 Challenge entries。
- 每筆 entry 包含序號、標題、summary 與裝飾性視覺預覽；mobile 垂直排列，large viewport 依 title、description、preview 三欄排列。
- `/challenges/product-management` 與 `/challenges/cart-discount` render 極薄 placeholder pages。
- 舊 `/products`、`/overview` suffix routes 與所有 unknown routes 顯示 404。
- Header 在 Overview、兩個 Challenge、not-found 與 error states 都只顯示一個正確 page heading。
- Document title 格式為 `<page title> | Challenge 29f123c`。
- Reload、bookmark、back 與 forward 都維持 URL 所代表的 destination。

### Responsive application shell

- Sidebar 品牌固定為 `Challenge 29f123c`，點擊返回 `/`。
- Navigation 同時顯示「商品管理」與「購物車折扣」，active state 由 current URL 推導。
- Desktop sidebar 可展開或收合為 icon rail；icon-only controls 有 accessible names 與 tooltip。
- Mobile drawer 可由 trigger 開啟，第一個 focus target 是品牌連結，不顯示多餘的獨立 close button。
- Escape、backdrop interaction 或完成 navigation 都能關閉 drawer；關閉後 focus 回到 trigger。
- Keyboard operation、visible focus、semantic roles、reduced motion 與 light/dark contrast 保持可用。
- Shared UI copy 使用繁體中文，document language 是 `zh-Hant`。

### Theme

- Theme domain 只有 `light | dark | system`，預設為 `system`。
- `next-themes` 是 theme state 的唯一 owner；不建立第二份 React state。
- Resolved dark appearance 使用 document root `.dark` class。
- 合法 preference 保存並在 reload 後恢復；invalid stored value 安全回復為 `system`。
- `system` 跟隨 browser／OS color scheme。
- Theme selector 位於 Sidebar footer，支援 keyboard、accessible labels、visible focus 與 selected state。

### Data bootstrap

- 唯一 environment variable 是 `VITE_API_MODE=mock | remote`，未設定時預設為 `mock`。
- Environment configuration 在 startup boundary 以 Zod 驗證；invalid value fail fast。
- Mock mode 在 development、preview 與 production build 啟動 MSW browser worker，React render 等待 worker ready。
- Remote mode 不啟動 worker。
- Test MSW 將 unhandled requests 視為 errors。
- Shared ky client 統一 `/api` prefix、timeout、retry 與 normalized error contract。
- Minimal QueryClient factory 由 application provider 使用；test environment 關閉 retries。
- Foundation 安裝 React Hook Form、Zod resolver 與 Dexie，但不建立尚不存在的 forms、schemas 或 databases。
- 未來需要 persistence 的 Challenge 各自擁有 Dexie database；Cart Discount Challenge 不使用 database。

### Architecture

- TanStack route modules 只負責 router integration 與 page adapters。
- `src/app` 擁有 bootstrap、providers、routing、theme startup 與 global styles。
- `src/widgets` 擁有跨 route 的 Challenge shell composition。
- `src/pages` 擁有各 route 的薄 page composition。
- `src/shared` 擁有 reusable UI primitives、configuration、HTTP client、QueryClient 與 MSW boundary。
- shadcn primitives 保持在 `shared/ui`；Challenge-specific composition 不下沉到 shared。
- 只建立有真實責任的 FSD layers 與 slices；不建立空的 `features` 或 `entities`。
- 不建立 generic CRUD client、generic repository、shared domain schema、Redux 或 Zustand。

### Runtime and quality workflow

- Runtime 固定 Node `24.18.0` 與 pnpm `11.17.0`。
- Production target 是 Vite `baseline-widely-available`，不加入 legacy plugin 或 speculative polyfill。
- Oxfmt 負責 formatting，Oxlint 負責 lint，Steiger 負責 FSD boundaries，TypeScript 是 authoritative typecheck。
- `pnpm check` 執行 formatting、lint、FSD、typecheck、Vitest Node 與 Browser Mode。
- Coverage 產生 report，但沒有任意 percentage gate。
- Pre-commit 對 staged files 執行 Oxfmt 後跑完整 local checks。
- Commit-msg 驗證 Conventional Commits；pre-push 執行 production-preview Chromium E2E。
- Repository 不加入 CI 或 deployment configuration。

## Acceptance Criteria

- [x] Pinned runtime 能 install、develop、build 與 preview application。
- [x] Overview、canonical routes、Sidebar navigation、history/reload 與 404 behavior 在 production preview 可操作。
- [x] Overview entries 在 mobile 與 large viewport 使用正確 responsive layout，支援 pointer 與 keyboard navigation。
- [x] Desktop icon rail、mobile drawer、focus restoration 與 accessible names 通過 browser coverage。
- [x] Theme 三種選項、persistence、system resolution、invalid preference fallback 與 first-frame appearance 通過 browser coverage。
- [x] Mock／remote startup、MSW readiness、environment validation、HTTP normalization 與 QueryClient contracts 通過測試。
- [x] `pnpm check`、`pnpm test:coverage`、`pnpm build` 與 `pnpm test:e2e` 全數通過。
- [x] Agent instructions、domain docs、ADRs、spec 與九張 implementation tickets 描述同一份最終 foundation。
- [x] Git history 是 message 為 `chore: bootstrap challenge foundation` 的單一 root commit，且 working tree clean。

## Out of Scope

- Product CRUD、search/filter/sort/pagination behavior、product persistence 與 business API。
- Product、Category、Cart、Discount domain models、schemas、fixtures、handlers、repositories 或 Dexie tables。
- Cart Discount calculation rules、discount engine 或 UI。
- SSR、server runtime、backend、authentication、authorization、i18n framework。
- Redux、Zustand、generic CRUD/repository abstractions。
- CI、deployment configuration、legacy browser support、speculative polyfills 或 coverage percentage threshold。
