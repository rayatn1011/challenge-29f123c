# 12 — 將寬 Product Table containment 收斂到 ChallengeShell

**What to build:** 修正 ChallengeShell flex sizing，使過寬 Product Table不再撐出 page-level水平捲動；Table仍由既有 Base UI Scroll Area管理自己的水平捲動，sticky header不再覆蓋 Sidebar。

**Blocked by:** 10 — 穩定 Product Table layout.

**Status:** ready-for-agent
**State:** done

- [x] 先以 production-preview Playwright在 844×390重現 document與 Table同時可水平捲動，以及 Table捲動後 Sidebar navigation被 sticky header遮擋的問題。
- [x] 在 320 CSS px與 844×390的 loading及 loaded狀態驗證 `document.scrollWidth`不超過 `document.clientWidth`，Table Scroll Area仍具有可操作的水平 overflow。
- [x] Table水平捲動後，展開的 desktop Sidebar navigation仍可操作；既有 sticky header垂直捲動契約保持通過。
- [x] ChallengeShell composition在 `SidebarInset`傳入 `min-w-0`，讓 main flex item可縮到 Sidebar以外的剩餘寬度。
- [x] 保留官方 `src/shared/ui/sidebar.tsx` primitive、Product Table `min-w-240`、全部欄位、既有 scroll affordance與 copy。
- [x] 不加入窄 desktop自動收合、不調整 Sidebar／Table header z-index、不建立 card rendering或 responsive column hiding。
- [x] Loading、loaded、empty與error states從 320 CSS px起皆不產生 page-level水平 overflow；測試直接覆蓋最可能撐寬的 loading與loaded states。
- [x] Focused production-preview E2E先 RED後 GREEN，並保留既有 Product Table layout與Challenge shell regressions。
- [x] Fresh `pnpm check`、`pnpm test:coverage`、`pnpm build`與`pnpm test:e2e`全數通過。
- [x] `/code-review` Standards與Spec review沒有未解 findings；完成後更新本 ticket的State／Comments並 commit目前 branch。

## Comments

- 2026-07-27 planning：844×390實測 viewport／document分別為 844px／1100px；desktop Sidebar gap為256px，而 `SidebarInset`因 `w-full flex-1`與預設 `min-width: auto`維持844px。Table同時以960px minimum在778px Scroll Area內水平捲動。頁面與Table各自水平捲動後，sticky header進入Sidebar範圍。已確認以ChallengeShell-level `min-w-0`解除automatic minimum，保留Table內部scroll owner與sticky behavior。
- 2026-07-27 implementation：production-preview RED重現 document 1100px／viewport 844px、`window.scrollX` 256px與 sticky header攔截 Sidebar navigation；ChallengeShell在`SidebarInset`傳入`min-w-0`後 GREEN。320與844×390的 loading／loaded containment及Scroll Area操作、Sidebar navigation與既有sticky header regression共7/7通過。Fresh `pnpm check`（Node 68/68、Browser 4/4）、`pnpm test:coverage`（68/68）、`pnpm build`及`pnpm test:e2e`（62/62）通過。Standards的1項重複測試heuristic已收斂，Standards與Spec皆無未解finding。
