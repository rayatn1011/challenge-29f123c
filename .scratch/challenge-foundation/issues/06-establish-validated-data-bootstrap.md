# 06 — 建立 validated mock／remote data bootstrap

**What to build:** 讓 application 以經驗證且可預期的方式選擇 mock 或 remote data mode。Mock mode 在所有 browser build modes 等待 MSW ready 後才 render；同時提供未來 Challenge 可使用的 HTTP、query、form 與 persistence dependencies，不提前建立 business behavior。

**Blocked by:** 02 — 建立 production-preview testing seam.

**Status:** ready-for-agent
**State:** done

- [x] 唯一初始 environment variable 是 `VITE_API_MODE`，接受 `mock | remote`，未設定時預設為 `mock`。
- [x] Environment configuration 在 startup boundary 以 Zod 驗證；invalid value fail fast。
- [x] `.env.example` 說明 mock default 與 remote option。
- [x] Mock mode 在 development、preview 與 production build 啟動 MSW browser worker。
- [x] React render 在 mock mode 等待 worker readiness；remote mode 不啟動 worker。
- [x] Test MSW setup 將 unhandled requests 視為 errors。
- [x] 不建立虛假的 product/cart endpoints、handlers、schemas 或 fixtures。
- [x] Shared ky client 統一 `/api` prefix、timeout、retry 與 normalized error contract。
- [x] Minimal `createQueryClient()` factory 由 application provider 使用，test configuration 關閉 retries。
- [x] Foundation dependencies 包含 TanStack Query、ky、Zod、React Hook Form、Zod resolver、MSW 與 Dexie。
- [x] 不建立 generic CRUD client、generic repository、shared domain schema、Dexie tables、migrations、fixtures 或 persistence handlers。
- [x] 未來需要 persistence 的 Challenge 各自擁有 database；Cart Discount Challenge 不建立 database。

## Completion Evidence

Environment default／accepted／rejected values、MSW readiness、mock／remote previews、HTTP normalization 與 QueryClient contracts 由 Node 與 production-preview tests 驗證；final fresh run 彙整於 Ticket 09。
