/**
 * lib/db.mjs — 小兰宝 VagiPal 真实 SQLite 持久化封装层（对应 schema/schema.sql 24 表）。
 *
 * 提供独立可调用的数据库 CRUD、档案切换、迁移校验与三出口私密隔离方法，
 * 与 dsh/workbench.js、dsh/store.js、dsh/readmodels.js 同源。
 */
import { openStore, closeStore, migrate, tableNames, sha256 } from '../dsh/store.js';
import { seedDemoData, hasDemoData, METRIC_DEFS_SEED } from '../dsh/demo.js';
import {
  readBootstrap, readSubject, readDerivedStatus, bootstrapForExit,
  filterNonPrivate, buildDashboardSummary, buildExportBundle, buildAgentContext,
} from '../dsh/readmodels.js';
import { Workbench } from '../dsh/workbench.js';

export {
  openStore, closeStore, migrate, tableNames, sha256,
  seedDemoData, hasDemoData, METRIC_DEFS_SEED,
  readBootstrap, readSubject, readDerivedStatus, bootstrapForExit,
  filterNonPrivate, buildDashboardSummary, buildExportBundle, buildAgentContext,
  Workbench,
};

/**
 * 打开或创建阴道癌工作台数据库实例（默认支持 ':memory:' 或本地 sqlite 路径），
 * 返回统一的持久化操作句柄（支持档案管理、记录写入、私密三出口读取与完整性自检）。
 */
export function createDatabase({ file = ':memory:', seedDemo = true } = {}) {
  const db = openStore(file);
  const migration = migrate(db);
  const seeded = seedDemo ? seedDemoData(db) : { skipped: true, profiles: 0 };

  return {
    db,
    migration,
    seeded,
    tables: () => tableNames(db),
    listSubjects: () => db.prepare('SELECT profile_key, name, age, meta, is_demo, created_on FROM subjects ORDER BY rowid').all(),
    getSubject: (profileKey) => {
      const row = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey);
      return row ? readSubject(db, row) : null;
    },
    createSubject: ({ profileKey, name, age = null, meta = '' }) => {
      const clean = String(name || '').trim();
      if (!clean) throw new Error('档案名称不能为空');
      const key = profileKey || ('local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6));
      db.prepare('INSERT INTO subjects (profile_key, name, age, meta, dash_keys, created_on, is_demo) VALUES (?,?,?,?,?,?,0)')
        .run(key, clean, age, meta, JSON.stringify(['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC']), new Date().toISOString().slice(0, 10));
      return key;
    },
    bootstrap: (exit = 'full') => (exit === 'full' ? readBootstrap(db) : bootstrapForExit(db, exit)),
    derivedStatus: (profileKey) => readDerivedStatus(db, profileKey),
    close: () => closeStore(db),
  };
}
