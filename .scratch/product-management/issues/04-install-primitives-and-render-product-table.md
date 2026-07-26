# 04 — 安裝 primitives 並 render Product Table

**What to build:** 透過 shadcn CLI 安裝 confirmed Base UI primitives與 TanStack Table，review generated source並建立 Product Management table、toolbar與 pagination的 accessible visual structure。

**Blocked by:** 01 — 定義 Product contracts 與 query rules.

**Status:** ready-for-agent
**State:** open

- [ ] CLI加入 table、checkbox、badge、popover、command、input-group、select、dropdown-menu、alert-dialog、field、textarea、toast與必要 Alert。
- [ ] 不覆寫既有 shared component；每個新增 primitive都 review並由 `src/shared/ui/index.ts` export。
- [ ] 加入 `@tanstack/react-table` 並只用 controlled/manual table mechanics。
- [ ] Table column順序、currency、badges、image fallback與 row action符合 spec。
- [ ] Mobile使用同一 semantic horizontal Table並提供可見 scroll affordance。
- [ ] 不建立 generic shared DataTable、features或 entities。

## Comments

