# 开发计划（DEV-PLAN）· 小兰宝 VagiPal v0.1.0

- **M1–M2（已完成）**：真实临床试验 432 条快照抓取、临床研究与六条医学红线文档、`schema/schema.sql` 24 张零判读列建表、A/B 合成演示档案契约。
- **M3（交互原型与一图秀）**：构建 `prototypes/v0.2/` 兰花淡紫/藕粉主题全量交互原型、4 组 8 项 3D 翻转指标卡、对标小粉宝的一图秀（独立归一化曲线、分类自评不连线、顶部治疗阶段轨道）、放疗 EBRT/Brachytherapy 分表、扩张器私密康复日记、临床试验四段链路、整页疾病概要与 `page-view` 报告详情浮层。
- **M4–M5（全栈持久化与门禁）**：落地真实 SQLite 持久化（`dsh/store.js`、`dsh/demo.js`、`dsh/readmodels.js`、`dsh/workbench.js`、`dsh/server.js`、`dsh/index.js`、`lib/db.mjs`）、DSH 客户端外壳（`src/client.js` → `lib/client.js`）、`scripts/migrate-public.mjs` 同源移植、三套浏览器探针与 ≥42 项单元测试。
- **M6（截图墙、README 与打包验收）**：生成 `docs/shots/v0.1/*.png` 真机截图墙，更新四段式疾病概要 README，打包 `release/xyb-community-vaginal-cancer-workbench-0.1.0.tgz` 并完成独立审计与激活烟测。
