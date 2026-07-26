# 02 — 建立 persistent Product repository

**What to build:** 建立 Product Management-owned Dexie database與 repository public contract，支援 first-initialization seed、list/detail/update、all-or-nothing batch mutations、permanent delete與 deterministic reset。

**Blocked by:** 01 — 定義 Product contracts 與 query rules.

**Status:** ready-for-agent
**State:** done

- [x] `products` 與 read-only `categories` 分表保存。
- [x] Fixtures 只在 database 第一次建立時 seed；valid empty database不重新 seed。
- [x] List query不要求 browser UI 先載入所有 Products。
- [x] Update自動刷新 `updatedAt` 並拒絕 invalid Category。
- [x] Batch status與 batch delete使用 all-or-nothing transaction且 status update idempotent。
- [x] Repository contract tests只透過 public interface驗證。
- [x] Deterministic reset支援 tests／development，不進 application UI。

## Comments

- 2026-07-27 completion：建立 Product Management-owned Dexie database 與 page-local repository public contract；`products`／`categories` 分表、first-initialization seed、valid-empty reopen、list/detail/update、idempotent batch status、single／batch permanent delete、all-or-nothing rollback 與 deterministic reset 均由 10 個 public-contract tests 覆蓋。`/code-review` Standards 與 Spec 複查皆為 pass、0 findings。Fresh verification：`pnpm check`（Node 53 tests、Browser Mode 2 tests）、`pnpm test:coverage`、`pnpm build`、`pnpm test:e2e`（22 tests）全數通過。
