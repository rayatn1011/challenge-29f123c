# 02 — 建立 persistent Product repository

**What to build:** 建立 Product Management-owned Dexie database與 repository public contract，支援 first-initialization seed、list/detail/update、all-or-nothing batch mutations、permanent delete與 deterministic reset。

**Blocked by:** 01 — 定義 Product contracts 與 query rules.

**Status:** ready-for-agent
**State:** open

- [ ] `products` 與 read-only `categories` 分表保存。
- [ ] Fixtures 只在 database 第一次建立時 seed；valid empty database不重新 seed。
- [ ] List query不要求 browser UI 先載入所有 Products。
- [ ] Update自動刷新 `updatedAt` 並拒絕 invalid Category。
- [ ] Batch status與 batch delete使用 all-or-nothing transaction且 status update idempotent。
- [ ] Repository contract tests只透過 public interface驗證。
- [ ] Deterministic reset支援 tests／development，不進 application UI。

## Comments

