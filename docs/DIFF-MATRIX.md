# 差异矩阵（DIFF-MATRIX）· 小兰宝 VagiPal（阴道癌工作台）v0.1.0

| 维度 | 阴道癌（小兰宝 VagiPal · NCCN #58 · ICD-10 C52）专属实现 |
| --- | --- |
| 品牌与视觉 | 温雅淡紫/藕粉兰花意象（`#7b528c` / `#b8738b` / `#fbf8fc`），单字标识 `兰` |
| 核心病理实体 | `vaginal_pathology`：原发性排除核对（排除宫颈/外阴原发）、上/中/下 1/3 解剖定位、淋巴引流范围、HPV/p16 鳞癌 vs 透明细胞腺癌双路径 |
| 放疗双轨分表 | `radiation_sessions`（EBRT 外照射）与 `brachytherapy_plans`（三维腔内/插植近距离放疗）物理分表，避免物理剂量混加；叠加后追踪 HR-CTV D90 EQD2 与 S01 表 11/12 OAR 限量 |
| 4 组 8 项核心指标 | `SCC_AG`, `EQD2_CUM`, `RTT_DAYS`, `CR`, `HB`, `ANC`, `DIL_DIAMETER`, `PELVIC_NRS` |
| 病情一图秀 | 严格对标小粉宝：数值曲线按全期独立归一化 + `smoothPath` 样条；单点与 `PELVIC_NRS` 自评只画节点不连线；顶部独立治疗阶段轨道（色带 + 菱形虚线节点） |
| 放疗后康复与副反应 | `dilation_rehab_logs`（阴道扩张器康复日记，默认 `is_private=1`）+ `toxicity_events`（放射性直肠炎/膀胱炎/会阴皮肤反应 + 瘘管急诊客观提示） |
| 私密三出口隔离 | `filterNonPrivate()` 统一拦截 `is_private=1` 于看板摘要、复诊导出、AI 对话上下文之外 |
| 临床试验快照 | 真实接入 ClinicalTrials.gov API v2 `2026-11-23` 实采 **432 条**，四档分层（待确认按 0 计，禁匹配百分比） |
