# MSW + IndexedDB 持久化方案研究

研究日期：2026-07-26

## 結論

採用 **MSW + repository 介面 + Dexie + IndexedDB**：

```text
React Query -> ky -> HTTP -> MSW handler -> repository -> Dexie -> IndexedDB
```

MSW 只描述 HTTP 行為、狀態碼與錯誤；資料查詢、交易、seed、reset 與 migration 都放在 repository / database 模組。MSW 的瀏覽器 handler 雖由 Service Worker 攔截請求，但 handler 本身在 client 執行，因此可以安全呼叫頁面端的 IndexedDB repository。啟動順序固定為：

```text
open/migrate database -> seed if needed -> await worker.start() -> render React
```

`worker.start()` 本身是非同步的，MSW 官方要求等待它完成以避免競態，且不建議關閉預設的 `waitUntilReady`。測試環境應將 `onUnhandledRequest` 設為 `error`。[MSW browser architecture](https://github.com/mswjs/msw#browser) · [MSW `start()`](https://mswjs.io/docs/api/setup-worker/start)

## 候選方案

| 方案 | 優點 | 代價／限制 | 判定 |
| --- | --- | --- | --- |
| 原生 IndexedDB | 零依賴、直接使用平台 API | request/event API 冗長；schema、transaction 與型別封裝都要自行維護 | 不適合限時 Challenge |
| `idb` | 約 1.19 kB brotli；貼近原生 API；有 Promise、`DBSchema`、upgrade、transaction `done` 與 CRUD shortcuts | query、table abstraction、seed/reset 與 migration conventions 仍需自行建立 | 資料模型很小時的次選 |
| Dexie | typed table API、查詢、bulk 操作、ACID transaction、schema version/upgrade、首次 populate 與 clear/delete 都是成熟的一級 API | 比 `idb` 多一層抽象與較大依賴 | **推薦** |
| `@msw/data` | 與 MSW 同組織；Zod/Standard Schema、relations、ORM-like query；目前仍活躍，並非 deprecated | 內建 `persist()` 是 browser-only、Node 會忽略，而且原始碼使用 `localStorage`、只在 unload flush；不是 IndexedDB。改寫 extension 會同時維護 collection 與 IDB 兩層狀態 | 不用於本案 persistence |

依官方資料，Dexie 是廣泛使用的 IndexedDB wrapper，並提供 React + TypeScript 範例；它的交易可在錯誤時完整 rollback，version upgrade 也在交易中執行。[Dexie repository](https://github.com/dexie/Dexie.js) · [Dexie design/versioning](https://dexie.org/docs/Tutorial/Design) · [Dexie TypeScript](https://dexie.org/docs/Typescript)

`idb` 是很好的輕量替代品：`openDB` 提供 upgrade/blocked hooks，並以 Promise 包裝 IndexedDB，寫入時可等待 `tx.done` 確認 transaction 已 commit。[idb official repository](https://github.com/jakearchibald/idb)

`@msw/data` 的現況需特別澄清：目前套件名稱是 `@msw/data`，官方 README 明列 `persist()`，但實作直接讀寫 `localStorage`，不是 IndexedDB；因此不符合本案需求。[`@msw/data` README](https://github.com/mswjs/data#readme) · [`persist()` source](https://github.com/mswjs/data/blob/main/src/extensions/persist.ts)

## Seed、reset 與 versioning

- 固定的 seed 資料放在版本控制中；ID、日期、排序值都明示，避免 runtime random/Faker。
- **schema version** 由 `db.version(n)` 管理結構與 migration；**fixture version** 另存在 metadata table，兩者不可混為一談。
- 首次建立 DB 時，在同一個建立交易中 seed。Dexie 的 populate 只在 DB 首次建立時發生，且失敗會中止整次建立。[Dexie populate](https://dexie.org/docs/Dexie/Dexie.on.populate-%28old-version%29)
- 提供唯一的 `resetAndSeed()`，在一個 read-write transaction 內 clear 所有相關 tables、bulk insert canonical fixtures、寫入 fixture version。Dexie 的 `clear()` 會等待刪除完成。[Dexie `Table.clear()`](https://dexie.org/docs/Table/Table.clear%28%29)
- 開發 UI 若需要可提供「重設示範資料」；測試則由 dev/test-only 的 MSW reset handler 呼叫同一個 `resetAndSeed()`。不要讓測試各自複製 seed 邏輯。
- IndexedDB 的結構變更必須透過 version-change transaction；多分頁可能阻擋升級，因此 DB connection 要處理 version change/close。[MDN: Using IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB)

## 測試可重現性

### Vitest

- repository 與 MSW Node integration tests 使用相同 Dexie 實作，加上 `fake-indexeddb`；它是純 JS、記憶體內的 IndexedDB 實作，官方文件也直接示範與 Dexie 搭配。
- 每個 test 建立全新的 `IDBFactory`，再執行固定 seed；不共享 test run 間的持久資料。
- 少量需要驗證真實 browser IndexedDB 行為的測試，可放到 Vitest Browser Mode；官方說明其測試會在真實瀏覽器執行並取得 browser globals。

[fake-indexeddb official repository](https://github.com/dumbmatter/fakeIndexedDB) · [Vitest Browser Mode](https://vitest.dev/guide/browser/)

### Playwright

- 維持 Playwright 預設的「每個 test 一個全新 BrowserContext」；context 是 clean slate，能避免 IndexedDB 狀態跨測試污染。
- 每個測試由 app bootstrap 建立 DB，或先呼叫唯一的 reset handler，再進入情境。
- 唯一刻意驗證 persistence 的案例，在同一 context 內 mutation 後 `page.reload()`，確認資料仍存在。
- Playwright 已能將 IndexedDB 納入 `storageState({ indexedDB: true })`；本案不建議把 fixture snapshot 當主要 seed，因為 snapshot 容易與 schema/fixture version 漂移。只有昂貴且穩定的共用 setup 才考慮使用。

[Playwright test isolation](https://playwright.dev/docs/browser-contexts) · [Playwright BrowserContext / IndexedDB storage state](https://playwright.dev/docs/api/class-browsercontext)

## 建議決策

1. 安裝 `dexie` 作為 IndexedDB adapter；不安裝名為 `browserbase` 的套件。
2. Challenge-specific handler 只依賴 repository 介面，不直接 import Dexie table。
3. 開發瀏覽器用真實 IndexedDB；Vitest Node 用 Dexie + `fake-indexeddb`；Playwright 用真實瀏覽器 IndexedDB。
4. `resetAndSeed()` 是開發、Vitest、Playwright 唯一共用的資料重設入口。
5. 暫不採 `@msw/data`；若未來真的需要 relations/ORM fixtures，再獨立判斷，但不要讓它成為另一份 canonical state。
