import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Workbench } from '../dsh/workbench.js';

function makeWb() {
  const dir = mkdtempSync(join(tmpdir(), 'vaginal-wb-test-'));
  const wb = new Workbench({ root: dir });
  wb.open();
  return { wb, dir, cleanup: () => { wb.close(); rmSync(dir, { recursive: true, force: true }); } };
}

test('record-write: createSubject 写入真实患者档案 is_demo=0 且与演示档案并存', () => {
  const { wb, cleanup } = makeWb();
  try {
    const created = wb.createSubject({ name: '王阿姨', age: 60, meta: 'FIGO II期' });
    assert.ok(created.profileKey.startsWith('local-'));
    assert.equal(created.isDemo, false);
    const all = wb.listSubjects();
    assert.equal(all.length, 3);
    assert.equal(all.filter((s) => !s.isDemo).length, 1);
  } finally {
    cleanup();
  }
});

test('record-write: deleteSubject 保护演示档案不可删除、允许删除真实档案', () => {
  const { wb, cleanup } = makeWb();
  try {
    const deny = wb.deleteSubject('lin_wanqing');
    assert.equal(deny.deleted, null);
    const created = wb.createSubject({ name: '临时档案' });
    const ok = wb.deleteSubject(created.profileKey);
    assert.equal(ok.deleted, created.profileKey);
    assert.equal(wb.listSubjects().length, 2);
  } finally {
    cleanup();
  }
});

test('record-write: addRecord 写入 lab 与 dilation（扩张日志默认 is_private=1）', () => {
  const { wb, cleanup } = makeWb();
  try {
    const rLab = wb.addRecord({
      kind: 'lab', profileKey: 'lin_wanqing',
      payload: { metricKey: 'SCC_AG', date: '2026-11-23', value: 1.05, refHigh: 1.5 },
    });
    assert.equal(rLab.ok, true);
    const rDil = wb.addRecord({
      kind: 'dilation', profileKey: 'lin_wanqing',
      payload: { date: '2026-11-23', sizeLabel: '2号硅胶', diameterMm: 22, durationMinutes: 12 },
    });
    assert.equal(rDil.ok, true);
    const boot = wb.bootstrap();
    const a = boot.profiles.find((p) => p.id === 'lin_wanqing');
    assert.ok(a.labs.some((l) => l.date === '2026-11-23' && l.value === 1.05));
    const latestDil = a.dilationLogs[a.dilationLogs.length - 1];
    assert.equal(latestDil.is_private, 1);
  } finally {
    cleanup();
  }
});

test('record-write: addRecord 支持 pathology / radiation / brachy / chemo 阴道癌专属表', () => {
  const { wb, cleanup } = makeWb();
  try {
    const { profileKey } = wb.createSubject({ name: '新患者A' });
    assert.equal(wb.addRecord({ kind: 'pathology', profileKey, payload: { histologyText: '中分化鳞癌', figoRecordText: 'FIGO IB期' } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'radiation', profileKey, payload: { courseLabel: '盆腔IMRT', startDate: '2026-10-01', prescribedDoseGy: 45, fractionsPlanned: 25, fractionsDone: 25 } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'brachy', profileKey, payload: { planLabel: '三维腔内插植', startDate: '2026-11-10', hrCtvD90Eqd2Gy: 78.5, totalRtDays: 49 } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'chemo', profileKey, payload: { cycleLabel: '顺铂第1周', cycleDate: '2026-10-01', regimenText: '顺铂 40mg/m²' } }).ok, true);
    const sub = wb.bootstrap().profiles.find((p) => p.id === profileKey);
    assert.equal(sub.pathology.length, 1);
    assert.equal(sub.radiationSessions.length, 1);
    assert.equal(sub.brachytherapyPlans.length, 1);
    assert.equal(sub.chemoCycles.length, 1);
  } finally {
    cleanup();
  }
});

test('record-write: addRecord 支持 toxicity / q / report / feel / meds / trial_save', () => {
  const { wb, cleanup } = makeWb();
  try {
    assert.equal(wb.addRecord({ kind: 'toxicity', profileKey: 'lin_wanqing', payload: { date: '2026-11-23', symptomTitle: '轻度尿频', organSystem: 'bladder_urinary' } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'q', profileKey: 'lin_wanqing', payload: { title: '何时复查盆腔MRI？' } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'report', profileKey: 'lin_wanqing', payload: { title: '第4次插植计划单' } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'feel', profileKey: 'lin_wanqing', payload: { body: '私密情绪测试记录' } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'meds', profileKey: 'lin_wanqing', payload: { name: '康复新液' } }).ok, true);
    assert.equal(wb.addRecord({ kind: 'trial_save', profileKey: 'lin_wanqing', payload: { recordId: 'ctgov:NCT06292689', nctId: 'NCT06292689', title: 'Cardunolizumab Study' } }).ok, true);
    assert.equal(wb.saveHospital({ profileKey: 'lin_wanqing', name: '协和医院', dept: '放疗科' }).ok, true);
  } finally {
    cleanup();
  }
});

test('record-write: 非法参数与不存在的档案必须抛错拒绝', () => {
  const { wb, cleanup } = makeWb();
  try {
    assert.throws(() => wb.createSubject({ name: '' }), /请填写档案名/);
    assert.throws(() => wb.addRecord({ kind: 'lab', profileKey: 'ghost', payload: { date: '2026-11-23', value: 1 } }), /档案不存在/);
    assert.throws(() => wb.addRecord({ kind: 'unknown_kind', profileKey: 'lin_wanqing', payload: {} }), /不支持的记录类型/);
  } finally {
    cleanup();
  }
});
