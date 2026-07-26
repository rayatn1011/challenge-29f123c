# 05 — 加入可保存的 theme selector

**What to build:** 讓使用者能從 Sidebar footer 選擇 light、dark 或 system appearance，重新整理後仍保留合法 preference，並以 shadcn b0 的 document-level theme contract 呈現 resolved appearance。

**Blocked by:** 04 — 以 shadcn b0 建立 accessible responsive Challenge shell.

**Status:** ready-for-agent
**State:** done

- [x] Sidebar footer 提供 `light | dark | system` theme selector，labels 使用繁體中文。
- [x] `next-themes` 是 theme state 的唯一 owner，預設 preference 是 `system`。
- [x] Resolved dark appearance 使用 document root `.dark` class。
- [x] `system` 跟隨 browser／OS color-scheme preference。
- [x] 合法 preference 保存並在 reload 後恢復。
- [x] Persisted preference 在 application boundary 驗證；unknown 或 malformed value 安全回復 `system`。
- [x] Theme selector 可用鍵盤操作，具有 accessible label、visible focus 與 selected state。
- [x] Light 與 dark tokens 的文字、surface、border、focus 與 controls 保持可讀 contrast。
- [x] Theme change 與 shell motion 尊重 reduced-motion。
- [x] 不加入 Redux、Zustand、i18n framework 或額外 local React theme state。

## Completion Evidence

三種 preferences、document `.dark` contract、reload persistence、system resolution、invalid storage fallback、first-frame appearance 與 keyboard interaction 由 Node 與 production-preview tests 驗證；final fresh run 彙整於 Ticket 09。
