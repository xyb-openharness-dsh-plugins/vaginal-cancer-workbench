/* 小兰宝 VagiPal · 阴道癌工作台合成演示数据（与 dsh/demo.js + dsh/readmodels.js 严格同源）
 * 基准日期：2026-11-23 · 0 患者访谈 · 合成示例 · isDemo: true
 * 临床试验快照统计来自 research/trials-snapshot.json（2026-11-23 ClinicalTrials.gov API v2 实采 432 条）。
 */
window.DEMO_DATA = {
  TODAY: '2026-11-23',
  TRIAL_SNAPSHOT_META: {
    snapshotDate: '2026-11-23',
    source: 'ClinicalTrials.gov API v2',
    recordCount: 432,
    relevantCount: 429,
    interventionalCount: 327,
    recruitingOrPlannedCount: 83,
    chinaSiteCount: 37,
    statusNote: '登记状态，未核实；登记 ≠ 有效 ≠ 安全 ≠ 可入组；中国适应证只认中国官方来源（NMPA）'
  },
  TRIAL_POOL: [
    {
      recordId: 'ctgov:NCT06292689',
      nctId: 'NCT06292689',
      title: 'A Phase II, Single-arm, Multicenter, Prospective Study of Cardunolizumab in Recurrent or Metastatic Vulvar and Vaginal Cancer',
      overallStatus: 'RECRUITING',
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE2'],
      hasChinaSite: true,
      countries: ['China'],
      conditions: ['Vulvar and Vaginal Cancer'],
      interventions: ['Cardunolizumab'],
      url: 'https://clinicaltrials.gov/study/NCT06292689'
    },
    {
      recordId: 'ctgov:NCT05242861',
      nctId: 'NCT05242861',
      title: 'A Retrospective Study of Brachytherapy in Gynecological Cancers',
      overallStatus: 'RECRUITING',
      studyType: 'OBSERVATIONAL',
      phases: [],
      hasChinaSite: true,
      countries: ['China'],
      conditions: ['Gynecological Cancer', 'Vaginal Cancer'],
      interventions: ['Brachytherapy'],
      url: 'https://clinicaltrials.gov/study/NCT05242861'
    },
    {
      recordId: 'ctgov:NCT06544720',
      nctId: 'NCT06544720',
      title: 'A Phase 1 Clinical Study of Autologous TCR-T Cells (SCG142) Therapy for Advanced HPV Associated Carcinomas',
      overallStatus: 'RECRUITING',
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE1'],
      hasChinaSite: true,
      countries: ['China'],
      conditions: ['Human Papillomavirus Associated Carcinomas', 'Vaginal Cancer'],
      interventions: ['SCG142 TCR-T cells'],
      url: 'https://clinicaltrials.gov/study/NCT06544720'
    },
    {
      recordId: 'ctgov:NCT02993900',
      nctId: 'NCT02993900',
      title: 'A Clinical Trial To Evaluate Image-Guided Gynecologic Brachytherapy In The MR Simulator Suite',
      overallStatus: 'RECRUITING',
      studyType: 'INTERVENTIONAL',
      phases: ['NA'],
      hasChinaSite: false,
      countries: ['United States'],
      conditions: ['Vaginal Cancer', 'Uterine Cancer'],
      interventions: ['Image-Guided Brachytherapy'],
      url: 'https://clinicaltrials.gov/study/NCT02993900'
    },
    {
      recordId: 'ctgov:NCT05648253',
      nctId: 'NCT05648253',
      title: 'Pilot Study to Assess the Feasibility of Use of a Novel Vaginal Dilator Device Post-radiation for Patients With Pelvic Malignancies',
      overallStatus: 'RECRUITING',
      studyType: 'INTERVENTIONAL',
      phases: ['NA'],
      hasChinaSite: false,
      countries: ['United States'],
      conditions: ['Pelvic Malignancies', 'Vaginal Stenosis'],
      interventions: ['Novel Vaginal Dilator Device'],
      url: 'https://clinicaltrials.gov/study/NCT05648253'
    },
    {
      recordId: 'ctgov:NCT03785288',
      nctId: 'NCT03785288',
      title: 'A Randomized Phase III Trial of Two Standard Dose Fractionation Regimes for Adjuvant Vaginal Brachytherapy',
      overallStatus: 'RECRUITING',
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE3'],
      hasChinaSite: false,
      countries: ['United States'],
      conditions: ['Gynecologic Malignancy', 'Vaginal Brachytherapy'],
      interventions: ['HDR vaginal brachytherapy'],
      url: 'https://clinicaltrials.gov/study/NCT03785288'
    },
    {
      recordId: 'ctgov:NCT03422198',
      nctId: 'NCT03422198',
      title: 'Short Course Adjuvant Vaginal Cuff Brachytherapy (VCB) Compared to Standard of Care (SAVE)',
      overallStatus: 'RECRUITING',
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE3'],
      hasChinaSite: false,
      countries: ['United States'],
      conditions: ['Gynecologic Malignancy', 'Vaginal Cuff Brachytherapy'],
      interventions: ['Short course vaginal cuff brachytherapy'],
      url: 'https://clinicaltrials.gov/study/NCT03422198'
    },
    {
      recordId: 'ctgov:NCT03786601',
      nctId: 'NCT03786601',
      title: 'High-risk HPV Infection and Vaginal Microbiota in Postmenopausal Women',
      overallStatus: 'UNKNOWN',
      studyType: 'OBSERVATIONAL',
      phases: [],
      hasChinaSite: true,
      countries: ['China'],
      conditions: ['HPV Infection', 'Vaginal Microbiota'],
      interventions: ['Observational Cohort'],
      url: 'https://clinicaltrials.gov/study/NCT03786601'
    }
  ],
  metricDefs: [
    { key: 'SCC_AG', title: '鳞状细胞癌抗原 (SCC-Ag)', category: 'tumor_rt', unit: 'ng/mL', dec: 2, cat_type: 'lab_pct', band_low: 0, band_high: 1.5, color: '#7b528c', ord: 1 },
    { key: 'EQD2_CUM', title: 'HR-CTV D90 累计 EQD2', category: 'tumor_rt', unit: 'Gy', dec: 1, cat_type: 'dose_abs', band_low: 70, band_high: 85, color: '#a84f74', ord: 2 },
    { key: 'RTT_DAYS', title: '放疗总历时天数', category: 'rt_rhythm', unit: '天', dec: 0, cat_type: 'rhythm_abs', band_low: 1, band_high: 56, color: '#b4693a', ord: 3 },
    { key: 'CR', title: '血清肌酐 (Cr)', category: 'rt_rhythm', unit: 'μmol/L', dec: 0, cat_type: 'lab_pct', band_low: 41, band_high: 81, color: '#3b7388', ord: 4 },
    { key: 'HB', title: '血红蛋白 (Hb)', category: 'hematology', unit: 'g/L', dec: 0, cat_type: 'lab_pct', band_low: 115, band_high: 150, color: '#be4f64', ord: 5 },
    { key: 'ANC', title: '中性粒细胞绝对值 (ANC)', category: 'hematology', unit: '10⁹/L', dec: 2, cat_type: 'lab_pct', band_low: 1.8, band_high: 6.3, color: '#2f7f6f', ord: 6 },
    { key: 'DIL_DIAMETER', title: '扩张器舒适耐受直径', category: 'rehab_toxicity', unit: 'mm', dec: 0, cat_type: 'rehab_abs', band_low: 15, band_high: 35, color: '#8f5d9d', ord: 7 },
    { key: 'PELVIC_NRS', title: '盆底疼痛/不适自评 (NRS)', category: 'rehab_toxicity', unit: '分', dec: 0, cat_type: 'self_node', band_low: 0, band_high: 10, color: '#c07a42', ord: 8 }
  ],
  profiles: [
    {
      id: 'lin_wanqing',
      profileKey: 'lin_wanqing',
      name: '林婉清',
      age: 54,
      meta: '54岁 · 原发阴道上1/3鳞癌(p16+) · FIGO II期 · 同步放化疗/近距离插植第46天',
      tag: 'FIGO II期 · 插植第46天',
      headline: '外照射 45 Gy/25f 已完成，正在进行第3次MRI引导腔内联合插植近距离放疗，总疗程第46天（目标≤56天）',
      actionPlan: '【主治原话照录】下周二完成第4次组织间插植放疗，控制总放疗时间在8周（56天）内；每周复查血常规及肌酐，Hb低于95或ANC低于1.0及时联系放疗病房。',
      dashKeys: ['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC'],
      createdOn: '2026-10-08',
      isDemo: true,
      facts: {
        '原发部位核对': '阴道上1/3后右侧壁；宫颈外口及宫颈管搔刮阴性、外阴未见异常（排除继发）', // leftover-allow: FIGO原发排除定义
        'FIGO分期原文': 'FIGO II期（医生2026-09-28确认）',
        '病理类型': 'HPV16(+) / p16(+) 中分化鳞状细胞癌',
        '放疗总计划': 'IMRT 45 Gy/25f + MRI引导腔内联合插植 7 Gy×4f（目标总历时≤56天，当前第46天）'
      },
      metricGroups: [
        { category: 'tumor_rt', title: '肿瘤标志与放疗剂量负荷', ord: 1 },
        { category: 'rt_rhythm', title: '放疗疗程节律与肾脏耐受', ord: 2 },
        { category: 'hematology', title: '同步放化疗骨髓抑制监测', ord: 3 },
        { category: 'rehab_toxicity', title: '阴道康复与盆底/直肠膀胱随访', ord: 4 }
      ],
      pathology: [
        {
          id: 1,
          biopsyDate: '2026-09-22',
          histologyType: 'squamous_hpv_pos',
          histologyText: '阴道上1/3后壁菜花样肿物活检：中分化鳞状细胞癌（浸润深度约 0.9 cm）',
          figoRecordText: 'FIGO II期（医生2026-09-28确认）',
          figoBasisText: '妇科三合诊及盆腔MRI示病灶约3.4×2.6 cm累及右侧阴道旁组织，未达盆壁；管搔刮及活检排除邻近原发',
          primaryExclusionNote: '宫颈外口形态正常、宫颈管搔刮阴性，外阴未见异常，临床确认排除宫颈/外阴原发', // leftover-allow: FIGO原发排除定义
          anatomicThird: 'upper_third',
          wallLocation: '上1/3后右侧壁，邻近右穹隆',
          lymphDrainageScope: '髂总、髂内、髂外、闭孔、骶前淋巴结区及直肠周围区域',
          hpvResultText: '高危型 HPV16 阳性',
          p16IhcText: 'p16 弥漫强阳性 (+)',
          desExposureNote: null,
          otherMarkersText: 'Ki-67 约 70%；PD-L1 CPS 未检测',
          institution: '省肿瘤医院妇科肿瘤科',
          private: false,
          is_private: 0
        }
      ],
      radiationSessions: [
        {
          id: 1,
          courseLabel: '盆腔调强外照射 (IMRT)',
          startDate: '2026-10-09',
          endDate: '2026-11-12',
          technique: 'IMRT',
          targetScope: '全阴道上中段、右侧阴道旁组织及盆腔淋巴引流区（髂总/髂内/髂外/闭孔/骶前）',
          prescribedDoseGy: 45.0,
          fractionsPlanned: 25,
          fractionsDone: 25,
          dosePerFraction: 1.8,
          nodalBoostText: null,
          eqd2RecordedGy: 44.3,
          oarSummaryText: '小肠V45=148cc(<200cc)、膀胱V45=38%(<50%)、直肠V45=41%(<50%)、股骨头V30=9%(<15%)',
          institution: '省肿瘤医院放疗科',
          note: '25次顺利完成，期间第4周因轻度粒细胞减少顺铂顺延3天，外照射未中断',
          private: false,
          is_private: 0
        }
      ],
      brachytherapyPlans: [
        {
          id: 1,
          planLabel: 'MRI引导三维腔内联合组织间插植近距离放疗',
          startDate: '2026-11-14',
          endDate: null,
          modality: 'IC_IS_HYBRID',
          guidanceImaging: 'MRI 引导三维后装计划',
          applicatorText: '阴道多通道施源器 + 4根组织间插植针',
          anesthesiaText: '骶前麻醉',
          dosePerFraction: 7.0,
          fractionsPlanned: 4,
          fractionsDone: 3,
          hrCtvD90Eqd2Gy: 76.2,
          rectumD2ccEqd2: 61.8,
          bladderD2ccEqd2: 74.5,
          sigmoidD2ccEqd2: 58.4,
          urethraD01ccEqd2: null,
          totalRtDays: 46,
          institution: '省肿瘤医院近距离放疗中心',
          note: '已完成3/4次（11-14、11-18、11-21），计划2026-11-25完成第4次（预计总历时48天 ≤56天）',
          private: false,
          is_private: 0
        }
      ],
      chemoCycles: [
        { id: 1, cycleLabel: '同步顺铂周疗 第1周', cycleDate: '2026-10-09', regimenText: '顺铂 40 mg/m² ivgtt qW', intentContext: '同步放化疗增敏', completionState: '已完成', note: '水化止吐耐受良好', private: false, is_private: 0 },
        { id: 2, cycleLabel: '同步顺铂周疗 第2周', cycleDate: '2026-10-16', regimenText: '顺铂 40 mg/m² ivgtt qW', intentContext: '同步放化疗增敏', completionState: '已完成', note: '轻度恶心', private: false, is_private: 0 },
        { id: 3, cycleLabel: '同步顺铂周疗 第3周', cycleDate: '2026-10-23', regimenText: '顺铂 40 mg/m² ivgtt qW', intentContext: '同步放化疗增敏', completionState: '已完成', note: 'Hb 112 g/L', private: false, is_private: 0 },
        { id: 4, cycleLabel: '同步顺铂周疗 第4周', cycleDate: '2026-11-02', regimenText: '顺铂 40 mg/m² ivgtt qW', intentContext: '同步放化疗增敏', completionState: '延期执行', note: '10-30 ANC 1.25×10⁹/L 顺延3天后补行', private: false, is_private: 0 },
        { id: 5, cycleLabel: '同步顺铂周疗 第5周', cycleDate: '2026-11-09', regimenText: '顺铂 40 mg/m² ivgtt qW', intentContext: '同步放化疗增敏', completionState: '已完成', note: '外照射同步结束', private: false, is_private: 0 }
      ],
      labs: [
        { id: 1, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-09-25', value: 4.85, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'baseline', method: '化学发光免疫法', org: '省肿瘤医院检验科', reportId: 'rep-a1', note: '治疗前基线', private: false, is_private: 0 },
        { id: 2, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-10-23', value: 2.60, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'ccrt_ebrt', method: '化学发光免疫法', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '外照射第3周', private: false, is_private: 0 },
        { id: 3, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-11-08', value: 1.55, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'ccrt_ebrt', method: '化学发光免疫法', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '外照射尾声', private: false, is_private: 0 },
        { id: 4, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-11-20', value: 1.18, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'brachytherapy', method: '化学发光免疫法', org: '省肿瘤医院检验科', reportId: 'rep-a4', note: '第3次插植前', private: false, is_private: 0 },

        { id: 5, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2026-10-22', value: 17.7, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'ccrt_ebrt', method: '物理计划系统', org: '省肿瘤医院放疗科', reportId: 'rep-a2', note: 'EBRT 10f 阶段累计', private: false, is_private: 0 },
        { id: 6, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2026-11-12', value: 44.3, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'ccrt_ebrt', method: '物理计划系统', org: '省肿瘤医院放疗科', reportId: 'rep-a2', note: 'EBRT 45Gy/25f 完成', private: false, is_private: 0 },
        { id: 7, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2026-11-14', value: 54.9, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'brachytherapy', method: '物理计划系统', org: '省肿瘤医院放疗科', reportId: 'rep-a4', note: '第1次插植叠加', private: false, is_private: 0 },
        { id: 8, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2026-11-18', value: 65.6, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'brachytherapy', method: '物理计划系统', org: '省肿瘤医院放疗科', reportId: 'rep-a4', note: '第2次插植叠加', private: false, is_private: 0 },
        { id: 9, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2026-11-21', value: 76.2, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'brachytherapy', method: '物理计划系统', org: '省肿瘤医院放疗科', reportId: 'rep-a4', note: '第3次插植叠加（α/β=10）', private: false, is_private: 0 },

        { id: 10, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2026-10-09', value: 1, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'ccrt_ebrt', method: '疗程日历计算', org: '省肿瘤医院放疗科', reportId: 'rep-a2', note: '外照射首日', private: false, is_private: 0 },
        { id: 11, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2026-10-23', value: 15, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'ccrt_ebrt', method: '疗程日历计算', org: '省肿瘤医院放疗科', reportId: 'rep-a2', note: '第3周', private: false, is_private: 0 },
        { id: 12, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2026-11-12', value: 35, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'ccrt_ebrt', method: '疗程日历计算', org: '省肿瘤医院放疗科', reportId: 'rep-a2', note: '外照射结束', private: false, is_private: 0 },
        { id: 13, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2026-11-21', value: 44, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'brachytherapy', method: '疗程日历计算', org: '省肿瘤医院放疗科', reportId: 'rep-a4', note: '第3次插植', private: false, is_private: 0 },
        { id: 14, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2026-11-23', value: 46, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'brachytherapy', method: '疗程日历计算', org: '省肿瘤医院放疗科', reportId: 'rep-a4', note: '当前总历时（≤56天目标内）', private: false, is_private: 0 },

        { id: 15, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2026-10-08', value: 64, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'baseline', method: '酶法', org: '省肿瘤医院检验科', reportId: 'rep-a1', note: '基线肾功', private: false, is_private: 0 },
        { id: 16, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2026-10-22', value: 72, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'ccrt_ebrt', method: '酶法', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '顺铂第2周期后', private: false, is_private: 0 },
        { id: 17, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2026-11-05', value: 79, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'ccrt_ebrt', method: '酶法', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '顺铂第4周期后', private: false, is_private: 0 },
        { id: 18, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2026-11-20', value: 84, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'brachytherapy', method: '酶法', org: '省肿瘤医院检验科', reportId: 'rep-a4', note: '1.04×ULN（对照CTCAE 1级）', private: false, is_private: 0 },

        { id: 19, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2026-10-08', value: 126, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'baseline', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a1', note: '基线血常规', private: false, is_private: 0 },
        { id: 20, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2026-10-22', value: 112, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '放化疗第2周', private: false, is_private: 0 },
        { id: 21, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2026-11-05', value: 101, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '放化疗第4周', private: false, is_private: 0 },
        { id: 22, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2026-11-20', value: 96, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'brachytherapy', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a4', note: '插植期间复查（对照CTCAE 2级）', private: false, is_private: 0 },

        { id: 23, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-10-08', value: 3.80, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'baseline', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a1', note: '基线', private: false, is_private: 0 },
        { id: 24, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-10-22', value: 2.10, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '第2周', private: false, is_private: 0 },
        { id: 25, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-10-30', value: 1.25, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '致第4周顺铂顺延3天', private: false, is_private: 0 },
        { id: 26, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-11-09', value: 1.95, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a3', note: '回升后完成第5周顺铂', private: false, is_private: 0 },
        { id: 27, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-11-20', value: 1.72, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'brachytherapy', method: '全自动血细胞分析', org: '省肿瘤医院检验科', reportId: 'rep-a4', note: '第3次插植前', private: false, is_private: 0 },

        { id: 28, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2026-11-13', value: 16, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'brachytherapy', method: '本人自录', org: '本人自录', reportId: null, note: '外照射结束间隙医师指导小号防粘连试探（单点不连线）', private: true, is_private: 1 },

        { id: 29, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-10-25', value: 2, valueText: '轻度下腹隐痛', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'ccrt_ebrt', method: '本人自评', org: '本人自录', reportId: null, note: '轻度', private: false, is_private: 0 },
        { id: 30, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-11-10', value: 3, valueText: '排便坠胀', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'ccrt_ebrt', method: '本人自评', org: '本人自录', reportId: null, note: '外照射末期', private: false, is_private: 0 },
        { id: 31, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-11-19', value: 4, valueText: '插植拔针后下腹坠胀', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'brachytherapy', method: '本人自评', org: '本人自录', reportId: null, note: '第2次插植后', private: false, is_private: 0 },
        { id: 32, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-11-22', value: 2, valueText: '休息后缓解', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'brachytherapy', method: '本人自评', org: '本人自录', reportId: null, note: '第3次插植次日', private: false, is_private: 0 }
      ],
      dilationLogs: [
        {
          id: 1,
          date: '2026-11-13',
          sizeLabel: '1号小号硅胶（试探防粘连）',
          diameterMm: 16,
          durationMinutes: 8,
          weeklyFreqText: '放疗间隙1次（待放疗结束正式规律启动）',
          lubricantUsed: true,
          bleedingSpotting: '少量点滴血性分泌物',
          comfortNote: '外照射结束后由护士指导温水冲洗并试探放置小号，略有紧绷感，无剧痛',
          doctorOrderText: '【医生原话照录】插植期间暂停自行扩张，待全部近距离放疗结束并复查黏膜恢复后启动每周2-3次规律扩张康复。',
          private: true,
          is_private: 1
        }
      ],
      toxicityEvents: [
        { id: 1, date: '2026-11-19', organSystem: 'perineal_skin', symptomTitle: '插植穿刺区轻度红肿渗液', symptomDetail: '第2次组织间插植拔针后外阴会阴区针眼轻度红肿、少量淡血性渗液，无发热', ctcaeRecordedLevel: 'CTCAE 1级', redFlagObserved: false, careActionTaken: '每日两次碘伏轻拭消毒，保持局部干燥透气', private: false, is_private: 0 },
        { id: 2, date: '2026-11-06', organSystem: 'rectum_bowel', symptomTitle: '急性轻度放射性直肠炎（大便3-4次/日伴里急后重）', symptomDetail: '外照射第21次后出现大便变稀、每日3-4次、偶有里急后重，无鲜血便及漏液', ctcaeRecordedLevel: 'CTCAE 1级', redFlagObserved: false, careActionTaken: '清淡低渣饮食，蒙脱石散对症，保持肛周温水清洗', private: false, is_private: 0 }
      ],
      feelings: [
        { id: 1, kind: 'family', date: '2026-11-20', body: '已提醒下周二第4次插植的住院陪护交接和低渣清淡饮食安排', author: '女儿', private: false, is_private: 0 },
        { id: 2, kind: 'feel', date: '2026-11-19', body: '第二次插植拔针后下腹坠胀一晚，很怕耽误总时间超过8周，女儿一直陪在病房外', author: '本人', private: true, is_private: 1 }
      ],
      viewpoints: [
        { id: 1, scope: 'visits', body: '希望问清第4次插植后直肠和膀胱的最终累计剂量是否仍在安全范围内', author: '本人', disclaimer: '这是一条看法，不是医生结论', private: false, is_private: 0 }
      ],
      visitPrepItems: [
        { id: 1, itemKind: 'top3', title: '复查血常规（重点看 Hb 96 与 ANC 1.72）及肾功能 Cr 84', detail: '顺铂后肌酐略升至 84 μmol/L（1.04×ULN），确认是否需要加强水化或护血支持', addedOn: '2026-11-21', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 1 },
        { id: 2, itemKind: 'top3', title: '确认 11-25 第 4 次插植放疗后总历时是否控制在 48 天内', detail: '核对最终 HR-CTV D90 累计 EQD2 及直肠/膀胱 D2cc 叠加数值', addedOn: '2026-11-21', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 2 },
        { id: 3, itemKind: 'top3', title: '咨询放疗结束后何时正式启动规律阴道扩张器康复及冲洗频率', detail: '确认 1 号扩张器起步时机、水溶性润滑剂及复查时间表', addedOn: '2026-11-21', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 3 },
        { id: 4, itemKind: 'question', title: '直肠偶有里急后重需要继续灌肠还是饮食调整即可？', detail: '11-06 开始出现轻度急性放射性直肠炎', addedOn: '2026-11-18', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 4 },
        { id: 5, itemKind: 'checklist', title: '近三次血常规与肾功能化验原件（10-30 / 11-09 / 11-20）', detail: '重点给放疗主治查看 Hb/ANC/Cr 走势', addedOn: '2026-11-21', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 5 },
        { id: 6, itemKind: 'checklist', title: '外照射 45 Gy 放疗小结 + 前 3 次插植三维剂量计划单', detail: '核对累计 EQD2 与 OAR D2cc', addedOn: '2026-11-21', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 6 }
      ],
      reports: [
        { id: 4, reportKey: 'rep-a4', title: '第3次MRI引导腔内联合插植近距离放疗计划单', kind: '放疗结束总结', date: '2026-11-21', sourceState: '原件已登记', keyFinding: 'HR-CTV D90 累计 EQD2 76.2 Gy，直肠D2cc 61.8 Gy，膀胱D2cc 74.5 Gy', private: false, is_private: 0 },
        { id: 2, reportKey: 'rep-a2', title: '盆腔外照射 IMRT 45Gy/25f 放疗阶段总结', kind: '放疗结束总结', date: '2026-11-12', sourceState: '原件已登记', keyFinding: 'PTV 45Gy/25f 完成，EQD2=44.3Gy，小肠V45=148cc', private: false, is_private: 0 },
        { id: 3, reportKey: 'rep-a3', title: '同步放化疗期间血常规与肝肾功汇总（10-22~11-09）', kind: '血常规生化', date: '2026-11-09', sourceState: '原件已登记', keyFinding: '10-30 ANC 最低 1.25×10⁹/L，11-09 回升至 1.95', private: false, is_private: 0 },
        { id: 1, reportKey: 'rep-a1', title: '阴道上1/3肿物活检病理报告（p16+ 鳞癌）', kind: '病理活检报告', date: '2026-09-22', sourceState: '原件已登记', keyFinding: '中分化鳞状细胞癌，p16(+)，HPV16(+)，排除宫颈/外阴原发', private: false, is_private: 0 } // leftover-allow: FIGO原发排除定义
      ],
      documents: [
        { id: 3, name: '2026-11-21_近距离插植第3次剂量单.pdf', docType: '近距离计划', date: '2026-11-21', state: '已登记', filePath: 'local://lin_wanqing/brachy3_20261121.pdf', private: false, is_private: 0 },
        { id: 2, name: '2026-11-12_IMRT外照射总结.pdf', docType: '放疗总结', date: '2026-11-12', state: '已核对', filePath: 'local://lin_wanqing/ebrt_20261112.pdf', private: false, is_private: 0 },
        { id: 1, name: '2026-09-22_阴道活检病理报告.pdf', docType: '病理报告', date: '2026-09-22', state: '已核对', filePath: 'local://lin_wanqing/pathology_20260922.pdf', private: false, is_private: 0 }
      ],
      hospitals: [
        { id: 1, name: '省肿瘤医院', dept: '妇科肿瘤科 / 近距离放疗中心', contact: '放疗病房护士站（工作日 8:00–17:00）', ver: 1 }
      ],
      meds: [
        { id: 1, name: '蒙脱石散', scheduleText: '大便稀溏时按医嘱温水冲服，与其它口服药间隔2小时', sinceOn: '2026-11-06', note: '急性放射性直肠炎对症', private: false, is_private: 0 },
        { id: 2, name: '重组人粒细胞集落刺激因子（短效）', scheduleText: '仅在 ANC<1.5 时按主管医生医嘱皮下注射', sinceOn: '2026-10-30', note: '第4周顺铂前支持用药', private: false, is_private: 0 }
      ],
      savedTrials: [
        { id: 1, recordId: 'ctgov:NCT02993900', nctId: 'NCT02993900', title: 'A Clinical Trial To Evaluate Image-Guided Gynecologic Brachytherapy In The MR Simulator Suite', overallStatus: 'RECRUITING', phasesText: 'NA', hasChinaSite: false, matchTier: '可讨论', statusNote: '登记状态，未核实', isSaved: true, userNote: 'MRI引导妇科近距离放疗相关研究，复诊时了解进展', updatedOn: '2026-11-23' }
      ]
    },
    {
      id: 'zhou_sufang',
      profileKey: 'zhou_sufang',
      name: '周素芳',
      age: 63,
      meta: '63岁 · 原发阴道中下1/3鳞癌(p16+) · FIGO III期 · 放化疗后18个月随访',
      tag: 'FIGO III期 · 18个月随访',
      headline: '根治性放化疗完成满18个月（当年总疗程53天达标），SCC-Ag稳定在0.84 ng/mL，盆腔MRI无复发征象，坚持3号扩张器康复',
      actionPlan: '【主治原话照录】前2年每3–6个月复查一次，下次随访复查妇科检查、TCT/HPV、SCC-Ag及盆腔增强MRI；继续每周2–3次3号阴道扩张器维持，若大便鲜血增多随时回肠镜门诊。',
      dashKeys: ['SCC_AG', 'EQD2_CUM', 'HB', 'CR'],
      createdOn: '2025-04-12',
      isDemo: true,
      facts: {
        '原发部位核对': '阴道中下1/3左前壁；外阴皮肤黏膜完整、宫颈未见原发灶（排除继发）', // leftover-allow: FIGO原发排除定义
        'FIGO分期原文': 'FIGO III期（医生2025-04-18确认，含左腹股沟淋巴结受累）',
        '病理类型': 'HPV16(+) / p16(+) 低-中分化鳞状细胞癌',
        '放疗总计划': '2025-04-24 至 2025-06-15 全疗程 53 天达标，EQD2 81.4 Gy'
      },
      metricGroups: [
        { category: 'tumor_rt', title: '肿瘤标志与放疗剂量负荷', ord: 1 },
        { category: 'rt_rhythm', title: '放疗疗程节律与肾脏耐受', ord: 2 },
        { category: 'hematology', title: '同步放化疗骨髓抑制监测', ord: 3 },
        { category: 'rehab_toxicity', title: '阴道康复与盆底/直肠膀胱随访', ord: 4 }
      ],
      pathology: [
        {
          id: 2,
          biopsyDate: '2025-04-12',
          histologyType: 'squamous_hpv_pos',
          histologyText: '阴道中下1/3前侧壁及下段延伸病灶活检：低-中分化鳞状细胞癌',
          figoRecordText: 'FIGO III期（医生2025-04-18确认）',
          figoBasisText: '病灶累及阴道下1/3（距处女膜缘约1.5 cm）并左侧阴道旁组织增厚，PET/CT示左侧腹股沟肿大淋巴结代谢增高（短径1.4 cm）',
          primaryExclusionNote: '外阴皮肤及黏膜完整、宫颈未见原发肿瘤，排除外阴及宫颈原发', // leftover-allow: FIGO原发排除定义
          anatomicThird: 'lower_third',
          wallLocation: '中下1/3左前壁',
          lymphDrainageScope: '盆腔淋巴结区（髂总/髂内/髂外/闭孔/骶前）+ 双侧腹股沟淋巴结引流区（蛙腿位定位）',
          hpvResultText: 'HPV16 阳性',
          p16IhcText: 'p16 弥漫强阳性 (+)',
          desExposureNote: null,
          otherMarkersText: '治疗后18个月随访 HPV 转阴',
          institution: '市妇产肿瘤中心',
          private: false,
          is_private: 0
        }
      ],
      radiationSessions: [
        {
          id: 2,
          courseLabel: '盆腔+双侧腹股沟 IMRT 外照射（含左腹股沟淋巴结 SIB 推量）',
          startDate: '2025-04-24',
          endDate: '2025-05-29',
          technique: 'IMRT',
          targetScope: '全阴道、阴道旁、盆腔淋巴引流区及双侧腹股沟淋巴结区（蛙腿位定位）；左侧腹股沟转移淋巴结 SIB 至 60 Gy',
          prescribedDoseGy: 45.0,
          fractionsPlanned: 25,
          fractionsDone: 25,
          dosePerFraction: 1.8,
          nodalBoostText: '左侧腹股沟肿大淋巴结同步推量（SIB）至 60.0 Gy / 25 次',
          eqd2RecordedGy: 44.3,
          oarSummaryText: '小肠V45=162cc(<200cc)、膀胱V45=43%(<50%)、直肠V45=46%(<50%)、外阴V35=44%(<50%)',
          institution: '市妇产肿瘤中心放疗科',
          note: '同步放化疗顺利完成，腹股沟皮肤轻度干性脱皮，局部保护后愈合',
          private: false,
          is_private: 0
        }
      ],
      brachytherapyPlans: [
        {
          id: 2,
          planLabel: 'CT引导三维腔内联合组织间插植近距离放疗',
          startDate: '2025-05-30',
          endDate: '2025-06-15',
          modality: 'IC_IS_HYBRID',
          guidanceImaging: 'CT 引导三维后装计划',
          applicatorText: '多通道阴道柱状施源器 + 组织间插植针',
          anesthesiaText: '静脉麻醉',
          dosePerFraction: 5.5,
          fractionsPlanned: 5,
          fractionsDone: 5,
          hrCtvD90Eqd2Gy: 81.4,
          rectumD2ccEqd2: 68.2,
          bladderD2ccEqd2: 78.6,
          sigmoidD2ccEqd2: 63.0,
          urethraD01ccEqd2: 74.2,
          totalRtDays: 53,
          institution: '市妇产肿瘤中心近距离放疗室',
          note: '全疗程 2025-04-24 至 2025-06-15，总历时 53 天（≤56 天达标）',
          private: false,
          is_private: 0
        }
      ],
      chemoCycles: [
        { id: 6, cycleLabel: '同步顺铂周疗 第1-5周汇总', cycleDate: '2025-04-24', regimenText: '顺铂 40 mg/m² ivgtt qW × 5 周期（2025-04-24 至 2025-05-22）', intentContext: '同步放化疗增敏', completionState: '已完成', note: '期间 Hb 最低 94 g/L，予口服补铁支持', private: false, is_private: 0 }
      ],
      labs: [
        { id: 101, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2025-04-15', value: 7.40, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'baseline', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '治疗前基线', private: false, is_private: 0 },
        { id: 102, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2025-05-25', value: 3.10, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'ccrt_ebrt', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '外照射尾声', private: false, is_private: 0 },
        { id: 103, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2025-06-18', value: 1.82, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'brachytherapy', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '全疗程结束', private: false, is_private: 0 },
        { id: 104, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2025-09-20', value: 0.95, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'followup', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b2', note: '3个月 PET/CT 完全代谢缓解', private: false, is_private: 0 },
        { id: 105, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2025-12-22', value: 0.88, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'followup', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b2', note: '6个月随访', private: false, is_private: 0 },
        { id: 106, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-06-16', value: 0.92, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'followup', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b3', note: '12个月随访', private: false, is_private: 0 },
        { id: 107, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-09-18', value: 0.89, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'followup', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b3', note: '15个月随访', private: false, is_private: 0 },
        { id: 108, metricKey: 'SCC_AG', metric: '鳞状细胞癌抗原 (SCC-Ag)', date: '2026-11-15', value: 0.84, unit: 'ng/mL', refLow: 0, refHigh: 1.5, phaseCode: 'followup', method: '化学发光免疫法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b4', note: '18个月随访稳定', private: false, is_private: 0 },

        { id: 109, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2025-05-29', value: 44.3, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'ccrt_ebrt', method: '物理计划系统', org: '市妇产肿瘤中心放疗科', reportId: 'rep-b1', note: 'EBRT 45Gy/25f 结束', private: false, is_private: 0 },
        { id: 110, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2025-06-05', value: 59.1, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'brachytherapy', method: '物理计划系统', org: '市妇产肿瘤中心放疗科', reportId: 'rep-b1', note: '插植第2次后', private: false, is_private: 0 },
        { id: 111, metricKey: 'EQD2_CUM', metric: 'HR-CTV D90 累计 EQD2', date: '2025-06-15', value: 81.4, unit: 'Gy', refLow: null, refHigh: null, phaseCode: 'brachytherapy', method: '物理计划系统', org: '市妇产肿瘤中心放疗科', reportId: 'rep-b1', note: '最终累计 EQD2（α/β=10）', private: false, is_private: 0 },

        { id: 112, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2025-04-24', value: 1, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'ccrt_ebrt', method: '疗程日历计算', org: '市妇产肿瘤中心放疗科', reportId: 'rep-b1', note: '外照射首日', private: false, is_private: 0 },
        { id: 113, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2025-05-29', value: 36, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'ccrt_ebrt', method: '疗程日历计算', org: '市妇产肿瘤中心放疗科', reportId: 'rep-b1', note: '外照射完成', private: false, is_private: 0 },
        { id: 114, metricKey: 'RTT_DAYS', metric: '放疗总历时天数', date: '2025-06-15', value: 53, unit: '天', refLow: 1, refHigh: 56, phaseCode: 'brachytherapy', method: '疗程日历计算', org: '市妇产肿瘤中心放疗科', reportId: 'rep-b1', note: '总疗程 53 天达标', private: false, is_private: 0 },

        { id: 115, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2025-04-15', value: 118, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'baseline', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '基线', private: false, is_private: 0 },
        { id: 116, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2025-05-28', value: 94, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '同步放化疗末期', private: false, is_private: 0 },
        { id: 117, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2025-09-20', value: 114, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'followup', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b2', note: '3个月恢复', private: false, is_private: 0 },
        { id: 118, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2026-06-16', value: 122, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'followup', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b3', note: '12个月正常', private: false, is_private: 0 },
        { id: 119, metricKey: 'HB', metric: '血红蛋白 (Hb)', date: '2026-11-15', value: 124, unit: 'g/L', refLow: 115, refHigh: 150, phaseCode: 'followup', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b4', note: '18个月稳定', private: false, is_private: 0 },

        { id: 120, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2025-04-15', value: 4.10, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'baseline', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '基线', private: false, is_private: 0 },
        { id: 121, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2025-05-28', value: 1.42, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'ccrt_ebrt', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '同步放化疗末期', private: false, is_private: 0 },
        { id: 122, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2025-09-20', value: 2.95, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'followup', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b2', note: '3个月恢复', private: false, is_private: 0 },
        { id: 123, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-06-16', value: 3.30, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'followup', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b3', note: '12个月正常', private: false, is_private: 0 },
        { id: 124, metricKey: 'ANC', metric: '中性粒细胞绝对值 (ANC)', date: '2026-11-15', value: 3.45, unit: '10⁹/L', refLow: 1.8, refHigh: 6.3, phaseCode: 'followup', method: '全自动血细胞分析', org: '市妇产肿瘤中心检验科', reportId: 'rep-b4', note: '18个月稳定', private: false, is_private: 0 },

        { id: 125, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2025-04-15', value: 62, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'baseline', method: '酶法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '基线', private: false, is_private: 0 },
        { id: 126, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2025-05-28', value: 78, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'ccrt_ebrt', method: '酶法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b1', note: '顺铂第5周后', private: false, is_private: 0 },
        { id: 127, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2025-09-20', value: 68, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'followup', method: '酶法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b2', note: '3个月', private: false, is_private: 0 },
        { id: 128, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2026-06-16', value: 71, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'followup', method: '酶法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b3', note: '12个月', private: false, is_private: 0 },
        { id: 129, metricKey: 'CR', metric: '血清肌酐 (Cr)', date: '2026-11-15', value: 69, unit: 'μmol/L', refLow: 41, refHigh: 81, phaseCode: 'followup', method: '酶法', org: '市妇产肿瘤中心检验科', reportId: 'rep-b4', note: '18个月', private: false, is_private: 0 },

        { id: 130, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2025-07-20', value: 18, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'followup', method: '本人自录', org: '本人自录', reportId: null, note: '1号起步，每周2次', private: true, is_private: 1 },
        { id: 131, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2025-10-15', value: 22, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'followup', method: '本人自录', org: '本人自录', reportId: null, note: '过渡至2号', private: true, is_private: 1 },
        { id: 132, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2026-01-18', value: 25, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'followup', method: '本人自录', org: '本人自录', reportId: null, note: '稳定2号', private: true, is_private: 1 },
        { id: 133, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2026-05-12', value: 28, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'followup', method: '本人自录', org: '本人自录', reportId: null, note: '换用3号，每周3次', private: true, is_private: 1 },
        { id: 134, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2026-09-10', value: 28, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'followup', method: '本人自录', org: '本人自录', reportId: null, note: '稳定维持3号', private: true, is_private: 1 },
        { id: 135, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径', date: '2026-11-16', value: 28, unit: 'mm', refLow: null, refHigh: null, phaseCode: 'followup', method: '本人自录', org: '本人自录', reportId: null, note: '18个月稳定维持3号，无出血', private: true, is_private: 1 },

        { id: 136, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2025-06-15', value: 4, valueText: '近距离放疗结束时盆底不适', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'brachytherapy', method: '本人自评', org: '本人自录', reportId: null, note: '结束当日', private: false, is_private: 0 },
        { id: 137, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2025-09-20', value: 1, valueText: '基本无痛', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'followup', method: '本人自评', org: '本人自录', reportId: null, note: '3个月', private: false, is_private: 0 },
        { id: 138, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-03-10', value: 3, valueText: '慢性直肠炎轻度发作期排便坠胀', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'followup', method: '本人自评', org: '本人自录', reportId: null, note: '直肠炎发作', private: false, is_private: 0 },
        { id: 139, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-06-16', value: 2, valueText: '灌肠后明显好转', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'followup', method: '本人自评', org: '本人自录', reportId: null, note: '12个月', private: false, is_private: 0 },
        { id: 140, metricKey: 'PELVIC_NRS', metric: '盆底疼痛/不适自评 (NRS)', date: '2026-11-15', value: 1, valueText: '日常稳定无明显不适', unit: '分', refLow: 0, refHigh: 10, phaseCode: 'followup', method: '本人自评', org: '本人自录', reportId: null, note: '18个月', private: false, is_private: 0 }
      ],
      dilationLogs: [
        { id: 10, date: '2026-11-16', sizeLabel: '3号标准硅胶扩张器', diameterMm: 28, durationMinutes: 15, weeklyFreqText: '每周 2 次', lubricantUsed: true, bleedingSpotting: '无出血', comfortNote: '18个月随访稳定维持，无出血无不适', doctorOrderText: '【医生原话照录】继续每周2次维持，复查时反馈局部黏膜情况。', private: true, is_private: 1 },
        { id: 9, date: '2026-09-10', sizeLabel: '3号标准硅胶扩张器', diameterMm: 28, durationMinutes: 15, weeklyFreqText: '每周 2 次', lubricantUsed: true, bleedingSpotting: '无出血', comfortNote: '每周2次维持良好', doctorOrderText: '【医生原话照录】放疗满1年后保持每周2次长期维持。', private: true, is_private: 1 },
        { id: 8, date: '2026-05-12', sizeLabel: '3号标准硅胶扩张器', diameterMm: 28, durationMinutes: 15, weeklyFreqText: '每周 3 次', lubricantUsed: true, bleedingSpotting: '无出血', comfortNote: '换用3号扩张器顺利保持15分钟', doctorOrderText: '【医生原话照录】3号已满足日常妇科检查及黏膜延展维持。', private: true, is_private: 1 },
        { id: 7, date: '2026-01-18', sizeLabel: '2号加粗硅胶扩张器', diameterMm: 25, durationMinutes: 15, weeklyFreqText: '每周 3 次', lubricantUsed: true, bleedingSpotting: '无出血', comfortNote: '耐受平稳，无渗血', doctorOrderText: '【医生原话照录】可尝试向3号平稳过渡。', private: true, is_private: 1 },
        { id: 6, date: '2025-10-15', sizeLabel: '2号中号硅胶扩张器', diameterMm: 22, durationMinutes: 12, weeklyFreqText: '每周 3 次', lubricantUsed: true, bleedingSpotting: '无出血', comfortNote: '逐步适应2号，妇科复查时窥器置入明显比之前轻松', doctorOrderText: '【医生原话照录】继续保持每周2-3次，注意使用水溶性润滑剂。', private: true, is_private: 1 },
        { id: 5, date: '2025-07-20', sizeLabel: '1号小号硅胶扩张器', diameterMm: 18, durationMinutes: 10, weeklyFreqText: '每周 2 次', lubricantUsed: true, bleedingSpotting: '少量点滴血性分泌物', comfortNote: '放疗结束满1个月起步，初放略有紧缩感，水溶性润滑剂帮助明显', doctorOrderText: '【医生原话照录】每周2-3次温水冲洗并规律使用扩张器，避免阴道粘连闭锁，保持至少6个月-1年。', private: true, is_private: 1 }
      ],
      toxicityEvents: [
        { id: 10, date: '2026-03-08', organSystem: 'rectum_bowel', symptomTitle: '迟发性轻度放射性直肠炎（排便偶见表面少量血丝）', symptomDetail: '放疗后第9个月出现大便表面偶带少量血丝，无腹痛、无阴道漏液/漏粪；肠镜示直肠前壁黏膜毛细血管扩张', ctcaeRecordedLevel: 'CTCAE 1级', redFlagObserved: false, careActionTaken: '康复新液保留灌肠2周 + 软便低渣饮食，2026-06后症状缓解稳定', private: false, is_private: 0 }
      ],
      feelings: [
        { id: 10, kind: 'family', date: '2026-11-15', body: '18个月复查妇科查体和SCC-Ag都很平稳，老伴陪着一起去拿的报告', author: '配偶', private: false, is_private: 0 },
        { id: 11, kind: 'feel', date: '2026-03-10', body: '看到大便带血丝那几天非常紧张，以为复发了，做完肠镜确认是放射性直肠炎后踏实了许多', author: '本人', private: true, is_private: 1 }
      ],
      viewpoints: [
        { id: 10, scope: 'visits', body: '想问医生2年之后复查间隔是否可以调整到每6个月一次', author: '本人', disclaimer: '这是一条看法，不是医生结论', private: false, is_private: 0 }
      ],
      visitPrepItems: [
        { id: 10, itemKind: 'top3', title: '2027-02 常规复查：妇科三合诊 + TCT/HPV + SCC-Ag', detail: '前2年按每3–6个月随访节奏复核', addedOn: '2026-11-15', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 1 },
        { id: 11, itemKind: 'top3', title: '预约盆腔增强 MRI 复查对比 2026-06 基线片', detail: '核对阴道残壁及左腹股沟区长期稳定情况', addedOn: '2026-11-15', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 2 },
        { id: 12, itemKind: 'top3', title: '反馈慢性放射性直肠炎近半年无再出血情况', detail: '确认是否需继续备用康复新液或复查肠镜', addedOn: '2026-11-15', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 3 },
        { id: 13, itemKind: 'checklist', title: '2025-09 PET/CT、2026-06 盆腔 MRI、2026-11 随访报告汇总', detail: '便于医生纵向对比', addedOn: '2026-11-15', answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 4 }
      ],
      reports: [
        { id: 14, reportKey: 'rep-b4', title: '18个月随访妇科查体 + TCT/HPV + SCC-Ag 汇总', kind: '肿瘤标志物', date: '2026-11-15', sourceState: '原件已登记', keyFinding: 'TCT 阴性，HPV 转阴，SCC-Ag 0.84 ng/mL', private: false, is_private: 0 },
        { id: 13, reportKey: 'rep-b3', title: '放化疗后12个月盆腔增强 MRI 复查报告', kind: '盆腔MRI', date: '2026-06-18', sourceState: '原件已登记', keyFinding: '盆腔及腹股沟区未见明确异常强化结节或复发征象', private: false, is_private: 0 },
        { id: 12, reportKey: 'rep-b2', title: '治疗后3个月全身 PET/CT 评估报告', kind: 'PET-CT', date: '2025-09-22', sourceState: '原件已登记', keyFinding: '阴道原发灶及左腹股沟淋巴结代谢完全恢复正常（完全代谢缓解）', private: false, is_private: 0 },
        { id: 11, reportKey: 'rep-b1', title: '根治性同步放化疗及近距离放疗完整出院总结', kind: '放疗结束总结', date: '2025-06-15', sourceState: '原件已登记', keyFinding: '总历时53天达标，HR-CTV D90 EQD2 81.4 Gy，直肠D2cc 68.2 Gy，膀胱D2cc 78.6 Gy', private: false, is_private: 0 }
      ],
      documents: [
        { id: 13, name: '2026-06-18_盆腔增强MRI.pdf', docType: '盆腔MRI', date: '2026-06-18', state: '已核对', filePath: 'local://zhou_sufang/mri_20260618.pdf', private: false, is_private: 0 },
        { id: 12, name: '2025-09-22_PET-CT完全缓解报告.pdf', docType: 'PET-CT', date: '2025-09-22', state: '已核对', filePath: 'local://zhou_sufang/petct_20250922.pdf', private: false, is_private: 0 },
        { id: 11, name: '2025-06-15_放化疗总计总结.pdf', docType: '放疗总结', date: '2025-06-15', state: '已核对', filePath: 'local://zhou_sufang/rt_summary_20250615.pdf', private: false, is_private: 0 }
      ],
      hospitals: [
        { id: 2, name: '市妇产肿瘤中心', dept: '妇科放疗随访门诊', contact: '随访中心预约台（周二/周四上午）', ver: 1 }
      ],
      meds: [
        { id: 10, name: '康复新液（备用）', scheduleText: '仅在大便带血丝复现时按消化/放疗医生指导保留灌肠', sinceOn: '2026-03-08', note: '迟发性轻度放射性直肠炎对症', private: false, is_private: 0 }
      ],
      savedTrials: [
        { id: 2, recordId: 'ctgov:NCT06292689', nctId: 'NCT06292689', title: 'A Phase II, Single-arm, Multicenter, Prospective Study of Cardunolizumab in Recurrent or Metastatic Vulvar and Vaginal Cancer', overallStatus: 'RECRUITING', phasesText: 'PHASE2', hasChinaSite: true, matchTier: '可讨论', statusNote: '登记状态，未核实', isSaved: true, userNote: '中国多中心研究，仅作长期知识备忘', updatedOn: '2026-11-23' }
      ]
    }
  ]
};
