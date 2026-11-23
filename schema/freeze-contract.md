# Schema 冻结合同（小兰宝 VagiPal · 阴道癌工作台）

- 冻结版本：`v0.1.0`
- 初始迁移文件：`schema/0001_initial.sql`（与 `schema/schema.sql` 同源）
- SHA-256：`7ef4540a20efbaccc4b50a7df7d0fefa6e5c89e46dc8a604c2d8ae14e076ed75`
- 业务表数量：24 张（零判读列，已过 `scripts/check-schema-words.mjs`）

## 迁移只增不改约束
1. `0001_initial.sql` 冻结后不得直接修改；后续演进一律新增 `0002_*.sql` 等编号文件。
2. 每次建库/升级写入 `schema_migrations(migration, sha256, applied_at)`，保证幂等。
3. 所有裸 `SELECT` 一律带 `ORDER BY rowid`，保障跨平台与重建库后的稳定读序。
4. 私密表 `dilation_rehab_logs`、`feelings_logs` 默认 `is_private = 1`，数据读取在出口层经 `filterNonPrivate()` 严格剥离。
