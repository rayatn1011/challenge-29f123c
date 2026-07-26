# 03 — 以 typed registry 建立 Challenge routes 與 lifecycle

**What to build:** 讓 Overview、Sidebar 與 canonical routes 共用單一 typed Challenge source of truth。有效路徑可直接到達、無效路徑清楚失敗，且 route lifecycle 具有一致的 pending、recoverable error 與 not-found experiences。

**Blocked by:** 02 — 建立 production-preview testing seam.

**Status:** ready-for-agent
**State:** done

- [x] Typed `challengeRegistry` 是 Challenge title、summary、route、navigation order 與 Lucide icon 的唯一來源。
- [x] Registry 使用 Product Management Challenge 與 Cart Discount Challenge vocabulary。
- [x] `/` 是 Challenge Overview，不 redirect。
- [x] Canonical routes 是 `/challenges/product-management` 與 `/challenges/cart-discount`。
- [x] 舊 suffix routes 與所有 unknown routes 顯示真正的 404，不 silent redirect。
- [x] 404 顯示「404，找不到此頁面」、清楚說明與「返回首頁」action。
- [x] Global pending、recoverable error 與 not-found states 使用一致且可存取的繁體中文 UI；recoverable error 提供 retry action。
- [x] Overview、兩個 routes、not-found 與 error document titles 都使用 `<page title> | Challenge 29f123c`。
- [x] Current destination 完全由 URL 推導，不存入額外 React state 或 browser storage。
- [x] Reload、bookmark、browser back 與 forward 都恢復 URL 所代表的 destination。
- [x] TanStack route integrations 保持 thin adapters，不建立 business behavior。

## Completion Evidence

Registry contracts、canonical routes、history/reload、document titles、pending/error wiring 與 invalid URLs 由 Vitest 與 production-preview Playwright 覆蓋；final fresh run 彙整於 Ticket 09。
