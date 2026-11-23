import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore, closeStore, migrate, tableNames, sha256 } from '../dsh/store.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

test('schema: 建库生成全部 24 张阴道癌业务表', () => {
  const db = openStore(':memory:');
  try {
    const names = tableNames(db);
    assert.equal(names.length, 24);
    for (const must of [
      'subjects', 'metric_defs', 'lab_results', 'vaginal_pathology',
      'radiation_sessions', 'brachytherapy_plans', 'chemotherapy_cycles',
      'dilation_rehab_logs', 'toxicity_events', 'feelings_logs',
      'trials_matches', 'visit_prep_items', 'reports', 'import_conflicts',
    ]) {
      assert.ok(names.includes(must), `缺少表 ${must}`);
    }
  } finally {
    closeStore(db);
  }
});

test('schema: 重复 migrate 幂等且记录 sha256 ledger', () => {
  const db = openStore(':memory:');
  try {
    const second = migrate(db);
    assert.equal(second.ran, 0);
    assert.ok(second.total >= 1);
    const ledger = db.prepare('SELECT migration, sha256 FROM schema_migrations ORDER BY rowid').all();
    assert.equal(ledger.length, 1);
    assert.equal(ledger[0].migration, '0001_initial.sql');
  } finally {
    closeStore(db);
  }
});

test('schema: 0001_initial.sql 与 schema.sql 逐字节一致且与 freeze-contract.md 哈希同源', () => {
  const sql0 = readFileSync(join(ROOT, 'schema/0001_initial.sql'), 'utf8');
  const sqlMain = readFileSync(join(ROOT, 'schema/schema.sql'), 'utf8');
  const contract = readFileSync(join(ROOT, 'schema/freeze-contract.md'), 'utf8');
  assert.equal(sql0, sqlMain);
  assert.ok(contract.includes(sha256(sql0)), 'freeze-contract.md 必须包含 0001_initial.sql 真实 sha256');
});

test('schema: 零判读列约束（无 diagnosis / stage / grade / risk_level / prognosis 列）', () => {
  const db = openStore(':memory:');
  try {
    const banned = /^(diagnosis|stage|grade|risk_level|severity|prognosis|efficacy|conclusion|verdict)$/i;
    for (const t of tableNames(db)) {
      const cols = db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
      for (const col of cols) {
        assert.ok(!banned.test(col), `表 ${t} 发现禁止判读列 ${col}`);
      }
    }
  } finally {
    closeStore(db);
  }
});

test('schema: dilation_rehab_logs 与 feelings_logs 的 is_private 缺省值为 1', () => {
  const db = openStore(':memory:');
  try {
    for (const t of ['dilation_rehab_logs', 'feelings_logs']) {
      const cols = db.prepare(`PRAGMA table_info(${t})`).all();
      const priv = cols.find((c) => c.name === 'is_private');
      assert.ok(priv, `${t} 缺少 is_private 列`);
      assert.equal(String(priv.dflt_value), '1', `${t}.is_private 默认值必须为 1`);
    }
  } finally {
    closeStore(db);
  }
});

test('schema: 外键约束 PRAGMA foreign_keys 已启用', () => {
  const db = openStore(':memory:');
  try {
    const row = db.prepare('PRAGMA foreign_keys').get();
    assert.equal(row.foreign_keys, 1);
  } finally {
    closeStore(db);
  }
});
