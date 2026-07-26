# 03 — 暴露 realistic Product API

**What to build:** 以 MSW handlers 將 repository 暴露為可由 browser與 Node tests共用的 HTTP boundary，並建立 typed page-local API functions與一致 error responses。

**Blocked by:** 01 — 定義 Product contracts 與 query rules; 02 — 建立 persistent Product repository.

**Status:** ready-for-agent
**State:** done

- [x] List、detail、update、categories、batch status、single／batch delete與 reset endpoints可用。
- [x] Reads固定約 200ms、mutations固定約 350ms，沒有 random behavior。
- [x] Invalid query／payload回 400，missing Product回 404，unexpected persistence failure回 500。
- [x] API error JSON shape與既有 HTTP normalization compatible。
- [x] Node MSW integration涵蓋 happy paths與 400／404／500。
- [x] Browser worker在 mock mode註冊 Product handlers；remote mode維持不攔截。

## Comments

- 2026-07-27 completion：建立 Product Management page-local typed ky API 與 MSW handlers，暴露 list、detail、update、categories、batch status、single／batch delete及 local test reset endpoints；reads／mutations分別使用固定 200ms／350ms latency，malformed repeated query key與 invalid payload回 400、missing Product回 404、unexpected persistence failure回一致 500 JSON。Mock browser startup透過 environment-specific `index.mock.ts`註冊 handlers，remote mode不載入 worker；localhost production-preview保留 deterministic reset，非 local production不暴露。Node MSW integration共 14 tests涵蓋 happy paths與 400／404／500；`/code-review` Standards與 Spec複查皆為 0 findings。Fresh verification：`pnpm check`（Node 67 tests、Browser Mode 2 tests）、`pnpm test:coverage`、`pnpm build`、`pnpm test:e2e`（22 tests）全數通過。
