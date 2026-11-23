/**
 * 合成演示档案播种器（小兰宝 VagiPal · 阴道癌工作台）。
 * 严格对应 docs/SPEC.md §5：
 *   - 档案 A：lin_wanqing（林婉清 · FIGO II期 · 同步放化疗/近距离插植第46天）
 *   - 档案 B：zhou_sufang（周素芳 · FIGO III期 · 放化疗后18个月随访）
 * 所有演示档案均显式标记 is_demo = 1，与用户新建真实档案（is_demo = 0）并行共存。
 */

export const METRIC_DEFS_SEED = [
  { key: 'SCC_AG', title: '鳞状细胞癌抗原 (SCC-Ag)', category: 'tumor_rt', unit: 'ng/mL', dec: 2, cat_type: 'lab_pct', band_low: 0, band_high: 1.5, color: '#7b528c', ord: 1 },
  { key: 'EQD2_CUM', title: 'HR-CTV D90 累计 EQD2', category: 'tumor_rt', unit: 'Gy', dec: 1, cat_type: 'dose_abs', band_low: 70, band_high: 85, color: '#a84f74', ord: 2 },
  { key: 'RTT_DAYS', title: '放疗总历时天数', category: 'rt_rhythm', unit: '天', dec: 0, cat_type: 'rhythm_abs', band_low: 1, band_high: 56, color: '#b4693a', ord: 3 },
  { key: 'CR', title: '血清肌酐 (Cr)', category: 'rt_rhythm', unit: 'μmol/L', dec: 0, cat_type: 'lab_pct', band_low: 41, band_high: 81, color: '#3b7388', ord: 4 },
  { key: 'HB', title: '血红蛋白 (Hb)', category: 'hematology', unit: 'g/L', dec: 0, cat_type: 'lab_pct', band_low: 115, band_high: 150, color: '#be4f64', ord: 5 },
  { key: 'ANC', title: '中性粒细胞绝对值 (ANC)', category: 'hematology', unit: '10⁹/L', dec: 2, cat_type: 'lab_pct', band_low: 1.8, band_high: 6.3, color: '#2f7f6f', ord: 6 },
  { key: 'DIL_DIAMETER', title: '扩张器舒适耐受直径', category: 'rehab_toxicity', unit: 'mm', dec: 0, cat_type: 'rehab_abs', band_low: 15, band_high: 35, color: '#8f5d9d', ord: 7 },
  { key: 'PELVIC_NRS', title: '盆底疼痛/不适自评 (NRS)', category: 'rehab_toxicity', unit: '分', dec: 0, cat_type: 'self_node', band_low: 0, band_high: 10, color: '#c07a42', ord: 8 },
];

export const METRIC_GROUPS_SEED = [
  { category: 'tumor_rt', title: '肿瘤标志与放疗剂量负荷', ord: 1 },
  { category: 'rt_rhythm', title: '放疗疗程节律与肾脏耐受', ord: 2 },
  { category: 'hematology', title: '同步放化疗骨髓抑制监测', ord: 3 },
  { category: 'rehab_toxicity', title: '阴道康复与盆底/直肠膀胱随访', ord: 4 },
];

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS c FROM subjects WHERE is_demo = 1').get();
  return Number(row?.c ?? 0) > 0;
}

export function seedDemoData(db) {
  const insMetric = db.prepare(`INSERT OR IGNORE INTO metric_defs
    (key, title, category, unit, dec, cat_type, band_low, band_high, color, ord)
    VALUES (?,?,?,?,?,?,?,?,?,?)`);
  for (const m of METRIC_DEFS_SEED) {
    insMetric.run(m.key, m.title, m.category, m.unit, m.dec, m.cat_type, m.band_low, m.band_high, m.color, m.ord);
  }

  if (hasDemoData(db)) return { skipped: true, profiles: 0 };

  db.exec('BEGIN');
  try {
    const insSub = db.prepare(`INSERT INTO subjects
      (profile_key, name, age, meta, headline, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,1)`);
    const insGroup = db.prepare(`INSERT INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)`);
    const insSec = db.prepare(`INSERT INTO section_titles (profile_key, key, title, ord) VALUES (?,?,?,?)`);
    const insPath = db.prepare(`INSERT INTO vaginal_pathology
      (profile_key, biopsy_date, histology_type, histology_text, figo_record_text, figo_basis_text,
       primary_exclusion_note, anatomic_third, wall_location, lymph_drainage_scope,
       hpv_result_text, p16_ihc_text, des_exposure_note, other_markers_text, institution, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?)`);
    const insEbrt = db.prepare(`INSERT INTO radiation_sessions
      (profile_key, course_label, start_date, end_date, technique, target_scope,
       prescribed_dose_gy, fractions_planned, fractions_done, dose_per_fraction,
       nodal_boost_text, eqd2_recorded_gy, oar_summary_text, institution, note, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?)`);
    const insBrachy = db.prepare(`INSERT INTO brachytherapy_plans
      (profile_key, plan_label, start_date, end_date, modality, guidance_imaging,
       applicator_text, anesthesia_text, dose_per_fraction, fractions_planned, fractions_done,
       hr_ctv_d90_eqd2_gy, rectum_d2cc_eqd2, bladder_d2cc_eqd2, sigmoid_d2cc_eqd2,
       urethra_d01cc_eqd2, total_rt_days, institution, note, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?)`);
    const insChemo = db.prepare(`INSERT INTO chemotherapy_cycles
      (profile_key, cycle_label, cycle_date, regimen_text, intent_context, completion_state, note, is_private)
      VALUES (?,?,?,?,?,?,?,0)`);
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, value, value_text, unit, ref_low, ref_high,
       phase_code, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`);
    const insDil = db.prepare(`INSERT INTO dilation_rehab_logs
      (profile_key, log_date, dilator_size_label, diameter_mm, duration_minutes, weekly_freq_text,
       lubricant_used, bleeding_spotting, comfort_note, doctor_order_text, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
    const insTox = db.prepare(`INSERT INTO toxicity_events
      (profile_key, event_date, organ_system, symptom_title, symptom_detail,
       ctcae_recorded_level, red_flag_observed, care_action_taken, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?)`);
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, body, author, is_private) VALUES (?,?,?,?,?,?)`);
    const insView = db.prepare(`INSERT INTO viewpoints
      (profile_key, scope, body, author, is_private) VALUES (?,?,?,?,?)`);
    const insPrep = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, title, detail, added_on, answered_on, doctor_reply, is_private, ord)
      VALUES (?,?,?,?,?,?,?,?,?)`);
    const insRep = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?,?)`);
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,0,?)`);
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)`);
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private) VALUES (?,?,?,?,?,0)`);
    const insFact = db.prepare(`INSERT INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver) VALUES (?,?,?,?,0,1)`);
    const insTrial = db.prepare(`INSERT INTO trials_matches
      (profile_key, record_id, nct_id, title, overall_status, phases_text, has_china_site,
       match_tier, confirmed_matched_cnt, confirmed_checked_cnt, unconfirmed_items,
       status_note, is_saved, user_note, updated_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

    /* ================= 档案 A：林婉清（lin_wanqing） ================= */
    const A = 'lin_wanqing';
    insSub.run(
      A,
      '林婉清',
      54,
      '54岁 · 原发阴道上1/3鳞癌(p16+) · FIGO II期 · 同步放化疗/近距离插植第46天',
      '外照射 45 Gy/25f 已完成，正在进行第3次MRI引导腔内联合插植近距离放疗，总疗程第46天（目标≤56天）',
      '【主治原话照录】下周二完成第4次组织间插植放疗，控制总放疗时间在8周（56天）内；每周复查血常规及肌酐，Hb低于95或ANC低于1.0及时联系放疗病房。',
      JSON.stringify(['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC']),
      '2026-10-08',
    );
    for (const g of METRIC_GROUPS_SEED) insGroup.run(A, g.category, g.title, g.ord);
    [
      ['dash', '看板', 1], ['labs', '检查与指标', 2], ['onechart', '病情一图秀', 3],
      ['treatment', '治疗历程', 4], ['rehab', '放疗后康复与副反应', 5], ['clinical', '临床试验', 6],
      ['reports', '资料与化验表', 7], ['visits', '复诊准备', 8], ['settings', '全局设置', 9],
    ].forEach(([k, t, o]) => insSec.run(A, k, t, o));

    insPath.run(
      A,
      '2026-09-22',
      'squamous_hpv_pos',
      '阴道上1/3后壁菜花样肿物活检：中分化鳞状细胞癌（浸润深度约 0.9 cm）',
      'FIGO II期（医生2026-09-28确认）',
      '妇科三合诊及盆腔MRI示病灶约3.4×2.6 cm累及右侧阴道旁组织，未达盆壁；管搔刮及活检排除邻近原发',
      '宫颈外口形态正常、宫颈管搔刮阴性，外阴未见异常，临床确认排除宫颈/外阴原发', // leftover-allow: FIGO原发排除定义
      'upper_third',
      '上1/3后右侧壁，邻近右穹隆',
      '髂总、髂内、髂外、闭孔、骶前淋巴结区及直肠周围区域',
      '高危型 HPV16 阳性',
      'p16 弥漫强阳性 (+)',
      null,
      'Ki-67 约 70%；PD-L1 CPS 未检测',
      '省肿瘤医院妇科肿瘤科',
      '2026-09-28',
    );

    insEbrt.run(
      A,
      '盆腔调强外照射 (IMRT)',
      '2026-10-09',
      '2026-11-12',
      'IMRT',
      '全阴道上中段、右侧阴道旁组织及盆腔淋巴引流区（髂总/髂内/髂外/闭孔/骶前）',
      45.0, 25, 25, 1.8,
      null,
      44.3,
      '小肠V45=148cc(<200cc)、膀胱V45=38%(<50%)、直肠V45=41%(<50%)、股骨头V30=9%(<15%)',
      '省肿瘤医院放疗科',
      '25次顺利完成，期间第4周因轻度粒细胞减少顺铂顺延3天，外照射未中断',
      '2026-11-12',
    );

    insBrachy.run(
      A,
      'MRI引导三维腔内联合组织间插植近距离放疗',
      '2026-11-14',
      null,
      'IC_IS_HYBRID',
      'MRI 引导三维后装计划',
      '阴道多通道施源器 + 4根组织间插植针',
      '骶前麻醉',
      7.0, 4, 3,
      76.2, 61.8, 74.5, 58.4, null, 46,
      '省肿瘤医院近距离放疗中心',
      '已完成3/4次（11-14、11-18、11-21），计划2026-11-25完成第4次（预计总历时48天 ≤56天）',
      '2026-11-21',
    );

    [
      ['同步顺铂周疗 第1周', '2026-10-09', '顺铂 40 mg/m² ivgtt qW', '同步放化疗增敏', '已完成', '水化止吐耐受良好'],
      ['同步顺铂周疗 第2周', '2026-10-16', '顺铂 40 mg/m² ivgtt qW', '同步放化疗增敏', '已完成', '轻度恶心'],
      ['同步顺铂周疗 第3周', '2026-10-23', '顺铂 40 mg/m² ivgtt qW', '同步放化疗增敏', '已完成', 'Hb 112 g/L'],
      ['同步顺铂周疗 第4周', '2026-11-02', '顺铂 40 mg/m² ivgtt qW', '同步放化疗增敏', '延期执行', '10-30 ANC 1.25×10⁹/L 顺延3天后补行'],
      ['同步顺铂周疗 第5周', '2026-11-09', '顺铂 40 mg/m² ivgtt qW', '同步放化疗增敏', '已完成', '外照射同步结束'],
    ].forEach((r) => insChemo.run(A, ...r));

    const labsA = [
      ['SCC_AG', '2026-09-25', 4.85, null, 'ng/mL', 0, 1.50, 'baseline', '化学发光免疫法', '省肿瘤医院检验科', 'rep-a1', 0, '治疗前基线'],
      ['SCC_AG', '2026-10-23', 2.60, null, 'ng/mL', 0, 1.50, 'ccrt_ebrt', '化学发光免疫法', '省肿瘤医院检验科', 'rep-a3', 0, '外照射第3周'],
      ['SCC_AG', '2026-11-08', 1.55, null, 'ng/mL', 0, 1.50, 'ccrt_ebrt', '化学发光免疫法', '省肿瘤医院检验科', 'rep-a3', 0, '外照射尾声'],
      ['SCC_AG', '2026-11-20', 1.18, null, 'ng/mL', 0, 1.50, 'brachytherapy', '化学发光免疫法', '省肿瘤医院检验科', 'rep-a4', 0, '第3次插植前'],

      ['EQD2_CUM', '2026-10-22', 17.7, null, 'Gy', null, null, 'ccrt_ebrt', '物理计划系统', '省肿瘤医院放疗科', 'rep-a2', 0, 'EBRT 10f 阶段累计'],
      ['EQD2_CUM', '2026-11-12', 44.3, null, 'Gy', null, null, 'ccrt_ebrt', '物理计划系统', '省肿瘤医院放疗科', 'rep-a2', 0, 'EBRT 45Gy/25f 完成'],
      ['EQD2_CUM', '2026-11-14', 54.9, null, 'Gy', null, null, 'brachytherapy', '物理计划系统', '省肿瘤医院放疗科', 'rep-a4', 0, '第1次插植叠加'],
      ['EQD2_CUM', '2026-11-18', 65.6, null, 'Gy', null, null, 'brachytherapy', '物理计划系统', '省肿瘤医院放疗科', 'rep-a4', 0, '第2次插植叠加'],
      ['EQD2_CUM', '2026-11-21', 76.2, null, 'Gy', null, null, 'brachytherapy', '物理计划系统', '省肿瘤医院放疗科', 'rep-a4', 0, '第3次插植叠加（α/β=10）'],

      ['RTT_DAYS', '2026-10-09', 1, null, '天', 1, 56, 'ccrt_ebrt', '疗程日历计算', '省肿瘤医院放疗科', 'rep-a2', 0, '外照射首日'],
      ['RTT_DAYS', '2026-10-23', 15, null, '天', 1, 56, 'ccrt_ebrt', '疗程日历计算', '省肿瘤医院放疗科', 'rep-a2', 0, '第3周'],
      ['RTT_DAYS', '2026-11-12', 35, null, '天', 1, 56, 'ccrt_ebrt', '疗程日历计算', '省肿瘤医院放疗科', 'rep-a2', 0, '外照射结束'],
      ['RTT_DAYS', '2026-11-21', 44, null, '天', 1, 56, 'brachytherapy', '疗程日历计算', '省肿瘤医院放疗科', 'rep-a4', 0, '第3次插植'],
      ['RTT_DAYS', '2026-11-23', 46, null, '天', 1, 56, 'brachytherapy', '疗程日历计算', '省肿瘤医院放疗科', 'rep-a4', 0, '当前总历时（≤56天目标内）'],

      ['CR', '2026-10-08', 64, null, 'μmol/L', 41, 81, 'baseline', '酶法', '省肿瘤医院检验科', 'rep-a1', 0, '基线肾功'],
      ['CR', '2026-10-22', 72, null, 'μmol/L', 41, 81, 'ccrt_ebrt', '酶法', '省肿瘤医院检验科', 'rep-a3', 0, '顺铂第2周期后'],
      ['CR', '2026-11-05', 79, null, 'μmol/L', 41, 81, 'ccrt_ebrt', '酶法', '省肿瘤医院检验科', 'rep-a3', 0, '顺铂第4周期后'],
      ['CR', '2026-11-20', 84, null, 'μmol/L', 41, 81, 'brachytherapy', '酶法', '省肿瘤医院检验科', 'rep-a4', 0, '1.04×ULN（对照CTCAE 1级）'],

      ['HB', '2026-10-08', 126, null, 'g/L', 115, 150, 'baseline', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a1', 0, '基线血常规'],
      ['HB', '2026-10-22', 112, null, 'g/L', 115, 150, 'ccrt_ebrt', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a3', 0, '放化疗第2周'],
      ['HB', '2026-11-05', 101, null, 'g/L', 115, 150, 'ccrt_ebrt', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a3', 0, '放化疗第4周'],
      ['HB', '2026-11-20', 96, null, 'g/L', 115, 150, 'brachytherapy', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a4', 0, '插植期间复查（对照CTCAE 2级）'],

      ['ANC', '2026-10-08', 3.80, null, '10⁹/L', 1.80, 6.30, 'baseline', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a1', 0, '基线'],
      ['ANC', '2026-10-22', 2.10, null, '10⁹/L', 1.80, 6.30, 'ccrt_ebrt', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a3', 0, '第2周'],
      ['ANC', '2026-10-30', 1.25, null, '10⁹/L', 1.80, 6.30, 'ccrt_ebrt', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a3', 0, '致第4周顺铂顺延3天'],
      ['ANC', '2026-11-09', 1.95, null, '10⁹/L', 1.80, 6.30, 'ccrt_ebrt', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a3', 0, '回升后完成第5周顺铂'],
      ['ANC', '2026-11-20', 1.72, null, '10⁹/L', 1.80, 6.30, 'brachytherapy', '全自动血细胞分析', '省肿瘤医院检验科', 'rep-a4', 0, '第3次插植前'],

      ['DIL_DIAMETER', '2026-11-13', 16, null, 'mm', null, null, 'brachytherapy', '本人自录', '本人自录', null, 1, '外照射结束间隙医师指导小号防粘连试探（单点不连线）'],

      ['PELVIC_NRS', '2026-10-25', 2, '轻度下腹隐痛', '分', 0, 10, 'ccrt_ebrt', '本人自评', '本人自录', null, 0, '轻度'],
      ['PELVIC_NRS', '2026-11-10', 3, '排便坠胀', '分', 0, 10, 'ccrt_ebrt', '本人自评', '本人自录', null, 0, '外照射末期'],
      ['PELVIC_NRS', '2026-11-19', 4, '插植拔针后下腹坠胀', '分', 0, 10, 'brachytherapy', '本人自评', '本人自录', null, 0, '第2次插植后'],
      ['PELVIC_NRS', '2026-11-22', 2, '休息后缓解', '分', 0, 10, 'brachytherapy', '本人自评', '本人自录', null, 0, '第3次插植次日'],
    ];
    for (const l of labsA) insLab.run(A, ...l);

    insDil.run(
      A, '2026-11-13', '1号小号硅胶（试探防粘连）', 16, 8, '放疗间隙1次（待放疗结束正式规律启动）',
      1, '少量点滴血性分泌物', '外照射结束后由护士指导温水冲洗并试探放置小号，略有紧绷感，无剧痛',
      '【医生原话照录】插植期间暂停自行扩张，待全部近距离放疗结束并复查黏膜恢复后启动每周2-3次规律扩张康复。',
      1, '2026-11-13',
    );

    insTox.run(
      A, '2026-11-06', 'rectum_bowel', '急性轻度放射性直肠炎（大便3-4次/日伴里急后重）',
      '外照射第21次后出现大便变稀、每日3-4次、偶有里急后重，无鲜血便及漏液',
      'CTCAE 1级', 0, '清淡低渣饮食，蒙脱石散对症，保持肛周温水清洗', 0, '2026-11-06',
    );
    insTox.run(
      A, '2026-11-19', 'perineal_skin', '插植穿刺区轻度红肿渗液',
      '第2次组织间插植拔针后外阴会阴区针眼轻度红肿、少量淡血性渗液，无发热',
      'CTCAE 1级', 0, '每日两次碘伏轻拭消毒，保持局部干燥透气', 0, '2026-11-19',
    );

    insFeel.run(
      A, 'feel', '2026-11-19',
      '第二次插植拔针后下腹坠胀一晚，很怕耽误总时间超过8周，女儿一直陪在病房外',
      '本人', 1,
    );
    insFeel.run(
      A, 'family', '2026-11-20',
      '已提醒下周二第4次插植的住院陪护交接和低渣清淡饮食安排',
      '女儿', 0,
    );
    insView.run(A, 'visits', '希望问清第4次插植后直肠和膀胱的最终累计剂量是否仍在安全范围内', '本人', 0);

    [
      ['top3', '复查血常规（重点看 Hb 96 与 ANC 1.72）及肾功能 Cr 84', '顺铂后肌酐略升至 84 μmol/L（1.04×ULN），确认是否需要加强水化或护血支持', '2026-11-21', null, null, 0, 1],
      ['top3', '确认 11-25 第 4 次插植放疗后总历时是否控制在 48 天内', '核对最终 HR-CTV D90 累计 EQD2 及直肠/膀胱 D2cc 叠加数值', '2026-11-21', null, null, 0, 2],
      ['top3', '咨询放疗结束后何时正式启动规律阴道扩张器康复及冲洗频率', '确认 1 号扩张器起步时机、水溶性润滑剂及复查时间表', '2026-11-21', null, null, 0, 3],
      ['question', '直肠偶有里急后重需要继续灌肠还是饮食调整即可？', '11-06 开始出现轻度急性放射性直肠炎', '2026-11-18', null, null, 0, 4],
      ['checklist', '近三次血常规与肾功能化验原件（10-30 / 11-09 / 11-20）', '重点给放疗主治查看 Hb/ANC/Cr 走势', '2026-11-21', null, null, 0, 5],
      ['checklist', '外照射 45 Gy 放疗小结 + 前 3 次插植三维剂量计划单', '核对累计 EQD2 与 OAR D2cc', '2026-11-21', null, null, 0, 6],
    ].forEach((r) => insPrep.run(A, ...r));

    [
      ['rep-a1', '阴道上1/3肿物活检病理报告（p16+ 鳞癌）', '病理活检报告', '2026-09-22', '原件已登记', '中分化鳞状细胞癌，p16(+)，HPV16(+)，排除宫颈/外阴原发', 0, '2026-09-28'], // leftover-allow: FIGO原发排除定义
      ['rep-a2', '盆腔外照射 IMRT 45Gy/25f 放疗阶段总结', '放疗结束总结', '2026-11-12', '原件已登记', 'PTV 45Gy/25f 完成，EQD2=44.3Gy，小肠V45=148cc', 0, '2026-11-12'],
      ['rep-a3', '同步放化疗期间血常规与肝肾功汇总（10-22~11-09）', '血常规生化', '2026-11-09', '原件已登记', '10-30 ANC 最低 1.25×10⁹/L，11-09 回升至 1.95', 0, '2026-11-09'],
      ['rep-a4', '第3次MRI引导腔内联合插植近距离放疗计划单', '放疗结束总结', '2026-11-21', '原件已登记', 'HR-CTV D90 累计 EQD2 76.2 Gy，直肠D2cc 61.8 Gy，膀胱D2cc 74.5 Gy', 0, '2026-11-21'],
    ].forEach((r) => insRep.run(A, ...r));

    [
      ['2026-09-22_阴道活检病理报告.pdf', '病理报告', '2026-09-22', '已核对', 'local://lin_wanqing/pathology_20260922.pdf', '2026-09-28'],
      ['2026-11-12_IMRT外照射总结.pdf', '放疗总结', '2026-11-12', '已核对', 'local://lin_wanqing/ebrt_20261112.pdf', '2026-11-12'],
      ['2026-11-21_近距离插植第3次剂量单.pdf', '近距离计划', '2026-11-21', '已登记', 'local://lin_wanqing/brachy3_20261121.pdf', '2026-11-21'],
    ].forEach((r) => insDoc.run(A, ...r));

    insHosp.run(A, '省肿瘤医院', '妇科肿瘤科 / 近距离放疗中心', '放疗病房护士站（工作日 8:00–17:00）', '2026-10-08');
    insMed.run(A, '蒙脱石散', '大便稀溏时按医嘱温水冲服，与其它口服药间隔2小时', '2026-11-06', '急性放射性直肠炎对症');
    insMed.run(A, '重组人粒细胞集落刺激因子（短效）', '仅在 ANC<1.5 时按主管医生医嘱皮下注射', '2026-10-30', '第4周顺铂前支持用药');

    [
      ['原发部位核对', '阴道上1/3后右侧壁；宫颈外口及宫颈管搔刮阴性、外阴未见异常（排除继发）', '2026-09-28'], // leftover-allow: FIGO原发排除定义
      ['FIGO分期原文', 'FIGO II期（医生2026-09-28确认）', '2026-09-28'],
      ['病理类型', 'HPV16(+) / p16(+) 中分化鳞状细胞癌', '2026-09-22'],
      ['放疗总计划', 'IMRT 45 Gy/25f + MRI引导腔内联合插植 7 Gy×4f（目标总历时≤56天，当前第46天）', '2026-11-21'],
    ].forEach((r) => insFact.run(A, ...r));

    insTrial.run(
      A, 'ctgov:NCT02993900', 'NCT02993900',
      'A Clinical Trial To Evaluate Image-Guided Gynecologic Brachytherapy In The MR Simulator Suite',
      'RECRUITING', 'NA', 0,
      '可讨论', 2, 3, JSON.stringify(['中心地理与入排细节待核实']),
      '登记状态，未核实', 1, 'MRI引导妇科近距离放疗相关研究，复诊时向放疗医生了解技术进展', '2026-11-23',
    );

    /* ================= 档案 B：周素芳（zhou_sufang） ================= */
    const B = 'zhou_sufang';
    insSub.run(
      B,
      '周素芳',
      63,
      '63岁 · 原发阴道中下1/3鳞癌(p16+) · FIGO III期 · 放化疗后18个月随访',
      '根治性放化疗完成满18个月（当年总疗程53天达标），SCC-Ag稳定在0.84 ng/mL，盆腔MRI无复发征象，坚持3号扩张器康复',
      '【主治原话照录】前2年每3–6个月复查一次，下次随访复查妇科检查、TCT/HPV、SCC-Ag及盆腔增强MRI；继续每周2–3次3号阴道扩张器维持，若大便鲜血增多随时回肠镜门诊。',
      JSON.stringify(['SCC_AG', 'EQD2_CUM', 'HB', 'CR']),
      '2025-04-12',
    );
    for (const g of METRIC_GROUPS_SEED) insGroup.run(B, g.category, g.title, g.ord);
    [
      ['dash', '看板', 1], ['labs', '检查与指标', 2], ['onechart', '病情一图秀', 3],
      ['treatment', '治疗历程', 4], ['rehab', '放疗后康复与副反应', 5], ['clinical', '临床试验', 6],
      ['reports', '资料与化验表', 7], ['visits', '复诊准备', 8], ['settings', '全局设置', 9],
    ].forEach(([k, t, o]) => insSec.run(B, k, t, o));

    insPath.run(
      B,
      '2025-04-12',
      'squamous_hpv_pos',
      '阴道中下1/3前侧壁及下段延伸病灶活检：低-中分化鳞状细胞癌',
      'FIGO III期（医生2025-04-18确认）',
      '病灶累及阴道下1/3（距处女膜缘约1.5 cm）并左侧阴道旁组织增厚，PET/CT示左侧腹股沟肿大淋巴结代谢增高（短径1.4 cm）',
      '外阴皮肤及黏膜完整、宫颈未见原发肿瘤，排除外阴及宫颈原发', // leftover-allow: FIGO原发排除定义
      'lower_third',
      '中下1/3左前壁',
      '盆腔淋巴结区（髂总/髂内/髂外/闭孔/骶前）+ 双侧腹股沟淋巴结引流区（蛙腿位定位）',
      'HPV16 阳性',
      'p16 弥漫强阳性 (+)',
      null,
      '治疗后18个月随访 HPV 转阴',
      '市妇产肿瘤中心',
      '2025-04-18',
    );

    insEbrt.run(
      B,
      '盆腔+双侧腹股沟 IMRT 外照射（含左腹股沟淋巴结 SIB 推量）',
      '2025-04-24',
      '2025-05-29',
      'IMRT',
      '全阴道、阴道旁、盆腔淋巴引流区及双侧腹股沟淋巴结区（蛙腿位定位）；左侧腹股沟转移淋巴结 SIB 至 60 Gy',
      45.0, 25, 25, 1.8,
      '左侧腹股沟肿大淋巴结同步推量（SIB）至 60.0 Gy / 25 次',
      44.3,
      '小肠V45=162cc(<200cc)、膀胱V45=43%(<50%)、直肠V45=46%(<50%)、外阴V35=44%(<50%)',
      '市妇产肿瘤中心放疗科',
      '同步放化疗顺利完成，腹股沟皮肤出现轻度干性脱皮，局部保护后愈合',
      '2025-05-29',
    );

    insBrachy.run(
      B,
      'CT引导三维腔内联合组织间插植近距离放疗',
      '2025-05-30',
      '2025-06-15',
      'IC_IS_HYBRID',
      'CT 引导三维后装计划',
      '多通道阴道柱状施源器 + 组织间插植针',
      '静脉麻醉',
      5.5, 5, 5,
      81.4, 68.2, 78.6, 63.0, 74.2, 53,
      '市妇产肿瘤中心近距离放疗室',
      '全疗程 2025-04-24 至 2025-06-15，总历时 53 天（≤56 天达标）',
      '2025-06-15',
    );

    [
      ['同步顺铂周疗 第1-5周汇总', '2025-04-24', '顺铂 40 mg/m² ivgtt qW × 5 周期（2025-04-24 至 2025-05-22）', '同步放化疗增敏', '已完成', '期间 Hb 最低 94 g/L，予口服补铁支持'],
    ].forEach((r) => insChemo.run(B, ...r));

    const labsB = [
      ['SCC_AG', '2025-04-15', 7.40, null, 'ng/mL', 0, 1.50, 'baseline', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b1', 0, '治疗前基线'],
      ['SCC_AG', '2025-05-25', 3.10, null, 'ng/mL', 0, 1.50, 'ccrt_ebrt', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b1', 0, '外照射尾声'],
      ['SCC_AG', '2025-06-18', 1.82, null, 'ng/mL', 0, 1.50, 'brachytherapy', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b1', 0, '全疗程结束'],
      ['SCC_AG', '2025-09-20', 0.95, null, 'ng/mL', 0, 1.50, 'followup', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b2', 0, '放疗后3个月（PET/CT完全缓解）'],
      ['SCC_AG', '2025-12-22', 0.88, null, 'ng/mL', 0, 1.50, 'followup', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b2', 0, '6个月随访'],
      ['SCC_AG', '2026-06-16', 0.92, null, 'ng/mL', 0, 1.50, 'followup', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b3', 0, '12个月随访'],
      ['SCC_AG', '2026-09-18', 0.89, null, 'ng/mL', 0, 1.50, 'followup', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b3', 0, '15个月随访'],
      ['SCC_AG', '2026-11-15', 0.84, null, 'ng/mL', 0, 1.50, 'followup', '化学发光免疫法', '市妇产肿瘤中心检验科', 'rep-b4', 0, '18个月随访稳定'],

      ['EQD2_CUM', '2025-05-29', 44.3, null, 'Gy', null, null, 'ccrt_ebrt', '物理计划系统', '市妇产肿瘤中心放疗科', 'rep-b1', 0, 'EBRT 45Gy/25f 结束'],
      ['EQD2_CUM', '2025-06-05', 59.1, null, 'Gy', null, null, 'brachytherapy', '物理计划系统', '市妇产肿瘤中心放疗科', 'rep-b1', 0, '插植第2次后'],
      ['EQD2_CUM', '2025-06-15', 81.4, null, 'Gy', null, null, 'brachytherapy', '物理计划系统', '市妇产肿瘤中心放疗科', 'rep-b1', 0, '最终累计 EQD2（α/β=10）'],

      ['RTT_DAYS', '2025-04-24', 1, null, '天', 1, 56, 'ccrt_ebrt', '疗程日历计算', '市妇产肿瘤中心放疗科', 'rep-b1', 0, '外照射首日'],
      ['RTT_DAYS', '2025-05-29', 36, null, '天', 1, 56, 'ccrt_ebrt', '疗程日历计算', '市妇产肿瘤中心放疗科', 'rep-b1', 0, '外照射完成'],
      ['RTT_DAYS', '2025-06-15', 53, null, '天', 1, 56, 'brachytherapy', '疗程日历计算', '市妇产肿瘤中心放疗科', 'rep-b1', 0, '总疗程 53 天达标（≤56天）'],

      ['HB', '2025-04-15', 118, null, 'g/L', 115, 150, 'baseline', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b1', 0, '基线'],
      ['HB', '2025-05-28', 94, null, 'g/L', 115, 150, 'ccrt_ebrt', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b1', 0, '同步放化疗末期（对照CTCAE 2级）'],
      ['HB', '2025-09-20', 114, null, 'g/L', 115, 150, 'followup', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b2', 0, '3个月恢复'],
      ['HB', '2026-06-16', 122, null, 'g/L', 115, 150, 'followup', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b3', 0, '12个月正常'],
      ['HB', '2026-11-15', 124, null, 'g/L', 115, 150, 'followup', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b4', 0, '18个月稳定'],

      ['ANC', '2025-04-15', 4.10, null, '10⁹/L', 1.80, 6.30, 'baseline', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b1', 0, '基线'],
      ['ANC', '2025-05-28', 1.42, null, '10⁹/L', 1.80, 6.30, 'ccrt_ebrt', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b1', 0, '同步放化疗末期（对照CTCAE 2级）'],
      ['ANC', '2025-09-20', 2.95, null, '10⁹/L', 1.80, 6.30, 'followup', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b2', 0, '3个月恢复'],
      ['ANC', '2026-06-16', 3.30, null, '10⁹/L', 1.80, 6.30, 'followup', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b3', 0, '12个月正常'],
      ['ANC', '2026-11-15', 3.45, null, '10⁹/L', 1.80, 6.30, 'followup', '全自动血细胞分析', '市妇产肿瘤中心检验科', 'rep-b4', 0, '18个月稳定'],

      ['CR', '2025-04-15', 62, null, 'μmol/L', 41, 81, 'baseline', '酶法', '市妇产肿瘤中心检验科', 'rep-b1', 0, '基线'],
      ['CR', '2025-05-28', 78, null, 'μmol/L', 41, 81, 'ccrt_ebrt', '酶法', '市妇产肿瘤中心检验科', 'rep-b1', 0, '顺铂第5周后'],
      ['CR', '2025-09-20', 68, null, 'μmol/L', 41, 81, 'followup', '酶法', '市妇产肿瘤中心检验科', 'rep-b2', 0, '3个月'],
      ['CR', '2026-06-16', 71, null, 'μmol/L', 41, 81, 'followup', '酶法', '市妇产肿瘤中心检验科', 'rep-b3', 0, '12个月'],
      ['CR', '2026-11-15', 69, null, 'μmol/L', 41, 81, 'followup', '酶法', '市妇产肿瘤中心检验科', 'rep-b4', 0, '18个月'],

      ['DIL_DIAMETER', '2025-07-20', 18, null, 'mm', null, null, 'followup', '本人自录', '本人自录', null, 1, '1号起步，每周2次'],
      ['DIL_DIAMETER', '2025-10-15', 22, null, 'mm', null, null, 'followup', '本人自录', '本人自录', null, 1, '过渡至2号'],
      ['DIL_DIAMETER', '2026-01-18', 25, null, 'mm', null, null, 'followup', '本人自录', '本人自录', null, 1, '稳定2号'],
      ['DIL_DIAMETER', '2026-05-12', 28, null, 'mm', null, null, 'followup', '本人自录', '本人自录', null, 1, '换用3号，每周3次'],
      ['DIL_DIAMETER', '2026-09-10', 28, null, 'mm', null, null, 'followup', '本人自录', '本人自录', null, 1, '稳定维持3号'],
      ['DIL_DIAMETER', '2026-11-16', 28, null, 'mm', null, null, 'followup', '本人自录', '本人自录', null, 1, '18个月稳定维持3号，无出血'],

      ['PELVIC_NRS', '2025-06-15', 4, '近距离放疗结束时盆底不适', '分', 0, 10, 'brachytherapy', '本人自评', '本人自录', null, 0, '结束当日'],
      ['PELVIC_NRS', '2025-09-20', 1, '基本无痛', '分', 0, 10, 'followup', '本人自评', '本人自录', null, 0, '3个月'],
      ['PELVIC_NRS', '2026-03-10', 3, '慢性直肠炎轻度发作期排便坠胀', '分', 0, 10, 'followup', '本人自评', '本人自录', null, 0, '直肠炎发作'],
      ['PELVIC_NRS', '2026-06-16', 2, '灌肠后明显好转', '分', 0, 10, 'followup', '本人自评', '本人自录', null, 0, '12个月'],
      ['PELVIC_NRS', '2026-11-15', 1, '日常稳定无明显不适', '分', 0, 10, 'followup', '本人自评', '本人自录', null, 0, '18个月'],
    ];
    for (const l of labsB) insLab.run(B, ...l);

    [
      ['2025-07-20', '1号小号硅胶扩张器', 18, 10, '每周 2 次', 1, '少量点滴血性分泌物', '放疗结束满1个月起步，初放略有紧缩感，水溶性润滑剂帮助明显', '【医生原话照录】每周2-3次温水冲洗并规律使用扩张器，避免阴道粘连闭锁，保持至少6个月-1年。', 1, '2025-07-20'],
      ['2025-10-15', '2号中号硅胶扩张器', 22, 12, '每周 3 次', 1, '无出血', '逐步适应2号，妇科复查时窥器置入明显比之前轻松', '【医生原话照录】继续保持每周2-3次，注意使用水溶性润滑剂。', 1, '2025-10-15'],
      ['2026-01-18', '2号加粗硅胶扩张器', 25, 15, '每周 3 次', 1, '无出血', '耐受平稳，无渗血', '【医生原话照录】可尝试向3号平稳过渡。', 1, '2026-01-18'],
      ['2026-05-12', '3号标准硅胶扩张器', 28, 15, '每周 3 次', 1, '无出血', '换用3号扩张器顺利保持15分钟', '【医生原话照录】3号已满足日常妇科检查及黏膜延展维持。', 1, '2026-05-12'],
      ['2026-09-10', '3号标准硅胶扩张器', 28, 15, '每周 2 次', 1, '无出血', '每周2次维持良好', '【医生原话照录】放疗满1年后保持每周2次长期维持。', 1, '2026-09-10'],
      ['2026-11-16', '3号标准硅胶扩张器', 28, 15, '每周 2 次', 1, '无出血', '18个月随访稳定维持，无出血无不适', '【医生原话照录】继续每周2次维持，复查时反馈局部黏膜情况。', 1, '2026-11-16'],
    ].forEach((r) => insDil.run(B, ...r));

    insTox.run(
      B, '2026-03-08', 'rectum_bowel', '迟发性轻度放射性直肠炎（排便偶见表面少量血丝）',
      '放疗后第9个月出现大便表面偶带少量血丝，无腹痛、无阴道漏液/漏粪；肠镜示直肠前壁黏膜毛细血管扩张',
      'CTCAE 1级', 0, '康复新液保留灌肠2周 + 软便低渣饮食，2026-06后症状缓解稳定', 0, '2026-03-08',
    );

    insFeel.run(
      B, 'feel', '2026-03-10',
      '看到大便带血丝那几天非常紧张，以为复发了，做完肠镜确认是放射性直肠炎后踏实了许多',
      '本人', 1,
    );
    insFeel.run(
      B, 'family', '2026-11-15',
      '18个月复查妇科查体和SCC-Ag都很平稳，老伴陪着一起去拿的报告',
      '配偶', 0,
    );
    insView.run(B, 'visits', '想问医生2年之后复查间隔是否可以调整到每6个月一次', '本人', 0);

    [
      ['top3', '2027-02 常规复查：妇科三合诊 + TCT/HPV + SCC-Ag', '前2年按每3–6个月随访节奏复核', '2026-11-15', null, null, 0, 1],
      ['top3', '预约盆腔增强 MRI 复查对比 2026-06 基线片', '核对阴道残壁及左腹股沟区长期稳定情况', '2026-11-15', null, null, 0, 2],
      ['top3', '反馈慢性放射性直肠炎近半年无再出血情况', '确认是否需继续备用康复新液或复查肠镜', '2026-11-15', null, null, 0, 3],
      ['checklist', '2025-09 PET/CT、2026-06 盆腔 MRI、2026-11 随访报告汇总', '便于医生纵向对比', '2026-11-15', null, null, 0, 4],
    ].forEach((r) => insPrep.run(B, ...r));

    [
      ['rep-b1', '根治性同步放化疗及近距离放疗完整出院总结', '放疗结束总结', '2025-06-15', '原件已登记', '总历时53天达标，HR-CTV D90 EQD2 81.4 Gy，直肠D2cc 68.2 Gy，膀胱D2cc 78.6 Gy', 0, '2025-06-15'],
      ['rep-b2', '治疗后3个月全身 PET/CT 评估报告', 'PET-CT', '2025-09-22', '原件已登记', '阴道原发灶及左腹股沟淋巴结代谢完全恢复正常（完全代谢缓解）', 0, '2025-09-22'],
      ['rep-b3', '放化疗后12个月盆腔增强 MRI 复查报告', '盆腔MRI', '2026-06-18', '原件已登记', '盆腔及腹股沟区未见明确异常强化结节或复发征象', 0, '2026-06-18'],
      ['rep-b4', '18个月随访妇科查体 + TCT/HPV + SCC-Ag 汇总', '肿瘤标志物', '2026-11-15', '原件已登记', 'TCT 阴性，HPV 转阴，SCC-Ag 0.84 ng/mL', 0, '2026-11-15'],
    ].forEach((r) => insRep.run(B, ...r));

    [
      ['2025-06-15_放化疗总计总结.pdf', '放疗总结', '2025-06-15', '已核对', 'local://zhou_sufang/rt_summary_20250615.pdf', '2025-06-15'],
      ['2025-09-22_PET-CT完全缓解报告.pdf', 'PET-CT', '2025-09-22', '已核对', 'local://zhou_sufang/petct_20250922.pdf', '2025-09-22'],
      ['2026-06-18_盆腔增强MRI.pdf', '盆腔MRI', '2026-06-18', '已核对', 'local://zhou_sufang/mri_20260618.pdf', '2026-06-18'],
    ].forEach((r) => insDoc.run(B, ...r));

    insHosp.run(B, '市妇产肿瘤中心', '妇科放疗随访门诊', '随访中心预约台（周二/周四上午）', '2025-04-12');
    insMed.run(B, '康复新液（备用）', '仅在大便带血丝复现时按消化/放疗医生指导保留灌肠', '2026-03-08', '迟发性轻度放射性直肠炎对症');

    [
      ['原发部位核对', '阴道中下1/3左前壁；外阴皮肤黏膜完整、宫颈未见原发灶（排除继发）', '2025-04-18'], // leftover-allow: FIGO原发排除定义
      ['FIGO分期原文', 'FIGO III期（医生2025-04-18确认，含左腹股沟淋巴结受累）', '2025-04-18'],
      ['病理类型', 'HPV16(+) / p16(+) 低-中分化鳞状细胞癌', '2025-04-12'],
      ['放疗总计划', '2025-04-24 至 2025-06-15 全疗程 53 天达标，EQD2 81.4 Gy', '2025-06-15'],
    ].forEach((r) => insFact.run(B, ...r));

    insTrial.run(
      B, 'ctgov:NCT06292689', 'NCT06292689',
      'A Phase II, Single-arm, Multicenter, Prospective Study of Cardunolizumab in Recurrent or Metastatic Vulvar and Vaginal Cancer',
      'RECRUITING', 'PHASE2', 1,
      '可讨论', 2, 3, JSON.stringify(['仅适用复发或转移期，本档案当前处于稳定随访仅作了解']),
      '登记状态，未核实', 1, '中国多中心研究，仅作长期知识备忘，当前无复发征象无需入组', '2026-11-23',
    );

    db.exec('COMMIT');
    return { skipped: false, profiles: 2 };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
