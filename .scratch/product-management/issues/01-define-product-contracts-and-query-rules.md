# 01 — 定義 Product contracts 與 query rules

**What to build:** 以 assignment fixtures 與 confirmed domain language 建立 Product、Category、Stock Status、form schema、URL／API query normalization與純 query behavior，作為 repository、HTTP 與 UI 共用的 public contracts。

**Blocked by:** none

**Status:** ready-for-agent
**State:** open

- [ ] 30 Product 與 6 Category fixtures 精確映射 assignment data；Original Price 對應 assignment `compareAtPrice`。
- [ ] Persistence record 使用 `categoryId`，API DTO 使用 nested Category。
- [ ] Stock Status 與 Product Status 保持獨立。
- [ ] Zod form schema涵蓋所有 confirmed validation。
- [ ] URL／API query normalization涵蓋 search、facets、price、sort、page與 page size。
- [ ] Search／filter／sort／pagination rules 使用 deterministic assignment examples TDD。
- [ ] Page slice public API 不暴露 private implementation。

## Comments
