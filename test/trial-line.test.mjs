import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { Workbench } from '../dsh/workbench.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

function makeWb() {
  const dir = mkdtempSync(join(tmpdir(), 'vaginal-trials-'));
  const wb = new Workbench({ root: dir });
  wb.open();
  return { wb, cleanup: () => { wb.close(); rmSync(dir, { recursive: true, force: true }); } };
}

test('trial-line: 后端接入真实 432 条快照并支持关键词检索', () => {
  const { wb, cleanup } = makeWb();
  try {
    const all = wb.trialMatch('');
    assert.equal(all.totalInSnapshot, 432);
    assert.equal(all.snapshotDate, '2026-11-23');
    assert.ok(all.records.length > 0);
    const hit = wb.trialMatch('NCT06292689');
    assert.equal(hit.matchedCount, 1);
    assert.equal(hit.records[0].nctId, 'NCT06292689');
    assert.equal(hit.records[0].hasChinaSite, true);
  } finally {
    cleanup();
  }
});

test('trial-line: 中国中心与招募中筛选口径准确', () => {
  const { wb, cleanup } = makeWb();
  try {
    const cn = wb.trialMatch('', { chinaOnly: true, limit: 100 });
    assert.equal(cn.matchedCount, 37);
    assert.ok(cn.records.every((r) => r.hasChinaSite === true));
    const rec = wb.trialMatch('', { status: 'recruiting', limit: 100 });
    assert.equal(rec.matchedCount, 83);
  } finally {
    cleanup();
  }
});

test('trial-line: 所有匹配记录不输出百分比且标注登记未核实', () => {
  const { wb, cleanup } = makeWb();
  try {
    const res = wb.trialMatch('brachytherapy');
    assert.ok(res.records.length > 0);
    const allowedTiers = new Set(['优先核对', '可讨论', '暂不匹配', '信息不足待补']);
    for (const r of res.records) {
      assert.ok(allowedTiers.has(r.matchTier));
      assert.ok(r.statusNote.includes('未核实'));
      assert.ok(!/%/.test(JSON.stringify(r)));
    }
  } finally {
    cleanup();
  }
});

test('trial-line: 前端 trial-match.js 待确认项按 0 计且缺档案字段返回信息不足待补', () => {
  const code = readFileSync(join(ROOT, 'prototypes/v0.2/trial-match.js'), 'utf8');
  const ctx = {};
  vm.runInNewContext(code, ctx);
  const M = ctx.VaginalTrialMatch;
  assert.ok(M);
  const trial = { title: 'Vaginal Cancer Study', conditions: ['Vaginal Cancer'], studyType: 'INTERVENTIONAL', overallStatus: 'RECRUITING', hasChinaSite: true };
  const sparseItems = M.evaluate(trial, { pathology_type: '', molecular_marker: '' }, {});
  const sparseRes = M.classify(sparseItems, trial);
  assert.equal(sparseRes.tier, '信息不足待补');
  assert.ok(sparseRes.unconfirmedCount >= 2);

  const fullItems = M.evaluate(trial, { pathology_type: 'squamous_hpv_pos', molecular_marker: 'HPV16+ / p16+' }, { studyType: 'INTERVENTIONAL', chinaOnly: true });
  const fullRes = M.classify(fullItems, trial);
  assert.equal(fullRes.tier, '优先核对');
});
