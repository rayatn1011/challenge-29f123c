# 07 — 完成 mobile drawer interaction

**What to build:** 讓 mobile 使用者在沒有重疊或多餘 close affordance 的情況下操作 Challenge drawer。Drawer 使用既有 shadcn／Base UI primitive contracts，保留 Escape、backdrop、navigation dismissal 與完整 focus lifecycle。

**Blocked by:** 04 — 以 shadcn b0 建立 accessible responsive Challenge shell.

**Status:** ready-for-agent
**State:** done

- [x] Mobile drawer 不呈現獨立 X close button 或「關閉導覽選單」button。
- [x] Sidebar header 品牌連結完整使用可用寬度，是 drawer 開啟後的第一個 focus target。
- [x] Escape、backdrop interaction 與完成 Challenge navigation 都能關閉 drawer。
- [x] Drawer 關閉後 focus 回到 Sidebar trigger。
- [x] Trigger 的 accessible name 與 `aria-expanded` 反映 mobile drawer state。
- [x] Brand、navigation、theme selector 與 desktop icon rail 不產生回歸。
- [x] 實作沿用 `SheetContent` 的 `showCloseButton` contract，不重寫 shared primitive behavior。

## Completion Evidence

Production-preview Playwright 在 mobile viewport 驗證 close control absence、initial focus、Escape、navigation dismissal 與 focus restoration；desktop shell coverage 同時防止回歸，final fresh run 彙整於 Ticket 09。
