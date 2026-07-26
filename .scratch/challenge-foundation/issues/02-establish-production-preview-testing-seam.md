# 02 — 建立 production-preview testing seam

**What to build:** 讓審閱者與後續實作者能從真實 browser 與 production preview 驗證 application，而不是只相信 configuration。建立 Node、Browser Mode、coverage 與 E2E runners，但不為了證明工具而假造 Challenge business behavior。

**Blocked by:** 01 — Bootstrap 可持續通過檢查的 Product Management tracer.

**Status:** ready-for-agent
**State:** done

- [x] Vitest Node runner 是純 logic、schema 與 module boundary tests 的快速入口。
- [x] Vitest Browser Mode 使用 Playwright provider 與 `vitest-browser-react` 在真實 browser render React。
- [x] Browser Mode 只覆蓋 test setup 與必要 route lifecycle，不複製完整 application flows。
- [x] Coverage command 產生 report，但沒有 percentage threshold。
- [x] Standalone Playwright 自動建立並啟動 production preview，以 headless Chromium 操作正式 routes。
- [x] Browser assertions 優先使用 role、accessible name、label 與 visible text。
- [x] E2E suite deterministic，且 local workflow 不加入 Firefox 或 WebKit。
- [x] `test`、`test:browser`、`test:coverage` 與 `test:e2e` commands 可成功執行。
- [x] `check` 納入適合日常執行的 Vitest suites，E2E 保持在專用 command。

## Completion Evidence

Node、Browser Mode、coverage 與 standalone production-preview Playwright seams 都有可執行測試；完整 commands 的 final fresh run 彙整於 Ticket 09。
