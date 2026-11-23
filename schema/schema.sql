/* 小兰宝 VagiPal · 阴道癌（Vaginal Cancer, ICD-10: C52）工作台数据模型（schema/schema.sql）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 与 feelings_logs 只是客观记录，无结论列，读模型保证恒为"不是医生结论"）；
 *   2. 显式 NULL ≠ 0：未知日期、缺失剂量或参考上限一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（核心事实表带 ver 与 superseded_by，保留历史行）；
 *   4. 事实四层不合并（文档 / 导入候选 / 客观记录 / 指标分表存放）。
 *
 * 阴道癌数据层红线：
 *   A. 零判读列：全库不设自动推断分期、分级或结论的字段；FIGO 记录与 CTCAE 等级仅原样照录医生文本
 *      （如 figo_record_text、ctcae_recorded_level），EQD2 变化率/疗程天数/CTCAE 对照均在读模型动态计算。
 *   B. 外照射与近距离放疗分表（radiation_sessions 与 brachytherapy_plans）：物理剂量不可直接相加，
 *      分别记录 EBRT 与腔内/插植近距离放疗，EQD2_CUM 仅在报告已提供或按 α/β=10 记录后汇总展示。
 *   C. 原发性排除与双病理分型（vaginal_pathology）：显式记录"排除宫颈/外阴原发"核对状态及
 *      "HPV/p16 鳞癌 vs 透明细胞腺癌"分型，供读模型决定 SCC-Ag 是否作为常规曲线展示。
 *   D. 私密记录默认隔离（dilation_rehab_logs 与 feelings_logs）：is_private 缺省为 1，
 *      看板摘要、复诊导出、AI 对话上下文三大出口必须调用统一过滤函数剔除 is_private = 1 记录。
 *
 * 约定：
 *   - ORDER BY rowid 为稳定读序（家族契约）；
 *   - in_use 标记导入候选是否已被患者核对采用。
 */

PRAGMA foreign_keys = ON;

/* ---------- 1. 档案与页面骨架（2） ---------- */

CREATE TABLE subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age           INTEGER,
  meta          TEXT,            -- 侧栏第二行摘要（年龄 · 病理 · FIGO原文 · 当前阶段）
  headline      TEXT,            -- 看板顶部一句客观事实摘要
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不自动生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板 4 张快捷指标卡顺序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

/* 分节标题：key 与读模型 section 键一一对应；某档案未启用该节时不写行 */
CREATE TABLE section_titles (
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  key           TEXT NOT NULL,
  title         TEXT NOT NULL,
  ord           INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

/* ---------- 2. 核心指标与化验监测（3） ---------- */

/* 指标目录：4 组 8 项核心监测指标（tumor_rt / rt_rhythm / hematology / rehab_toxicity） */
CREATE TABLE metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- tumor_rt / rt_rhythm / hematology / rehab_toxicity
  unit          TEXT,            -- 无量纲/分类指标允许为 NULL
  dec           INTEGER DEFAULT 0,
  cat_type      TEXT NOT NULL,   -- lab_pct | dose_abs | rhythm_abs | rehab_abs | self_node
  band_low      REAL,
  band_high     REAL,
  color         TEXT NOT NULL,
  ord           INTEGER NOT NULL DEFAULT 0
);

/* 指标分组标题（指标检测页与一图秀共用同一目录，组名/顺序/项数一致） */
CREATE TABLE metric_group_titles (
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  category      TEXT NOT NULL,
  title         TEXT NOT NULL,
  ord           INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* 化验与监测结果：可比组 = phase_code + method + org + unit，不做跨组拼接 */
CREATE TABLE lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 文本/等级原文（与 value 二选一或补充）
  unit          TEXT,
  ref_low       REAL,            -- 本张化验单自带参考下限（NULL 则绝对阈值型标"按通用下限"）
  ref_high      REAL,            -- 本张化验单自带参考上限（CR 等 ×ULN 型缺此值返回 needsUln）
  phase_code    TEXT,            -- baseline / ccrt_ebrt / brachytherapy / followup
  method        TEXT,            -- 化学发光免疫法 / 全自动血细胞分析 / 物理计划系统 / 自录 …
  org           TEXT,            -- 检测机构或「本人自录」
  report_id     TEXT,            -- 关联 reports.report_key
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 3. 阴道癌专属核心业务表（6） ---------- */

/* 阴道癌病理、原发排除核对与解剖定位（第一实体） */
CREATE TABLE vaginal_pathology (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  biopsy_date            TEXT,            -- 活检/确诊日期 YYYY-MM-DD
  histology_type         TEXT NOT NULL,   -- squamous_hpv_pos / squamous_hpv_neg / clear_cell_adeno / adenocarcinoma / adenosquamous / other
  histology_text         TEXT NOT NULL,   -- 病理报告原文描述（如「阴道上1/3中分化鳞状细胞癌」）
  figo_record_text       TEXT,            -- 医生确认的 FIGO 分期原文（如「FIGO II期」「FIGO III期」），不自动推算
  figo_basis_text        TEXT,            -- 医生分期依据原文（妇科查体 + 盆腔 MRI 描述）
  primary_exclusion_note TEXT,            -- 原发部位排除核对原文（如「宫颈外口及外阴未见原发灶，排除继发」）
  anatomic_third         TEXT,            -- upper_third / middle_third / lower_third / multi_segment
  wall_location          TEXT,            -- 前壁 / 后壁 / 侧壁 / 穹隆 / 环形受累
  lymph_drainage_scope   TEXT,            -- 髂内髂外髂总闭孔骶前 / 含腹股沟淋巴结区 / 含腹主动脉旁延伸野
  hpv_result_text        TEXT,            -- HPV 基因分型原文（如「HPV16 阳性」/「阴性」/ NULL）
  p16_ihc_text           TEXT,            -- p16 免疫组化原文（如「弥漫强阳性(+)」/「阴性(-)」/ NULL）
  des_exposure_note      TEXT,            -- 己烯雌酚(DES)宫内暴露史或腺病史原文（透明细胞腺癌重点核对项）
  other_markers_text     TEXT,            -- PD-L1 CPS / MMR / Ki-67 等分子免疫组化原文
  institution            TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 外照射（EBRT）放疗流水：与近距离放疗物理分表，避免剂量直接混加 */
CREATE TABLE radiation_sessions (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  course_label        TEXT NOT NULL,   -- 如「盆腔外照射 IMRT」「腹股沟及盆腔调强放疗」
  start_date          TEXT NOT NULL,
  end_date            TEXT,            -- NULL = 进行中
  technique           TEXT,            -- IMRT / VMAT / TomoTherapy / 3D-CRT
  target_scope        TEXT,            -- 靶区范围原文（含上/中/下1/3阴道及对应淋巴引流区）
  prescribed_dose_gy  REAL,            -- 外照射处方物理剂量 (Gy)
  fractions_planned   INTEGER,         -- 计划分割次数
  fractions_done      INTEGER,         -- 已完成次数
  dose_per_fraction   REAL,            -- 单次剂量 (Gy，常为 1.8~2.0)
  nodal_boost_text    TEXT,            -- 转移肿大淋巴结同步/后期加量原文（如「右侧髂内淋巴结加量至 60 Gy」）
  eqd2_recorded_gy    REAL,            -- 报告载明的外照射 EQD2（α/β=10），未载明则为 NULL
  oar_summary_text    TEXT,            -- 表11 OAR 限量核对原文（小肠V45/膀胱V45/直肠V45/股骨头等）
  institution         TEXT,
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* 近距离放疗（Brachytherapy）计划与施源记录：腔内 / 组织间插植 / 3D 打印模板 */
CREATE TABLE brachytherapy_plans (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  plan_label          TEXT NOT NULL,   -- 如「CT/MRI引导三维腔内联合插植近距离放疗」
  start_date          TEXT NOT NULL,
  end_date            TEXT,
  modality            TEXT NOT NULL,   -- HDR_ICBT(高剂量率腔内) / HDR_ISBT(组织间插植) / IC_IS_HYBRID(腔内+插植) / LDR
  guidance_imaging    TEXT,            -- MRI 引导 / CT 引导 / 超声辅助 / 二维定位
  applicator_text     TEXT,            -- 阴道柱状施源器 / 多通道施源器 / 3D打印插植模板+插植针数
  anesthesia_text     TEXT,            -- 骶前麻醉 / 静脉全麻 / 局麻
  dose_per_fraction   REAL,            -- 单次处方剂量 (Gy，常见 4.5~7.0 Gy)
  fractions_planned   INTEGER,
  fractions_done      INTEGER,
  hr_ctv_d90_eqd2_gy  REAL,            -- 内外照射叠加后 HR-CTV D90 累计 EQD2（α/β=10），未出则 NULL
  rectum_d2cc_eqd2    REAL,            -- 叠加后直肠 D2cc（α/β=3，表12 理想<65/最大<75 Gy）
  bladder_d2cc_eqd2   REAL,            -- 叠加后膀胱 D2cc（α/β=3，表12 理想75-80/最大<90 Gy）
  sigmoid_d2cc_eqd2   REAL,            -- 叠加后乙状结肠 D2cc（表12 理想<70/最大<75 Gy）
  urethra_d01cc_eqd2  REAL,            -- 尿道 0.1cc 评估值（表12 按 EQD2 85 Gy 估算），无则 NULL
  total_rt_days       INTEGER,         -- 自首次外照射至末次近距离放疗总历时天数（目标 ≤56 天）
  institution         TEXT,
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* 同步化疗与系统治疗流水 */
CREATE TABLE chemotherapy_cycles (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  cycle_label         TEXT NOT NULL,   -- 如「同步顺铂周疗 第1周」「系统免疫联合化疗 第2周期」
  cycle_date          TEXT NOT NULL,
  regimen_text        TEXT NOT NULL,   -- 方案与实际给药剂量原文（如「顺铂 40 mg/m² ivgtt qW」）
  intent_context      TEXT,            -- 同步放化疗增敏 / 辅助 / 全身系统治疗
  completion_state    TEXT,            -- 已完成 / 延期 / 减量执行 / 计划中（原样记录医嘱状态）
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 放疗后阴道扩张器康复日记：默认高度私密（is_private=1），三出口严格隔离 */
CREATE TABLE dilation_rehab_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  log_date            TEXT NOT NULL,
  dilator_size_label  TEXT,            -- 如「2号扩张棒」「22 mm 硅胶扩张器」
  diameter_mm         REAL,            -- 舒适耐受直径 (mm)
  duration_minutes    INTEGER,         -- 单次保持时长（分钟）
  weekly_freq_text    TEXT,            -- 当周频率记录（如「每周 3 次」）
  lubricant_used      INTEGER DEFAULT 1, -- 1=使用水溶性润滑剂，0=未用，NULL=未记
  bleeding_spotting   TEXT,            -- 无出血 / 少量点滴血性分泌物 / 明显出血
  comfort_note        TEXT,            -- 本人主观感受与耐受描述（照录，不自动评定）
  doctor_order_text   TEXT,            -- 医生扩张康复医嘱原文照录
  is_private          INTEGER NOT NULL DEFAULT 1, -- 红线：默认 1，三出口隔离
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* 放疗与治疗相关毒副反应及红旗症状客观事件表（无程序判读列） */
CREATE TABLE toxicity_events (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  event_date           TEXT NOT NULL,
  organ_system         TEXT NOT NULL,   -- rectum_bowel(直肠肠道) / bladder_urinary(膀胱泌尿) / vaginal_mucosa(阴道黏膜) / perineal_skin(会阴插植皮肤) / hematologic(骨髓造血) / fistula_watch(瘘管警示核对)
  symptom_title        TEXT NOT NULL,   -- 如「大便次数增多伴少量黏液血便」「尿频尿急」「会阴插植穿刺区湿性脱皮」
  symptom_detail       TEXT,            -- 客观频率、持续天数与诱因描述
  ctcae_recorded_level TEXT,            -- 仅原样照录医生病历所写等级（如「CTCAE 1级」），无则 NULL，不自算
  red_flag_observed    INTEGER NOT NULL DEFAULT 0, -- 1=出现阴道漏尿/漏粪/大量鲜血便/高热等需急诊面诊客观特征
  care_action_taken    TEXT,            -- 医生指导的客观处置照录（如「温水坐浴、康复新液灌肠、调整饮食」）
  is_private           INTEGER NOT NULL DEFAULT 0, -- 排便/泌尿/阴道私密不适可由用户置 1
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER,
  created_on           TEXT
);

/* ---------- 4. 心理感受、临床试验与复诊准备（7） ---------- */

/* 心理感受与家人支持：默认私密（is_private=1），只记录不评估，无评分列 */
CREATE TABLE feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel(个人情绪感受) / family(照护者协作/家庭沟通)
  noted_on      TEXT NOT NULL,
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 配偶 / 子女
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 看法（患者/家属视角备忘，恒不为医学结论） */
CREATE TABLE viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,            -- 关联板块键
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 临床试验匹配与本地收藏（对应 35 号四段链路） */
CREATE TABLE trials_matches (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  record_id             TEXT NOT NULL,   -- 如 ctgov:NCT06292689
  nct_id                TEXT NOT NULL,
  title                 TEXT NOT NULL,
  overall_status        TEXT,
  phases_text           TEXT,
  has_china_site        INTEGER DEFAULT 0,
  match_tier            TEXT,            -- 优先核对 / 可讨论 / 暂不匹配 / 信息不足待补
  confirmed_matched_cnt INTEGER DEFAULT 0,
  confirmed_checked_cnt INTEGER DEFAULT 0,
  unconfirmed_items     TEXT,            -- JSON 数组：待确认项（按 0 计，不掺分）
  status_note           TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved              INTEGER NOT NULL DEFAULT 0,
  user_note             TEXT,
  updated_on            TEXT,
  UNIQUE (profile_key, record_id)
);

/* 复诊准备与下一次门诊三件事（问题清单 / 携带材料 / 检查提醒） */
CREATE TABLE visit_prep_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind     TEXT NOT NULL,   -- question(复诊提问) / checklist(携带资料) / top3(下次门诊三件事)
  title         TEXT NOT NULL,
  detail        TEXT,
  added_on      TEXT,
  answered_on   TEXT,            -- NULL = 待问/待办
  doctor_reply  TEXT,            -- 门诊后医生原话回填
  is_private    INTEGER NOT NULL DEFAULT 0,
  ord           INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 报告登记（原件状态四态：原件已登记 / 官方入口 / 未取得原件 / 仅题录） */
CREATE TABLE reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 病理活检报告 / 盆腔MRI / PET-CT / 放疗结束总结 / 血常规生化 / 肿瘤标志物
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 关键客观描述【照录】
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

/* 文档资料库登记与就医医院/用药 */
CREATE TABLE documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,            -- 妇科肿瘤科 / 放疗科 / 近距离放疗中心
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 医嘱原文照录（如放射性直肠炎保留灌肠用药/止痛药/升白针）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 确诊事实表（key-value，原文照录） */
CREATE TABLE profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,   -- 原发部位核对 / FIGO分期原文 / 病理类型 / 放疗总计划 / 扩张医嘱 / 医生行动计划
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

/* ---------- 5. MinerU 导入与系统设置（4） ---------- */

CREATE TABLE import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,   -- lab_results / reports / radiation_sessions / brachytherapy_plans …
  payload       TEXT NOT NULL,   -- JSON
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE app_setting (
  key           TEXT PRIMARY KEY,
  value         TEXT,
  updated_at    TEXT
);

/* ---------- 6. 核心查询索引 ---------- */

CREATE INDEX idx_lab_profile_metric     ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX idx_pathology_profile      ON vaginal_pathology(profile_key, biopsy_date);
CREATE INDEX idx_rt_profile             ON radiation_sessions(profile_key, start_date);
CREATE INDEX idx_brachy_profile         ON brachytherapy_plans(profile_key, start_date);
CREATE INDEX idx_chemo_profile          ON chemotherapy_cycles(profile_key, cycle_date);
CREATE INDEX idx_dilation_profile       ON dilation_rehab_logs(profile_key, log_date);
CREATE INDEX idx_toxicity_profile       ON toxicity_events(profile_key, event_date);
CREATE INDEX idx_feelings_profile       ON feelings_logs(profile_key, noted_on);
CREATE INDEX idx_trials_profile         ON trials_matches(profile_key, is_saved);
CREATE INDEX idx_visit_prep_profile     ON visit_prep_items(profile_key, item_kind, ord);
