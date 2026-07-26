# 03 — 暴露 realistic Product API

**What to build:** 以 MSW handlers 將 repository 暴露為可由 browser與 Node tests共用的 HTTP boundary，並建立 typed page-local API functions與一致 error responses。

**Blocked by:** 01 — 定義 Product contracts 與 query rules; 02 — 建立 persistent Product repository.

**Status:** ready-for-agent
**State:** open

- [ ] List、detail、update、categories、batch status、single／batch delete與 reset endpoints可用。
- [ ] Reads固定約 200ms、mutations固定約 350ms，沒有 random behavior。
- [ ] Invalid query／payload回 400，missing Product回 404，unexpected persistence failure回 500。
- [ ] API error JSON shape與既有 HTTP normalization compatible。
- [ ] Node MSW integration涵蓋 happy paths與 400／404／500。
- [ ] Browser worker在 mock mode註冊 Product handlers；remote mode維持不攔截。

## Comments

