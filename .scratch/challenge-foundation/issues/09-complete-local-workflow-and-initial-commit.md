# 09 — 完成本機 workflow、文件與單一 initial commit

**What to build:** 讓 contributor 能依繁體中文文件重現 setup、執行所有穩定 commands，並在 commit／push boundaries 自動得到與 spec 一致的品質保護。只有在 application、tests、agent artifacts 與 hooks 全部收斂並驗證通過後，才建立乾淨的單一 root commit。

**Blocked by:** 01–08 — 所有 foundation implementation tickets.

**Status:** ready-for-agent
**State:** done

- [x] Package scripts 提供 `dev`、`build`、`preview`、`format`、`format:check`、`lint`、`fsd:check`、`typecheck`、`test`、`test:browser`、`test:coverage`、`test:e2e` 與 `check`。
- [x] `check` 依責任執行 format check、Oxlint、Steiger、TypeScript 與日常 Vitest suites。
- [x] Pre-commit 格式化 staged files 後執行完整 local checks。
- [x] Commit-msg 使用 `@commitlint/config-conventional`；pre-push 執行 production-preview headless Chromium E2E。
- [x] Hooks 委派穩定 package scripts，不維護重複 commands。
- [x] README 描述 foundation scope、runtime、commands、final routes、UI/theme、FSD、data direction、hooks、agent workflow 與 non-goals。
- [x] `AGENTS.md`、`docs/agents/`、ADRs、final spec 與九張 tickets 保持一致且可供 review。
- [x] 過程型 tracker directories、migration plan、被取代的 ADR 與逐步演進 comments 已收斂成最終決策。
- [x] Coverage report 可產生但沒有 percentage threshold。
- [x] Repository 不包含 CI、deployment configuration、legacy browser support 或 speculative polyfills。
- [x] Node version 與 `.node-version` 一致。
- [x] Fresh `pnpm check`、`pnpm test:coverage`、`pnpm build` 與 `pnpm test:e2e` 全數通過。
- [x] Git history 只有一個 root commit，message 精確為 `chore: bootstrap challenge foundation`。
- [x] Root commit 包含 committed 與原先 unstaged 的所有最終變更。
- [x] Initial commit 後 working tree clean。

## Completion Evidence

2026-07-27 final snapshot 在 Node `24.18.0` 上完成 fresh verification：

- `pnpm check`：format、Oxlint、Steiger 與 TypeScript 通過；Vitest Node 14/14、Browser Mode 2/2 通過。
- `pnpm test:coverage`：14/14 通過；statements／lines 88.88%、branches 78.57%、functions 88.88%，沒有 percentage threshold。
- `pnpm build`：production build 成功；保留 Vite 的 chunk-size advisory，沒有將 advisory 改成任意 gate。
- `pnpm test:e2e`：production-preview Chromium 22/22 通過。

Sandbox 內 Steiger watcher 的 `EMFILE` 與 preview server 的 local-port `EPERM` 分別以原命令在 sandbox 外重跑並通過，確認不是 repository failures。Git history 與 working tree 在 commit 後再次檢查。
