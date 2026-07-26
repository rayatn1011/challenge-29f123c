# 08 — 簡化 Challenge navigation 並建立最終 Overview

**What to build:** 讓 reviewer 從 `/` 同時看見兩個 Challenge，並以固定品牌、雙 destination Sidebar 與 canonical routes 移除不必要的 Challenge-switching 層級。Overview 使用 responsive project index 呈現最終資訊與視覺預覽，不加入 Challenge business behavior。

**Blocked by:** 03 — 以 typed registry 建立 Challenge routes 與 lifecycle; 04 — 以 shadcn b0 建立 accessible responsive Challenge shell; 07 — 完成 mobile drawer interaction.

**Status:** ready-for-agent
**State:** done

- [x] `challengeRegistry` 收斂為 `title`、`summary`、`route` 與 `icon` 的單一 typed source。
- [x] `/` render Challenge Overview；不 redirect。
- [x] Overview 使用 semantic `nav`／`ul`／`li` project index，同時呈現兩筆完整可點擊 entries。
- [x] 每筆 entry 包含兩位數序號、唯一 `<h2>`、完整 summary 與有 accessible name 的視覺預覽。
- [x] Mobile entries 垂直排列；large viewport 依 Challenge、Description、Preview 三欄排列。
- [x] Pointer、keyboard focus 與 Enter navigation 都能開啟正確 canonical route。
- [x] Canonical routes 是 `/challenges/product-management` 與 `/challenges/cart-discount`。
- [x] 固定 `Challenge 29f123c` 品牌連結返回 `/`，不提供額外 Challenge switcher。
- [x] Sidebar 同時列出兩個 destinations，active state 由 URL 推導。
- [x] Header 唯一 `<h1>` 顯示「總覽」、「商品管理」、「購物車折扣」或 lifecycle title。
- [x] Desktop icon rail、mobile drawer、keyboard/focus management 與 theme selector 既有行為保持通過。
- [x] Overview 與 placeholder pages 不實作 product CRUD、persistence 或 cart discount rules。

## Completion Evidence

Registry Node tests、route lifecycle Browser Mode 與 production-preview Playwright 覆蓋 Overview semantics、responsive layout、visual previews、canonical routes、brand、Sidebar、headings、document titles、pointer 與 keyboard flows；final fresh run 彙整於 Ticket 09。
