/**
 * 领域服务（小兰宝 VagiPal · 阴道癌工作台）：
 * 数据根管理 → SQLite 持久化开库/迁移 → 合成档案播种 → CRUD 写入 → 临床试验 432 条快照检索与四档匹配 → MinerU 六部件。
 */
import { join, dirname } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openStore, closeStore, migrate } from './store.js';
import {
  resolveMineruToken, saveMineruToken, MINERU_TOKEN_URL, defaultTokenFile,
  importFiles, toCandidates, parseLocalText, extractWithMineru, describeMineruFailure,
} from './mineru.js';
import { extractObservationCandidates } from './extract.js';
import { seedDemoData, METRIC_GROUPS_SEED } from './demo.js';
import { readBootstrap, bootstrapForExit, readDerivedStatus } from './readmodels.js';
import { DB_FILE } from '../lib/identity.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const TRIALS_SNAPSHOT_PATH = join(HERE, '..', 'research', 'trials-snapshot.json');

let _cachedTrials = null;
function loadTrialsSnapshot() {
  if (_cachedTrials) return _cachedTrials;
  if (!existsSync(TRIALS_SNAPSHOT_PATH)) return { snapshotDate: '2026-11-23', stats: { recordCount: 0 }, trials: [] };
  try {
    _cachedTrials = JSON.parse(readFileSync(TRIALS_SNAPSHOT_PATH, 'utf8'));
    return _cachedTrials;
  } catch {
    return { snapshotDate: '2026-11-23', stats: { recordCount: 0 }, trials: [] };
  }
}

export class Workbench {
  constructor({ root, seedDemo = true, tokenFile = null } = {}) {
    if (typeof root !== 'string' || root.trim() === '') throw new Error('Workbench 需要 root（用户资料目录）');
    this.root = root;
    this.dbFile = join(root, DB_FILE);
    this.db = null;
    this.seedDemo = seedDemo;
    this.tokenFile = tokenFile;
  }

  open() {
    if (this.db) return this;
    this.db = openStore(this.dbFile);
    this.migrations = migrate(this.db);
    if (!this._rootApplied) {
      this._rootApplied = true;
      try {
        const row = this.db.prepare("SELECT value FROM app_setting WHERE key='data_root'").get();
        if (row?.value && row.value !== this.root && existsSync(row.value)) {
          closeStore(this.db);
          this.root = row.value;
          this.dbFile = join(this.root, DB_FILE);
          this.db = openStore(this.dbFile);
          this.migrations = migrate(this.db);
        }
      } catch { /* ignore */ }
    }
    this.seeded = this.seedDemo ? seedDemoData(this.db) : { skipped: true, profiles: 0 };
    return this;
  }

  close() {
    if (this.db) {
      closeStore(this.db);
      this.db = null;
    }
  }

  get dataRoot() { return this.root; }

  setDataRoot(nextRoot) {
    this.open();
    const dir = String(nextRoot || '').trim();
    if (!dir || dir === this.root) return this.root;
    const prevRoot = this.root;
    const prevFile = this.dbFile;
    closeStore(this.db);
    this.db = null;
    try {
      this.dbFile = join(dir, DB_FILE);
      this.db = openStore(this.dbFile);
      this.migrations = migrate(this.db);
      this.root = dir;
      this.db.prepare("INSERT INTO app_setting(key,value,updated_at) VALUES('data_root',?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").run(dir);
      this.seeded = this.seedDemo ? seedDemoData(this.db) : { skipped: true, profiles: 0 };
      return this.root;
    } catch (error) {
      this.root = prevRoot;
      this.dbFile = prevFile;
      try { this.db = openStore(this.dbFile); } catch { this.db = null; }
      throw error;
    }
  }

  bootstrap(exit = 'full') {
    this.open();
    return exit === 'full' ? readBootstrap(this.db) : bootstrapForExit(this.db, exit);
  }

  derivedStatus(profileKey) {
    this.open();
    return readDerivedStatus(this.db, profileKey);
  }

  listSubjects() {
    this.open();
    return this.db.prepare('SELECT profile_key, name, age, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
      .map((r) => ({ profileKey: r.profile_key, name: r.name, age: r.age, meta: r.meta, isDemo: !!r.is_demo, createdOn: r.created_on }));
  }

  createSubject({ name, age = null, meta = '', headline = '' } = {}) {
    this.open();
    const clean = String(name || '').trim();
    if (!clean) throw new Error('请填写档案名（可以是昵称）');
    if (clean.length > 40) throw new Error('档案名太长（≤40 字）');
    const key = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const today = new Date().toISOString().slice(0, 10);
    const dashKeys = JSON.stringify(['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC']);
    this.db.prepare('INSERT INTO subjects (profile_key, name, age, meta, headline, dash_keys, created_on, is_demo) VALUES (?,?,?,?,?,?,?,0)')
      .run(key, clean, age != null ? Number(age) : null, String(meta || '').trim() || '新建真实档案 · 待补病理与分期原文', String(headline || '').trim() || '新建档案，尚未录入放疗与化验记录', dashKeys, today);
    const insGroup = this.db.prepare('INSERT INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)');
    for (const g of METRIC_GROUPS_SEED) insGroup.run(key, g.category, g.title, g.ord);
    return { profileKey: key, name: clean, isDemo: false, records: this.listSubjects() };
  }

  deleteSubject(profileKey) {
    this.open();
    const key = String(profileKey || '').trim();
    const sub = this.db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key);
    if (!sub || sub.is_demo === 1) {
      return { deleted: null, reason: '不存在或演示档案不可删除', records: this.listSubjects() };
    }
    const tables = [
      'lab_results', 'vaginal_pathology', 'radiation_sessions', 'brachytherapy_plans',
      'chemotherapy_cycles', 'dilation_rehab_logs', 'toxicity_events', 'feelings_logs',
      'viewpoints', 'trials_matches', 'visit_prep_items', 'reports', 'documents',
      'hospitals', 'meds', 'profile_facts', 'metric_group_titles', 'section_titles',
    ];
    this.db.exec('BEGIN');
    try {
      for (const t of tables) this.db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key);
      const info = this.db.prepare('DELETE FROM subjects WHERE profile_key = ? AND is_demo = 0').run(key);
      this.db.exec('COMMIT');
      const changed = Number(info?.changes ?? 0);
      return { deleted: changed > 0 ? key : null, records: this.listSubjects() };
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  addRecord({ kind, profileKey, payload = {}, private: isPrivate } = {}) {
    this.open();
    const cleanKey = String(profileKey || '').trim();
    if (!cleanKey) throw new Error('缺少 profileKey');
    const sub = this.db.prepare('SELECT profile_key FROM subjects WHERE profile_key = ?').get(cleanKey);
    if (!sub) throw new Error('档案不存在：' + cleanKey);
    const P = payload || {};
    const privDefault = (kind === 'dilation' || kind === 'feel') ? 1 : 0;
    const priv = isPrivate === undefined ? privDefault : (isPrivate ? 1 : 0);
    const today = new Date().toISOString().slice(0, 10);
    let info;

    if (kind === 'lab') {
      if (!P.date || P.value == null) throw new Error('化验日期与结果为必填项');
      const mdef = this.db.prepare('SELECT key, unit FROM metric_defs WHERE key = ? OR title = ?').get(String(P.metricKey || P.metric || ''), String(P.metric || P.metricKey || ''));
      if (!mdef) throw new Error('未知指标：' + (P.metricKey || P.metric));
      const labPriv = isPrivate === undefined ? (mdef.key === 'DIL_DIAMETER' ? 1 : 0) : priv;
      info = this.db.prepare(`INSERT INTO lab_results
        (profile_key, metric_key, measured_on, value, value_text, unit, ref_low, ref_high, phase_code, method, org, is_private, note, ver)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
        .run(cleanKey, mdef.key, P.date, Number(P.value), P.valueText ?? null, P.unit || mdef.unit || null,
          P.refLow != null ? Number(P.refLow) : null, P.refHigh != null ? Number(P.refHigh) : null,
          P.phaseCode ?? 'followup', P.method ?? '手工录入', P.org ?? '本人自录', labPriv, P.note ?? null);
    } else if (kind === 'pathology') {
      if (!P.histologyText) throw new Error('病理报告原文为必填项');
      info = this.db.prepare(`INSERT INTO vaginal_pathology
        (profile_key, biopsy_date, histology_type, histology_text, figo_record_text, figo_basis_text,
         primary_exclusion_note, anatomic_third, wall_location, lymph_drainage_scope, hpv_result_text, p16_ihc_text, institution, is_private, created_on)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(cleanKey, P.biopsyDate ?? today, P.histologyType || 'squamous_hpv_pos', P.histologyText,
          P.figoRecordText ?? null, P.figoBasisText ?? null, P.primaryExclusionNote ?? null,
          P.anatomicThird ?? null, P.wallLocation ?? null, P.lymphDrainageScope ?? null,
          P.hpvResultText ?? null, P.p16IhcText ?? null, P.institution ?? null, priv, today);
    } else if (kind === 'radiation' || kind === 'ebrt') {
      if (!P.courseLabel || !P.startDate) throw new Error('外照射名称与开始日期为必填项');
      info = this.db.prepare(`INSERT INTO radiation_sessions
        (profile_key, course_label, start_date, end_date, technique, target_scope, prescribed_dose_gy,
         fractions_planned, fractions_done, dose_per_fraction, eqd2_recorded_gy, oar_summary_text, institution, note, is_private, created_on)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(cleanKey, P.courseLabel, P.startDate, P.endDate ?? null, P.technique ?? 'IMRT', P.targetScope ?? '',
          P.prescribedDoseGy != null ? Number(P.prescribedDoseGy) : null, P.fractionsPlanned ?? null,
          P.fractionsDone ?? null, P.dosePerFraction ?? null, P.eqd2RecordedGy ?? null,
          P.oarSummaryText ?? null, P.institution ?? null, P.note ?? null, priv, today);
    } else if (kind === 'brachy' || kind === 'brachytherapy') {
      if (!P.planLabel || !P.startDate) throw new Error('近距离放疗方案名称与开始日期为必填项');
      info = this.db.prepare(`INSERT INTO brachytherapy_plans
        (profile_key, plan_label, start_date, end_date, modality, guidance_imaging, applicator_text,
         dose_per_fraction, fractions_planned, fractions_done, hr_ctv_d90_eqd2_gy, rectum_d2cc_eqd2,
         bladder_d2cc_eqd2, sigmoid_d2cc_eqd2, total_rt_days, institution, note, is_private, created_on)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(cleanKey, P.planLabel, P.startDate, P.endDate ?? null, P.modality || 'IC_IS_HYBRID',
          P.guidanceImaging ?? null, P.applicatorText ?? null, P.dosePerFraction ?? null,
          P.fractionsPlanned ?? null, P.fractionsDone ?? null, P.hrCtvD90Eqd2Gy ?? null,
          P.rectumD2ccEqd2 ?? null, P.bladderD2ccEqd2 ?? null, P.sigmoidD2ccEqd2 ?? null,
          P.totalRtDays ?? null, P.institution ?? null, P.note ?? null, priv, today);
    } else if (kind === 'chemo') {
      if (!P.cycleLabel || !P.cycleDate || !P.regimenText) throw new Error('化疗周期、日期与方案为必填项');
      info = this.db.prepare(`INSERT INTO chemotherapy_cycles
        (profile_key, cycle_label, cycle_date, regimen_text, intent_context, completion_state, note, is_private)
        VALUES (?,?,?,?,?,?,?,?)`)
        .run(cleanKey, P.cycleLabel, P.cycleDate, P.regimenText, P.intentContext ?? '同步放化疗增敏',
          P.completionState ?? '已完成', P.note ?? null, priv);
    } else if (kind === 'dilation') {
      if (!P.date && !P.logDate) throw new Error('扩张康复日期为必填项');
      info = this.db.prepare(`INSERT INTO dilation_rehab_logs
        (profile_key, log_date, dilator_size_label, diameter_mm, duration_minutes, weekly_freq_text,
         lubricant_used, bleeding_spotting, comfort_note, doctor_order_text, is_private, created_on)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
        .run(cleanKey, P.logDate || P.date, P.sizeLabel ?? '', P.diameterMm != null ? Number(P.diameterMm) : null,
          P.durationMinutes != null ? Number(P.durationMinutes) : null, P.weeklyFreqText ?? '',
          P.lubricantUsed === false ? 0 : 1, P.bleedingSpotting ?? '无出血', P.comfortNote ?? '',
          P.doctorOrderText ?? '', priv, today);
    } else if (kind === 'toxicity') {
      if (!P.date || !P.symptomTitle) throw new Error('副反应日期与症状标题为必填项');
      info = this.db.prepare(`INSERT INTO toxicity_events
        (profile_key, event_date, organ_system, symptom_title, symptom_detail, ctcae_recorded_level,
         red_flag_observed, care_action_taken, is_private, created_on)
        VALUES (?,?,?,?,?,?,?,?,?,?)`)
        .run(cleanKey, P.date, P.organSystem || 'rectum_bowel', P.symptomTitle, P.symptomDetail ?? '',
          P.ctcaeRecordedLevel ?? null, P.redFlagObserved ? 1 : 0, P.careActionTaken ?? '', priv, today);
    } else if (kind === 'meds') {
      if (!P.name) throw new Error('药名为必填项');
      info = this.db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
        .run(cleanKey, P.name, P.scheduleText ?? null, P.sinceOn ?? null, P.note ?? null, priv);
    } else if (kind === 'q' || kind === 'visit_prep') {
      if (!P.title && !P.question) throw new Error('复诊事项或问题内容为必填项');
      info = this.db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, title, detail, added_on, is_private, ord, ver) VALUES (?,?,?,?,?,?,?,1)')
        .run(cleanKey, P.itemKind || 'question', P.title || P.question, P.detail ?? '', P.addedOn ?? today, priv, Number(P.ord) || 10);
    } else if (kind === 'report') {
      if (!P.title) throw new Error('报告名称为必填项');
      info = this.db.prepare('INSERT INTO reports (profile_key, title, kind, reported_on, source_state, key_finding, is_private, created_on, ver) VALUES (?,?,?,?,?,?,?,?,1)')
        .run(cleanKey, P.title, P.kind ?? '其他', P.reportedOn ?? today, P.sourceState ?? '原件已登记', P.keyFinding ?? null, priv, today);
    } else if (kind === 'feel' || kind === 'family') {
      if (!P.body) throw new Error('记录内容为必填项');
      info = this.db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, body, author, is_private, ver) VALUES (?,?,?,?,?,?,1)')
        .run(cleanKey, kind, P.notedOn ?? today, P.body, P.author ?? (kind === 'family' ? '家属' : '本人'), priv);
    } else if (kind === 'trial_save') {
      if (!P.recordId || !P.nctId || !P.title) throw new Error('试验编号与标题为必填项');
      info = this.db.prepare(`INSERT INTO trials_matches
        (profile_key, record_id, nct_id, title, overall_status, phases_text, has_china_site,
         match_tier, status_note, is_saved, user_note, updated_on)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(profile_key, record_id) DO UPDATE SET
         is_saved = excluded.is_saved, user_note = excluded.user_note, updated_on = excluded.updated_on`)
        .run(cleanKey, P.recordId, P.nctId, P.title, P.overallStatus ?? '', P.phasesText ?? '',
          P.hasChinaSite ? 1 : 0, P.matchTier ?? '可讨论', '登记状态，未核实',
          P.isSaved === false ? 0 : 1, P.userNote ?? '', today);
    } else {
      throw new Error('不支持的记录类型：' + kind);
    }
    return { ok: true, id: Number(info.lastInsertRowid), kind };
  }

  saveHospital({ profileKey, name, dept, contact, ver } = {}) {
    this.open();
    const key = String(profileKey || '').trim();
    if (!key) throw new Error('缺少 profileKey');
    const n = String(name || '').trim();
    if (!n) throw new Error('医院名称为必填');
    const info = this.db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,?,?)')
      .run(key, n, String(dept || ''), String(contact || ''), Math.max(1, Number(ver) || 1), new Date().toISOString().slice(0, 10));
    return { ok: true, id: Number(info.lastInsertRowid), records: this.listSubjects() };
  }

  /** 35 号临床试验检索与四档分层匹配（真实接入 research/trials-snapshot.json 432 条） */
  trialMatch(keyword = '', { status = 'all', chinaOnly = false, studyType = 'all', limit = 40 } = {}) {
    const snap = loadTrialsSnapshot();
    const q = String(keyword || '').trim().toLowerCase();
    const all = Array.isArray(snap.trials) ? snap.trials : [];
    const filtered = all.filter((t) => {
      if (chinaOnly && !t.hasChinaSite) return false;
      if (status === 'recruiting' && !/^(RECRUITING|NOT_YET_RECRUITING|ENROLLING_BY_INVITATION)$/i.test(t.overallStatus || '')) return false;
      if (studyType !== 'all' && String(t.studyType || '').toUpperCase() !== studyType.toUpperCase()) return false;
      if (!q) return true;
      const hay = [t.nctId, t.title, ...(t.conditions || []), ...(t.interventions || []).map((x) => x.name || x), ...(t.countries || [])].join(' ').toLowerCase();
      return hay.includes(q);
    });
    const rows = filtered.slice(0, limit).map((t) => {
      const relevant = /vaginal|vagina|gynecologic|hpv|brachytherapy/i.test([t.title, ...(t.conditions || [])].join(' '));
      const recruiting = /^(RECRUITING|NOT_YET_RECRUITING|ENROLLING_BY_INVITATION)$/i.test(t.overallStatus || '');
      let tier = '信息不足待补';
      if (!relevant) tier = '暂不匹配';
      else if (recruiting && (t.hasChinaSite || /INTERVENTIONAL/i.test(t.studyType || ''))) tier = '优先核对';
      else tier = '可讨论';
      return {
        recordId: t.recordId || `ctgov:${t.nctId}`,
        nctId: t.nctId,
        title: t.title,
        overallStatus: t.overallStatus || 'UNKNOWN',
        studyType: t.studyType || '',
        phases: t.phases || [],
        hasChinaSite: !!t.hasChinaSite,
        countries: (t.countries || []).slice(0, 5),
        url: t.url || `https://clinicaltrials.gov/study/${t.nctId}`,
        matchTier: tier,
        statusNote: '登记状态，未核实；登记 ≠ 有效 ≠ 安全 ≠ 可入组',
      };
    });
    return {
      snapshotDate: snap.snapshotDate || '2026-11-23',
      totalInSnapshot: all.length,
      matchedCount: filtered.length,
      stats: snap.stats || { recordCount: all.length },
      records: rows,
      note: '实测快照来源 ClinicalTrials.gov API v2；待确认项按 0 计，不输出匹配指数或百分比。',
    };
  }

  mineruStatus() {
    const resolved = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile });
    return {
      tokenUrl: MINERU_TOKEN_URL,
      configured: !!resolved,
      source: resolved?.source ?? null,
      masked: resolved ? '****' + String(resolved.token).slice(-4) : null,
      tokenFile: resolved?.source === 'file' ? (this.tokenFile || defaultTokenFile()) : null,
      note: resolved
        ? (resolved.source === 'file'
          ? '已从本机密钥文件读取（0600 权限）；只显示后 4 位'
          : '来自环境变量 MINERU_TOKEN（兜底来源）；建议在设置页保存到本机密钥文件')
        : '未配置：设置页可手工填入并保存到本机密钥文件（.gitignore 已忽略）',
    };
  }

  saveMineruToken(input = {}) {
    const token = String(input?.token ?? input ?? '').trim();
    const result = saveMineruToken(token, { tokenFile: this.tokenFile });
    if (!result.saved) return { ok: false, error: result.reason === 'empty-token' ? 'Token 为空，未保存' : 'Token 过长，未保存' };
    const after = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile });
    return { ok: true, path: result.path, masked: after ? '****' + String(after.token).slice(-4) : null, note: '已保存到本机密钥文件（0600）' };
  }

  mineruImport({ profileKey, files } = {}) {
    this.open();
    const key = String(profileKey || '').trim();
    if (!key) throw new Error('缺少 profileKey');
    if (!this.db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key);
    const list = Array.isArray(files) ? files : [];
    const result = importFiles(list);
    const info = this.db.prepare('INSERT INTO import_batches (profile_key, imported_on, source_desc, status) VALUES (?,?,?,?)')
      .run(key, new Date().toISOString().slice(0, 10), `文件 ${list.length} 个（收 ${result.accepted.length} 拒 ${result.rejected.length}）`, result.accepted.length ? 'pending' : 'failed');
    return { ok: true, batchRowId: Number(info.lastInsertRowid), accepted: result.accepted, rejected: result.rejected };
  }

  mineruStoreCandidates(batchRowId, cands, channel) {
    const ins = this.db.prepare('INSERT INTO import_candidates (batch_id, target_table, payload, in_use, is_private) VALUES (?,?,?,0,0)');
    const out = [];
    for (const c of cands) {
      const payload = { ...c.payload, channel, confidence: c.confidence, sourceLocator: c.sourceLocator };
      const info = ins.run(batchRowId, 'lab_results', JSON.stringify(payload));
      out.push({ candidateId: Number(info.lastInsertRowid), ...payload });
    }
    return out;
  }

  mineruExtractLocal({ batchRowId, name, text, dateHint } = {}) {
    this.open();
    if (!batchRowId) throw new Error('缺少批次（先导入登记）');
    const source = String(text || '');
    if (!source.trim()) throw new Error('文本为空，不抽取');
    let cands = extractObservationCandidates(source, dateHint ?? null);
    if (!cands.length) {
      cands = toCandidates(parseLocalText(source, { dateHint: dateHint ?? null })).map((c) => ({
        sourceLocator: 'line:' + (c.matchedName ?? ''),
        confidence: 0.85,
        payload: {
          metricCode: c.code,
          valueNum: Number(String(c.valueText).replace(/[<>≥≤]/g, '')),
          valueRaw: c.valueText,
          comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
          unitRaw: c.unit,
          occurredAt: c.date ?? dateHint ?? null,
          sourceText: (c.matchedName ?? '') + ' ' + c.valueText,
        },
      })).filter((c) => Number.isFinite(c.payload.valueNum));
    }
    const stored = this.mineruStoreCandidates(batchRowId, cands, 'local:' + String(name || ''));
    this.db.prepare("UPDATE import_batches SET status = ? WHERE id = ? AND status = 'pending'").run(stored.length ? 'partial' : 'failed', batchRowId);
    return { ok: true, candidates: stored, note: stored.length ? '本机抽取完成：以下为候选，逐条核对后才入库' : '本机抽取 0 条（未识别到阴道癌 8 项核心指标）' };
  }

  async mineruCloudExtract({ batchRowId, profileKey, name, bytesB64, dateHint } = {}) {
    this.open();
    if (!batchRowId) throw new Error('缺少批次（先导入登记）');
    const fileName = String(name || 'report.pdf');
    const ext = fileName.slice(fileName.lastIndexOf('.')).toLowerCase();
    const tokenInfo = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile });
    if (!tokenInfo) {
      const e = new Error('没有可用的 MinerU Token：请先在设置页保存 Token');
      e.kind = 'NO_TOKEN';
      throw e;
    }
    const bytes = Buffer.from(String(bytesB64 || ''), 'base64');
    let markdown = '';
    try {
      const res = await extractWithMineru(bytes, ext, { token: tokenInfo.token, tokenSource: tokenInfo.source, language: 'ch', fetchImpl: globalThis.fetch });
      markdown = typeof res === 'string' ? res : String(res?.markdown || '');
    } catch (error) {
      error.kind = error.kind ?? (describeMineruFailure(error)?.kind ?? null);
      throw error;
    }
    const cands = extractObservationCandidates(markdown, dateHint ?? null);
    const stored = this.mineruStoreCandidates(batchRowId, cands, 'mineru-cloud:' + fileName);
    this.db.prepare("UPDATE import_batches SET status = ? WHERE id = ? AND status = 'pending'").run(stored.length ? 'partial' : 'failed', batchRowId);
    this.db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, is_private, created_on) VALUES (?,?,?,?,?,0,?)')
      .run(String(profileKey || ''), fileName, '报告原件（云解析）', dateHint ?? null, '解析完成', new Date().toISOString().slice(0, 10));
    return { ok: true, candidates: stored, markdownBytes: Buffer.byteLength(markdown) };
  }

  mineruVerify({ batchRowId, profileKey, acceptIds = [], rejectIds = [] } = {}) {
    this.open();
    if (!batchRowId) throw new Error('缺少批次编号');
    const key = String(profileKey || '').trim();
    const rows = this.db.prepare('SELECT * FROM import_candidates WHERE batch_id = ? ORDER BY rowid').all(batchRowId);
    let inserted = 0;
    let conflicts = 0;
    const acceptSet = new Set((acceptIds || []).map(Number));
    const rejectSet = new Set((rejectIds || []).map(Number));
    for (const r of rows) {
      if (rejectSet.has(r.id)) {
        this.db.prepare('UPDATE import_candidates SET in_use = 0, review_note = ? WHERE id = ?').run('用户拒绝', r.id);
        continue;
      }
      if (!acceptSet.has(r.id)) continue;
      let p = {};
      try { p = JSON.parse(r.payload || '{}'); } catch { continue; }
      const mkey = String(p.metricCode || '').toUpperCase();
      const mdef = this.db.prepare('SELECT key, unit FROM metric_defs WHERE key = ?').get(mkey);
      if (!mdef) continue;
      const dup = this.db.prepare('SELECT id FROM lab_results WHERE profile_key = ? AND metric_key = ? AND measured_on = ? AND value = ?')
        .get(key, mdef.key, p.occurredAt, p.valueNum);
      if (dup) {
        this.db.prepare('INSERT INTO import_conflicts (batch_id, candidate_id, conflict_kind, detail) VALUES (?,?,?,?)')
          .run(batchRowId, r.id, 'duplicate', `与已有化验记录 #${dup.id} 同日同值（${mdef.key}=${p.valueNum}）`);
        conflicts++;
        continue;
      }
      this.db.prepare(`INSERT INTO lab_results
        (profile_key, metric_key, measured_on, value, unit, phase_code, method, org, is_private, note, ver)
        VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
        .run(key, mdef.key, p.occurredAt ?? new Date().toISOString().slice(0, 10), p.valueNum,
          p.unitRaw || mdef.unit || null, 'followup', 'MinerU核对入库', '文档导入',
          mdef.key === 'DIL_DIAMETER' ? 1 : 0, p.sourceText ?? '');
      this.db.prepare('UPDATE import_candidates SET in_use = 1, review_note = ? WHERE id = ?').run('已核对入库', r.id);
      inserted++;
    }
    this.db.prepare("UPDATE import_batches SET status = 'done' WHERE id = ?").run(batchRowId);
    return { ok: true, inserted, conflicts };
  }
}
