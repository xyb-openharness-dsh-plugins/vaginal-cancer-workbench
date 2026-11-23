# 互动设计记录（DESIGN-SESSION）· 小兰宝 VagiPal

> 状态：**M1–M2 医学与架构分析定稿（0 患者访谈 · 0 临床医生现场审阅）**。
> 阶段推进：`designer-alignment (M1) → research & clinical-spec (M1-M2) → schema & demo-contracts (M2)` → 待交接 `@vaginal-builder` 进入 `prototype (M3) → implementation (M4-M5) → packaging (M6)`。
> 关联权威文档：`docs/CLINICAL-DATA.md`、`docs/DESIGNER-BRIEF.md`、`docs/SPEC.md`、`schema/schema.sql`。

---

## 1. 关键设计决策台账

| 决策 ID | 待解决问题 | 已确认输入与来源 | Agent 建议及设计裁决 | 影响模块 / 文件 | 状态 |
| --- | --- | --- | --- | --- | --- |
| **DESIGN-01** | 视觉主题与品牌标识 | Coordinator 任务书：温雅淡紫/藕粉（兰花意象），标识单字 `兰`，小兰宝 `VagiPal`，`slug: vaginal` | 采用温雅兰花紫纸底基调（`Healing Orchid` 暖纸底 `#fbf8fc` + 兰紫主色 `#7b528c` + 藕粉辅助 `#b8738b`），同时兼容晨曦大字与低照度护眼暗纸模式 | `prototypes/v0.1/style.css`、`public/`、`project.config.json` | 已确认（待原型视觉验收） |
| **DESIGN-02** | 一图秀（OneChart）曲线、归一化与节点规则 | 用户要求：严格参考小粉宝（`breast-cancer-workbench` v0.3）及 `docs/16-ONE-CHART-SPEC.md` | 1. 每条数值线按**全期记录 min/max** 独立归一化（防切 3 月跳变），`smoothPath` 三次样条 + 渐进绘制；<br>2. **单点不连线**；**分类/自评指标（如 `PELVIC_NRS` / 毒副分级）只画节点不连线**；<br>3. 治疗节点置于绘图区上方独立轨道（EBRT/同步化疗/扩张期为色条，近距离插植/活检手术为菱形+竖虚线）；<br>4. 扩张测量（mm）变化标 `+N mm` 绝对量，检验类标 `%` | `docs/SPEC.md`、`prototypes/v0.1/app.js` | 已定稿 |
| **DESIGN-03** | 鳞癌 vs 腺癌双路径对指标展示的影响 | 临床指南（S01）+ 家族口径：SCC-Ag 仅属于鳞癌/腺鳞癌，纯透明细胞腺癌不强行绑定 SCC-Ag | 数据层 `vaginal_pathology` 记录 `histology_type`（`squamous_hpv_pos` / `squamous_hpv_neg` / `clear_cell_adeno` / `adenocarcinoma` / `other`），由读模型决定 `SCC_AG` 是否默认置顶/显示；纯腺癌档案允许留空不显示 SCC-Ag 曲线 | `schema/schema.sql`、`docs/SPEC.md`、`lib/db.mjs` | 已定稿 |
| **DESIGN-04** | 外照射（EBRT）与近距离放疗（Brachytherapy）数据存储边界 | S01 指南（p.24–28）：物理剂量不可直接相加，需分别记录再按 α/β=10（肿瘤）与 α/β=3（OAR）折算 EQD2 | `radiation_sessions`（EBRT 外照射明细）与 `brachytherapy_plans`（腔内/插植近距离放疗明细）**物理分表**；`EQD2` 若医院报告已写明则原样录入，缺失置 `NULL`，工作台**不私自根据未核实计划反推物理剂量** | `schema/schema.sql`、`docs/CLINICAL-DATA.md` | 已定稿 |
| **DESIGN-05** | 阴道扩张器康复与盆底/性健康隐私隔离 | 医学边界：私密记录三出口隔离（看板 / 导出 / AI 上下文） | `dilation_rehab_logs` 与 `feelings_logs` 表设 `is_private INTEGER NOT NULL DEFAULT 1`；所有读模型通过统一 `filterNonPrivate()` 出口守卫；仅患者端内个人康复页可见，导出与 AI 面板默认零泄漏 | `schema/schema.sql`、`docs/SPEC.md`、`lib/db.mjs` | 已定稿 |
| **DESIGN-06** | Schema 禁词与无判读列硬门禁 | `scripts/check-schema-words.mjs` 扫描全表列名 | `schema/schema.sql` 零判读列：禁用 `stage`/`staging`/`grade`/`diagnosis`/`risk_level`/`efficacy`/`prognosis` 等列名；FIGO 分期原文、CTCAE 医生记录等级均以 `*_record_text` / `ctcae_recorded_level` 命名并明确标注「医生原话照录，非程序判读」 | `schema/schema.sql` | 已通过 `check-schema-words.mjs` 校验规划 |
| **DESIGN-07** | 临床试验快照来源与呈现规则 | 任务书 + `check-trial-snapshot.mjs` + `check-trial-chain.mjs` | 由 `scripts/fetch-vaginal-trials-2026.mjs` 实采 ClinicalTrials.gov API v2 共 432 条记录，双写 `research/trials-snapshot.json` 与 `research/vaginal/` 四件套；前端四段链路「待确认按 0 计」、禁止匹配百分比制造入选幻觉 | `scripts/fetch-vaginal-trials-2026.mjs`、`research/` | 已实测通过 |

---

## 2. 待用户与临床后续确认的问题（诚实保留）

1. **放疗计划单采集便利性**：真实患者出院或放疗结束总结中，能直接拿到的往往是「外照射 45 Gy/25f + 后装 6 Gy×4f」文字描述还是精确的 `HR-CTV D90 EQD2` 与 `直肠 D2cc` 数值？当前按「两者均可选填、缺失允许 `NULL`」设计，待真实患者访谈验证。
2. **私密默认开关粒度**：目前 `dilation_rehab_logs` 默认 `is_private = 1`；如患者在门诊希望向医生展示近 3 个月扩张器直径进展，是否需要提供「单次勾选生成门诊脱敏附表」快捷开关？二期可依据访谈反馈决定。
3. **透明细胞腺癌专属演示档案是否增补**：一期（v0.1）按任务书先落地档案 A（林婉清 · 鳞癌 p16+ 同步放化疗期）与档案 B（周素芳 · III 期放化疗后 18 个月随访），后续若需补充透明细胞腺癌（档案 C）可作为数据模板扩展而不改表结构。

---

## 3. 下游交接关口记录

- **M1–M2 分析产物**：`scripts/fetch-vaginal-trials-2026.mjs`、`research/trials-snapshot.json`、`research/vaginal/*`、`docs/CLINICAL-DATA.md`、`docs/DESIGNER-BRIEF.md`、`docs/DESIGN-SESSION.md`、`docs/SPEC.md`、`schema/schema.sql`。
- **HTML 原型关口（待 `@vaginal-builder` M3 完成）**：路径 `prototypes/v0.1/index.html`（同步 `public/`），完成后由 `@vaginal-auditor` 执行浏览器实测探针（`probe-vaginal-m2.mjs`、`probe-disease-primer.mjs`、`probe-page-view.mjs`）及截图墙校验。
