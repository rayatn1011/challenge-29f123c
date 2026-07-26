# 01 — 定義 Product contracts 與 query rules

**What to build:** 以 assignment fixtures 與 confirmed domain language 建立 Product、Category、Stock Status、form schema、URL／API query normalization與純 query behavior，作為 repository、HTTP 與 UI 共用的 public contracts。

**Blocked by:** none

**Status:** ready-for-agent
**State:** done

- [x] 30 Product 與 6 Category fixtures 精確映射 assignment data；Original Price 對應 assignment `compareAtPrice`。
- [x] Persistence record 使用 `categoryId`，API DTO 使用 nested Category。
- [x] Stock Status 與 Product Status 保持獨立。
- [x] Zod form schema涵蓋所有 confirmed validation。
- [x] URL／API query normalization涵蓋 search、facets、price、sort、page與 page size。
- [x] Search／filter／sort／pagination rules 使用 deterministic assignment examples TDD。
- [x] Page slice public API 不暴露 private implementation。

## Comments

- 2026-07-27 completion：以 page-local public contracts 完成 30 Product／6 Category fixtures、record／DTO mapping、Stock Status、Zod form schema、query normalization 與 deterministic query rules。Fixtures 已由 `CHALLENGE.md` assignment block 機械比對一致；TDD targeted suites 共 29 tests 通過。`/code-review` 的 Standards 與 Spec 軸皆為 pass（Standards 初次發現的 Category invariant duplication 已修正並複查）。Fresh verification：`pnpm check`（Node 43 tests、Browser Mode 2 tests）、`pnpm test:coverage`、`pnpm build`、`pnpm test:e2e`（22 tests）全數通過。
