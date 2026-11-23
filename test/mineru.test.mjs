import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  resolveMineruToken, saveMineruToken, importFiles, enqueue, parseJob,
  parseLocalText, toCandidates, verifyCandidates, archiveBatch,
} from '../dsh/mineru.js';
import { extractObservationCandidates } from '../dsh/extract.js';
import { Workbench } from '../dsh/workbench.js';

test('mineru: resolveMineruToken 文件优先于环境变量', () => {
  const res = resolveMineruToken({
    readFileFn: () => 'file-token-1234',
    env: { MINERU_TOKEN: 'env-token-9999' },
    tokenFile: '/fake/path',
  });
  assert.equal(res.source, 'file');
  assert.equal(res.token, 'file-token-1234');
});

test('mineru: saveMineruToken 落盘 0600 密钥文件并拒绝空串', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vaginal-token-'));
  const file = join(dir, 'mineru-token');
  try {
    assert.equal(saveMineruToken('', { tokenFile: file }).saved, false);
    const saved = saveMineruToken('demo-mineru-key-8888', { tokenFile: file });
    assert.equal(saved.saved, true);
    assert.equal(statSync(file).mode & 0o777, 0o600);
    const resolved = resolveMineruToken({ tokenFile: file, env: {} });
    assert.equal(resolved.token, 'demo-mineru-key-8888');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('mineru: 导入、队列、无 Token 时云通道如实返回 needsSetup', () => {
  const batch = importFiles([
    { name: 'report.txt', size: 100 },
    { name: 'scan.pdf', size: 2048 },
    { name: 'bad.exe', size: 10 },
  ]);
  assert.equal(batch.accepted.length, 2);
  assert.equal(batch.rejected.length, 1);
  const q = enqueue(batch);
  assert.equal(q.jobs[0].channel, 'local');
  assert.equal(q.jobs[1].channel, 'mineru-cloud');
  assert.equal(parseJob(q.jobs[1], { token: null }).status, 'needsSetup');
});

test('mineru: extractObservationCandidates 精准抽取阴道癌指标并排除 HbA1c/eGFR', () => {
  const md = [
    '报告日期：2026-11-22',
    '| 项目 | 结果 | 单位 |',
    '| --- | --- | --- |',
    '| 鳞状细胞癌抗原 (SCC-Ag) | 1.12 | ng/mL |',
    '| 血红蛋白 (Hb) | 99 | g/L |',
    '| 糖化血红蛋白 (HbA1c) | 6.2 | % |',
    '| 中性粒细胞绝对值 (ANC) | 1.88 | 10^9/L |',
    '| 血清肌酐 (Cr) | 80 | μmol/L |',
    '| 估算肾小球滤过率 eGFR | 85 | mL/min |',
  ].join('\n');
  const cands = extractObservationCandidates(md, '2026-11-22');
  const codes = cands.map((c) => c.payload.metricCode);
  assert.deepEqual(codes, ['SCC_AG', 'HB', 'ANC', 'CR']);
  assert.equal(cands[2].payload.unitRaw, '10⁹/L');
});

test('mineru: parseLocalText + toCandidates + verifyCandidates + archiveBatch 状态机闭环', () => {
  const parsed = parseLocalText('2026-11-22\nSCC-Ag: 1.08 ng/mL\n血红蛋白: 105 g/L');
  assert.equal(parsed.length, 2);
  const cands = toCandidates(parsed);
  assert.ok(cands.every((c) => c.inUse === false));
  const verified = verifyCandidates(cands, { acceptIds: [cands[0].id], rejectIds: [cands[1].id] });
  assert.equal(verified[0].inUse, true);
  assert.equal(verified[1].rejected, true);
  const arc = archiveBatch('b1', 1);
  assert.equal(arc.originalsKept, true);
});

test('mineru: Workbench 端到端导入、候选核对入库与重复冲突进 import_conflicts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vaginal-mineru-wb-'));
  const wb = new Workbench({ root: dir });
  try {
    wb.open();
    const imp = wb.mineruImport({ profileKey: 'lin_wanqing', files: [{ name: 'lab.txt', size: 120 }] });
    const ext = wb.mineruExtractLocal({
      batchRowId: imp.batchRowId,
      name: 'lab.txt',
      text: '报告日期：2026-11-20\nSCC-Ag: 1.18 ng/mL\n血红蛋白: 102 g/L',
      dateHint: '2026-11-20',
    });
    assert.equal(ext.candidates.length, 2);
    const ver = wb.mineruVerify({
      batchRowId: imp.batchRowId,
      profileKey: 'lin_wanqing',
      acceptIds: ext.candidates.map((c) => c.candidateId),
    });
    assert.equal(ver.inserted, 1);
    assert.equal(ver.conflicts, 1);
    const conflictRows = wb.db.prepare('SELECT * FROM import_conflicts ORDER BY rowid').all();
    assert.equal(conflictRows.length, 1);
    assert.equal(conflictRows[0].conflict_kind, 'duplicate');
  } finally {
    wb.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
