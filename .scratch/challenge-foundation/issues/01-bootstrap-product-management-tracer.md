# 01 — Bootstrap 可持續通過檢查的 Product Management tracer

**What to build:** 建立第一條可執行、可 build、可靜態驗證的 browser SPA vertical slice。審閱者能以 pinned runtime 啟動 application，直接到達 Product Management Challenge 的正式 route shell；開發者能從第一天以嚴格 TypeScript、FSD 與 formatter／linter gates 保持後續變更可控。

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent
**State:** done

- [x] Runtime 固定為 Node `24.18.0` 與 pnpm `11.17.0`；package manager metadata 與 engines 明確限制版本。
- [x] 建立 browser-only Vite React SPA，不加入 SSR、server runtime 或 backend。
- [x] Vite production build 以 `baseline-widely-available` 為 target，不加入 legacy plugins 或 polyfills。
- [x] TanStack Router file-based routing 可呈現 `/challenges/product-management`，route adapter 保持極薄，placeholder composition 位於 Product Management page boundary。
- [x] Placeholder 使用繁體中文 shared copy，且沒有 product models、fixtures、API、CRUD 或其他 business behavior。
- [x] FSD 只建立目前有真實責任的 application、page 與 shared boundaries，並由 Steiger 驗證。
- [x] TypeScript 啟用 strict safety flags，沒有以 broad ignores 或 disabled rules 繞過錯誤。
- [x] Oxfmt、Oxlint、Steiger 與 TypeScript 各有明確 command；不安裝 ESLint 或 Prettier。
- [x] `dev`、`build`、`preview` 與 static quality commands 可成功執行。
- [x] Challenge requirements、glossary、ADR、research 與 agent tracker documents 保持為獨立 repository artifacts。

## Completion Evidence

Pinned runtime、strict static checks、FSD boundaries、production build 與正式 Product Management route 均由 repository scripts 和 production-preview coverage 驗證；最終 fresh verification 彙整於 Ticket 09。
