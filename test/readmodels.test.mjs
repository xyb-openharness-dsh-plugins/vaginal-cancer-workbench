import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, closeStore } from '../dsh/store.js';
import { seedDemoData } from '../dsh/demo.js';
import {
  readBootstrap, readDerivedStatus, bootstrapForExit,
  filterNonPrivate, buildDashboardSummary, buildExportBundle, buildAgentContext,
} from '../dsh/readmodels.js';

function seededDb() {
  const db = openStore(':memory:');
  seedDemoData(db);
  return db;
}

test('readmodels: 播种 2 套阴道癌演示档案（林婉清 / 周素芳）与 8 项核心指标', () => {
  const db = seededDb();
  try {
    const boot = readBootstrap(db);
    assert.equal(boot.TODAY, '2026-11-23');
    assert.equal(boot.metricDefs.length, 8);
    assert.equal(boot.profiles.length, 2);
    assert.equal(boot.profiles[0].id, 'lin_wanqing');
    assert.equal(boot.profiles[0].name, '林婉清');
    assert.equal(boot.profiles[1].id, 'zhou_sufang');
    assert.equal(boot.profiles[1].name, '周素芳');
  } finally {
    closeStore(db);
  }
});

test('readmodels: 档案 A 含 1 点 DIL_DIAMETER（单点不连线）及 4 点 PELVIC_NRS', () => {
  const db = seededDb();
  try {
    const a = readBootstrap(db).profiles[0];
    assert.equal(a.labs.filter((l) => l.metricKey === 'DIL_DIAMETER').length, 1);
    assert.equal(a.labs.filter((l) => l.metricKey === 'PELVIC_NRS').length, 4);
    assert.equal(a.brachytherapyPlans[0].hrCtvD90Eqd2Gy, 76.2);
    assert.equal(a.brachytherapyPlans[0].totalRtDays, 46);
  } finally {
    closeStore(db);
  }
});

test('readmodels: 档案 B 含 8 点 SCC-Ag 与 6 点 18->28mm 私密扩张轨迹', () => {
  const db = seededDb();
  try {
    const b = readBootstrap(db).profiles[1];
    const scc = b.labs.filter((l) => l.metricKey === 'SCC_AG');
    const dil = b.labs.filter((l) => l.metricKey === 'DIL_DIAMETER');
    assert.equal(scc.length, 8);
    assert.equal(scc[0].value, 7.4);
    assert.equal(scc[scc.length - 1].value, 0.84);
    assert.equal(dil.length, 6);
    assert.equal(dil[0].value, 18);
    assert.equal(dil[dil.length - 1].value, 28);
    assert.ok(dil.every((d) => d.is_private === 1));
  } finally {
    closeStore(db);
  }
});

test('readmodels: 出口 1（看板摘要）严格隔离私密感受与扩张器日记', () => {
  const db = seededDb();
  try {
    const a = readBootstrap(db).profiles[0];
    const dash = buildDashboardSummary(a);
    assert.ok(dash.isolatedPrivateCount >= 3);
    assert.ok(dash.publicFeelings.every((f) => f.is_private === 0));
    assert.ok(!JSON.stringify(dash).includes('很怕耽误总时间超过8周'));
    assert.ok(!JSON.stringify(dash).includes('试探放置小号'));
  } finally {
    closeStore(db);
  }
});

test('readmodels: 出口 2（复诊导出）严格剥离全部 is_private=1 记录', () => {
  const db = seededDb();
  try {
    const exp = bootstrapForExit(db, 'export');
    const txt = JSON.stringify(exp);
    assert.ok(!txt.includes('很怕耽误总时间超过8周'));
    assert.ok(!txt.includes('3号标准硅胶扩张器'));
    assert.equal(exp.profiles[0].dilationLogs.length, 0);
    assert.equal(exp.profiles[1].dilationLogs.length, 0);
  } finally {
    closeStore(db);
  }
});

test('readmodels: 出口 3（AI 上下文）强制过滤私密记录', () => {
  const db = seededDb();
  try {
    const ai = bootstrapForExit(db, 'ai');
    const txt = JSON.stringify(ai);
    assert.ok(!txt.includes('很怕耽误总时间超过8周'));
    assert.ok(!txt.includes('DIL_DIAMETER'));
    assert.ok(ai.profiles[0].boundary.includes('已隔离全部私密记录'));
  } finally {
    closeStore(db);
  }
});

test('readmodels: filterNonPrivate 正确拦截 is_private=1 / private=true', () => {
  const rows = [
    { id: 1, is_private: 0 },
    { id: 2, is_private: 1 },
    { id: 3, private: true },
    { id: 4, isPrivate: true },
    { id: 5, private: false },
  ];
  const out = filterNonPrivate(rows);
  assert.deepEqual(out.map((x) => x.id), [1, 5]);
});

test('readmodels: readDerivedStatus 准确计算总疗程 <=56天、EQD2 与 Cr ×ULN 比值', () => {
  const db = seededDb();
  try {
    const stA = readDerivedStatus(db, 'lin_wanqing');
    assert.equal(stA.totalRtDays, 46);
    assert.equal(stA.within56DaysTarget, true);
    assert.equal(stA.hrCtvD90Eqd2Gy, 76.2);
    assert.equal(stA.latestCr.ulnRatio, 1.04);
    assert.equal(stA.latestCr.needsUln, false);
    const stB = readDerivedStatus(db, 'zhou_sufang');
    assert.equal(stB.totalRtDays, 53);
    assert.equal(stB.within56DaysTarget, true);
    assert.equal(stB.hrCtvD90Eqd2Gy, 81.4);
  } finally {
    closeStore(db);
  }
});
