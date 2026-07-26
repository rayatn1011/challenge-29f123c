# 04 — 安裝 primitives 並 render Product Table

**What to build:** 透過 shadcn CLI 安裝 confirmed Base UI primitives與 TanStack Table，review generated source並建立 Product Management table、toolbar與 pagination的 accessible visual structure。

**Blocked by:** 01 — 定義 Product contracts 與 query rules.

**Status:** ready-for-agent
**State:** done

- [x] CLI加入 table、checkbox、badge、popover、command、input-group、select、dropdown-menu、alert-dialog、field、textarea、toast與必要 Alert。
- [x] 不覆寫既有 shared component；每個新增 primitive都 review並由 `src/shared/ui/index.ts` export。
- [x] 加入 `@tanstack/react-table` 並只用 controlled/manual table mechanics。
- [x] Table column順序、currency、badges、image fallback與 row action符合 spec。
- [x] Mobile使用同一 semantic horizontal Table並提供可見 scroll affordance。
- [x] 不建立 generic shared DataTable、features或 entities。

## Comments

- 2026-07-27 completion：以 shadcn CLI 安裝 Ticket 指定的 Base UI primitives與官方 transitive primitives，三個既有 shared components均明確選擇不覆寫；所有新增 exports已集中於 `src/shared/ui/index.ts`。Product Management page以 default Product API query render controlled/manual TanStack Table，完成既定欄位順序、可視 `NT$` currency、Stock／Product Status badges、固定 image fallback、Edit／Delete row menu、disabled toolbar／pagination visual structure，以及 mobile單一 semantic horizontal Table與可見 scroll affordance；沒有提前實作 URL state、edit、selection／mutations或完整 states。TDD production-preview 3 tests通過；`/code-review` Standards與 Spec初審及 startup-test增量複查皆為 0 findings。Fresh verification：`pnpm check`（Node 67 tests、Browser Mode 2 tests）、`pnpm test:coverage`、`pnpm build`、`pnpm test:e2e`（25 tests）全數通過。
- 2026-07-27 follow-up：Ticket 09 full-spec audit發現 shared Toast close button仍暴露英文 accessible name；以 `@/shared/ui` public Browser seam完成 TDD RED（DOM顯示 `aria-label="Close toast"`）→ GREEN（`關閉通知`），未改動其他 copy或行為。`/code-review` Standards與 Spec均為 0 findings。Fresh verification：`pnpm check`（Node 68 tests、Browser Mode 4 tests）、`pnpm test:coverage`（68 tests）、`pnpm build`、`pnpm test:e2e`（54 tests）全數通過。
