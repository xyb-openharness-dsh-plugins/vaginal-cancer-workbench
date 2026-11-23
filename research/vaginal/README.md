# 阴道癌（Vaginal Cancer）临床试验实采快照

- **病种**：阴道癌（Vaginal Cancer · 小兰宝 VagiPal · NCCN #58）
- **快照日期**：2026-11-23（UTC 采集时间：2026-11-23T00:55:18.784Z）
- **数据来源**：ClinicalTrials.gov API v2 (`https://clinicaltrials.gov/api/v2/studies`)
- **去重总记录数**：432 条
- **阴道癌直接相关数**：429 条
- **干预性研究**：327 条｜**招募中/即将招募**：83 条｜**含中国研究中心**：37 条
- **检索式**：query.cond=vaginal cancer；query.cond=vaginal neoplasm；query.cond=vaginal carcinoma

## 产出文件
1. `../trials-snapshot.json`：全量结构化试验快照（含入排标准、干预措施、分期/地区等字段，供前端/匹配引擎读取）
2. `manifest.json`：快照元数据与 SHA-256 校验清单
3. `trials-2026.jsonl`：符合 `check-trial-snapshot.mjs` 标准的 JSONL 文件（432 行）
4. `vaginal_trials_2026.sqlite`：SQLite 数据库（`trials` 表 432 行，`source_statuses` 表 3 行）

> 口径声明：登记 ≠ 有效 ≠ 安全 ≠ 可入组；所有试验仅作信息检索与就诊沟通准备参考，不替代临床团队核实。
