/**
 * 读模型（小兰宝 VagiPal · 阴道癌工作台）：
 *   1. 将 SQLite 24 表还原成前端与 demo-data.js 同源结构；
 *   2. 严格实现三出口私密隔离合同 filterNonPrivate()：
 *      - 出口 1：看板摘要（buildDashboardSummary）
 *      - 出口 2：复诊/病历导出（buildExportBundle）
 *      - 出口 3：DSH 原生 AI 对话上下文（buildAgentContext）
 *      任何 is_private = 1 记录、以及默认私密的扩张器康复日记/私密感受，一律在三大出口中剥离。
 *   3. 所有裸 SELECT 均带 ORDER BY rowid。
 */

export const SNAPSHOT_TODAY = '2026-11-23';

export function filterNonPrivate(records) {
  if (!Array.isArray(records)) return [];
  return records.filter((item) => !(item && (item.is_private === 1 || item.isPrivate === true || item.private === true)));
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all();
}

export function readMetricGroupTitles(db, profileKey) {
  return db.prepare('SELECT * FROM metric_group_titles WHERE profile_key = ? ORDER BY ord, rowid').all(profileKey);
}

export function readSectionTitles(db, profileKey) {
  return db.prepare('SELECT * FROM section_titles WHERE profile_key = ? ORDER BY ord, rowid').all(profileKey);
}

export function readSubject(db, pr) {
  const key = pr.profile_key;
  const metricDefs = readMetricDefs(db);
  const metricMap = Object.fromEntries(metricDefs.map((m) => [m.key, m]));
  const metricGroups = readMetricGroupTitles(db, key);

  const pathology = db.prepare('SELECT * FROM vaginal_pathology WHERE profile_key = ? ORDER BY rowid').all(key).map((p) => ({
    id: p.id,
    biopsyDate: p.biopsy_date,
    histologyType: p.histology_type,
    histologyText: p.histology_text,
    figoRecordText: p.figo_record_text,
    figoBasisText: p.figo_basis_text,
    primaryExclusionNote: p.primary_exclusion_note,
    anatomicThird: p.anatomic_third,
    wallLocation: p.wall_location,
    lymphDrainageScope: p.lymph_drainage_scope,
    hpvResultText: p.hpv_result_text,
    p16IhcText: p.p16_ihc_text,
    desExposureNote: p.des_exposure_note,
    otherMarkersText: p.other_markers_text,
    institution: p.institution,
    private: !!p.is_private,
    is_private: p.is_private ? 1 : 0,
  }));

  const radiationSessions = db.prepare('SELECT * FROM radiation_sessions WHERE profile_key = ? ORDER BY rowid').all(key).map((r) => ({
    id: r.id,
    courseLabel: r.course_label,
    startDate: r.start_date,
    endDate: r.end_date ?? null,
    technique: r.technique || '',
    targetScope: r.target_scope || '',
    prescribedDoseGy: r.prescribed_dose_gy,
    fractionsPlanned: r.fractions_planned,
    fractionsDone: r.fractions_done,
    dosePerFraction: r.dose_per_fraction,
    nodalBoostText: r.nodal_boost_text ?? null,
    eqd2RecordedGy: r.eqd2_recorded_gy,
    oarSummaryText: r.oar_summary_text || '',
    institution: r.institution || '',
    note: r.note || '',
    private: !!r.is_private,
    is_private: r.is_private ? 1 : 0,
  }));

  const brachytherapyPlans = db.prepare('SELECT * FROM brachytherapy_plans WHERE profile_key = ? ORDER BY rowid').all(key).map((b) => ({
    id: b.id,
    planLabel: b.plan_label,
    startDate: b.start_date,
    endDate: b.end_date ?? null,
    modality: b.modality,
    guidanceImaging: b.guidance_imaging || '',
    applicatorText: b.applicator_text || '',
    anesthesiaText: b.anesthesia_text || '',
    dosePerFraction: b.dose_per_fraction,
    fractionsPlanned: b.fractions_planned,
    fractionsDone: b.fractions_done,
    hrCtvD90Eqd2Gy: b.hr_ctv_d90_eqd2_gy,
    rectumD2ccEqd2: b.rectum_d2cc_eqd2,
    bladderD2ccEqd2: b.bladder_d2cc_eqd2,
    sigmoidD2ccEqd2: b.sigmoid_d2cc_eqd2,
    urethraD01ccEqd2: b.urethra_d01cc_eqd2,
    totalRtDays: b.total_rt_days,
    institution: b.institution || '',
    note: b.note || '',
    private: !!b.is_private,
    is_private: b.is_private ? 1 : 0,
  }));

  const chemoCycles = db.prepare('SELECT * FROM chemotherapy_cycles WHERE profile_key = ? ORDER BY rowid').all(key).map((c) => ({
    id: c.id,
    cycleLabel: c.cycle_label,
    cycleDate: c.cycle_date,
    regimenText: c.regimen_text,
    intentContext: c.intent_context || '',
    completionState: c.completion_state || '',
    note: c.note || '',
    private: !!c.is_private,
    is_private: c.is_private ? 1 : 0,
  }));

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(key).map((l) => ({
    id: l.id,
    metricKey: l.metric_key,
    metric: metricMap[l.metric_key]?.title || l.metric_key,
    date: l.measured_on ?? null,
    value: l.value,
    valueText: l.value_text ?? null,
    unit: l.unit || metricMap[l.metric_key]?.unit || '',
    refLow: l.ref_low,
    refHigh: l.ref_high,
    phaseCode: l.phase_code || '',
    method: l.method || '',
    org: l.org || '',
    reportId: l.report_id ?? null,
    note: l.note || '',
    private: !!l.is_private,
    is_private: l.is_private ? 1 : 0,
  }));

  const dilationLogs = db.prepare('SELECT * FROM dilation_rehab_logs WHERE profile_key = ? ORDER BY log_date, rowid').all(key).map((d) => ({
    id: d.id,
    date: d.log_date,
    sizeLabel: d.dilator_size_label || '',
    diameterMm: d.diameter_mm,
    durationMinutes: d.duration_minutes,
    weeklyFreqText: d.weekly_freq_text || '',
    lubricantUsed: d.lubricant_used === 1,
    bleedingSpotting: d.bleeding_spotting || '',
    comfortNote: d.comfort_note || '',
    doctorOrderText: d.doctor_order_text || '',
    private: d.is_private !== 0,
    is_private: d.is_private !== 0 ? 1 : 0,
  }));

  const toxicityEvents = db.prepare('SELECT * FROM toxicity_events WHERE profile_key = ? ORDER BY event_date DESC, rowid DESC').all(key).map((t) => ({
    id: t.id,
    date: t.event_date,
    organSystem: t.organ_system,
    symptomTitle: t.symptom_title,
    symptomDetail: t.symptom_detail || '',
    ctcaeRecordedLevel: t.ctcae_recorded_level ?? null,
    redFlagObserved: !!t.red_flag_observed,
    careActionTaken: t.care_action_taken || '',
    private: !!t.is_private,
    is_private: t.is_private ? 1 : 0,
  }));

  const feelRows = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(key);
  const feelings = feelRows.map((f) => ({
    id: f.id,
    kind: f.kind,
    date: f.noted_on,
    body: f.body,
    author: f.author || '',
    private: !!f.is_private,
    is_private: f.is_private ? 1 : 0,
  }));

  const viewpoints = db.prepare('SELECT * FROM viewpoints WHERE profile_key = ? ORDER BY rowid').all(key).map((v) => ({
    id: v.id,
    scope: v.scope || 'visits',
    body: v.body,
    author: v.author || '本人',
    disclaimer: '这是一条看法，不是医生结论',
    private: !!v.is_private,
    is_private: v.is_private ? 1 : 0,
  }));

  const visitPrepItems = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY ord, rowid').all(key).map((q) => ({
    id: q.id,
    itemKind: q.item_kind,
    title: q.title,
    detail: q.detail || '',
    addedOn: q.added_on ?? null,
    answeredOn: q.answered_on ?? null,
    doctorReply: q.doctor_reply ?? null,
    private: !!q.is_private,
    is_private: q.is_private ? 1 : 0,
    ord: q.ord || 0,
  }));

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(key).map((r) => ({
    id: r.id,
    reportKey: r.report_key || `rep-${r.id}`,
    title: r.title,
    kind: r.kind || '',
    date: r.reported_on ?? null,
    sourceState: r.source_state || '',
    keyFinding: r.key_finding || '',
    private: !!r.is_private,
    is_private: r.is_private ? 1 : 0,
  }));

  const documents = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(key).map((d) => ({
    id: d.id,
    name: d.name,
    docType: d.doc_type || '',
    date: d.doc_date ?? null,
    state: d.state || '',
    filePath: d.file_path || '',
    private: !!d.is_private,
    is_private: d.is_private ? 1 : 0,
  }));

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(key).map((h) => ({
    id: h.id,
    name: h.name,
    dept: h.dept || '',
    contact: h.contact || '',
    ver: h.ver || 1,
  }));

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(key).map((m) => ({
    id: m.id,
    name: m.name,
    scheduleText: m.schedule_text || '',
    sinceOn: m.since_on ?? null,
    note: m.note || '',
    private: !!m.is_private,
    is_private: m.is_private ? 1 : 0,
  }));

  const facts = {};
  for (const f of db.prepare('SELECT * FROM profile_facts WHERE profile_key = ? ORDER BY rowid').all(key)) {
    facts[f.fact_key] = f.fact_value;
  }

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(key).map((t) => ({
    id: t.id,
    recordId: t.record_id,
    nctId: t.nct_id,
    title: t.title,
    overallStatus: t.overall_status || '',
    phasesText: t.phases_text || '',
    hasChinaSite: !!t.has_china_site,
    matchTier: t.match_tier || '信息不足待补',
    confirmedMatchedCnt: t.confirmed_matched_cnt ?? 0,
    confirmedCheckedCnt: t.confirmed_checked_cnt ?? 0,
    unconfirmedItems: (() => { try { return JSON.parse(t.unconfirmed_items || '[]'); } catch { return []; } })(),
    statusNote: t.status_note || '登记状态，未核实',
    isSaved: !!t.is_saved,
    userNote: t.user_note || '',
    updatedOn: t.updated_on ?? null,
  }));

  let dashKeys = ['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC'];
  try {
    const parsed = JSON.parse(pr.dash_keys || '[]');
    if (Array.isArray(parsed) && parsed.length) dashKeys = parsed;
  } catch { /* fallback */ }

  return {
    id: key,
    profileKey: key,
    name: pr.name || '',
    age: pr.age ?? null,
    meta: pr.meta || '',
    tag: pr.meta || '',
    headline: pr.headline || '',
    actionPlan: pr.action_plan ?? null,
    dashKeys,
    createdOn: pr.created_on ?? null,
    isDemo: !!pr.is_demo,
    facts,
    metricDefs,
    metricGroups,
    pathology,
    radiationSessions,
    brachytherapyPlans,
    chemoCycles,
    labs,
    dilationLogs,
    toxicityEvents,
    feelings,
    viewpoints,
    visitPrepItems,
    reports,
    documents,
    hospitals,
    meds,
    savedTrials,
  };
}

export function readBootstrap(db) {
  const rows = db.prepare('SELECT * FROM subjects ORDER BY rowid').all();
  return {
    TODAY: SNAPSHOT_TODAY,
    metricDefs: readMetricDefs(db),
    profiles: rows.map((pr) => readSubject(db, pr)),
  };
}

/** 出口 1：看板摘要（严格剔除 is_private = 1 记录，包括私密扩张器日志与私密感受） */
export function buildDashboardSummary(profile) {
  const publicLabs = filterNonPrivate(profile.labs);
  const publicFeelings = filterNonPrivate(profile.feelings);
  const publicToxicity = filterNonPrivate(profile.toxicityEvents);
  const publicTop3 = filterNonPrivate(profile.visitPrepItems).filter((i) => i.itemKind === 'top3');
  const latestByKey = (k) => {
    const arr = publicLabs.filter((l) => l.metricKey === k);
    return arr.length ? arr[arr.length - 1] : null;
  };
  return {
    profileKey: profile.id,
    name: profile.name,
    meta: profile.meta,
    headline: profile.headline,
    actionPlan: profile.actionPlan,
    latestMetrics: Object.fromEntries((profile.dashKeys || []).map((k) => [k, latestByKey(k)])),
    publicFeelings,
    publicToxicity,
    top3: publicTop3,
    isolatedPrivateCount:
      (profile.labs?.length || 0) - publicLabs.length +
      (profile.feelings?.length || 0) - publicFeelings.length +
      (profile.dilationLogs || []).filter((d) => d.is_private === 1 || d.private).length,
  };
}

/** 出口 2：复诊一页纸/病历导出包（默认剔除全部 is_private = 1 记录） */
export function buildExportBundle(profile) {
  return {
    exportedAt: SNAPSHOT_TODAY,
    privacyNotice: '已按隐私设置隔离私密康复与感受记录（is_private=1 条目不进入导出）',
    profileKey: profile.id,
    name: profile.name,
    meta: profile.meta,
    headline: profile.headline,
    actionPlan: profile.actionPlan,
    facts: profile.facts,
    pathology: filterNonPrivate(profile.pathology),
    radiationSessions: filterNonPrivate(profile.radiationSessions),
    brachytherapyPlans: filterNonPrivate(profile.brachytherapyPlans),
    chemoCycles: filterNonPrivate(profile.chemoCycles),
    labs: filterNonPrivate(profile.labs),
    dilationLogs: filterNonPrivate(profile.dilationLogs),
    toxicityEvents: filterNonPrivate(profile.toxicityEvents),
    feelings: filterNonPrivate(profile.feelings),
    viewpoints: filterNonPrivate(profile.viewpoints),
    visitPrepItems: filterNonPrivate(profile.visitPrepItems),
    reports: filterNonPrivate(profile.reports),
    hospitals: profile.hospitals || [],
    meds: filterNonPrivate(profile.meds),
  };
}

/** 出口 3：传给 DSH 原生右侧 AI 面板的病历上下文（强制运行 filterNonPrivate） */
export function buildAgentContext(profile) {
  const bundle = buildExportBundle(profile);
  return {
    workbench: '小兰宝 VagiPal · 阴道癌工作台',
    boundary: '仅回顾，不解读；解读归医生；已隔离全部私密记录',
    subject: { name: bundle.name, meta: bundle.meta, headline: bundle.headline, actionPlan: bundle.actionPlan },
    pathology: bundle.pathology.map((p) => ({
      biopsyDate: p.biopsyDate,
      histologyType: p.histologyType,
      figoRecordText: p.figoRecordText,
      anatomicThird: p.anatomicThird,
      primaryExclusionNote: p.primaryExclusionNote,
    })),
    radiationSummary: {
      ebrt: bundle.radiationSessions.map((r) => `${r.courseLabel} ${r.prescribedDoseGy}Gy/${r.fractionsPlanned}f`),
      brachy: bundle.brachytherapyPlans.map((b) => `${b.planLabel} HR-CTV D90 EQD2=${b.hrCtvD90Eqd2Gy}Gy 总历时=${b.totalRtDays}天`),
    },
    recentLabs: bundle.labs.slice(-10).map((l) => ({
      metricKey: l.metricKey, date: l.date, value: l.value, unit: l.unit, refHigh: l.refHigh,
    })),
    toxicityEvents: bundle.toxicityEvents.map((t) => ({
      date: t.date, organSystem: t.organSystem, symptomTitle: t.symptomTitle, ctcaeRecordedLevel: t.ctcaeRecordedLevel,
    })),
    visitQuestions: bundle.visitPrepItems.filter((q) => q.itemKind === 'top3' || q.itemKind === 'question').map((q) => q.title),
  };
}

/** 按出口返回 bootstrap（dashboard / export / ai 均过滤对应私密内容） */
export function bootstrapForExit(db, exit = 'full') {
  const full = readBootstrap(db);
  if (exit === 'export') {
    return { TODAY: full.TODAY, profiles: full.profiles.map((p) => buildExportBundle(p)) };
  }
  if (exit === 'ai') {
    return { TODAY: full.TODAY, profiles: full.profiles.map((p) => buildAgentContext(p)) };
  }
  if (exit === 'dashboard') {
    return { TODAY: full.TODAY, profiles: full.profiles.map((p) => buildDashboardSummary(p)) };
  }
  return full;
}

/** 计算客观派生状态（读时计算，不落库；不作诊断/复发结论） */
export function readDerivedStatus(db, profileKey) {
  const pr = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey);
  if (!pr) return null;
  const sub = readSubject(db, pr);
  const latestBrachy = sub.brachytherapyPlans[sub.brachytherapyPlans.length - 1] || null;
  const publicLabs = filterNonPrivate(sub.labs);
  const latestOf = (k) => {
    const arr = publicLabs.filter((l) => l.metricKey === k);
    return arr.length ? arr[arr.length - 1] : null;
  };
  const rtt = latestBrachy?.totalRtDays ?? latestOf('RTT_DAYS')?.value ?? null;
  const eqd2 = latestBrachy?.hrCtvD90Eqd2Gy ?? latestOf('EQD2_CUM')?.value ?? null;
  const scc = latestOf('SCC_AG');
  const cr = latestOf('CR');
  const crRatio = cr && cr.refHigh ? Number((cr.value / cr.refHigh).toFixed(2)) : null;
  const redFlagCount = sub.toxicityEvents.filter((t) => t.redFlagObserved).length;
  return {
    totalRtDays: rtt,
    within56DaysTarget: rtt != null ? rtt <= 56 : null,
    hrCtvD90Eqd2Gy: eqd2,
    latestSccAg: scc ? { value: scc.value, unit: scc.unit, date: scc.date } : null,
    latestCr: cr ? { value: cr.value, unit: cr.unit, refHigh: cr.refHigh, ulnRatio: crRatio, needsUln: cr.refHigh == null } : null,
    redFlagCount,
    privateRecordCount:
      sub.labs.filter((x) => x.is_private === 1).length +
      sub.dilationLogs.filter((x) => x.is_private === 1).length +
      sub.feelings.filter((x) => x.is_private === 1).length,
  };
}
