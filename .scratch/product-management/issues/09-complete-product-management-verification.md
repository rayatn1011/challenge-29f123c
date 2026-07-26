# 09 — 完成 Product Management verification

**What to build:** 以 fresh production-preview E2E、Vitest suites與 static checks證明完整 Challenge 一行為，並使 spec、tickets與 implementation保持一致。

**Blocked by:** 01–08 — 所有 Product Management implementation tickets.

**Status:** ready-for-agent
**State:** open

- [ ] Node tests涵蓋 schemas、URL normalization、Stock Status、query rules、repository contract與 MSW integration。
- [ ] Browser Mode只涵蓋 form validation與 minimal real Base UI smoke，不重複完整 flows。
- [ ] Production-preview Playwright涵蓋 search、composite filters、sorting、pagination與 history。
- [ ] Playwright涵蓋 selection、batch actions、Sheet edit、single／batch delete與 reload persistence。
- [ ] Playwright涵蓋 explicit error、no-match、empty catalog與 mobile layout／interaction。
- [ ] `pnpm check`、`pnpm test:coverage`、`pnpm build`與 `pnpm test:e2e` fresh pass。
- [ ] 每張 ticket在 acceptance與 fresh verification通過後附 completion comment並保留 `Status: ready-for-agent`。
- [ ] 不 commit、push或建立 PR。

## Comments

