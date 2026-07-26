# 04 — 以 shadcn b0 建立 accessible responsive Challenge shell

**What to build:** 以官方 shadcn preset `b0`、Base UI primitives 與 sidebar composition 建立 desktop、mobile、keyboard 與輔助科技皆可操作的 application shell。Navigation 與 active state 沿用 typed registry 和 URL，不建立第二份 Challenge state。

**Blocked by:** 03 — 以 typed registry 建立 Challenge routes 與 lifecycle.

**Status:** ready-for-agent
**State:** done

- [x] `components.json` 使用官方 shadcn `base-nova` style、Base UI base、neutral tokens、CSS variables、pointer cursors 與 disabled RTL。
- [x] Primitive behavior 與 styling 以 shadcn registry source of truth 為準，不自行重寫。
- [x] Official primitives 位於 `shared/ui`；cross-route shell composition 位於 `widgets/challenge-shell`。
- [x] Sidebar 品牌固定為 `Challenge 29f123c` 並連回 `/`。
- [x] Navigation 同時顯示「商品管理」與「購物車折扣」，順序、label、route 與 icon 來自 registry。
- [x] Active destination 由 URL 推導。
- [x] Desktop sidebar 可展開或收合為 icon rail；icon-only controls 仍有 accessible names 與 tooltips。
- [x] Mobile viewport 使用 overlay drawer，支援 navigation dismissal 與 focus restoration。
- [x] Sidebar、navigation、toggle 與 theme controls 可用鍵盤操作並有 visible focus。
- [x] Shell transitions 尊重 reduced-motion，主要 tokens 在 light/dark appearances 維持可讀 contrast。
- [x] Shared UI copy 使用繁體中文，document language 是 `zh-Hant`。
- [x] Route placeholders 與 lifecycle surfaces 使用官方 Empty、Spinner、Button 與 Link composition。
- [x] Shell implementation 不加入 Challenge business UI。

## Completion Evidence

shadcn b0 configuration、FSD placement、desktop icon rail、mobile drawer、keyboard/focus、accessible names、reduced motion 與 contrast 由 static checks 和 production-preview tests 驗證；final fresh run 彙整於 Ticket 09。
